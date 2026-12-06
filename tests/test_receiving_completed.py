from datetime import date, timedelta
import unittest

from models import FrostFlowStore


class CompletedReceivingTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.roles = {user.role: user for user in self.store.users.values()}
        self.sku = "SKU-BO-01"
        self.asn = self.store.create_asn(self.roles["receiver"], {
            "supplier": "QA fixture",
            "sku_code": self.sku,
            "expected_weight_kg": 20,
            "expected_pallets": 1,
            "pallet_volume_m3": 1,
            "expiry_date": (date.today() + timedelta(days=45)).isoformat(),
        })

    def test_receiving_scan_cannot_reopen_completed_putaway(self):
        store = self.store
        receiver, qc, putaway = (self.roles[role] for role in ("receiver", "qc", "putaway"))
        asn_id, lot_code = self.asn["id"], self.asn["lot_code"]
        store.match_asn_receiving(receiver, lot_code, 20, self.sku)
        store.perform_qc(qc, asn_id, self.asn["req_temp_min"], True)
        first = store.suggest_and_reserve_putaway(putaway, asn_id)
        store.confirm_putaway_scan(putaway, asn_id, first["reserved"]["bin_id"])
        audit_count = len(store.audit_logs)

        for ref, sku in ((lot_code, self.sku), (asn_id, "OTHER"), (self.asn["asn_code"], self.sku)):
            with self.subTest(ref=ref):
                with self.assertRaisesRegex(ValueError, "đã cất hàng"):
                    store.match_asn_receiving(receiver, ref, 21, sku)
        self.assertEqual(store.asns[asn_id].status, "putaway_done")
        self.assertEqual(store.asns[asn_id].received_weight_kg, 20)
        lots = [lot for lot in store.lots.values() if lot.lot_code == lot_code]
        self.assertEqual(len(lots), 1)
        self.assertEqual(lots[0].weight_kg, 20)
        self.assertEqual(len(store.audit_logs), audit_count)
