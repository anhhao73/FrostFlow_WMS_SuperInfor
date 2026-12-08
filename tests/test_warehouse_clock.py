"""Regression for business timestamps and the daily scan on a UTC host."""
import asyncio
from datetime import datetime, timedelta, timezone
from io import BytesIO
import unittest
from unittest.mock import AsyncMock, patch

from openpyxl import load_workbook
from PIL import ImageDraw
from starlette.testclient import TestClient

import app as web
from models import FrostFlowStore


class UTCServerClock(datetime):
    @classmethod
    def now(cls, tz=None):
        utc = cls(2026, 12, 8, 17, 0, 3, tzinfo=timezone.utc)
        return utc.astimezone(tz) if tz is not None else utc.replace(tzinfo=None)


class WarehouseClockTest(unittest.TestCase):
    def test_audit_and_new_documents_use_warehouse_day_on_utc_host(self):
        with patch("models.datetime", UTCServerClock):
            store = FrostFlowStore()
            manager = store.users["U02"]
            self.assertEqual(store.audit_logs[0].timestamp, "2026-12-09 00:00:03")
            task = next(iter(store.cycle_counts.values()))
            self.assertEqual(task.created_at, "2026-12-09 00:00")
            order = store.create_outbound_order(manager, {
                "sku_code": "SKU-BO-01", "customer_name": "Kiểm giờ", "requested_weight_kg": 10,
            })
            self.assertEqual(order["created_at"], "2026-12-09 00:00")

    def test_real_excel_and_pdf_exports_keep_same_warehouse_time(self):
        observed = []
        original_text = ImageDraw.ImageDraw.text

        def record_text(draw, xy, content, *args, **kwargs):
            observed.append(content)
            return original_text(draw, xy, content, *args, **kwargs)

        with (
            patch("models.datetime", UTCServerClock),
            patch("app.datetime", UTCServerClock),
            patch.dict("os.environ", {"FROSTFLOW_DEMO_PASSWORD": "FrostFlow-isolated-QA"}),
            patch("app.store", FrostFlowStore()),
            patch.object(ImageDraw.ImageDraw, "text", record_text),
            TestClient(web.app) as client,
        ):
            token = client.post("/api/login", json={"username": "quanly", "password": "FrostFlow-isolated-QA"}).json()["token"]
            headers = {"Authorization": f"Bearer {token}"}
            xlsx = client.get("/api/export?kind=inventory&fmt=xlsx", headers=headers)
            self.assertEqual(xlsx.status_code, 200)
            pdf = client.get("/api/export?kind=inventory&fmt=pdf", headers=headers)
            self.assertEqual(pdf.status_code, 200)
            self.assertTrue(pdf.content.startswith(b"%PDF"))
            with self.subTest(document="Excel"):
                with BytesIO(xlsx.content) as buf:
                    workbook = load_workbook(buf)
                    self.assertIn("2026-12-09 00:00:03", workbook.active["A2"].value)
            with self.subTest(document="PDF"):
                self.assertIn("Xuất theo yêu cầu lúc 00:00:03 09/12/2026", observed)
                self.assertTrue(any("2026-12-09 00:00:03" in text for text in observed))

    def test_daily_scan_logs_failure_and_still_runs_next_day(self):
        midnight_minus_three = UTCServerClock(2026, 12, 8, 16, 59, 57, tzinfo=timezone.utc)
        local = midnight_minus_three.astimezone(web.warehouse_now().tzinfo)
        moments = [local, local + timedelta(seconds=3), local + timedelta(days=1, seconds=3)]
        sleep = AsyncMock(side_effect=[None, None, asyncio.CancelledError()])
        with (
            patch("app.warehouse_now", side_effect=moments),
            patch("app.asyncio.sleep", sleep),
            patch.object(web.store, "run_expiry_scan", side_effect=[RuntimeError("isolated failure"), None]) as scan,
            self.assertLogs("app", level="ERROR") as logs,
            self.assertRaises(asyncio.CancelledError),
        ):
            asyncio.run(web._expiry_scan_loop())
        self.assertEqual(scan.call_count, 2)
        self.assertEqual([call.args[0] for call in sleep.await_args_list], [3.0, 86400.0, 86400.0])
        self.assertIn("FR-INV-03", "\n".join(logs.output))
