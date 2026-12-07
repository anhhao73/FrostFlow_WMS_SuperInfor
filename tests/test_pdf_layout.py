import re
import unittest

from pdf_export import build_locked_pdf


class PdfLayoutTest(unittest.TestCase):
    def test_label_and_every_report_page_use_a4(self):
        for count, qr, pages in ((1, "", 1), (1, "AWB-QA", 1), (27, "", 2)):
            with self.subTest(count=count, qr=qr):
                data = build_locked_pdf("Báo cáo", "Mẫu thử", ["Cột"], [["Đỗ Thị Hạnh"]] * count, "QA", qr_code=qr)
                boxes = re.findall(rb"/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]", data)
                self.assertEqual(len(boxes), pages)
                for width, height in boxes:
                    self.assertAlmostEqual(float(width), 595.2, places=2)
                    self.assertAlmostEqual(float(height), 841.92, places=2)

    def test_long_vietnamese_name_wraps_without_truncating(self):
        from pdf_export import _load_font, _wrap_cell
        font = _load_font(15)
        width = 166.67
        name = "Nguyễn Thị Thùy Dương Phạm Hoàng Khánh"
        chunks = _wrap_cell(name, font, width)
        self.assertGreater(len(chunks), 1)
        self.assertEqual(" ".join(chunks), name)
        self.assertTrue(all(font.getlength(line) <= width for line in chunks))
        token = "ABCD" * 12
        fragments = _wrap_cell(token, font, width)
        self.assertEqual("".join(fragments), token)
        self.assertTrue(all(font.getlength(line) <= width for line in fragments))
