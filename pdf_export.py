"""
Read-only PDF export utilities using Pillow (FR-OUT-06, FR-INV-14, FR-MIS-10, FR-MIS-13, NFR-MIS-01).
Renders Vietnamese Unicode text onto locked image-based PDF pages with Timestamp & Audit watermark.
"""
from __future__ import annotations

from datetime import datetime
from io import BytesIO
import secrets
from pathlib import Path
from typing import List
from unicodedata import normalize
from pypdf import PdfWriter
from pypdf.constants import UserAccessPermissions
from PIL import Image, ImageDraw, ImageFont

from models import warehouse_now
from qr_util import generate_qr_image


def _load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    filename = "FrostFlowPDFSans-Bold.ttf" if bold else "FrostFlowPDFSans-Regular.ttf"
    path = Path(__file__).resolve().parent / "fonts" / filename
    return ImageFont.truetype(str(path), size=size)


def _wrap_cell(value: str, font: ImageFont.FreeTypeFont, max_width: float) -> list[str]:
    """Wrap by rendered width; split an overlong word instead of truncating it."""
    lines: list[str] = []
    current = ""
    for word in normalize("NFC", value).split():
        candidate = f"{current} {word}" if current else word
        if font.getlength(candidate) <= max_width:
            current = candidate
            continue
        if current:
            lines.append(current)
        current = ""
        for character in word:
            if current and font.getlength(current + character) > max_width:
                lines.append(current)
                current = ""
            current += character
    if current or not lines:
        lines.append(current)
    return lines


def build_locked_pdf(
    title: str,
    subtitle: str,
    columns: List[str],
    rows: List[List[str]],
    exported_by: str,
    footer_note: str = "Tài liệu chỉ đọc (Read-only locked PDF) — Hệ thống Quản lý Kho lạnh FrostFlow WMS",
    *,
    qr_code: str = "",
    exported_at: datetime | None = None,
) -> bytes:
    """Render structured report/label/certificate into a multi-page non-editable PDF."""
    width, height = 1240, 1754  # A4 @ 150 DPI
    margin = 60
    font_h1 = _load_font(28, bold=True)
    font_h2 = _load_font(17, bold=False)
    font_th = _load_font(16, bold=True)
    font_td = _load_font(15, bold=False)
    font_small = _load_font(13, bold=False)

    ts = (exported_at or warehouse_now()).strftime("%Y-%m-%d %H:%M:%S")
    pages: List[Image.Image] = []
    col_count = max(1, len(columns))
    col_w = (width - 2 * margin) / col_count
    padding = 10
    cell_width = col_w - 2 * padding
    line_step = 21
    table_top = 225
    headings = [_wrap_cell(str(col), font_th, cell_width) for col in columns]
    head_h = max(42, 20 + line_step * max((len(col) for col in headings), default=1))
    body_top = table_top + head_h
    footer_top = height - 80
    qr_image = generate_qr_image(qr_code) if qr_code else None
    qr_reserved = qr_image.height + 16 if qr_image else 0
    body_bottom = footer_top - 16

    # Keep normal rows intact; split unusually tall rows into printable sections.
    chunks: list[list[tuple[int, list[list[str]], int]]] = [[]]
    cursor = body_top
    for row_idx, row in enumerate(rows):
        cells = [_wrap_cell(str(row[c]) if c < len(row) else "", font_td, cell_width) for c in range(col_count)]
        n_lines = max(map(len, cells))
        for start in range(0, n_lines, 12):
            part = [cell[start:start + 12] for cell in cells]
            row_h = max(46, 22 + line_step * max(map(len, part)))
            limit = body_bottom - (qr_reserved if len(chunks) == 1 else 0)
            if len(chunks[-1]) >= 26 or cursor + row_h > limit:
                chunks.append([])
                cursor = body_top
            chunks[-1].append((row_idx, part, row_h))
            cursor += row_h

    for p_idx, chunk in enumerate(chunks, start=1):
        img = Image.new("RGB", (width, height), "#FFFFFF")
        draw = ImageDraw.Draw(img)

        # Top header bar
        draw.rectangle([0, 0, width, 130], fill="#0F2942")
        draw.text((margin, 28), f"FROSTFLOW WMS — {title}", fill="#FFFFFF", font=font_h1)
        draw.text((margin, 74), subtitle, fill="#CBD5E1", font=font_h2)

        # Timestamp & Audit seal
        draw.rectangle([margin, 150, width - margin, 200], fill="#F1F5F9", outline="#CBD5E1")
        draw.text(
            (margin + 14, 165),
            f"Thời gian xuất: {ts}   |   Người xuất: {exported_by}   |   Trang {p_idx}/{len(chunks)}   |   [KHÓA CHỈNH SỬA]",
            fill="#1E293B",
            font=font_small,
        )

        # Table header and rows share measured columns on every page.
        draw.rectangle([margin, table_top, width - margin, body_top], fill="#1E3A5F")
        for c_idx, column in enumerate(headings):
            x = margin + c_idx * col_w + padding
            for n, line in enumerate(column):
                draw.text((x, table_top + 10 + n * line_step), line, fill="#FFFFFF", font=font_th)

        y = body_top
        for row_idx, cells, row_h in chunk:
            bg = "#FFFFFF" if row_idx % 2 == 0 else "#F8FAFC"
            draw.rectangle([margin, y, width - margin, y + row_h], fill=bg, outline="#E2E8F0")
            for c_idx, cell in enumerate(cells):
                x = margin + c_idx * col_w + padding
                for n, line in enumerate(cell):
                    draw.text((x, y + 10 + n * line_step), line, fill="#0F172A", font=font_td)
            y += row_h

        if qr_image and p_idx == 1:
            img.paste(qr_image, (margin, y + 16))

        # Footer watermark
        draw.line([margin, height - 80, width - margin, height - 80], fill="#CBD5E1", width=1)
        draw.text((margin, height - 62), footer_note, fill="#64748B", font=font_small)
        pages.append(img)

    buf = BytesIO()
    pages[0].save(buf, format="PDF", save_all=True, append_images=pages[1:], resolution=150)
    # NFR-MIS-01: opens without a password, but viewers that honor PDF permissions refuse edits.
    writer = PdfWriter(clone_from=buf)
    writer.encrypt(
        user_password="", owner_password=secrets.token_urlsafe(32), algorithm="RC4-128",
        permissions_flag=UserAccessPermissions.PRINT | UserAccessPermissions.PRINT_TO_REPRESENTATION,
    )
    locked = BytesIO()
    writer.write(locked)
    return locked.getvalue()
