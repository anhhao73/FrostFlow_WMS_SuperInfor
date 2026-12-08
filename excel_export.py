"""
Excel (.xlsx) export utilities using openpyxl (FR-INV-12, FR-MIS-10, FR-MIS-13, NFR-MIS-01, NFR-MIS-03).
"""
from __future__ import annotations

from datetime import datetime
from io import BytesIO
from typing import List, Any
from unicodedata import east_asian_width

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

from models import warehouse_now


def build_excel_report(
    title: str,
    headers: List[str],
    rows: List[List[Any]],
    exported_by: str,
    sheet_name: str = "Report",
    *,
    metadata_labels: tuple[str, str] = ("Thời gian xuất", "Người xuất"),
    exported_at: datetime | None = None,
) -> bytes:
    """Create a formatted .xlsx workbook with Timestamp and Exporter metadata."""
    wb = Workbook()
    ws = wb.active
    ws.title = sheet_name[:31]

    ts = (exported_at or warehouse_now()).strftime("%Y-%m-%d %H:%M:%S")
    ws.append([f"FROSTFLOW WMS — {title}"])
    timestamp_label, exporter_label = metadata_labels
    ws.append([f"{timestamp_label}: {ts}", f"{exporter_label}: {exported_by}"])
    ws.append([])

    ws["A1"].font = Font(bold=True, size=14, color="0F172A")
    ws["A2"].font = Font(italic=True, size=10, color="475569")
    ws["B2"].font = Font(italic=True, size=10, color="475569")

    ws.append(headers)
    header_row = 4
    header_fill = PatternFill(start_color="0F4C81", end_color="0F4C81", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=header_row, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    for row_idx, row in enumerate(rows, start=header_row + 1):
        for col_idx, value in enumerate(row, start=1):
            if value is None:
                continue  # Blank is not a measured zero.
            cell = ws.cell(row=row_idx, column=col_idx, value=value)
            if isinstance(value, str):
                cell.data_type = "s"

    for col in ws.columns:
        max_len = 0
        col_letter = col[0].column_letter
        for cell in col:
            val = str(cell.value) if cell.value is not None else ""
            display_len = sum(2 if east_asian_width(c) in {"W", "F"} else 1 for c in val)
            max_len = max(max_len, display_len)
        ws.column_dimensions[col_letter].width = min(max(max_len + 4, 14), 45)

    buf = BytesIO()
    wb.save(buf)
    return buf.getvalue()
