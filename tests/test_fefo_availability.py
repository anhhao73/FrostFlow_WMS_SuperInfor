from datetime import timedelta
from unittest import TestCase

from models import FrostFlowStore, warehouse_now


class FefoAvailabilityTest(TestCase):
    def setUp(self):
        self.s = FrostFlowStore()
        self.actors = {u.role: u for u in self.s.users.values()}
        self.s.skus["SKU-BO-01"].safety_stock_kg = 1250

    def row(self):
        rows = self.s.get_snapshot(self.actors["manager"])["skus"]
        return next(x for x in rows if x["sku_code"] == "SKU-BO-01")

    def order(self, kg):
        return self.s.create_outbound_order(self.actors["outbound"], dict(
            customer_name="QA availability",sku_code="SKU-BO-01",requested_weight_kg=kg,
        ))

    def test_pause_and_reservation_match_fefo_without_reducing_physical_weight(self):
        s = self.s
        self.assertEqual(self.row()["available_kg"],2350)
        s.set_lot_allocation(self.actors["manager"], "L04", True)
        self.assertEqual(self.row()["available_kg"],1250)
        self.assertEqual(s.get_bin_metrics("A1-T2-01")["used_weight_kg"],1100)
        with self.assertRaisesRegex(ValueError,"khả dụng 1250"):
            self.order(1300)
        self.assertIn("SAFETY-SKU-BO-01",[a["id"] for a in s.compute_alerts()])
        self.order(10)
        self.assertEqual(self.row()["available_kg"],1240)
        self.assertEqual(self.row()["safety_basis_kg"],1250)
        event=next(a for a in s.compute_alerts() if a["id"]=="SAFETY-SKU-BO-01")
        self.assertEqual(event["presentation"]["kg"],1250)
        s.set_lot_allocation(self.actors["manager"], "L04", False)
        self.assertEqual(self.row()["available_kg"],2340)
        self.assertFalse(self.row()["below_safety"])
        self.assertEqual(s.get_bin_metrics("A1-T2-01")["used_weight_kg"],1100)

    def test_expired_date_is_excluded_even_before_scan(self):
        self.s.lots["L04"].expiry_date=(warehouse_now().date()-timedelta(days=1)).isoformat()
        self.assertNotEqual(self.s.lots["L04"].status,"expired")
        self.assertEqual(self.row()["available_kg"],1250)
