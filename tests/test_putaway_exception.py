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

    def test_switch_keeps_old_hold_until_target_is_valid_and_rechecks_temperature(self):
        s, asn, roles = self.s, self.asn, self.roles
        before = sum(l.weight_kg for l in s.lots.values())
        old = s.suggest_and_reserve_putaway(roles["putaway"], asn)["reserved"]["bin_id"]
        original_fill = s.get_zone_fill_pct
        s.get_zone_fill_pct = lambda zid, **kw: 80.0 if zid == "C" else original_fill(zid, **kw)
        for zid, lo, hi in (("D", 8, 12), ("E", 0, 4)):
            s.admin_create_zone(roles["admin"], zid, "QA " + zid, lo, hi)
            s.admin_create_bin(roles["admin"], zid, 1, 1, 1, 2500, 12)
        suggest = s.suggest_and_reserve_putaway(roles["manager"], asn)
        self.assertEqual([a["id"] for a in suggest["alternative_zones"]], ["D"])
        self.assertEqual(suggest["reserved"]["bin_id"], old)
        with self.assertRaises(PermissionError):
            s.handle_putaway_exception(roles["putaway"], asn, "chuyen_khu", "D")
        for invalid in (None, "C", "E"):
            with self.subTest(target=invalid):
                with self.assertRaisesRegex(ValueError, "không phù hợp"):
                    s.handle_putaway_exception(roles["manager"], asn, "chuyen_khu", invalid)
        s.bins["D1-T1-01"].status = "quarantine"
        res = s.handle_putaway_exception(roles["manager"], asn, "chuyen_khu", "D")
        self.assertEqual(res["status"], "no_space")
        self.assertIn(old, s.reservations)
        s.bins["D1-T1-01"].status = "available"
        res = s.handle_putaway_exception(roles["manager"], asn, "chuyen_khu", "D")
        self.assertEqual(res["reserved"]["bin_id"], "D1-T1-01")
        self.assertNotIn(old, s.reservations)
        self.assertEqual(sum(l.weight_kg for l in s.lots.values()), before)
        with self.assertRaisesRegex(ValueError, "Sai vị trí gợi ý"):
            s.confirm_putaway_scan(roles["putaway"], asn, old)
        s.simulate_zone_temp(roles["admin"], "D", 13)
        with self.assertRaisesRegex(ValueError, "không phù hợp"):
            s.confirm_putaway_scan(roles["putaway"], asn, "D1-T1-01")
        s.simulate_zone_temp(roles["admin"], "D", 10)
        self.assertEqual(s.confirm_putaway_scan(roles["putaway"], asn, "D1-T1-01")["lot"]["weight_kg"], 50)

    def test_zone_creation_is_admin_only_and_validates_before_changing_state(self):
        s, roles = self.s, self.roles
        before = (set(s.zones), len(s.audit_logs))
        with self.assertRaises(PermissionError):
            s.admin_create_zone(roles["manager"], "D", "Mát dự phòng", 8, 12)
        for args in (("A", "Trùng khu", 8, 12), ("DE", "Sai mã", 8, 12),
                     ("D", "Sai nhiệt", 12, 8), ("D", "Thiếu nhiệt", float("nan"), 12)):
            with self.subTest(args=args):
                with self.assertRaises(ValueError):
                    s.admin_create_zone(roles["admin"], *args)
        self.assertEqual((set(s.zones), len(s.audit_logs)), before)
        z = s.admin_create_zone(roles["admin"], "d", "Mát dự phòng", 8, 12)
        self.assertEqual((z["id"], z["current_temp"]), ("D", 10))
        b = s.admin_create_bin(roles["admin"], "D", 1, 1, 1, 100, 10)
        self.assertEqual((b["id"], b["qr_code"]), ("D1-T1-01", "QR-BIN-D1-T1-01"))
        self.assertEqual(s.audit_logs[0].user_id, roles["admin"].id)
