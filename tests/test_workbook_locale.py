"""Validate workbook cells, metadata and export audit with isolated fixtures."""
from datetime import timedelta
from io import BytesIO
import unittest
from unittest.mock import patch

from openpyxl import load_workbook
from starlette.testclient import TestClient
from app import app
from models import CycleCountTask, DisposalRequest, FrostFlowStore, warehouse_now


class WorkbookLocaleTest(unittest.TestCase):
    def test_real_exports_in_five_languages_with_typed_numbers(self):
        with patch.dict("os.environ", {"FROSTFLOW_DEMO_PASSWORD": "FrostFlow-isolated-QA"}):
            store = FrostFlowStore()
        manager = store.users["U02"]
        lot = next(item for item in store.lots.values() if item.lot_code.endswith("-01"))
        lot.inbound_date = (warehouse_now().date() - timedelta(days=120)).isoformat()
        lot.status = "quarantined"
        snapshot = store.search_inventory()
        kg_total = sum(item["weight_kg"] for item in snapshot)
        for code, measured in [("QA-COUNT-ZERO", 0.0), ("QA-COUNT-BLANK", None)]:
            store.cycle_counts[code] = CycleCountTask(
                code, lot.bin_id, lot.sku_code, lot.id, lot.lot_code, "A", 1250.0, measured,
            )
        sample_reason = "Ghi chú nguyên gốc: 검수 / 棚卸し"
        store.disposals["QA-DISPOSAL"] = DisposalRequest(
            "QA-DISPOSAL", lot.id, lot.lot_code, lot.sku_code, "Tên hàng gốc",
            lot.bin_id, 33.25, lot.inbound_date, lot.expiry_date, sample_reason, "Demo",
        )
        customer = "Khách thử 김 海"
        o = store.create_outbound_order(manager, {
            "sku_code": "SKU-BO-01", "customer_name": customer, "requested_weight_kg": 10,
        })
        for line in o["assigned_lots"]:
            store.scan_pick_lot(manager, o["id"], line["lot_code"])
        store.pack_order(manager, o["id"])
        record = store.handover_order(manager, o["id"], "Tài xế 山田", "Chữ ký gốc", 10)
        expected = {
            "vi": ("Tồn kho", "Tồn (kg)", "Thời gian xuất", "Đang cách ly", "Đã bàn giao"),
            "en": ("Inventory", "Stock (kg)", "Exported at", "Quarantined", "Handed over"),
            "ko": ("재고", "재고 (kg)", "내보낸 시각", "격리 중", "인계 완료"),
            "ja": ("在庫", "在庫（kg）", "出力日時", "隔離中", "引渡し済み"),
            "zh-Hans": ("库存", "库存（kg）", "导出时间", "隔离中", "已交接"),
        }
        specimens = set()
        with patch("app.store", store), TestClient(app) as client:
            login = client.post("/api/login", json={"username": "quanly", "password": "FrostFlow-isolated-QA"})
            self.assertEqual(login.status_code, 200)
            h = {"Authorization": "Bearer " + login.json()["token"]}
            audit_count = len(store.audit_logs)

            def download(kind, locale, **params):
                response = client.get("/api/export", headers=h, params={
                    "kind": kind, "lang": locale, "fmt": "xlsx", **params,
                })
                self.assertEqual(response.status_code, 200, response.text[:180])
                return load_workbook(BytesIO(response.content)).active

            for language, (sheet, stock, timestamp, quarantine, signed) in expected.items():
                inv = download("inventory", language)
                self.assertEqual(inv.title, sheet)
                self.assertEqual(inv["D4"].value, stock)
                self.assertTrue(inv["A2"].value.startswith(timestamp + ": "))
                self.assertIn(manager.full_name, inv["B2"].value)
                specimens.add(inv["A1"].value)
                rows = list(inv.iter_rows(min_row=5))
                self.assertEqual(len(rows), len(snapshot))
                self.assertTrue(all(r[0].data_type == "s" and r[3].data_type == r[4].data_type == "n" for r in rows))
                self.assertAlmostEqual(sum(r[3].value for r in rows), kg_total)
                first = next(r for r in rows if r[0].value == lot.lot_code)
                self.assertEqual((first[2].value, first[3].value, first[4].value, first[7].value),
                                 (lot.bin_id, 1250, 6.2, quarantine))
                aging = download("aging", language, days=110)
                self.assertIn("110", aging["A1"].value)
                original = next(r for r in aging.iter_rows(min_row=5) if r[2].value == lot.lot_code)
                self.assertEqual((original[0].value, original[5].value, original[6].value),
                                 (lot.sku_code, 120, 1250))
                self.assertEqual(original[5].data_type, "n")
                cyc = download("cycle_count", language)
                counts = {r[0].value: r for r in cyc.iter_rows(min_row=5)}
                self.assertEqual((counts["QA-COUNT-ZERO"][5].value, counts["QA-COUNT-ZERO"][5].data_type), (0, "n"))
                self.assertIsNone(counts["QA-COUNT-BLANK"][5].value)
                self.assertEqual(counts["QA-COUNT-ZERO"][4].value, 1250)
                disposal = download("disposal", language, id="QA-DISPOSAL")
                self.assertEqual((disposal["E5"].value, disposal["G5"].value), (33.25, sample_reason))
                shipping = download("shipping_label", language, id=o["id"])
                self.assertEqual((shipping["B5"].value, shipping["C5"].value, shipping["E5"].value, shipping["G5"].value),
                                 (record["tracking_code"], customer, 10, signed))
                self.assertEqual(shipping["E5"].data_type, "n")
                handover = download("handover", language, id=o["id"])
                self.assertEqual(tuple(cell.value for cell in handover[5]),
                                 (record["tracking_code"], customer, 10, 10, "Tài xế 山田", "Chữ ký gốc"))
                self.assertTrue(all(handover[cell].data_type == "n" for cell in ("C5", "D5")))
            self.assertEqual(len(specimens), 5)
            self.assertEqual(len(store.audit_logs) - audit_count, 30)
            self.assertEqual(download("inventory", "unsupported").title, "Tồn kho")
