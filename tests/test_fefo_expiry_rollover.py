from datetime import datetime
import unittest
from unittest.mock import patch

from models import FrostFlowStore, WAREHOUSE_TZ


class FefoExpiryRolloverTest(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 10, 10, tzinfo=WAREHOUSE_TZ)
        clock = patch("models.warehouse_now", side_effect=lambda: self.now)
        clock.start()
        self.addCleanup(clock.stop)
        self.seed()

    def seed(self):
        self.now = datetime(2026, 12, 10, 10, tzinfo=WAREHOUSE_TZ)
        self.store = FrostFlowStore()
        self.roles = {u.role: u for u in self.store.users.values()}
        self.now = self.now.replace(day=12, hour=23, minute=59, second=59)

    def order(self):
        return self.store.create_outbound_order(self.roles["outbound"], {
            "customer_name": "QA fixture", "sku_code": "SKU-BO-01", "requested_weight_kg": 10,
        })

    def prep_handover(self, order):
        s, o = self.store, self.roles["outbound"]
        s.scan_pick_lot(self.roles["picker"], order["id"], order["assigned_lots"][0]["lot_code"])
        s.pack_order(self.roles["packer"], order["id"])
        s.handover_order(o, order["id"], "Demo driver", "QA signature", 10)
        s.confirm_handover_print(o, order["id"])

    def rollover(self, refreshed=False):
        self.now = self.now.replace(day=13, hour=0, minute=0, second=0)
        if refreshed:
            self.store.run_expiry_scan(None)

    def weights(self):
        return {lot.id: lot.weight_kg for lot in self.store.lots.values()}

    def test_new_fefo_ignores_expired_lot_without_waiting_for_scan(self):
        s = self.store
        stock = self.weights()
        self.assertEqual(self.order()["assigned_lots"][0]["lot_id"], "L04")
        self.rollover()
        self.assertEqual(s.lots["L04"].status, "near_expiry")
        self.assertEqual(self.order()["assigned_lots"][0]["lot_id"], "L01")
        self.assertEqual(self.weights(), stock)
        self.assertEqual(s.lots["L04"].status, "near_expiry")
        s.run_expiry_scan(None)
        self.assertEqual(s.lots["L04"].status, "expired")
        self.assertEqual(self.order()["assigned_lots"][0]["lot_id"], "L01")

    def test_existing_picking_list_does_not_allow_expired_lot_after_midnight(self):
        for refresh in (False, True):
            with self.subTest(expiry_scan_ran=refresh):
                self.seed()
                s = self.store
                order = self.order()
                stock = self.weights()
                self.rollover(refreshed=refresh)
                with self.assertRaisesRegex(ValueError, "FR-INV-07"):
                    s.scan_pick_lot(self.roles["picker"], order["id"], order["assigned_lots"][0]["lot_code"])
                self.assertFalse(s.orders[order["id"]].assigned_lots[0]["picked"])
                self.assertEqual(s.orders[order["id"]].status, "fefo_assigned")
                self.assertEqual(self.weights(), stock)

    def test_expired_signed_printed_order_does_not_deduct_or_notify(self):
        for refresh in (False, True):
            with self.subTest(expiry_scan_ran=refresh):
                self.seed()
                s = self.store
                order = self.order()
                self.prep_handover(order)
                stock = self.weights()
                notices = list(s.notifications_log)
                self.rollover(refreshed=refresh)
                with self.assertRaises(ValueError):
                    s.confirm_shipped(self.roles["outbound"], order["id"])
                self.assertEqual(self.weights(), stock)
                self.assertEqual(s.notifications_log, notices)
                self.assertEqual(s.orders[order["id"]].status, "handed_over")
                self.assertEqual(s.orders[order["id"]].driver_signature, "QA signature")

    def test_printed_expiry_date_is_inclusive_and_valid_shipping_is_once(self):
        s = self.store
        order = self.order()
        self.assertEqual(order["assigned_lots"][0]["lot_id"], "L04")
        self.prep_handover(order)
        prior = len(s.notifications_log)
        for _ in range(2):
            s.confirm_shipped(self.roles["outbound"], order["id"])
        self.assertEqual(s.lots["L04"].weight_kg, 1090)
        self.assertEqual(len(s.notifications_log), prior + 1)
        self.assertEqual(s.orders[order["id"]].status, "shipped")
