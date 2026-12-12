import unittest

import test_putaway_hold_retry as fixture


class PutawayDecisionTest(unittest.TestCase):
    def setUp(self):
        helper = fixture.PutawayHoldRetryTest()
        helper.setUp()
        self.s, self.roles, self.asn = helper.store, helper.roles, helper.fixture["id"]
        self.make_received_lot = helper.make_received_lot

    def test_wait_releases_only_this_hold_and_does_not_add_stock(self):
        s, asn, roles = self.s, self.asn, self.roles
        suggest = s.suggest_and_reserve_putaway
        exception = s.handle_putaway_exception
        bid = suggest(roles["putaway"], asn)["reserved"]["bin_id"]
        other = self.make_received_lot()["id"]
        other_bid = suggest(roles["putaway"], other)["reserved"]["bin_id"]
        self.assertNotEqual(bid, other_bid)
        before = (len(s.lots), sum(l.weight_kg for l in s.lots.values()))
        with self.assertRaises(PermissionError):
            exception(roles["putaway"], asn, "cho")
        self.assertIn(bid, s.reservations)
        self.assertEqual(exception(roles["manager"], asn, "cho")["status"], "waiting")
        self.assertNotIn(bid, s.reservations)
        self.assertEqual(s.reservations[other_bid].lot_ref, other)
        self.assertEqual(s.asns[asn].status, "qc_passed")
        self.assertEqual(s.asns[asn].exception_decision, "cho")
        with self.assertRaisesRegex(ValueError, "gợi ý lại"):
            s.confirm_putaway_scan(roles["putaway"], asn, bid)
        self.assertEqual((len(s.lots), sum(l.weight_kg for l in s.lots.values())), before)
        fresh = suggest(roles["putaway"], asn)
        self.assertEqual(s.confirm_putaway_scan(roles["putaway"], asn, fresh["reserved"]["bin_id"])["lot"]["weight_kg"], 50)

    def test_completed_asn_cannot_be_changed_by_stale_decision(self):
        s, asn, roles = self.s, self.asn, self.roles
        bid = s.suggest_and_reserve_putaway(roles["putaway"], asn)["reserved"]["bin_id"]
        s.confirm_putaway_scan(roles["putaway"], asn, bid)
        before = s.asns[asn].status, s.asns[asn].exception_decision, len(s.audit_logs)
        for action in ("tu_choi", "cho", "chuyen_khu"):
            with self.assertRaisesRegex(ValueError, "không hợp lệ để cất hàng"):
                s.handle_putaway_exception(roles["manager"], asn, action)
            self.assertEqual((s.asns[asn].status, s.asns[asn].exception_decision, len(s.audit_logs)), before)

    def test_reject_releases_hold_and_invalid_decision_does_not_mutate(self):
        s, asn, roles = self.s, self.asn, self.roles
        bid = s.suggest_and_reserve_putaway(roles["putaway"], asn)["reserved"]["bin_id"]
        before = (len(s.lots), len(s.audit_logs), s.asns[asn].exception_decision)
        with self.assertRaisesRegex(ValueError, "không hợp lệ"):
            s.handle_putaway_exception(roles["manager"], asn, "incorrect")
        self.assertEqual((len(s.lots), len(s.audit_logs), s.asns[asn].exception_decision), before)
        self.assertEqual(s.handle_putaway_exception(roles["manager"], asn, "tu_choi")["status"], "rejected")
        self.assertNotIn(bid, s.reservations)
        self.assertEqual(len(s.lots), before[0])
