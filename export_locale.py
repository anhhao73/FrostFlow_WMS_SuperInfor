"""Localized workbook labels. Do not apply them to identifiers or user-entered data."""
LANGUAGES = ("vi", "en", "ko", "ja", "zh-Hans")

# Vietnamese source headers are shared with the as-yet untranslated PDF reports.
_COLUMNS = {
    "Mã SKU": ("SKU code", "SKU 코드", "SKUコード", "SKU 编码"),
    "Tên hàng": ("Item name", "상품명", "商品名", "商品名称"),
    "Mã Lô": ("Lot code", "로트 코드", "ロットコード", "批次编码"),
    "Vị trí": ("Bin location", "보관 위치", "棚位置", "库位"),
    "Ngày nhập": ("Receipt date", "입고일", "入荷日", "入库日期"),
    "Số ngày lưu": ("Days in storage", "보관 일수", "保管日数", "库存天数"),
    "Tồn (kg)": ("Stock (kg)", "재고 (kg)", "在庫（kg）", "库存（kg）"),
    "HSD": ("Expiry date", "유통기한", "使用期限", "有效期"),
    "Trạng thái": ("Status", "상태", "状態", "状态"),
    "Mã phiếu": ("Record ID", "기록 번호", "記録番号", "记录编号"),
    "Nhóm ABC": ("ABC class", "ABC 등급", "ABCクラス", "ABC 类别"),
    "Tồn PM (kg)": ("System stock (kg)", "시스템 재고 (kg)", "システム在庫（kg）", "系统库存（kg）"),
    "Thực tế (kg)": ("Counted stock (kg)", "실사 재고 (kg)", "実棚数量（kg）", "实盘库存（kg）"),
    "Chênh lệch": ("Discrepancy (kg)", "차이 (kg)", "差異（kg）", "差异（kg）"),
    "KL (kg)": ("Weight (kg)", "중량 (kg)", "重量（kg）", "重量（kg）"),
    "Hạn dùng": ("Expiry date", "유통기한", "使用期限", "有效期"),
    "Lý do": ("Reason", "사유", "理由", "原因"),
    "Mã đơn": ("Order code", "주문 코드", "注文番号", "订单编号"),
    "Mã vận đơn": ("Tracking code", "운송장 번호", "送り状番号", "运单号"),
    "Khách hàng": ("Customer", "고객", "顧客", "客户"),
    "SKU": ("SKU", "SKU", "SKU", "SKU"),
    "Khối lượng": ("Weight (kg)", "중량 (kg)", "重量（kg）", "重量（kg）"),
    "Tài xế": ("Driver", "운전기사", "運転手", "司机"),
    "Dự kiến (kg)": ("Expected weight (kg)", "예정 중량 (kg)", "予定重量（kg）", "预计重量（kg）"),
    "Thực giao (kg)": ("Actual handover weight (kg)", "실제 인계 중량 (kg)", "実引渡し重量（kg）", "实际交接重量（kg）"),
    "Chữ ký": ("Signature", "서명", "署名", "签名"),
    "Thể tích (m³)": ("Volume (m³)", "부피 (m³)", "容積（m³）", "容积（m³）"),
}
_TITLES = {
    "inventory": ("Stock and bin locations report", "재고 및 보관 위치 보고서", "在庫と保管場所の報告書", "库存与库位报告"),
    "aging": ("Inventory aging report (over {days} days)", "장기 재고 보고서 ({days}일 초과)", "長期在庫報告書（{days}日超）", "库龄报告（超过 {days} 天）"),
    "cycle_count": ("Cycle count and discrepancy report", "순환 재고 실사 및 차이 보고서", "循環棚卸しと差異の報告書", "循环盘点和差异报告"),
    "disposal": ("Cold storage disposal record", "저온 창고 물품 폐기 기록", "低温倉庫の物品廃棄記録", "冷库货物报废记录"),
    "shipping_label": ("Shipping label — {code}", "운송 라벨 — {code}", "配送ラベル — {code}", "运输标签 — {code}"),
    "handover": ("Driver handover record — {code}", "운전기사 인계 기록 — {code}", "運転手への引渡し記録 — {code}", "司机交接记录 — {code}"),
}
_SHEETS = {
    "inventory": ("Tồn kho", "Inventory", "재고", "在庫", "库存"),
    "aging": ("Tuổi tồn kho", "Inventory aging", "장기 재고", "長期在庫", "库龄"),
    "cycle_count": ("Kiểm kê", "Cycle counts", "순환 실사", "循環棚卸し", "循环盘点"),
    "disposal": ("Tiêu hủy", "Disposal", "폐기", "廃棄", "报废"),
    "shipping_label": ("Tem vận chuyển", "Shipping label", "운송 라벨", "配送ラベル", "运输标签"),
    "handover": ("Bàn giao", "Handover", "인계", "引渡し", "交接"),
}
# Match the dashboard's business states, not internal API keys.
_STATES = {
    "normal": ("Bình thường", "Normal", "정상", "正常", "正常"),
    "near_expiry": ("Cận hạn sử dụng", "Near expiry", "유통기한 임박", "期限間近", "临近有效期"),
    "expired": ("Hết hạn sử dụng", "Expired", "유통기한 만료", "期限切れ", "已过期"),
    "quarantined": ("Đang cách ly", "Quarantined", "격리 중", "隔離中", "隔离中"),
    "disposed": ("Đã tiêu hủy", "Disposed", "폐기 완료", "廃棄済み", "已报废"),
    "inactive": ("Ngừng hoạt động", "Inactive", "비활성", "無効", "已停用"),
    "pending": ("Đang chờ", "Pending", "대기 중", "保留中", "待处理"),
    "matched": ("Đã khớp", "Matched", "일치 확인", "照合一致", "已匹配"),
    "pending_approval": ("Chờ phê duyệt", "Awaiting approval", "승인 대기", "承認待ち", "待审批"),
    "approved": ("Đã phê duyệt", "Approved", "승인 완료", "承認済み", "已批准"),
    "rejected": ("Đã từ chối", "Rejected", "반려됨", "却下済み", "已拒绝"),
    "packed": ("Đã đóng gói", "Packed", "포장 완료", "梱包済み", "已打包"),
    "handed_over": ("Đã bàn giao", "Handed over", "인계 완료", "引渡し済み", "已交接"),
    "shipped": ("Đã xuất kho", "Shipped", "출고 완료", "出荷済み", "已出库"),
}
_METADATA = (
    ("Thời gian xuất", "Người xuất"),
    ("Exported at", "Exported by"),
    ("내보낸 시각", "내보낸 사람"),
    ("出力日時", "出力者"),
    ("导出时间", "导出人"),
)

def localize_workbook(kind, title, columns, rows, language, *, title_values):
    index = LANGUAGES.index(language) if language in LANGUAGES else 0
    key = kind if kind in _TITLES else "inventory"
    title = _TITLES[key][index - 1].format(**title_values) if index else title
    if index == 0 and key == "inventory":
        title = "Báo cáo Tổng hợp Tồn kho & Vị trí"
    state_col = columns.index("Trạng thái") if "Trạng thái" in columns else None
    if state_col is not None:
        for row in rows:
            terms = _STATES.get(row[state_col])
            if terms:
                row[state_col] = terms[index]
    if index:
        columns = [_COLUMNS[col][index - 1] if col in _COLUMNS else col for col in columns]
    else:
        columns = [{"Khối lượng": "Khối lượng (kg)", "Chênh lệch": "Chênh lệch (kg)"}.get(col, col) for col in columns]
    return title, columns, _SHEETS[key][index], _METADATA[index]
