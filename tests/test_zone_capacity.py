import unittest
from datetime import date, timedelta

from models import BinLocation, FrostFlowStore, InventoryLot


class ZoneCapacityTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        s = self.store
        s.lots.clear()
        s.bins.clear()
        self.admin = next(u for u in s.users.values() if u.role == "admin")
        for col in (1, 2):
            bid = f"A1-T1-0{col}"
            s.bins[bid] = BinLocation(bid, "A", 1, 1, col, 1, 100, 10)
        sku = next(iter(s.skus))
        now = date.today()
        for i, (weight, volume) in enumerate(((100, 1), (59.8, 9)), 1):
            lid = f"QA{i}"
            s.lots[lid] = InventoryLot(
                lid, lid, sku, f"A1-T1-0{i}", weight, volume, 1,
                now.isoformat(), (now + timedelta(days=90)).isoformat(), "QA",
            )

    def warning(self):
        return any(a["id"] == "ZONE-OVER-A" for a in self.store.compute_alerts())

    def test_threshold_and_unconfigured_bin(self):
        s = self.store
        self.assertEqual(s.get_zone_fill_pct("A"), 79.9)
        self.assertFalse(self.warning())
        s.lots["QA2"].weight_kg = 60
        self.assertTrue(self.warning())
        added = s.admin_create_bin(self.admin, "A", 9, 1, 1, 100, 0)
        self.assertFalse(added["configured"])
        self.assertEqual(s.get_zone_fill_pct("A"), 80)
        self.assertTrue(self.warning())

    def test_zone_with_only_incomplete_bins_has_no_usable_capacity(self):
        s = self.store
        s.bins.clear()
        s.lots.clear()
        s.admin_create_bin(self.admin, "A", 9, 1, 1, 100, 0)
        s.admin_create_bin(self.admin, "A", 9, 1, 2, 0, 30)
        self.assertEqual(s.get_zone_fill_pct("A"), 0)
        self.assertFalse(self.warning())
