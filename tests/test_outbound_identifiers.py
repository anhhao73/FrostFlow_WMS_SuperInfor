import unittest
import uuid
from datetime import datetime
from unittest.mock import patch

from models import FrostFlowStore


class OutboundIdentifiersTest(unittest.TestCase):
    public_random = uuid.UUID("8d48d4ab-1111-4111-8111-111111111111")
    internal_random = uuid.UUID("cafeabc0-2222-4222-8222-222222222222")
    audit_random = uuid.UUID("efefabcd-3333-4333-8333-333333333333")

    def setUp(self):
        self.store = FrostFlowStore()
        self.user = next(u for u in self.store.users.values() if u.role == "outbound")
        self.data = {"sku_code": "SKU-BO-01", "requested_weight_kg": 10, "customer_name": "QA original"}

    def test_repeated_automatic_candidate_creates_distinct_orders_and_reservations(self):
        self.store.lots["L04"].weight_kg = 15
        stock_before = {key: lot.weight_kg for key, lot in self.store.lots.items()}
        with patch("models.warehouse_now", return_value=datetime(2026, 12, 9, 5)), patch(
            "models.uuid.uuid4", side_effect=[self.public_random, self.internal_random, self.audit_random] * 2
        ):
            first = self.store.create_outbound_order(self.user, self.data)
            second = self.store.create_outbound_order(self.user, {**self.data, "customer_name": "QA second"})
        self.assertNotEqual(first["order_code"], second["order_code"])
        self.assertNotEqual(first["id"], second["id"])
        for order in (first, second):
            self.assertTrue(order["order_code"].startswith("SO-2612-"))
            self.assertEqual(order["status"], "fefo_assigned")
            self.assertEqual(sum(item["take_kg"] for item in order["assigned_lots"]), 10)
            self.assertEqual(self.store.orders[order["id"]].order_code, order["order_code"])
        def allocations(order):
            return [(line["lot_id"], line["take_kg"]) for line in order["assigned_lots"]]
        self.assertEqual(allocations(first), [("L04", 10)])
        self.assertEqual(allocations(second), [("L04", 5), ("L01", 5)])
        self.assertEqual(stock_before, {key: lot.weight_kg for key, lot in self.store.lots.items()})

    def test_repeated_internal_candidate_cannot_replace_existing_order(self):
        with patch("models.uuid.uuid4", side_effect=[self.internal_random, self.audit_random] * 2):
            first = self.store.create_outbound_order(self.user, {**self.data, "order_code": "QA-A"})
            second = self.store.create_outbound_order(self.user, {**self.data, "order_code": "QA-B"})
        self.assertNotEqual(first["id"], second["id"])
        self.assertEqual(self.store.orders[first["id"]].order_code, "QA-A")
        self.assertEqual(self.store.orders[second["id"]].order_code, "QA-B")

    def test_explicit_duplicate_and_insufficient_stock_are_still_rejected(self):
        self.store.create_outbound_order(self.user, {**self.data, "order_code": "QA-EXPLICIT"})
        before = (list(self.store.orders), list(self.store.audit_logs))
        with self.assertRaisesRegex(ValueError, "đã tồn tại"):
            self.store.create_outbound_order(self.user, {**self.data, "order_code": "QA-EXPLICIT"})
        with self.assertRaisesRegex(ValueError, "Không đủ tồn kho"):
            self.store.create_outbound_order(self.user, {**self.data, "requested_weight_kg": 100000})
        self.assertEqual(before, (list(self.store.orders), list(self.store.audit_logs)))
