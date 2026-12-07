import unittest

from pdf_export import _load_font, build_locked_pdf


class VietnamesePdfTest(unittest.TestCase):
    def test_bundled_fonts_render_vietnamese_in_both_weights(self):
        for bold in (False, True):
            with self.subTest(bold=bold):
                font = _load_font(28, bold=bold)
                self.assertEqual(font.getname()[1], "Bold" if bold else "Regular")
                masks = [(font.getmask(c).size, bytes(font.getmask(c))) for c in "ỗậựđẮỄ"]
                self.assertEqual(len(set(masks)), 6)
                self.assertTrue(all(any(mask) for _, mask in masks))
        data = build_locked_pdf("Biên bản bàn giao", "Xuất theo yêu cầu",
                                ["Thực giao (kg)", "Chữ ký"], [["10.0", "Đỗ Thị Hạnh"]], "Nguyễn Văn Tài")
        self.assertTrue(data.startswith(b"%PDF"))
