from copy import deepcopy
from datetime import timedelta
import unittest

from models import FrostFlowStore, Reservation, warehouse_now


class BinAdjacencyTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.admin = next(u for u in self.store.users.values() if u.role == "admin")
        self.manager = next(u for u in self.store.users.values() if u.role == "manager")

    def test_new_bin_filters_incompatible_food_but_not_other_eligible_food(self):
        s = self.store
        added = s.admin_create_bin(self.admin, "C", 1, 1, 3, 2500, 12)
        self.assertEqual(added["adjacent_ids"], ["C1-T1-02"])
        self.assertIn(added["id"], s.bins["C1-T1-02"].adjacent_ids)
        for sku, expected in (("SKU-MAM-11", False), ("SKU-TAO-08", True)):
            with self.subTest(sku=sku):
                bins = s.filter_valid_bins(sku, 50, 1, target_zone_id="C")["valid_bins"]
                self.assertEqual(added["id"] in {b["id"] for b in bins}, expected)

    def test_final_scan_rechecks_neighbors_before_adding_inventory(self):
        s = self.store
        putaway = next(u for u in s.users.values() if u.role == "putaway")
        new = s.admin_create_bin(self.admin, "C", 1, 1, 3, 2500, 12)["id"]
        now = warehouse_now()
        row = s.create_asn(self.admin, {
            "supplier": "QA", "sku_code": "SKU-MAM-11", "expected_weight_kg": 50,
            "expected_pallets": 1, "pallet_volume_m3": 1,
            "expiry_date": (now.date() + timedelta(days=90)).isoformat(),
        })
        asn = s.asns[row["id"]]
        asn.status = "qc_passed"
        # Model a reservation that must be re-checked before committing stock.
        s.reservations[new] = Reservation(
            new, asn.id, putaway.id, putaway.username, now, now + timedelta(minutes=20)
        )
        before = deepcopy(s.lots)
        with self.assertRaisesRegex(ValueError, "lây nhiễm chéo.*C1-T1-02"):
            s.confirm_putaway_scan(putaway, asn.id, f"QR-BIN-{new}")
        self.assertEqual(s.lots, before)
        self.assertEqual(asn.status, "qc_passed")
        self.assertIn(new, s.reservations)

    def test_each_axis_and_only_one_step_in_the_same_zone(self):
        s = self.store
        new = s.admin_create_bin(self.admin, "C", 1, 3, 1, 2500, 12)["id"]
        above = s.admin_create_bin(self.admin, "C", 2, 3, 1, 2500, 12)["id"]
        beside = s.admin_create_bin(self.admin, "C", 1, 3, 2, 2500, 12)["id"]
        s.admin_create_bin(self.admin, "C", 2, 3, 2, 2500, 12)
        s.admin_create_bin(self.admin, "B", 1, 3, 1, 2500, 12)
        expected = {"C1-T2-01", above, beside}
        self.assertEqual(set(s.bins[new].adjacent_ids), expected)
        self.assertEqual({b.id for b in s.bins.values() if new in b.adjacent_ids}, expected)

    def test_denied_and_duplicate_creation_do_not_change_adjacency_or_audit(self):
        s = self.store
        args = ("C", 1, 1, 3, 2500, 12)
        with self.assertRaises(PermissionError):
            s.admin_create_bin(self.manager, *args)
        self.assertNotIn("C1-T1-03", s.bins)
        added = s.admin_create_bin(self.admin, *args)
        self.assertEqual(s.audit_logs[0].target_id, added["id"])
        self.assertIn("FR-MIS-16", s.audit_logs[0].action)
        before = deepcopy(s.bins), deepcopy(s.audit_logs)
        with self.assertRaisesRegex(ValueError, "đã tồn tại"):
            s.admin_create_bin(self.admin, *args)
        self.assertEqual((s.bins, s.audit_logs), before)
