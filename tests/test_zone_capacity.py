import unittest
from datetime import date, timedelta
from unittest.mock import patch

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

    def test_overload_acknowledgement_only_applies_to_current_episode(self):
        s = self.store
        manager = next(u for u in s.users.values() if u.role == "manager")
        alert_id = "ZONE-OVER-A"
        lot = s.lots["QA2"]
        def alert():
            return next((a for a in s.compute_alerts() if a["id"] == alert_id), None)
        s.apply_inventory_change(manager, "ADJUST", lot, 60, "QA reaches 80%")
        self.assertFalse(alert()["acknowledged"])
        s.acknowledged_alerts.update((alert_id, "ZONE-TEMP-B"))
        s.apply_inventory_change(manager, "ADJUST", lot, 60.2, "QA remains above threshold")
        self.assertTrue(alert()["acknowledged"])
        # No intervening dashboard read when a successful operation resolves overload.
        s.apply_inventory_change(manager, "ADJUST", lot, 59.8, "QA falls below 80%")
        s.apply_inventory_change(manager, "ADJUST", lot, 60, "QA second overload")
        self.assertFalse(alert()["acknowledged"])
        self.assertIn("ZONE-TEMP-B", s.acknowledged_alerts)

    def test_adding_capacity_rearms_only_recovered_zone(self):
        s = self.store
        s.lots["QA2"].weight_kg = 60
        s.acknowledged_alerts.update(("ZONE-OVER-A", "ZONE-TEMP-B"))
        s.admin_create_bin(self.admin, "A", 9, 1, 1, 100, 10)
        self.assertFalse(self.warning())
        self.assertNotIn("ZONE-OVER-A", s.acknowledged_alerts)
        self.assertIn("ZONE-TEMP-B", s.acknowledged_alerts)

    def test_failed_shipment_restores_overload_acknowledgement(self):
        s = self.store
        actor = next(u for u in s.users.values() if u.role == "outbound")
        s.lots["QA2"].weight_kg = 60
        sku = s.lots["QA2"].sku_code
        order = s.create_outbound_order(actor, {"customer_name": "QA", "sku_code": sku, "requested_weight_kg": 0.2})
        oid = order["id"]
        for line in order["assigned_lots"]:
            s.scan_pick_lot(actor, oid, line["lot_code"])
        s.pack_order(actor, oid)
        s.handover_order(actor, oid, "QA", "QA", 0.2)
        s.confirm_handover_print(actor, oid)
        s.acknowledged_alerts.add("ZONE-OVER-A")
        actual_apply = s.apply_inventory_change

        def fail_after_mutation(*args):
            actual_apply(*args)
            self.assertNotIn("ZONE-OVER-A", s.acknowledged_alerts)
            raise RuntimeError("QA aborted transaction")

        with patch.object(s, "apply_inventory_change", side_effect=fail_after_mutation):
            with self.assertRaisesRegex(RuntimeError, "aborted transaction"):
                s.confirm_shipped(actor, oid)
        self.assertEqual(s.get_zone_fill_pct("A"), 80)
        self.assertEqual(s.orders[oid].status, "handed_over")
        self.assertIn("ZONE-OVER-A", s.acknowledged_alerts)
