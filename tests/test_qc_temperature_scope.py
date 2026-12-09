import unittest
from copy import deepcopy

from models import FrostFlowStore


class QcTemperatureScopeTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.roles = {u.role: u for u in self.store.users.values()}

    def test_out_of_range_measurement_quarantines_entire_lot(self):
        for temperature in (-0.1, 4.1, 5.0):
            with self.subTest(temperature=temperature):
                s = FrostFlowStore()
                initial_lots = deepcopy(s.lots)
                result = s.perform_qc(self.roles["qc"], "ASN02", temperature, False, "", "cuc_bo", 50, "Rách 50 kg")
                asn = result["asn"]
                self.assertEqual((result["status"], asn["status"]), ("quarantined", "quarantined"))
                self.assertEqual((asn["defect_scope"], asn["defect_weight_kg"], asn["received_weight_kg"]),
                                 ("toan_phan", 450, 450))
                self.assertEqual(asn["qc_temp"], temperature)
                self.assertEqual(asn["defect_type"], "Vượt ngưỡng nhiệt độ")
                self.assertIn("Rách 50 kg", asn["defect_note"])
                self.assertIn("FR-IN-08", s.audit_logs[0].action)
                with self.assertRaises(ValueError):
                    s.suggest_and_reserve_putaway(self.roles["putaway"], "ASN02")
                self.assertEqual(s.lots, initial_lots)
                self.assertEqual(s.reservations, {})

    def test_package_damage_can_remain_partial_at_both_valid_temperature_bounds(self):
        for temperature in (0.0, 4.0):
            with self.subTest(temperature=temperature):
                s = FrostFlowStore()
                result = s.perform_qc(self.roles["qc"], "ASN02", temperature, False, "", "cuc_bo", 50, "Rách 50 kg")
                asn = result["asn"]
                self.assertEqual((result["status"], asn["status"]), ("partial_passed", "qc_passed"))
                self.assertEqual((asn["defect_scope"], asn["defect_weight_kg"], asn["received_weight_kg"]),
                                 ("cuc_bo", 50, 400))
                self.assertIn("FR-IN-07", s.audit_logs[0].action)

    def test_correct_recheck_can_clear_full_temperature_failure(self):
        s = self.store
        s.perform_qc(self.roles["qc"], "ASN02", 5.0, True)
        with self.assertRaises(PermissionError):
            s.decide_quarantine_asn(self.roles["receiver"], "ASN02", "tai_kiem")
        s.decide_quarantine_asn(self.roles["manager"], "ASN02", "tai_kiem")
        result = s.perform_qc(self.roles["qc"], "ASN02", 2.0, True)
        self.assertEqual((result["status"], result["asn"]["received_weight_kg"]), ("qc_passed", 450))
