import unittest

from models import FrostFlowStore


class WaveTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.user = next(u for u in self.store.users.values() if u.role == "outbound")
        self.sku = next(l.sku_code for l in self.store.lots.values() if l.status == "normal" and l.weight_kg > 40)

    def create(self, suffix):
        return self.store.create_outbound_order(self.user, {
            "order_code": f"QA-WAVE-{suffix}", "customer_name": "QA fixture",
            "sku_code": self.sku, "requested_weight_kg": 10,
        })["id"]

    def test_order_cannot_belong_to_two_waves(self):
        a, b, c = [self.create(n) for n in range(3)]
        original = self.store.create_wave(self.user, [a, b])
        with self.assertRaisesRegex(ValueError, "đã thuộc Wave"):
            self.store.create_wave(self.user, [a, c])
        self.assertEqual(list(self.store.waves), [original["id"]])
        self.assertEqual(self.store.orders[a].wave_id, original["id"])
        self.assertFalse(self.store.orders[c].wave_id)

    def test_duplicate_and_invalid_selection_are_not_silently_accepted(self):
        a, b = [self.create(n) for n in range(2)]
        for ids in ([a, a], [a, b, "not-a-valid-order"]):
            with self.assertRaises(ValueError):
                self.store.create_wave(self.user, ids)
        self.assertFalse(self.store.waves)

    def test_failed_pending_allocation_keeps_previous_order_and_audit(self):
        a, b = self.store.orders["ORD01"], self.store.orders["ORD02"]
        b.requested_weight_kg = 100000
        before = list(self.store.audit_logs)
        with self.assertRaisesRegex(ValueError, "Không đủ tồn kho"):
            self.store.create_wave(self.user, [a.id, b.id])
        self.assertEqual((a.status, a.assigned_lots), ("pending", []))
        self.assertEqual(self.store.audit_logs, before)
        self.assertFalse(self.store.waves)
