import unittest

from models import FrostFlowStore


class CycleApprovalTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.manager = next(u for u in self.store.users.values() if u.role == "manager")
        auditor = next(u for u in self.store.users.values() if u.role == "auditor")
        self.store.generate_abc_cycle_count(self.manager)
        for t in self.store.cycle_counts.values():
            if t.status != "pending":
                continue
            lot = self.store.lots[t.lot_id]
            bins = self.store.filter_valid_bins(lot.sku_code, lot.weight_kg, lot.volume_m3)["valid_bins"]
            if dest := next((b["id"] for b in bins if b["id"] != lot.bin_id), None):
                self.task, self.lot, self.dest = t, lot, dest
                break
        else:
            self.fail("Fixture lacks a transferable lot")
        self.old_weight = self.lot.weight_kg
        self.store.submit_cycle_count(auditor, self.task.id, self.lot.bin_id, self.old_weight + 1, "QA")

    def test_moved_lot_requires_new_count(self):
        mover = next(u for u in self.store.users.values() if u.role == "putaway")
        src = self.lot.bin_id
        order = self.store.create_internal_transfer(self.manager, self.lot.id, self.dest)
        self.store.complete_internal_transfer(mover, order["id"], src, self.dest)
        with self.assertRaisesRegex(ValueError, "kiểm kê lại"):
            self.store.approve_cycle_count(self.manager, self.task.id, True)
        self.assertEqual((self.lot.bin_id, self.lot.weight_kg), (self.dest, self.old_weight))
        self.assertEqual(self.task.status, "pending_approval")
        self.assertEqual(self.store.approve_cycle_count(self.manager, self.task.id, False)["status"], "rejected")

    def test_quantity_changed_requires_new_count(self):
        self.store.apply_inventory_change(self.manager, "OUTBOUND", self.lot, 1, "QA")
        with self.assertRaisesRegex(ValueError, "kiểm kê lại"):
            self.store.approve_cycle_count(self.manager, self.task.id, True)
        self.assertEqual(self.lot.weight_kg, self.old_weight - 1)

    def test_unchanged_lot_can_be_approved_once(self):
        result = self.store.approve_cycle_count(self.manager, self.task.id, True)
        self.assertEqual(result["status"], "approved")
        self.assertEqual(self.lot.weight_kg, self.old_weight + 1)
        with self.assertRaises(ValueError):
            self.store.approve_cycle_count(self.manager, self.task.id, True)
