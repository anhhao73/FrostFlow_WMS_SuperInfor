from dataclasses import asdict
import unittest

from models import FrostFlowStore


class InputRetryTest(unittest.TestCase):
    def setUp(self):
        self.s = FrostFlowStore()
        self.roles = {u.role: u for u in self.s.users.values()}

    def test_invalid_cycle_count_leaves_state_editable(self):
        s = self.s
        task = next(t for t in s.cycle_counts.values() if t.status == "pending" and t.system_weight_kg > 0)
        before = asdict(task)
        audit_count = len(s.audit_logs)
        with self.assertRaisesRegex(ValueError, "nhập lý do"):
            s.submit_cycle_count(self.roles["auditor"], task.id, task.bin_id, 0, "")
        self.assertEqual(asdict(task), before)
        self.assertEqual(len(s.audit_logs), audit_count)
        with self.assertRaisesRegex(ValueError, "không khớp"):
            s.submit_cycle_count(self.roles["auditor"], task.id, "BAD-BIN", 0, "Đã đếm")
        self.assertEqual(asdict(task), before)
        result = s.submit_cycle_count(self.roles["auditor"], task.id, task.bin_id, 0, "Đã đếm")
        self.assertEqual(result["status"], "pending_approval")

    def test_rejects_any_handover_mismatch_then_accepts_correct_weight(self):
        s = self.s
        u = self.roles["outbound"]
        o = s.create_outbound_order(u, {"customer_name": "QA", "sku_code": "SKU-BO-01", "requested_weight_kg": 10})
        for line in o["assigned_lots"]:
            s.scan_pick_lot(u, o["id"], line["lot_code"])
        s.pack_order(u, o["id"])
        order = s.orders[o["id"]]
        before = asdict(order)
        for bad in (11, 9.9, 10.1, 0, -1, float("inf"), float("nan")):
            with self.subTest(weight=bad):
                with self.assertRaises(ValueError):
                    s.handover_order(u, o["id"], "Tài xế", "Đã ký", bad)
                self.assertEqual(asdict(order), before)
        signed = s.handover_order(u, o["id"], "Tài xế", "Đã ký", 10)
        self.assertEqual(signed["status"], "handed_over")
        self.assertEqual(signed["handover_actual_kg"], 10)
