from dataclasses import asdict
from datetime import timedelta
from unittest import TestCase

from models import FrostFlowStore, TransferOrder, warehouse_now


class LotMasterTest(TestCase):
    def setUp(self):
        self.s = FrostFlowStore()
        self.users = {u.role: u for u in self.s.users.values()}
        self.lot = self.s.lots["L04"]

    def new_order(self):
        return self.s.create_outbound_order(self.users["outbound"], {
            "customer_name": "QA", "sku_code": self.lot.sku_code, "requested_weight_kg": 10,
        })

    def test_allocation_disable_keeps_physical_weight_and_reassigns(self):
        initial = self.s.get_bin_metrics(self.lot.bin_id)
        before = asdict(self.lot)
        user = self.users["manager"]
        result = self.s.set_lot_allocation(user, self.lot.id, True)
        self.assertTrue(result.pop("allocation_disabled"))
        before.pop("allocation_disabled")
        self.assertEqual(result, before)
        self.assertEqual(self.s.get_bin_metrics(self.lot.bin_id)["used_weight_kg"], initial["used_weight_kg"])
        self.assertEqual(self.s.get_bin_metrics(self.lot.bin_id)["used_volume_m3"], initial["used_volume_m3"])
        self.assertTrue(self.s.search_inventory(self.lot.lot_code)[0]["allocation_disabled"])
        order = self.new_order()
        self.assertNotIn(self.lot.id, [x["lot_id"] for x in order["assigned_lots"]])
        previous_events = len(self.s.audit_logs)
        self.s.set_lot_allocation(user, self.lot.id, True)
        self.assertEqual(len(self.s.audit_logs), previous_events)
        self.s.set_lot_allocation(user, self.lot.id, False)
        self.assertIn(self.lot.id, [x["lot_id"] for x in self.new_order()["assigned_lots"]])

    def test_busy_and_wrong_role_rejected_without_mutation(self):
        before = asdict(self.lot)
        user = self.users["manager"]
        with self.assertRaises(PermissionError):
            self.s.set_lot_allocation(self.users["receiver"], self.lot.id, True)
        order = self.new_order()
        self.assertIn(self.lot.id, [x["lot_id"] for x in order["assigned_lots"]])
        with self.assertRaisesRegex(ValueError, "đang giữ"):
            self.s.set_lot_allocation(user, self.lot.id, True)
        self.s.orders[order["id"]].status = "shipped"
        self.s.transfers["QA"] = TransferOrder("QA", self.lot.id, self.lot.lot_code, "QA",
                                                self.lot.bin_id, "A1-T1-01", self.lot.weight_kg)
        with self.assertRaisesRegex(ValueError, "đang điều chuyển"):
            self.s.set_lot_allocation(user, self.lot.id, True)
        self.assertEqual(asdict(self.lot), before)

    def test_validated_edit_is_atomic_and_has_audit(self):
        user = self.users["manager"]
        before = asdict(self.lot)
        expiry = (warehouse_now().date()+timedelta(days=70)).isoformat()
        with self.assertRaisesRegex(ValueError, "Nhà cung cấp"):
            self.s.update_lot_master(user,self.lot.id,expiry," ")
        self.assertEqual(asdict(self.lot),before)
        result = self.s.update_lot_master(user,self.lot.id,expiry,"QA Farm")
        self.assertEqual(result["expiry_date"],expiry)
        self.assertEqual(result["supplier"],"QA Farm")
        self.assertEqual(result["weight_kg"],before["weight_kg"])
        self.assertEqual(self.s.audit_logs[0].target_id,self.lot.lot_code)
        self.assertEqual(self.s.audit_logs[0].user_id,user.id)
        self.assertTrue(self.s.audit_logs[0].timestamp)
