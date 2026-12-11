import unittest
from datetime import timedelta

from models import FrostFlowStore, warehouse_now


class DecimalResidualStockTest(unittest.TestCase):
    def setUp(self):
        self.s = FrostFlowStore()
        self.roles = {u.role: u for u in self.s.users.values()}
        self.lot = self.s.lots["L04"]
        self.lot.expiry_date = (warehouse_now().date() + timedelta(days=2)).isoformat()
        self.actor = self.roles["outbound"]

    def order(self, weight):
        return self.s.create_outbound_order(self.actor, {
            "customer_name": "QA residual stock", "sku_code": "SKU-BO-01",
            "requested_weight_kg": weight,
        })

    def ship(self, order):
        s = self.s
        for line in order["assigned_lots"]:
            s.scan_pick_lot(self.actor, order["id"], line["lot_code"])
        s.pack_order(self.actor, order["id"])
        s.handover_order(self.actor, order["id"], "QA driver", "QA signature", order["requested_weight_kg"])
        s.confirm_handover_print(self.actor, order["id"])
        s.confirm_shipped(self.actor, order["id"])

    def bin_weight(self):
        return self.s.get_bin_metrics(self.lot.bin_id)["used_weight_kg"]

    def available(self):
        return next(r["available_kg"] for r in self.s.get_snapshot(self.roles["manager"])["skus"]
                    if r["sku_code"] == "SKU-BO-01")

    def test_last_decimal_remains_visible_and_can_be_shipped_once(self):
        before = self.bin_weight()
        first = self.order(1099.9)
        self.assertEqual(first["assigned_lots"][0]["lot_id"], self.lot.id)
        self.ship(first)
        self.assertEqual(self.lot.weight_kg, 0.1)
        self.assertNotEqual(self.lot.status, "inactive")
        self.assertEqual(self.bin_weight(), round(before - 1099.9, 1))
        self.assertEqual(self.available(), 1250.1)
        second = self.order(0.1)
        self.assertEqual([(x["lot_id"], x["take_kg"]) for x in second["assigned_lots"]], [(self.lot.id, 0.1)])
        self.ship(second)
        self.s.confirm_shipped(self.actor, second["id"])
        self.assertEqual((self.lot.weight_kg, self.lot.status), (0.0, "inactive"))
        self.assertEqual(self.bin_weight(), round(before - 1100, 1))
        self.assertEqual(self.available(), 1250.0)
        self.assertEqual(len(self.s.notifications_log), 2)

    def test_cycle_adjustment_to_last_decimal_preserves_active_stock(self):
        self.s.apply_inventory_change(self.roles["manager"], "ADJUST", self.lot, 0.1, "QA count")
        self.assertEqual(self.lot.weight_kg, 0.1)
        self.assertNotEqual(self.lot.status, "inactive")
        self.assertEqual(self.bin_weight(), 0.1)
        self.assertEqual(self.available(), 1250.1)
        self.s.apply_inventory_change(self.roles["manager"], "ADJUST", self.lot, 0, "QA count")
        self.assertEqual((self.lot.weight_kg, self.lot.status), (0, "inactive"))
        self.assertEqual(self.bin_weight(), 0)
