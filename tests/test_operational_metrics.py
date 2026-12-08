from datetime import datetime, timedelta
import unittest
from unittest.mock import patch

from app import next_expiry_scan
from models import FrostFlowStore, WAREHOUSE_TZ


class OperationalMetricsTest(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 8, 10, tzinfo=WAREHOUSE_TZ)
        self.clock = patch("models.warehouse_now", side_effect=lambda: self.now)
        self.clock.start()
        self.addCleanup(self.clock.stop)
        self.store = FrostFlowStore()
        self.roles = {user.role: user for user in self.store.users.values()}

    def zone(self, zone_id):
        return next(row for row in self.store.compute_bottlenecks()["zones"] if row["zone_id"] == zone_id)

    def test_completed_operations_use_actual_elapsed_time_and_month(self):
        store = self.store
        self.assertIsNone(self.zone("B")["avg_ops_sec"])
        self.assertNotIn("Ùn tắc vận hành", self.zone("B")["bottleneck_types"])
        sku = "SKU-BO-01"
        asn = store.create_asn(self.roles["receiver"], {
            "supplier": "QA", "sku_code": sku, "expected_weight_kg": 10,
            "expected_pallets": 1, "pallet_volume_m3": 0.1, "expiry_date": "2027-02-01",
        })
        self.assertTrue(asn["lot_code"].startswith("LOT-2612-"))
        self.assertTrue(asn["asn_code"].startswith("ASN-2612-"))
        self.now += timedelta(seconds=13)
        store.match_asn_receiving(self.roles["receiver"], asn["id"], 10, sku)
        self.assertEqual(store.compute_bottlenecks()["dock_avg_receiving_sec"], 13)
        store.perform_qc(self.roles["qc"], asn["id"], -20, True)
        suggestion = store.suggest_and_reserve_putaway(self.roles["putaway"], asn["id"])
        bin_id = suggestion["reserved"]["bin_id"]
        self.now += timedelta(seconds=191)
        store.confirm_putaway_scan(self.roles["putaway"], asn["id"], bin_id)
        zone_id = store.bins[bin_id].zone_id
        self.assertEqual(self.zone(zone_id)["avg_putaway_sec"], 191)
        self.assertIn("Ùn tắc vận hành", self.zone(zone_id)["bottleneck_types"])
        order = store.create_outbound_order(self.roles["outbound"], {
            "customer_name": "QA", "sku_code": sku, "requested_weight_kg": 1,
        })
        self.assertTrue(order["order_code"].startswith("SO-2612-"))
        line = order["assigned_lots"][0]
        self.now += timedelta(seconds=29)
        store.scan_pick_lot(self.roles["picker"], order["id"], line["lot_code"])
        self.assertEqual(self.zone(line["zone_id"])["avg_pick_sec"], 29)

    def test_temperature_recovers_and_old_reading_leaves_window(self):
        store = self.store
        admin = self.roles["admin"]
        store.simulate_zone_temp(admin, "C", 20)
        self.assertEqual(self.zone("C")["temp_anomaly_count"], 1)
        self.now += timedelta(minutes=1)
        store.simulate_zone_temp(admin, "C", 10)
        self.assertFalse(any(alert["id"] == "ZONE-TEMP-C" for alert in store.compute_alerts()))
        self.assertEqual(self.zone("C")["temp_anomaly_count"], 1)
        self.now += timedelta(hours=24)
        self.assertEqual(self.zone("C")["temp_anomaly_count"], 0)
        self.assertNotIn("Bất thường nhiệt độ", self.zone("C")["bottleneck_types"])

    def test_overload_alert_uses_zone_instead_of_bin(self):
        store = self.store
        bin_metrics = [store.get_bin_metrics(bin_id) for bin_id in store.bins if bin_id.startswith("B")]
        self.assertTrue(any(row["heat_level"] == "overload" for row in bin_metrics))
        self.assertFalse(any(alert["id"] == "ZONE-OVER-B" for alert in store.compute_alerts()))
        with patch.object(store, "get_zone_fill_pct", return_value=80):
            self.assertTrue(any(alert["id"] == "ZONE-OVER-B" for alert in store.compute_alerts()))

    def test_temperature_range_must_fit_and_scan_runs_at_vietnam_midnight(self):
        store = self.store
        sku = next(s for s in store.skus.values() if (s.temp_min, s.temp_max) == (0, 4))
        store.zones["B"].temp_min = -2
        store.zones["B"].temp_max = 6
        self.assertEqual(store.filter_valid_bins(sku.sku_code, 1, 0.1, "B")["valid_bins"], [])
        self.assertEqual(next_expiry_scan(self.now), datetime(2026, 12, 9, tzinfo=WAREHOUSE_TZ))
