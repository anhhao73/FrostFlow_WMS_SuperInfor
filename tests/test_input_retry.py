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

    def test_transfer_rejects_bad_bins_then_moves_stock_once(self):
        s = self.s
        lot = next(lot for lot in s.lots.values() if lot.lot_code == "LOT-2612-01")
        source, weight = lot.bin_id, lot.weight_kg
        dest = next(b["id"] for b in s.filter_valid_bins(lot.sku_code, weight, lot.volume_m3)["valid_bins"] if b["id"] != source)
        order = s.create_internal_transfer(self.roles["manager"], lot.id, dest)
        transfer = s.transfers[order["id"]]
        mover = self.roles["putaway"]
        audit_count = len(s.audit_logs)
        source_before = s.get_bin_metrics(source)["used_weight_kg"]
        dest_before = s.get_bin_metrics(dest)["used_weight_kg"]
        for src, target, error in (("WRONG", dest, "kệ nguồn"), (source, "WRONG", "kệ đích")):
            with self.assertRaisesRegex(ValueError, error):
                s.complete_internal_transfer(mover, transfer.id, src, target)
            self.assertEqual((transfer.status, lot.bin_id, lot.weight_kg), ("pending", source, weight))
            self.assertEqual(len(s.audit_logs), audit_count)
        s.complete_internal_transfer(mover, transfer.id, f"O ke: QR-BIN-{source}", f"/qr?type=bin&code={dest}")
        self.assertEqual((transfer.status, lot.bin_id, lot.weight_kg), ("completed", dest, weight))
        self.assertEqual(len(s.audit_logs), audit_count + 1)
        self.assertEqual(s.get_bin_metrics(source)["used_weight_kg"], source_before - weight)
        self.assertEqual(s.get_bin_metrics(dest)["used_weight_kg"], dest_before + weight)
        with self.assertRaisesRegex(ValueError, "đã hoàn tất"):
            s.complete_internal_transfer(mover, transfer.id, source, dest)
        self.assertEqual((lot.bin_id, lot.weight_kg), (dest, weight))
        self.assertEqual(len(s.audit_logs), audit_count + 1)
