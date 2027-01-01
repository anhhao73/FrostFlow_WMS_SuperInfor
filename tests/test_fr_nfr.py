"""Nghiệm thu theo mã FR/NFR. Mô tả từng mã và cách thử bằng tay: docs/FR_NFR.md.

Chạy một mã:  python -m pytest tests/test_fr_nfr.py -v -k FR_IN_09
NFR_OUT_02, NFR_MIS_07 và NFR_MIS_09 cần trình duyệt: tests/test_fr_nfr_ui.cjs.
Các mốc thời gian đo phần máy chủ trên máy đang chạy, không gồm mạng.
"""
import os

os.environ.setdefault("FROSTFLOW_DEMO_PASSWORD", "FrostFlow-isolated-QA")

from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from datetime import datetime, timedelta
from io import BytesIO
from pathlib import Path
import re
from time import perf_counter
import unittest
from unittest.mock import patch

from openpyxl import load_workbook
from pypdf import PasswordType, PdfReader
from pypdf.constants import UserAccessPermissions
from starlette.testclient import TestClient

import app as web
from models import FrostFlowStore, WAREHOUSE_TZ, warehouse_now

PASSWORD = os.environ["FROSTFLOW_DEMO_PASSWORD"]
USERNAME = dict(admin="admin", manager="quanly", receiver="nhanhang", qc="qc", putaway="cathang", picker="layhang",
                packer="donggoi", outbound="xuatkho", auditor="kiemke", accountant="ketoan", director="giamdoc")
BEEF, MILK, APPLE, SPICE = "SKU-BO-01", "SKU-SUA-05", "SKU-TAO-08", "SKU-MAM-11"


def day(offset):
    return (warehouse_now().date() + timedelta(days=offset)).isoformat()


class Acceptance(unittest.TestCase):
    def setUp(self):
        previous = web.store
        self.addCleanup(setattr, web, "store", previous)
        self.s = web.store = FrostFlowStore()
        self.s.public_base_url = "http://testserver"
        self.http = TestClient(web.app)
        self.tokens = {}

    # --- helpers ---------------------------------------------------------
    def auth(self, role):
        if role not in self.tokens:
            r = self.http.post("/api/login", json={"username": USERNAME[role], "password": PASSWORD})
            self.assertEqual(r.status_code, 200)
            self.tokens[role] = r.json()["token"]
        return {"Authorization": f"Bearer {self.tokens[role]}"}

    def post(self, role, path, expect=200, /, **body):
        r = self.http.post("/api/" + path, json=body, headers=self.auth(role))
        self.assertEqual(r.status_code, expect, r.text)
        return r.json()

    def get(self, role, path, expect=200):
        r = self.http.get("/api/" + path, headers=self.auth(role))
        self.assertEqual(r.status_code, expect, r.text[:300])
        return r

    def snap(self, role="manager"):
        return self.get(role, "dashboard").json()

    def timed(self, call, limit):
        start = perf_counter()
        result = call()
        elapsed = perf_counter() - start
        print(f"\n  {self._testMethodName}: {elapsed * 1000:.1f} ms (giới hạn {limit} s)")
        self.assertLess(elapsed, limit)
        return result

    def asn(self, sku=BEEF, kg=100, expect=200, **extra):
        body = dict(supplier="QA", sku_code=sku, expected_weight_kg=kg, expected_pallets=1,
                    pallet_volume_m3=0.5, expiry_date=day(60)) | extra
        return self.post("receiver", "asn/create", expect, **body).get("asn")

    def matched(self, sku=BEEF, kg=100):
        a = self.asn(sku, kg)
        self.post("receiver", "asn/match", asn_ref=a["lot_code"], actual_weight=kg, actual_sku=sku)
        return a

    def qc(self, a, temp, expect=200, **extra):
        return self.post("qc", "asn/qc", expect, asn_id=a["id"], core_temp=temp, **extra)

    def passed(self, sku=BEEF, kg=100):
        a = self.matched(sku, kg)
        self.qc(a, (a["req_temp_min"] + a["req_temp_max"]) / 2)
        return a

    def order(self, kg=10, sku=BEEF, expect=200):
        return self.post("outbound", "order/create", expect, customer_name="QA", customer_contact="qa@example.vn",
                         sku_code=sku, requested_weight_kg=kg).get("order")

    def packed(self, kg=10):
        o = self.order(kg)
        for line in o["assigned_lots"]:
            self.post("picker", "order/pick", order_id=o["id"], scanned_lot=line["lot_code"])
        return self.post("packer", "order/pack", order_id=o["id"])["order"]

    def printed(self, kg=10):
        o = self.packed(kg)
        self.post("outbound", "order/handover", order_id=o["id"], driver_name="Tài xế", signature="Ký", actual_kg=kg)
        self.post("outbound", "order/handover/confirm-print", order_id=o["id"])
        return o

    def many_lots(self, count):
        base = self.s.lots["L01"]
        for i in range(count):
            self.s.lots[f"X{i}"] = replace(base, id=f"X{i}", lot_code=f"LOT-X-{i:05d}", weight_kg=1, volume_m3=0.001)

    # --- Nhập hàng ---------------------------------------------------------
    def test_FR_IN_01(self):
        a = self.asn(pallet_length_cm=100, pallet_width_cm=100, pallet_height_cm=50, expected_pallets=2)
        self.assertEqual((a["pallet_volume_m3"], a["req_temp_min"], a["req_temp_max"]), (1.0, -25, -18))
        csv = f"supplier,sku_code,expected_weight_kg,expected_pallets,pallet_volume_m3,expiry_date\nNCC,{BEEF},50,1,0.3,{day(30)}\n"
        r = self.http.post("/api/asn/import", files={"file": ("asn.csv", csv)}, headers=self.auth("receiver"))
        self.assertEqual(r.json(), {"status": "ok", "imported": 1})

    def test_FR_IN_02(self):
        a = self.asn()
        self.assertRegex(a["lot_code"], r"^LOT-\d{4}-[0-9A-F]{4}$")
        self.assertIn("<svg", a["qr_svg"])
        self.assertIn(a["lot_code"], a["qr_url"])
        self.assertEqual(self.post("receiver", "asn/reprint", asn_id=a["id"])["reprint_count"], 1)

    def test_FR_IN_03(self):
        a = self.asn()
        for code in (a["lot_code"], a["asn_code"], a["qr_url"]):
            self.assertEqual(self.post("receiver", "asn/scan", asn_ref=code)["lot_code"], a["lot_code"])
        self.post("receiver", "asn/scan", 400, asn_ref="SAI-MA")

    def test_FR_IN_04(self):
        a = self.asn(kg=100)
        r = self.post("receiver", "asn/match", asn_ref=a["lot_code"], actual_weight=95)["asn"]
        self.assertEqual(r["status"], "discrepancy_wait_qc")
        self.assertIn("95", r["discrepancy_note"])
        b = self.asn()
        self.post("receiver", "asn/match", 400, asn_ref=b["lot_code"], actual_weight=100, actual_sku=MILK)
        self.assertEqual(self.s.asns[b["id"]].status, "rejected")

    def test_FR_IN_05(self):
        a = self.matched()
        self.qc(a, -20.5)
        self.assertEqual(self.s.asns[a["id"]].qc_temp, -20.5)

    def test_FR_IN_06(self):
        for temp, result in ((-25, "Đạt"), (-18, "Đạt"), (-17.9, "Không đạt"), (-25.1, "Không đạt")):
            with self.subTest(temp=temp):
                self.assertEqual(self.qc(self.matched(), temp)["asn"]["qc_result"], result)

    def test_FR_IN_07(self):
        r = self.qc(self.matched(kg=100), -20, packaging_ok=False, defect_type="Rách thùng", defect_scope="cuc_bo",
                    defect_weight_kg=10, defect_note="Ướt đáy")["asn"]
        self.assertEqual((r["defect_type"], r["defect_weight_kg"], r["received_weight_kg"]), ("Rách thùng", 10, 90))
        self.assertIn("Ướt đáy", r["defect_note"])
        bad = self.s.asns[r["id"] + "-LOI"]                         # phần lỗi thành lô riêng, vào cách ly
        self.assertEqual((bad.status, bad.received_weight_kg, bad.pallet_volume_m3), ("quarantined", 10, 0.05))
        self.assertEqual(r["pallet_volume_m3"], 0.45)

    def test_FR_IN_08(self):
        a = self.matched()
        self.assertEqual(self.qc(a, 5)["status"], "quarantined")
        self.post("putaway", "putaway/suggest", 400, asn_id=a["id"])

    def test_FR_IN_09(self):
        ids = lambda kg, vol, sku=BEEF: {b["id"] for b in self.s.filter_valid_bins(sku, kg, vol)["valid_bins"]}
        ok = ids(100, 0.5)
        self.assertTrue(ok)
        self.assertEqual({b[0] for b in ok}, {"A"})          # đúng vùng nhiệt
        self.assertNotIn("A2-T2-02", ok)                      # ô cách ly
        self.assertNotIn("A1-T1-01", ids(700, 0.5))           # đang chứa 1.900/2.500 kg
        self.assertNotIn("A1-T1-01", ids(1, 3))               # đang chứa 9,2/12 m³
        self.assertNotIn("C1-T2-01", ids(10, 0.1, SPICE))     # kề ô đang có rau

    def test_FR_IN_10(self):
        a = self.passed()
        self.post("manager", "mis/weights", 400, balance=50, door=50, level_weight=50, same_group=0)
        for key in ("balance", "door", "level_weight", "same_group"):
            weights = dict.fromkeys(("balance", "door", "level_weight", "same_group"), 0) | {key: 100}
            self.post("manager", "mis/weights", **weights)
            rows = self.post("putaway", "putaway/suggest", asn_id=a["id"], reserve=False)["suggestions"]
            self.assertEqual([r["total_score"] for r in rows], [r["breakdown"][key] for r in rows])
            self.assertEqual([r["total_score"] for r in rows], sorted((r["total_score"] for r in rows), reverse=True))

    def test_FR_IN_11(self):
        now = datetime.now(WAREHOUSE_TZ)
        a, b = self.passed(), self.passed()
        with patch("models.warehouse_now", side_effect=lambda: now):
            held = self.post("putaway", "putaway/suggest", asn_id=a["id"])["reserved"]["bin_id"]
            self.assertEqual(self.s.get_bin_metrics(held)["status"], "reserved")
            other = self.post("putaway", "putaway/suggest", asn_id=b["id"])
            self.assertNotIn(held, [x["bin_id"] for x in other["suggestions"]])
            self.post("putaway", "putaway/release", bin_id=other["reserved"]["bin_id"])
            self.assertNotIn(other["reserved"]["bin_id"], self.s.reservations)
            now += timedelta(minutes=20)
            self.post("putaway", "putaway/confirm", 400, asn_id=a["id"], scanned_bin=held)
            self.assertNotIn(held, self.s.reservations)

    def test_FR_IN_12(self):
        a = self.passed()
        rows = self.post("putaway", "putaway/suggest", asn_id=a["id"])
        held = rows["reserved"]["bin_id"]
        wrong = next(b for b in self.s.bins if b[0] == "A" and b != held and b != "A2-T2-02")
        self.assertIn("vùng nhiệt", self.post("putaway", "putaway/confirm", 400, asn_id=a["id"], scanned_bin="C1-T1-01")["message"])
        self.assertIn("Sai vị trí", self.post("putaway", "putaway/confirm", 400, asn_id=a["id"], scanned_bin=wrong)["message"])
        self.assertEqual(self.post("putaway", "putaway/confirm", asn_id=a["id"], scanned_bin="QR-BIN-" + held)["lot"]["bin_id"], held)

    def test_FR_IN_13(self):
        a = self.passed()
        for b in self.s.bins.values():
            if b.zone_id == "A":
                b.max_weight_kg = max(1, self.s.get_bin_metrics(b.id)["used_weight_kg"])
        self.assertEqual(self.post("putaway", "putaway/suggest", asn_id=a["id"])["status"], "no_space")
        self.assertEqual(self.post("manager", "putaway/exception", asn_id=a["id"], decision="cho")["status"], "waiting")
        self.assertEqual(self.post("manager", "putaway/exception", asn_id=a["id"], decision="tu_choi")["status"], "rejected")

    def test_NFR_IN_01(self):
        a = self.passed()
        self.auth("putaway")
        self.timed(lambda: self.post("putaway", "putaway/suggest", asn_id=a["id"]), 3)

    def test_NFR_IN_02(self):
        a = self.asn()
        self.timed(lambda: self.post("receiver", "asn/scan", asn_ref=a["lot_code"]), 2)

    def test_NFR_IN_03(self):
        for row in (3, 4, 5):
            for level in (1, 2):
                for col in (1, 2):
                    self.post("admin", "admin/bin-create", zone_id="A", row_num=row, level_num=level, col_num=col,
                              max_weight_kg=2500, max_volume_m3=12)
        asns = [self.passed()["id"] for _ in range(10)]
        for i in range(10):
            self.s.admin_manage_user(self.s.users["U01"], dict(username=f"cat{i}", full_name=f"Cất {i}", role="putaway", password=PASSWORD))
        tokens = [self.s.login(f"cat{i}", PASSWORD).token for i in range(10)]

        def suggest(job):
            token, asn_id = job
            return TestClient(web.app).post("/api/putaway/suggest", json={"asn_id": asn_id},
                                           headers={"Authorization": "Bearer " + token}).json()["reserved"]["bin_id"]
        with ThreadPoolExecutor(10) as pool:
            bins = list(pool.map(suggest, zip(tokens, asns)))
        self.assertEqual(len(set(bins)), 10)

    def test_NFR_IN_04(self):
        self.asn(expect=400, expiry_date=day(-1))
        self.asn(expect=400, kg=0)
        self.assertTrue(self.asn(expiry_date=day(0)))
        self.qc(self.matched(), 51, 400)

    def test_NFR_IN_05(self):
        a = self.matched()
        for role in set(USERNAME) - {"qc"}:
            self.post(role, "asn/qc", 403, asn_id=a["id"], core_temp=-20)
        self.qc(a, 5)
        for role in set(USERNAME) - {"manager"}:
            self.post(role, "asn/quarantine-decide", 403, asn_id=a["id"], decision="tai_kiem")
            self.post(role, "putaway/exception", 403, asn_id=a["id"], decision="cho")
        self.post("manager", "asn/quarantine-decide", asn_id=a["id"], decision="tai_kiem")

    def test_NFR_IN_06(self):
        checked = 0
        for sku in self.s.skus.values():
            for kg, vol in ((10, 0.1), (600, 3), (1500, 7), (2500, 12)):
                for m in self.s.filter_valid_bins(sku.sku_code, kg, vol)["valid_bins"]:
                    b, z = self.s.bins[m["id"]], self.s.zones[m["zone_id"]]
                    self.assertTrue(sku.temp_min <= z.temp_min <= z.temp_max <= sku.temp_max)
                    self.assertLessEqual(m["used_weight_kg"] + kg, b.max_weight_kg)
                    self.assertLessEqual(m["used_volume_m3"] + vol, b.max_volume_m3)
                    self.assertNotEqual(b.status, "quarantine")
                    near = {self.s.skus[l.sku_code].food_group for l in self.s.lots.values()
                            if l.bin_id in [b.id, *b.adjacent_ids] and l.weight_kg > 0}
                    self.assertFalse(near & self.s.incompatibility_matrix[sku.food_group])
                    checked += 1
        self.assertGreater(checked, 50)

    # --- Tồn kho -----------------------------------------------------------
    SKU = dict(sku_code="SKU-QA", name="Hàng thử", food_group="thit_song", temp_min=-25, temp_max=-18,
               shelf_life_days=90, near_expiry_days=9, safety_stock_kg=123)

    def test_FR_INV_01(self):
        self.post("manager", "sku/upsert", **self.SKU)
        self.post("manager", "sku/upsert", **self.SKU | {"name": "Tên mới"})
        self.assertFalse(self.post("manager", "sku/toggle", sku_code="SKU-QA")["sku"]["active"])
        self.assertEqual(self.s.skus["SKU-QA"].name, "Tên mới")     # vẫn còn trong danh mục
        self.asn("SKU-QA", expect=400)
        self.assertEqual(self.post("manager", "lot/update", lot_id="L03", expiry_date=day(40), supplier="NCC mới")["lot"]["supplier"], "NCC mới")
        self.post("manager", "lot/allocation", lot_id="L03", disabled=True)
        self.order(10, "SKU-CA-10", 400)
        self.assertEqual(self.s.lots["L03"].weight_kg, 1450)

    def test_FR_INV_02(self):
        self.post("manager", "sku/upsert", **self.SKU)
        self.assertEqual(self.s.skus["SKU-QA"].safety_stock_kg, 123)
        self.post("manager", "sku/upsert", 400, **self.SKU | {"safety_stock_kg": 0})

    def test_FR_INV_03(self):
        lot = self.s.lots["L03"]                                    # ngưỡng cận hạn của SKU là 7 ngày
        for days, status in ((8, "normal"), (7, "near_expiry"), (0, "near_expiry"), (-1, "expired")):
            lot.expiry_date = day(days)
            self.post("manager", "inventory/expiry-scan")
            self.assertEqual(lot.status, status, days)
        noon = datetime(2027, 1, 2, 12, tzinfo=WAREHOUSE_TZ)
        self.assertEqual(web.next_expiry_scan(noon), datetime(2027, 1, 3, tzinfo=WAREHOUSE_TZ))

    def test_FR_INV_04(self):
        a = self.passed(kg=100)
        held = self.post("putaway", "putaway/suggest", asn_id=a["id"])["reserved"]["bin_id"]
        before = self.s.get_bin_metrics(held)["used_weight_kg"]
        self.post("putaway", "putaway/confirm", asn_id=a["id"], scanned_bin=held)
        self.assertEqual(self.s.get_bin_metrics(held)["used_weight_kg"], before + 100)
        o = self.printed(1100)                                      # xuất hết lô L04
        self.post("outbound", "order/ship", order_id=o["id"])
        self.assertEqual(self.s.lots["L04"].weight_kg, 0)
        if held != "A1-T2-01":
            self.assertEqual(self.s.bins["A1-T2-01"].status, "available")

    def test_FR_INV_05(self):
        self.post("manager", "sku/upsert", **self.SKU | {"outbound_freq": 9})
        self.assertEqual(self.s.skus["SKU-QA"].abc_class, "C")
        self.post("manager", "sku/upsert", **self.SKU | {"outbound_freq": 29})
        self.post("manager", "sku/upsert", **self.SKU)              # lưu lại không làm mất tần suất
        self.assertEqual((self.s.skus["SKU-QA"].abc_class, self.s.skus["SKU-QA"].outbound_freq), ("B", 29))
        beef = self.s.skus[BEEF].outbound_freq
        self.post("outbound", "order/ship", order_id=self.printed(1)["id"])
        self.assertEqual(self.s.skus[BEEF].outbound_freq, beef + 1)
        self.s.cycle_counts.clear()
        classes = [t["abc_class"] for t in self.post("manager", "cycle/generate")["tasks"]]
        self.assertEqual(classes, sorted(classes))
        self.assertEqual(classes[0], "A")
        at = lambda h: datetime(2027, 1, 2, h, 30, tzinfo=WAREHOUSE_TZ)
        self.assertEqual([web.next_cycle_count_shift(at(h)).hour for h in (5, 6, 14, 22)], [6, 14, 22, 6])
        self.assertTrue(self.s.generate_shift_cycle_count(at(6)))
        self.assertEqual(self.s.generate_shift_cycle_count(at(6)), [])
        self.s.cycle_counts.clear()                                 # mọi lô đếm cùng lúc 2 ngày trước: nhóm A quá kỳ nhất
        ago = lambda days: (warehouse_now() - timedelta(days=days)).strftime("%Y-%m-%d %H:%M")
        for lot in self.s.lots.values():
            lot.last_counted_at = ago(2)
        self.assertEqual(self.post("manager", "cycle/generate")["tasks"][0]["abc_class"], "A")
        self.s.cycle_counts.clear()
        self.s.lots["L16"].last_counted_at = ago(30)                # nhóm C quá kỳ lâu hơn vẫn tới lượt
        self.assertEqual(self.post("manager", "cycle/generate")["tasks"][0]["lot_id"], "L16")

    def test_FR_INV_06(self):
        sku = self.s.skus["SKU-CA-10"]                              # tồn khả dụng 1.450 kg
        for limit, alert in ((1449, False), (1450, True), (1451, True)):
            sku.safety_stock_kg = limit
            self.assertEqual(any(a["id"] == "SAFETY-SKU-CA-10" for a in self.snap()["alerts"]), alert, limit)

    def test_FR_INV_07(self):
        o = self.order()
        r = self.post("picker", "order/pick", 400, order_id=o["id"], scanned_lot=self.s.lots["L01"].lot_code)
        self.assertIn("SAI LÔ FEFO", r["message"])
        self.assertFalse(self.s.orders[o["id"]].assigned_lots[0]["picked"])

    def test_FR_INV_08(self):
        self.post("manager", "bin/quarantine", bin_id="A1-T2-01", reason="Lệch nhiệt")
        self.assertNotIn("A1-T2-01", [b["id"] for b in self.s.filter_valid_bins(BEEF, 1, 0.1)["valid_bins"]])
        self.assertEqual(self.order()["assigned_lots"][0]["lot_id"], "L01")    # bỏ qua L04 đang cách ly
        target = self.s.filter_valid_bins(BEEF, 100, 0.5)["valid_bins"][0]["id"]
        self.post("manager", "transfer/create", lot_id="L04", to_bin=target, weight_kg=100)
        self.post("manager", "disposal/create", lot_id="L04", reason="Hư hỏng nhiệt độ")

    def test_FR_INV_09(self):
        self.post("putaway", "transfer/create", 403, lot_id="L04", to_bin="A2-T2-01")
        self.post("manager", "transfer/create", 400, lot_id="L04", to_bin="C1-T1-01")
        t = self.post("manager", "transfer/create", lot_id="L04", to_bin="A2-T2-01")["transfer"]
        self.assertEqual(self.s.lots["L04"].bin_id, "A1-T2-01")
        self.post("putaway", "transfer/complete", 400, transfer_id=t["id"], scan_from="A1-T2-01", scan_to="A1-T2-02")
        self.post("putaway", "transfer/complete", transfer_id=t["id"], scan_from="A1-T2-01", scan_to="A2-T2-01")
        self.assertEqual(self.s.get_bin_metrics("A1-T2-01")["used_weight_kg"], 0)
        self.assertEqual(self.s.get_bin_metrics("A2-T2-01")["used_weight_kg"], 1100)

    def count(self, factor=1.01):
        t = next(t for t in self.s.cycle_counts.values() if t.status == "pending")
        kg = round(t.system_weight_kg * factor, 1)
        return t, kg, dict(task_id=t.id, scanned_bin=t.bin_id, actual_weight=kg)

    def test_FR_INV_10(self):
        t, kg, body = self.count()
        self.post("auditor", "cycle/submit", 400, **body | {"scanned_bin": "C2-T2-02"})
        self.assertEqual(self.post("auditor", "cycle/submit", **body)["task"]["status"], "pending_approval")
        self.assertEqual(self.s.lots[t.lot_id].weight_kg, t.system_weight_kg)
        self.post("auditor", "cycle/approve", 403, task_id=t.id, approve=True)
        self.post("manager", "cycle/approve", task_id=t.id, approve=True)
        self.assertEqual(self.s.lots[t.lot_id].weight_kg, kg)
        self.post("auditor", "cycle/submit", 400, **self.count(0.5)[2])       # lệch trên 10% phải có lý do

    def test_FR_INV_11(self):
        rows = self.snap()["low_fill_consolidation"]
        self.assertTrue(rows)
        low = {b.id for b in self.s.bins.values() if b.status != "quarantine" and 0 < self.s.get_bin_metrics(b.id)["fill_pct"] < 30}
        self.assertEqual({r["from_bin"] for r in rows}, low)        # đủ mọi ô dưới 30%
        self.s.bins["A1-T1-01"].max_weight_kg = 2000                # 95%: phải gợi ý chuyển sang ô hợp lệ
        moves = rows + self.snap()["rebalance"]
        self.assertTrue([m for m in moves if m["from_bin"] == "A1-T1-01"])
        for m in moves:
            if m["to_bin"]:
                lot = self.s.lots[m["lot_id"]]
                self.assertIn(m["to_bin"], [b["id"] for b in self.s.filter_valid_bins(lot.sku_code, lot.weight_kg, lot.volume_m3)["valid_bins"]])

    def test_FR_INV_12(self):
        for lot, days in (("L01", -90), ("L03", -91)):
            self.s.lots[lot].inbound_date = day(days)
        book = load_workbook(BytesIO(self.get("manager", "export?kind=aging&fmt=xlsx").content))
        text = str([row for row in book.active.iter_rows(values_only=True)])
        self.assertIn(self.s.lots["L03"].lot_code, text)
        self.assertNotIn(self.s.lots["L01"].lot_code, text)

    def test_FR_INV_13(self):
        lot = self.s.lots["L01"]
        row = self.get("manager", "inventory/search?q=" + lot.lot_code).json()["rows"][0]
        self.assertEqual((row["bin_id"], row["weight_kg"], row["expiry_date"], row["status"]),
                         (lot.bin_id, lot.weight_kg, lot.expiry_date, lot.status))
        self.assertEqual(len(self.get("manager", f"inventory/search?q={BEEF}").json()["rows"]), 2)

    def test_FR_INV_14(self):
        self.post("manager", "disposal/create", 400, lot_id="L01", reason="Quá hạn sử dụng")   # lô còn hạn
        self.s.lots["L10"].expiry_date = day(-1)
        for _ in range(2):                                          # quét hai lần vẫn chỉ một phiếu tự lập
            self.post("manager", "inventory/expiry-scan")
        d, = [vars(d) for d in self.s.disposals.values() if d.lot_id == "L10"]
        self.assertEqual(d["status"], "pending")
        self.post("manager", "disposal/create", 400, lot_id="L10", reason="Quá hạn sử dụng")
        self.assertEqual(self.s.lots["L10"].weight_kg, 850)
        self.post("manager", "disposal/approve", disposal_id=d["id"], approve=True)
        self.assertEqual((self.s.lots["L10"].status, self.s.lots["L10"].weight_kg), ("disposed", 0))
        self.assertEqual(self.get("manager", f"export?kind=disposal&fmt=pdf&id={d['id']}").content[:4], b"%PDF")

    def test_NFR_INV_01(self):
        self.many_lots(1000)
        self.auth("manager")
        r = self.timed(lambda: self.get("manager", "inventory/search?q=" + BEEF), 2)
        self.assertEqual(len(r.json()["rows"]), 1002)

    def test_NFR_INV_02(self):
        lot, user = self.s.lots["L01"], self.s.users["U02"]          # 1.250 kg, 20 lượt cùng trừ 100 kg

        def take(_):
            try:
                self.s.apply_inventory_change(user, "OUTBOUND", lot, 100)
                return True
            except ValueError:
                return False
        with ThreadPoolExecutor(20) as pool:
            self.assertEqual(sum(pool.map(take, range(20))), 12)
        self.assertEqual(lot.weight_kg, 50)

    def test_NFR_INV_03(self):
        lot = self.s.lots["L04"]
        o = self.printed()
        self.post("outbound", "order/ship", order_id=o["id"])
        entry = next(a for a in self.s.audit_logs if a.target_id == lot.lot_code and "OUTBOUND" in a.action)
        self.assertEqual((entry.user_id, entry.username), ("U08", "xuatkho"))
        self.assertRegex(entry.timestamp, r"^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$")
        self.assertTrue(self.s.audit_chain_ok())
        with self.assertRaises(AttributeError):
            entry.detail = "sửa"
        index = self.s.audit_logs.index(entry)
        self.s.audit_logs[index] = replace(entry, detail="sửa")
        self.assertFalse(self.s.audit_chain_ok())                   # sửa bản ghi: chuỗi băm gãy
        del self.s.audit_logs[index]
        self.assertFalse(self.s.audit_chain_ok())                   # xóa bản ghi: cũng gãy
        self.assertEqual([r.path for r in web.routes if "audit" in r.path], ["/api/audit/trace"])   # chỉ có API đọc

    # --- Xuất hàng -----------------------------------------------------------
    def test_FR_OUT_01(self):
        self.assertRegex(self.order(10)["order_code"], r"^SO-\d{4}-")
        count = len(self.s.orders)
        self.order(99999, expect=400)
        self.assertEqual(len(self.s.orders), count)

    def test_FR_OUT_02(self):
        lines = self.order(1200)["assigned_lots"]
        self.assertEqual([(l["lot_id"], l["take_kg"]) for l in lines], [("L04", 1100), ("L01", 100)])

    def test_FR_OUT_03(self):
        a, b, c = self.order(), self.order(), self.order(sku="SKU-CA-10")
        self.post("outbound", "order/wave", 400, order_ids=[a["id"]])
        self.post("outbound", "order/wave", 400, order_ids=[a["id"], c["id"]])
        wave = self.post("outbound", "order/wave", order_ids=[a["id"], b["id"]])["wave"]
        self.assertEqual(wave["order_ids"], [a["id"], b["id"]])
        d, fish, milk = self.order(), self.order(sku="SKU-CA-10"), self.order(sku=MILK)
        self.post("outbound", "order/wave", 400, order_ids=[d["id"], milk["id"]], criteria="zone")
        self.post("outbound", "order/wave", 400, order_ids=[d["id"], fish["id"]], criteria="khac")
        self.post("outbound", "order/wave", order_ids=[d["id"], fish["id"]], criteria="zone")

    def test_FR_OUT_04(self):
        line = self.order()["assigned_lots"][0]
        self.assertEqual([line[k] for k in ("zone_id", "row_num", "level_num", "bin_id", "take_kg")], ["A", 1, 2, "A1-T2-01", 10])

    def test_FR_OUT_05(self):
        o = self.order()
        code = o["assigned_lots"][0]["lot_code"]
        r = self.post("picker", "order/pick", order_id=o["id"], scanned_lot=f"http://kho/qr?type=lot&code={code}")
        self.assertEqual(r["order"]["status"], "picked")

    def test_FR_OUT_06(self):
        o = self.packed()
        self.assertRegex(o["tracking_code"], r"^AWB-")
        self.assertIn("<svg", o["tracking_qr_svg"])
        self.assertEqual(self.get("packer", f"export?kind=shipping_label&fmt=pdf&id={o['id']}").content[:4], b"%PDF")

    def test_FR_OUT_07(self):
        o = self.packed(10)
        body = dict(order_id=o["id"], driver_name="Tài xế", signature="Ký")
        for kg in (6, 11):
            self.post("outbound", "order/handover", 400, actual_kg=kg, **body)
        self.post("outbound", "order/handover", actual_kg=10, **body)
        self.assertEqual(self.get("outbound", f"export?kind=handover&fmt=pdf&id={o['id']}").content[:4], b"%PDF")

    def test_FR_OUT_08(self):
        o = self.printed()
        self.assertEqual(self.s.notifications_log, [])
        for _ in range(2):                                          # bấm lại không gửi lần hai
            self.post("outbound", "order/ship", order_id=o["id"])
        self.assertEqual(len(self.s.notifications_log), 1)
        self.assertIn("ĐÃ XUẤT KHO", self.s.notifications_log[0]["message"])

    def test_FR_OUT_09(self):
        o = self.packed()
        self.post("outbound", "order/ship", 400, order_id=o["id"])
        self.post("outbound", "order/handover", order_id=o["id"], driver_name="Tài xế", signature="Ký", actual_kg=10)
        self.post("outbound", "order/ship", 400, order_id=o["id"])   # chưa xác nhận in
        self.post("outbound", "order/handover/confirm-print", order_id=o["id"])
        self.assertEqual(self.s.lots["L04"].weight_kg, 1100)
        self.assertEqual(self.post("outbound", "order/ship", order_id=o["id"])["order"]["status"], "shipped")
        self.assertEqual(self.s.lots["L04"].weight_kg, 1090)

    def test_NFR_OUT_01(self):
        o = self.order()
        self.auth("picker")
        self.timed(lambda: self.post("picker", "order/pick", order_id=o["id"], scanned_lot=o["assigned_lots"][0]["lot_code"]), 2)

    def test_NFR_OUT_03(self):
        o = self.printed()
        for role in set(USERNAME) - {"outbound", "manager"}:
            self.post(role, "order/ship", 403, order_id=o["id"])
        self.post("manager", "order/ship", order_id=o["id"])

    # --- Quản trị và phân tích -------------------------------------------------
    def test_FR_MIS_01(self):
        m = self.s.get_bin_metrics("A1-T1-01")                      # 1.900/2.500 kg = 76%; 9,2/12 m³ = 76,7%
        self.assertEqual((m["weight_pct"], m["volume_pct"], m["fill_pct"], m["heat_level"]), (76, 76.7, 76.7, "optimal"))
        self.s.bins["A1-T1-01"].max_weight_kg = 2000
        m = self.s.get_bin_metrics("A1-T1-01")
        self.assertEqual((m["fill_pct"], m["heat_level"]), (95, "overload"))

    def test_FR_MIS_02(self):
        d = self.snap("director")
        self.assertEqual(d["kpi"]["total_weight_kg"], sum(l.weight_kg for l in self.s.lots.values()))
        self.assertEqual(len(d["zones"]), 3)
        self.assertTrue(d["alerts"] and d["bottlenecks"]["zones"])

    def test_FR_MIS_03(self):
        self.post("manager", "sku/upsert", **self.SKU | {"incompatible_groups": ["hai_san_song"]})
        sku = self.s.skus["SKU-QA"]
        self.assertEqual((sku.temp_min, sku.temp_max, sku.shelf_life_days, sku.near_expiry_days, sku.food_group), (-25, -18, 90, 9, "thit_song"))
        self.assertNotIn("A1-T1-01", [b["id"] for b in self.s.filter_valid_bins("SKU-QA", 1, 0.1)["valid_bins"]])  # ô có tôm
        self.assertIn("thit_song", self.s.incompatibility_matrix["hai_san_song"])   # cấm theo cả hai chiều

    def test_FR_MIS_04(self):
        self.post("manager", "admin/users", username="moi", full_name="Người mới", role="picker", password=PASSWORD)
        uid = next(u.id for u in self.s.users.values() if u.username == "moi")
        self.assertIsNotNone(self.s.login("moi", PASSWORD))
        self.post("manager", "admin/users", 400, username="moi2", full_name="Thiếu mật khẩu", role="picker")
        self.post("manager", "admin/users", 400, username="moi2", full_name="Sai vai trò", role="khac", password=PASSWORD)
        self.post("manager", "admin/assign-role", user_id=uid, role="qc")
        self.assertEqual(self.s.users[uid].role, "qc")
        self.post("manager", "admin/assign-role", 403, user_id=uid, role="admin")
        self.post("receiver", "admin/assign-role", 403, user_id=uid, role="manager")

    def test_FR_MIS_05(self):
        a = self.passed()
        held = self.post("putaway", "putaway/suggest", asn_id=a["id"])["reserved"]["bin_id"]
        self.post("putaway", "putaway/confirm", asn_id=a["id"], scanned_bin=held)
        logs = self.get("manager", "audit/trace?q=" + a["lot_code"]).json()["logs"]
        self.assertTrue({"nhanhang", "qc", "cathang"} <= {l["username"] for l in logs})
        self.assertTrue(all(l["user_id"] and l["timestamp"] for l in logs))
        for _ in range(120):
            self.s.log_audit(self.s.users["U02"], "Test", "Thử", a["lot_code"], "")
        self.assertGreater(len(self.get("manager", "audit/trace?q=" + a["lot_code"]).json()["logs"]), 120)

    def test_FR_MIS_06(self):
        self.auth("picker")
        second = self.s.login("layhang", PASSWORD).token
        self.post("manager", "admin/users", 403, action="lock", user_id="U06")
        self.post("admin", "admin/users", action="lock", user_id="U06")
        self.get("picker", "profile", 401)
        self.assertNotIn(second, self.s.sessions)
        self.assertEqual(self.http.post("/api/login", json={"username": "layhang", "password": PASSWORD}).status_code, 403)

    def test_FR_MIS_07(self):
        self.post("admin", "admin/bin-capacity", bin_id="A1-T1-01", max_weight_kg=2600, max_volume_m3=13)
        self.assertEqual((self.s.bins["A1-T1-01"].max_weight_kg, self.s.bins["A1-T1-01"].max_volume_m3), (2600, 13))
        self.post("admin", "admin/bin-capacity", 400, bin_id="A1-T1-01", max_weight_kg=100, max_volume_m3=13)

    def test_FR_MIS_08(self):
        self.post("admin", "admin/zone-temp", zone_id="B", temp_min=1, temp_max=3)
        self.assertEqual((self.s.zones["B"].temp_min, self.s.zones["B"].temp_max), (1, 3))
        self.post("admin", "admin/zone-temp", 400, zone_id="B", temp_min=3, temp_max=3)

    def test_FR_MIS_09(self):
        self.assertFalse(self.post("admin", "mis/temp-sim", zone_id="B", temp_c=5.8)["record"]["in_range"])
        self.assertIn("ZONE-TEMP-B", [a["id"] for a in self.snap()["alerts"]])
        self.assertTrue(self.post("admin", "mis/temp-sim", zone_id="B", temp_c=2)["record"]["in_range"])
        self.assertEqual(self.s.simulate_zone_temp(None, "B", source="auto_sim")["source"], "auto_sim")
        self.assertIn("asyncio.sleep(300)", Path(web.__file__).read_text(encoding="utf-8"))

    def test_FR_MIS_10(self):
        t, kg, body = self.count()
        self.post("auditor", "cycle/submit", **body)
        book = load_workbook(BytesIO(self.get("accountant", "export?kind=cycle_count&fmt=xlsx").content))
        row = next(r for r in book.active.iter_rows(values_only=True) if r[0] == t.id)
        self.assertEqual(row[4:7], (t.system_weight_kg, kg, round(kg - t.system_weight_kg, 1)))

    def test_FR_MIS_11(self):
        bins = [b for b in self.s.bins.values() if b.zone_id == "C" and b.max_weight_kg]
        used = sum(self.s.get_bin_metrics(b.id)["used_weight_kg"] for b in bins)
        for pct, alert in ((79.9, False), (80, True)):
            for b in bins:
                b.max_weight_kg, b.max_volume_m3 = used / (pct / 100) / len(bins), 1000
            self.assertEqual(self.s.get_zone_fill_pct("C"), pct)
            self.assertEqual("ZONE-OVER-C" in [a["id"] for a in self.snap()["alerts"]], alert)

    def test_FR_MIS_12(self):
        before = dict(self.snap()["monthly_disposal_history"][-1])
        self.assertEqual(before, {"month": day(0)[:7], "expired": 0, "temp_damage": 0})
        for lot, reason in (("L10", "Quá hạn sử dụng"), ("L06", "Hư hỏng nhiệt độ")):
            self.s.lots[lot].status = "quarantined"
            pending = [d.id for d in self.s.disposals.values() if d.lot_id == lot]      # L10 đã được tự lập phiếu
            did = pending[0] if pending else self.post("manager", "disposal/create", lot_id=lot, reason=reason)["disposal"]["id"]
            self.post("manager", "disposal/approve", disposal_id=did, approve=True)
        after = self.snap("accountant")["monthly_disposal_history"][-1]
        self.assertEqual((after["expired"], after["temp_damage"]), (1, 1))
        later = warehouse_now() + timedelta(days=40)
        with patch("models.warehouse_now", return_value=later):     # máy chủ chạy qua tháng mới: mở cột mới
            self.assertEqual(self.s._current_disposal_month(), {"month": later.strftime("%Y-%m"), "expired": 0, "temp_damage": 0})

    def test_FR_MIS_13(self):
        for kind in ("inventory", "aging", "cycle_count"):
            self.assertEqual(self.get("director", f"export?kind={kind}&fmt=pdf").content[:4], b"%PDF")
            load_workbook(BytesIO(self.get("director", f"export?kind={kind}&fmt=xlsx").content))

    def test_FR_MIS_14(self):
        now = datetime.now(WAREHOUSE_TZ)
        with patch("models.warehouse_now", side_effect=lambda: now):
            a = self.asn()
            self.post("receiver", "asn/scan", asn_ref=a["lot_code"])
            now += timedelta(seconds=30)
            self.post("receiver", "asn/match", asn_ref=a["lot_code"], actual_weight=100)
            self.qc(a, -20)
            held = self.post("putaway", "putaway/suggest", asn_id=a["id"])["reserved"]["bin_id"]
            now += timedelta(seconds=40)
            self.post("putaway", "putaway/confirm", asn_id=a["id"], scanned_bin=held)
            o = self.order(sku="SKU-CA-10")
            pick = self.post("picker", "order/pick/start", order_id=o["id"])
            now += timedelta(seconds=50)
            self.post("picker", "order/pick", order_id=o["id"], scanned_lot=pick["line"]["lot_code"], pick_token=pick["pick_token"])
            result = self.snap()["bottlenecks"]
        zone = result["zones"][0]
        self.assertEqual((result["dock_avg_receiving_sec"], zone["avg_putaway_sec"], zone["avg_pick_sec"]), (30, 40, 50))
        self.assertEqual(zone["fill_pct"], self.s.get_zone_fill_pct("A"))

    def test_FR_MIS_15(self):
        kinds = lambda z: next(x for x in self.s.compute_bottlenecks()["zones"] if x["zone_id"] == z)["bottleneck_types"]
        self.assertEqual(kinds("C"), [])
        self.s.operation_samples.append((warehouse_now(), "pick", "C", 181))
        self.post("admin", "mis/temp-sim", zone_id="C", temp_c=20)
        for b in self.s.bins.values():
            if b.zone_id == "C" and b.max_weight_kg:
                b.max_weight_kg = 800
        self.assertEqual(kinds("C"), ["Quá tải sức chứa", "Ùn tắc vận hành", "Bất thường nhiệt độ"])

    def test_FR_MIS_16(self):
        self.post("admin", "admin/zone-create", zone_id="D", name="Khu thử", temp_min=0, temp_max=4)
        for col in (1, 2):
            b = self.post("admin", "admin/bin-create", zone_id="D", row_num=1, level_num=1, col_num=col,
                          max_weight_kg=2500, max_volume_m3=12)["bin"]
        self.assertEqual((b["id"], b["adjacent_ids"], b["qr_code"]), ("D1-T1-02", ["D1-T1-01"], "QR-BIN-D1-T1-02"))
        self.assertIn("<svg", b["qr_svg"])
        self.assertEqual(self.s.bins["D1-T1-01"].adjacent_ids, ["D1-T1-02"])

    def test_FR_MIS_17(self):
        for role in USERNAME:
            self.assertEqual(self.get(role, "profile").json()["role"], role)
        self.assertEqual(self.http.post("/api/login", json={"username": "admin", "password": "sai"}).status_code, 401)

    def test_NFR_MIS_01(self):
        book = load_workbook(BytesIO(self.get("accountant", "export?kind=inventory&fmt=xlsx").content))
        text = str(list(book.active.iter_rows(values_only=True, max_row=8)))
        self.assertIn("ketoan", text)
        self.assertRegex(text, r"\d\d:\d\d:\d\d")
        self.assertEqual((self.s.audit_logs[0].username, self.s.audit_logs[0].target_id), ("ketoan", "inventory"))
        pdf = self.get("accountant", "export?kind=inventory&fmt=pdf").content
        reader = PdfReader(BytesIO(pdf))
        self.assertTrue(reader.is_encrypted)
        self.assertEqual(reader.decrypt(""), PasswordType.USER_PASSWORD)    # mở xem được, không có quyền chủ sở hữu
        rights = reader.user_access_permissions
        self.assertTrue(rights & UserAccessPermissions.PRINT)
        self.assertFalse(rights & (UserAccessPermissions.MODIFY | UserAccessPermissions.ADD_OR_MODIFY | UserAccessPermissions.ASSEMBLE_DOC))

    def test_NFR_MIS_02(self):
        self.auth("manager")
        self.timed(self.snap, 3)

    def test_NFR_MIS_03(self):
        self.many_lots(1500)                                        # 50 lô/ngày trong 30 ngày
        self.auth("manager")
        r = self.timed(lambda: self.get("manager", "export?kind=inventory&fmt=xlsx"), 10)
        self.assertGreater(load_workbook(BytesIO(r.content)).active.max_row, 1500)

    def test_NFR_MIS_04(self):
        self.auth("manager")
        session = self.s.sessions[self.tokens["manager"]]
        session.last_activity = datetime.now() - timedelta(minutes=14)
        self.get("manager", "dashboard?bg=1")                       # tự làm mới không tính là thao tác
        session.last_activity = datetime.now() - timedelta(minutes=15, seconds=1)
        self.get("manager", "dashboard?bg=1", 401)
        self.post("manager", "admin/session-timeout", 403, minutes=1)
        for bad in (0, 481, "x"):
            self.post("admin", "admin/session-timeout", 400, minutes=bad)
        self.post("admin", "admin/session-timeout", minutes=1)
        self.auth("qc")
        self.s.sessions[self.tokens["qc"]].last_activity = datetime.now() - timedelta(seconds=61)
        self.get("qc", "profile", 401)

    def test_NFR_MIS_05(self):
        orders = [self.printed(1)["id"] for _ in range(25)]
        lots = [self.asn()["lot_code"] for _ in range(25)]
        scan, ship = self.auth("receiver"), self.auth("outbound")
        jobs = [("/api/order/ship", {"order_id": o}, ship) for o in orders]
        jobs += [("/api/asn/scan", {"asn_ref": l}, scan) for l in lots]

        def send(job):
            path, body, headers = job
            return TestClient(web.app).post(path, json=body, headers=headers).status_code
        with ThreadPoolExecutor(50) as pool:
            codes = self.timed(lambda: list(pool.map(send, jobs, timeout=30)), 30)
        self.assertEqual(codes, [200] * 50)
        self.assertEqual(self.s.lots["L04"].weight_kg, 1100 - 25)

    def test_NFR_MIS_06(self):
        calls = (("zone-temp", dict(zone_id="B", temp_min=0, temp_max=4.5)),
                 ("zone-create", dict(zone_id="D", name="Khu D", temp_min=0, temp_max=4)),
                 ("bin-create", dict(zone_id="C", row_num=3, level_num=1, col_num=1, max_weight_kg=1, max_volume_m3=1)))
        for path, body in calls:
            for role in set(USERNAME) - {"admin"}:
                self.post(role, "admin/" + path, 403, **body)
            self.post("admin", "admin/" + path, **body)
            self.assertEqual(self.s.audit_logs[0].user_id, "U01")

    def test_NFR_MIS_08(self):
        for user in self.s.users.values():
            self.assertNotIn(PASSWORD, user.password_hash)
            self.assertRegex(user.password_hash, r"^[0-9a-f]{32}\$[0-9a-f]{64}$")
        self.post("qc", "profile/change-password", old_password=PASSWORD, new_password="mat-khau-moi")
        self.assertNotIn("mat-khau-moi", self.s.users["U04"].password_hash)


class CoverageTest(unittest.TestCase):
    def test_every_requirement_is_documented_and_tested(self):
        root = Path(__file__).parents[1]
        doc = re.findall(r"^#### (N?FR-[A-Z]+-\d\d)", (root / "docs/FR_NFR.md").read_text(encoding="utf-8"), re.M)
        tests = {n[5:].replace("_", "-") for n in dir(Acceptance) if re.match(r"test_N?FR_", n)}
        tests |= set(re.findall(r"^// (NFR-[A-Z]+-\d\d)", (root / "tests/test_fr_nfr_ui.cjs").read_text(encoding="utf-8"), re.M))
        self.assertEqual(len(doc), 74)
        self.assertEqual(set(doc), tests)


if __name__ == "__main__":
    unittest.main()
