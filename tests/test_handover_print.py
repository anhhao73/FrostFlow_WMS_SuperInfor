import unittest
from concurrent.futures import ThreadPoolExecutor

from models import FrostFlowStore, HandoverOrderStateError


class HandoverPrintTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        s = self.store
        self.outbound = next(u for u in s.users.values() if u.role == "outbound")
        self.manager = next(u for u in s.users.values() if u.role == "manager")
        self.packer = next(u for u in s.users.values() if u.role == "packer")
        o = s.create_outbound_order(self.outbound, {
            "customer_name": "QA fixture", "sku_code": "SKU-BO-01", "requested_weight_kg": 10,
        })
        self.order = s.orders[o["id"]]
        for line in o["assigned_lots"]:
            s.scan_pick_lot(self.outbound, self.order.id, line["lot_code"])
        s.pack_order(self.outbound, self.order.id)

    def weights(self):
        return {lot.id: lot.weight_kg for lot in self.store.lots.values()}

    def test_signed_order_does_not_ship_before_print_confirmation(self):
        s, oid = self.store, self.order.id
        s.handover_order(self.outbound, oid, "Driver", "Signature", 10)
        stock = self.weights()
        notices = list(s.notifications_log)
        with self.assertRaisesRegex(ValueError, "đã in biên bản"):
            s.confirm_shipped(self.outbound, oid)
        self.assertEqual(self.order.status, "handed_over")
        self.assertEqual(self.weights(), stock)
        self.assertEqual(s.notifications_log, notices)

    def test_print_then_ship_once(self):
        s, oid = self.store, self.order.id
        with self.assertRaises(ValueError):
            s.confirm_handover_print(self.outbound, oid)
        with self.assertRaisesRegex(ValueError, "không khớp"):
            s.handover_order(self.outbound, oid, "Driver", "Signature", 11)
        self.assertEqual(self.order.status, "packed")
        s.handover_order(self.outbound, oid, "Driver", "Signature", 10)
        with self.assertRaises(PermissionError):
            s.confirm_handover_print(self.packer, oid)
        s.confirm_handover_print(self.manager, oid)
        self.assertEqual(self.order.handover_printed_by, self.manager.id)
        self.assertTrue(self.order.handover_printed_at)
        n = len(s.audit_logs)
        s.confirm_handover_print(self.outbound, oid)
        self.assertEqual(len(s.audit_logs), n)
        self.assertEqual(self.order.handover_printed_by, self.manager.id)
        weight = sum(self.weights().values())
        notices = len(s.notifications_log)
        s.confirm_shipped(self.outbound, oid)
        s.confirm_shipped(self.manager, oid)
        self.assertEqual(self.order.status, "shipped")
        self.assertAlmostEqual(sum(self.weights().values()), weight - 10)
        self.assertEqual(len(s.notifications_log), notices + 1)


    def test_only_first_signature_is_kept_and_status_is_specific(self):
        s, oid = self.store, self.order.id
        stock = self.weights()
        # Only the first normal signature succeeds, even when two operators submit together.
        def attempt(driver):
            try:
                return s.handover_order(self.outbound, oid, driver, driver + " signature", 10)
            except HandoverOrderStateError as err:
                return str(err)
        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(attempt, ["First operator", "Second operator"]))
        successes = [value for value in outcomes if isinstance(value, dict)]
        rejections = [value for value in outcomes if isinstance(value, str)]
        self.assertEqual(len(successes), 1)
        self.assertEqual(len(rejections), 1)
        self.assertIn("Đơn đã ký bàn giao", rejections[0])
        self.assertEqual(self.order.driver_signature, successes[0]["driver_signature"])
        self.assertEqual(self.weights(), stock)
        s.confirm_handover_print(self.outbound, oid)
        s.confirm_shipped(self.outbound, oid)
        with self.assertRaisesRegex(HandoverOrderStateError, "Đơn đã xuất kho"):
            s.handover_order(self.outbound, oid, "Driver", "Signature", 10)
        with self.assertRaisesRegex(HandoverOrderStateError, "Không còn tìm thấy"):
            s.handover_order(self.outbound, "missing", "Driver", "Signature", 10)
        self.assertEqual(self.order.driver_signature, successes[0]["driver_signature"])
