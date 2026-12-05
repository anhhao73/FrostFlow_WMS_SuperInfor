import unittest
from datetime import date, timedelta

from models import FrostFlowStore


class AsnImportTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.receiver = next(u for u in self.store.users.values() if u.role == "receiver")
        sku = next(k for k, s in self.store.skus.items() if s.active)
        self.row = {
            "supplier": "QA fixture", "sku_code": sku, "expected_weight_kg": 20,
            "expected_pallets": 1, "pallet_volume_m3": 1,
            "expiry_date": (date.today() + timedelta(days=45)).isoformat(),
        }

    def test_error_does_not_leave_asn_or_audit(self):
        before = (dict(self.store.asns), list(self.store.audit_logs))
        with self.assertRaisesRegex(ValueError, "Bản ghi dữ liệu 2"):
            self.store.import_asns(self.receiver, [self.row, {**self.row, "expected_weight_kg": 0}])
        self.assertEqual((self.store.asns, self.store.audit_logs), before)

    def test_valid_rows_can_be_imported_and_reprinted(self):
        before = set(self.store.asns)
        self.assertEqual(self.store.import_asns(self.receiver, [self.row, self.row]), 2)
        created = set(self.store.asns) - before
        self.assertEqual(len(created), 2)
        self.assertIn("qr_svg", self.store.reprint_asn_qr(self.receiver, next(iter(created))))


if __name__ == "__main__":
    unittest.main()
