import unittest
from datetime import timedelta
from unittest.mock import patch

from models import FrostFlowStore, warehouse_now


class PutawayHoldRetryTest(unittest.TestCase):
    def setUp(self):
        self.store = FrostFlowStore()
        self.roles = {u.role: u for u in self.store.users.values()}
        self.now = warehouse_now()
        self.fixture = self.make_received_lot()

    def make_received_lot(self):
        s = self.store
        asn = s.create_asn(self.roles["receiver"], {
            "sku_code": "SKU-TAO-08", "supplier": "QA", "expected_weight_kg": 50,
            "expected_pallets": 1, "pallet_volume_m3": .5,
            "expiry_date": (self.now.date() + timedelta(days=30)).isoformat(),
        })
        s.match_asn_receiving(self.roles["receiver"], asn["id"], 50, "SKU-TAO-08")
        s.perform_qc(self.roles["qc"], asn["id"], 10, True)
        return asn

    def suggest(self, fixture=None):
        return self.store.suggest_and_reserve_putaway(
            self.roles["putaway"], (fixture or self.fixture)["id"],
        )

    def test_retry_keeps_original_bin_and_deadline_then_confirms_once(self):
        s = self.store
        second = self.make_received_lot()
        with patch("models.warehouse_now", return_value=self.now):
            first = self.suggest()
        bid = first["reserved"]["bin_id"]
        lots_before = len(s.lots)
        with patch("models.warehouse_now", return_value=self.now + timedelta(minutes=19)):
            retry = self.suggest()
            self.assertEqual(retry["reserved"], first["reserved"])
            self.assertEqual(retry["suggestions"][0]["bin_id"], bid)
            self.assertEqual(sum(r.lot_ref == self.fixture["id"] for r in s.reservations.values()), 1)
            other_bin = self.suggest(second)["reserved"]["bin_id"]
            self.assertNotEqual(other_bin, bid)
            with self.assertRaisesRegex(ValueError, "Sai vị trí gợi ý"):
                s.confirm_putaway_scan(self.roles["putaway"], self.fixture["id"], other_bin)
            self.assertEqual(len(s.lots), lots_before)
            self.assertEqual(s.asns[self.fixture["id"]].status, "qc_passed")
            lot = s.confirm_putaway_scan(self.roles["putaway"], self.fixture["id"], bid)["lot"]
            self.assertEqual((lot["bin_id"], lot["weight_kg"]), (bid, 50))
            with self.assertRaises(ValueError):
                s.confirm_putaway_scan(self.roles["putaway"], self.fixture["id"], bid)
            self.assertEqual(len(s.lots), lots_before + 1)

    def test_exact_expiry_releases_hold_and_retry_after_expiry_starts_new_window(self):
        s = self.store
        with patch("models.warehouse_now", return_value=self.now):
            first = self.suggest()["reserved"]
        with patch("models.warehouse_now", return_value=self.now + timedelta(minutes=20)):
            with self.assertRaisesRegex(ValueError, "đã hết hạn"):
                s.confirm_putaway_scan(self.roles["putaway"], self.fixture["id"], first["bin_id"])
            self.assertNotIn(first["bin_id"], s.reservations)
            new = self.suggest()["reserved"]
            self.assertNotEqual(first["expires_at"], new["expires_at"])
            s.release_reservation(self.roles["putaway"], new["bin_id"])
            self.assertNotIn(new["bin_id"], s.reservations)
