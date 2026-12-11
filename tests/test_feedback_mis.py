from datetime import datetime, timedelta
from unittest import TestCase
from unittest.mock import patch
from models import FrostFlowStore, WAREHOUSE_TZ


class TestMisFeedback(TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 11, 8, tzinfo=WAREHOUSE_TZ)
        timer = patch("models.warehouse_now", side_effect=lambda: self.now)
        timer.start()
        self.addCleanup(timer.stop)
        self.s = FrostFlowStore()
        self.who = {u.role: u for u in self.s.users.values()}

    def asn(self, sku="SKU-TAO-08"):
        return self.s.create_asn(self.who["receiver"], dict(supplier="QA", sku_code=sku,
            expected_weight_kg=10, expected_pallets=1, pallet_volume_m3=0.1, expiry_date="2027-02-01"))

    def received(self, a, measure=True):
        return self.s.match_asn_receiving(self.who["receiver"], a["id"], 10, a["sku_code"], measure_receiving=measure)

    def zone(self, name):
        return next(a for a in self.s.compute_bottlenecks()["zones"] if a["zone_id"] == name)

    def sample_qc(self, temp, package=True):
        a = self.asn()
        self.received(a)
        return self.s.perform_qc(self.who["qc"], a["id"], temp, package)

    def test_receiving_uses_first_scan_not_asn_creation(self):
        a = self.asn()
        self.now += timedelta(hours=5)
        with self.assertRaises(PermissionError):
            self.s.mark_asn_scanned(self.who["qc"], a["id"])
        with self.assertRaises(ValueError):
            self.s.mark_asn_scanned(self.who["receiver"], "UNKNOWN")
        first = self.s.mark_asn_scanned(self.who["receiver"], a["lot_code"])["first_scan_at"]
        self.assertEqual(datetime.fromisoformat(first), self.now)
        self.assertEqual(self.s.asns[a["id"]].received_weight_kg, 0)
        self.now += timedelta(seconds=60)
        again = self.s.mark_asn_scanned(self.who["receiver"], a["asn_code"])["first_scan_at"]
        self.assertEqual(again, first)
        self.now += timedelta(seconds=120)
        self.received(a)
        self.received(a)
        self.assertEqual(self.s.compute_bottlenecks()["dock_avg_receiving_sec"], 180.0)
        self.assertEqual([x[3] for x in self.s.operation_samples if x[1] == "receiving"], [180.0])
        self.assertEqual(sum(r.target_id==a["lot_code"] and r.action.startswith("Quét mã") for r in self.s.audit_logs), 1)

    def test_direct_and_offline_confirmations_do_not_invent_samples(self):
        a = self.asn()
        self.received(a)
        b = self.asn()
        self.s.mark_asn_scanned(self.who["receiver"], b["id"])
        self.now += timedelta(hours=3)
        self.received(b, measure=False)
        self.received(b)
        self.assertIsNone(self.s.compute_bottlenecks()["dock_avg_receiving_sec"])

    def test_qc_and_sensor_are_counted_separately_and_age_out(self):
        before = self.zone("C")["temp_anomaly_count"]
        self.sample_qc(18)
        self.sample_qc(18)
        self.sample_qc(10)
        self.sample_qc(10, package=False)
        self.assertEqual(self.zone("C")["qc_temp_anomaly_count"], 2)
        self.assertEqual(self.zone("C")["temp_anomaly_count"], before)
        self.assertEqual(self.zone("A")["qc_temp_anomaly_count"], 0)
        self.assertEqual(self.zone("B")["qc_temp_anomaly_count"], 0)
        self.assertNotIn("Bất thường nhiệt độ", self.zone("C")["bottleneck_types"])
        self.s.simulate_zone_temp(self.who["admin"], "C", 20)
        self.s.simulate_zone_temp(self.who["admin"], "C", 10)
        self.assertEqual(self.zone("C")["temp_anomaly_count"], before + 1)
        self.assertIn("Bất thường nhiệt độ", self.zone("C")["bottleneck_types"])
        self.now += timedelta(hours=24)
        self.assertEqual(self.zone("C")["qc_temp_anomaly_count"], 2)
        self.now += timedelta(seconds=1)
        self.assertEqual(self.zone("C")["qc_temp_anomaly_count"], 0)
        self.assertNotIn("Bất thường nhiệt độ", self.zone("C")["bottleneck_types"])

    def test_qc_without_unique_compatible_zone_is_reported_at_dock(self):
        self.s.zones["B"].temp_min, self.s.zones["B"].temp_max = 8, 12
        self.sample_qc(18)
        self.assertEqual(self.s.compute_bottlenecks()["dock_unattributed_qc_temp_count"], 1)
        self.assertEqual(self.zone("B")["qc_temp_anomaly_count"], 0)
        self.assertEqual(self.zone("C")["qc_temp_anomaly_count"], 0)

    def test_new_two_digit_bin_codes_pair_qr_and_preserve_seed(self):
        original = set(self.s.bins)
        add = lambda col: self.s.admin_create_bin(self.who["admin"], "C", 5, 1, col, 100, 2)
        self.assertEqual(add(1)["id"], "C5-T1-01")
        first = add(9)
        tenth = add(10)
        self.assertEqual(tenth["id"], "C5-T1-10")
        self.assertEqual(self.s.bins[tenth["id"]].qr_code, "QR-BIN-C5-T1-10")
        self.assertIn(first["id"], self.s.bins[tenth["id"]].adjacent_ids)
        self.assertIn(tenth["id"], self.s.bins[first["id"]].adjacent_ids)
        self.assertTrue(original <= self.s.bins.keys())
        with self.assertRaises(ValueError):
            add(10)
