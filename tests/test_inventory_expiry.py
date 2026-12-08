from datetime import timedelta
import unittest

from models import FrostFlowStore, InventoryLot, warehouse_now


class InventoryExpiryTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.store.lots.clear()
        self.sku = self.store.skus["SKU-BO-01"]
        self.sku.near_expiry_days = 7
        self.today = warehouse_now().date()

    def lot(self, days_left, status="normal"):
        code = f"QA-{days_left}"
        lot = InventoryLot(
            code, code, self.sku.sku_code, "A1-T1-01", 20, 1, 1,
            (self.today - timedelta(days=10)).isoformat(),
            (self.today + timedelta(days=days_left)).isoformat(),
            "QA fixture", status=status,
        )
        self.store.lots[code] = lot
        return lot

    def test_expiry_day_and_configured_threshold(self):
        yesterday, today, limit, above = (self.lot(d) for d in (-1, 0, 7, 8))
        quarantined = self.lot(1, "quarantined")
        self.store.run_expiry_scan(None)
        self.assertEqual(yesterday.status, "expired")
        self.assertEqual(today.status, "near_expiry")
        self.assertEqual(limit.status, "near_expiry")
        self.assertEqual(above.status, "normal")
        self.assertEqual(quarantined.status, "quarantined")
        alerts_by_id = {a["id"]: a for a in self.store.compute_alerts() if a["type"] == "expiry"}
        self.assertEqual(alerts_by_id[f"EXP-{today.id}"]["severity"], "warning")
        self.assertIn("Hạn dùng hôm nay", alerts_by_id[f"EXP-{today.id}"]["message"])
        self.assertEqual(alerts_by_id[f"EXP-{yesterday.id}"]["severity"], "critical")
        self.assertEqual(len(alerts_by_id), 3)
