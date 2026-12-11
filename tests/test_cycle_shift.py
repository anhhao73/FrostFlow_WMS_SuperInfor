from datetime import datetime
from unittest import TestCase

from app import next_cycle_count_shift
from models import FrostFlowStore, WAREHOUSE_TZ


class CycleShiftTest(TestCase):
    def at(self, day, hour, minute=0):
        return datetime(2026, 12, day, hour, minute, tzinfo=WAREHOUSE_TZ)

    def test_vietnam_shift_boundaries(self):
        for start, expected in (
            (self.at(11,5,59), self.at(11,6)),
            (self.at(11,6), self.at(11,14)),
            (self.at(11,13,59), self.at(11,14)),
            (self.at(11,21,59), self.at(11,22)),
            (self.at(11,22), self.at(12,6)),
        ):
            with self.subTest(start=start):
                self.assertEqual(next_cycle_count_shift(start), expected)

    def test_manual_and_scheduled_count_do_not_duplicate_open_lots(self):
        store = FrostFlowStore()
        manager = next(u for u in store.users.values() if u.role == "manager")
        before = {x.lot_id for x in store.cycle_counts.values()}
        manual = store.generate_abc_cycle_count(manager, 2)
        start = self.at(11,14)
        auto = store.generate_shift_cycle_count(start)
        self.assertEqual(len(manual), 2)
        self.assertEqual(len(auto), 5)
        self.assertEqual(len({x.lot_id for x in store.cycle_counts.values()}), len(before)+7)
        self.assertEqual([a["abc_class"] for a in auto], sorted(a["abc_class"] for a in auto))
        self.assertEqual(store.generate_shift_cycle_count(start), [])
        events = [a for a in store.audit_logs if a.action == "Tự tạo kiểm kê đầu ca (FR-INV-05)"]
        self.assertEqual(len(events), 1)
        self.assertEqual(events[0].username, "system")


class CycleShiftLoopTest(TestCase):
    def test_awake_loop_calls_system_shift_once(self):
        from asyncio import CancelledError, run
        from datetime import timedelta
        from unittest.mock import AsyncMock, patch
        from app import _cycle_count_shift_loop

        initial = datetime(2026, 12, 11, 5, 59, 30, tzinfo=WAREHOUSE_TZ)
        exact_start = initial + timedelta(seconds=30)
        with (patch("app.warehouse_now", side_effect=[initial, exact_start]),
              patch("app.asyncio.sleep", new_callable=AsyncMock) as sleep,
              patch("app.store.generate_shift_cycle_count") as generate):
            sleep.side_effect = [None, CancelledError()]
            with self.assertRaises(CancelledError):
                run(_cycle_count_shift_loop())
            generate.assert_called_once_with(exact_start)
            self.assertEqual(sleep.await_args_list[0].args, (30.0,))
            self.assertEqual(sleep.await_args_list[1].args, (8*3600.0,))
