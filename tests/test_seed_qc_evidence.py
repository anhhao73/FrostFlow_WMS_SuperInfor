import unittest

from models import FrostFlowStore


class SeedQcEvidenceTest(unittest.TestCase):
    def test_seeded_qc_audit_matches_sample_asn(self):
        store = FrostFlowStore()
        asn = store.asns["ASN03"]
        entries = [
            row for row in store.audit_logs
            if row.target_id == asn.lot_code and row.action == "Kiểm tra QC"
        ]
        self.assertEqual(len(entries), 1)
        self.assertEqual(asn.status, "qc_passed")
        self.assertTrue(asn.req_temp_min <= asn.qc_temp <= asn.req_temp_max)
        self.assertIn(f"{asn.qc_temp}°C", entries[0].detail)

    def test_new_passing_qc_audit_matches_recorded_value(self):
        store = FrostFlowStore()
        qc = next(user for user in store.users.values() if user.role == "qc")
        result = store.perform_qc(qc, "ASN02", 2.3, True)
        asn = result["asn"]
        row = store.audit_logs[0]
        self.assertEqual(result["status"], "qc_passed")
        self.assertEqual(row.target_id, asn["lot_code"])
        self.assertEqual(asn["qc_temp"], 2.3)
        self.assertIn(f'{asn["qc_temp"]}°C', row.detail)
