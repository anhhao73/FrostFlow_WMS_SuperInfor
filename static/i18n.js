// Labels are presentation only. API identifiers and user-entered data stay unchanged.
const languages = ['vi', 'en', 'ko', 'ja', 'zh-Hans'];
const languageKey = 'frostflow-language';
const savedLanguage = localStorage.getItem(languageKey);
const language = languages.includes(savedLanguage) ? savedLanguage : 'vi';
document.documentElement.lang = language;

const states = {
  pending: ['Đang chờ', 'Pending', '대기 중', '保留中', '待处理'],
  order_pending: ['Chờ phân bổ lô', 'Awaiting lot allocation', '로트 배정 대기', 'ロット割当待ち', '待分配批次'],
  fefo_assigned: ['Đã phân bổ lô theo FEFO', 'Lots allocated (FEFO)', 'FEFO 로트 배정 완료', 'FEFOでロット割当済み', '已按 FEFO 分配批次'],
  picked: ['Đã lấy hàng', 'Picked', '피킹 완료', 'ピッキング済み', '已拣货'],
  packed: ['Đã đóng gói', 'Packed', '포장 완료', '梱包済み', '已打包'],
  handed_over: ['Đã bàn giao', 'Handed over', '인계 완료', '引渡し済み', '已交接'],
  shipped: ['Đã xuất kho', 'Shipped', '출고 완료', '出荷済み', '已出库'],
  pending_receive: ['Chờ tiếp nhận', 'Awaiting receipt', '입고 접수 대기', '受入待ち', '待收货'],
  matched_wait_qc: ['Đã đối chiếu, chờ kiểm tra chất lượng', 'Matched, awaiting QC', '대조 완료, 품질 검사 대기', '照合済み・品質検査待ち', '已核对，待质检'],
  discrepancy_wait_qc: ['Có chênh lệch, chờ kiểm tra chất lượng', 'Discrepancy, awaiting QC', '차이 있음, 품질 검사 대기', '差異あり・品質検査待ち', '有差异，待质检'],
  qc_passed: ['Đạt kiểm tra chất lượng', 'Passed QC', '품질 검사 통과', '品質検査合格', '质检通过'],
  partial_passed: ['Đạt một phần', 'Partially passed', '일부 합격', '一部合格', '部分合格'],
  quarantined: ['Đang cách ly', 'Quarantined', '격리 중', '隔離中', '隔离中'],
  putaway_done: ['Đã cất hàng', 'Put away', '적치 완료', '棚入れ済み', '已上架'],
  normal: ['Bình thường', 'Normal', '정상', '正常', '正常'],
  near_expiry: ['Cận hạn sử dụng', 'Near expiry', '유통기한 임박', '期限間近', '临近有效期'],
  expired: ['Hết hạn sử dụng', 'Expired', '유통기한 만료', '期限切れ', '已过期'],
  disposed: ['Đã tiêu hủy', 'Disposed', '폐기 완료', '廃棄済み', '已报废'],
  inactive: ['Ngừng hoạt động', 'Inactive', '비활성', '無効', '已停用'],
  active: ['Đang hoạt động', 'Active', '활성', '有効', '启用中'],
  locked: ['Đã khóa', 'Locked', '잠김', 'ロック済み', '已锁定'],
  matched: ['Đã khớp', 'Matched', '일치 확인', '照合一致', '已匹配'],
  pending_approval: ['Chờ phê duyệt', 'Awaiting approval', '승인 대기', '承認待ち', '待审批'],
  approved: ['Đã phê duyệt', 'Approved', '승인 완료', '承認済み', '已批准'],
  rejected: ['Đã từ chối', 'Rejected', '반려됨', '却下済み', '已拒绝'],
  completed: ['Đã hoàn thành', 'Completed', '완료', '完了', '已完成'],
  waiting: ['Đang chờ xử lý', 'Awaiting processing', '처리 대기', '処理待ち', '待处理'],
  unknown: ['Chưa xác định', 'Unknown', '알 수 없음', '不明', '未知'],
};

const labels = [
  ['Đã xác nhận in', 'Print confirmed', '인쇄 확인 완료', '印刷確認済み', '已确认打印'],
  ['Xác nhận đã in biên bản', 'Confirm handover record was printed', '인계 기록 인쇄 확인', '引渡し記録の印刷を確認', '确认已打印交接记录'],
  ['Đăng nhập hệ thống', 'Sign in', '로그인', 'ログイン', '登录'],
  ['Mật khẩu (Mật khẩu demo: 123456)', 'Password (demo: 123456)', '비밀번호 (데모: 123456)', 'パスワード (デモ: 123456)', '密码（演示：123456）'],
  ['Mã SKU', 'SKU code', 'SKU 코드', 'SKUコード', 'SKU 编码'],
  ['Tạo Phiếu xuất kho & Tự động gán lô FEFO (FR-OUT-01 / FR-OUT-02)', 'Create outbound order & auto-allocate FEFO lots (FR-OUT-01 / FR-OUT-02)', '출고 주문 생성 및 FEFO 로트 자동 배정 (FR-OUT-01 / FR-OUT-02)', '出荷注文の作成とFEFOロットの自動割当 (FR-OUT-01 / FR-OUT-02)', '创建出库单并按 FEFO 自动分配批次 (FR-OUT-01 / FR-OUT-02)'],
  ['Lịch sử Thông báo Khách hàng (Email / SMS Giả lập — FR-OUT-08)', 'Customer notification history (simulated email/SMS — FR-OUT-08)', '고객 알림 이력 (이메일/SMS 시뮬레이션 — FR-OUT-08)', '顧客通知履歴（メール/SMSのシミュレーション — FR-OUT-08）', '客户通知记录（模拟电子邮件/短信 — FR-OUT-08）'],
  ['Quản lý Nhập hàng (ASN → QC → Putaway)', 'Inbound management (ASN → QC → putaway)', '입고 관리 (ASN → 품질 검사 → 적치)', '入荷管理 (ASN → 品質検査 → 棚入れ)', '入库管理（ASN → 质检 → 上架）'],
  ['Ngôn ngữ', 'Language', '언어', '言語', '语言'],
  ['Tổng quan', 'Overview', '개요', '概要', '概览'],
  ['Nhập hàng', 'Inbound', '입고', '入荷', '入库'],
  ['Tồn kho', 'Inventory', '재고', '在庫', '库存'],
  ['Xuất hàng', 'Outbound', '출고', '出荷', '出库'],
  ['Cảnh báo & Tải', 'Alerts & capacity', '경고 및 용량', '警告と容量', '警报与容量'],
  ['Báo cáo & Cài đặt', 'Reports & settings', '보고서 및 설정', 'レポートと設定', '报表与设置'],
  ['Đăng nhập', 'Sign in', '로그인', 'ログイン', '登录'],
  ['Đăng xuất', 'Sign out', '로그아웃', 'ログアウト', '退出登录'],
  ['Tên đăng nhập', 'Username', '사용자 이름', 'ユーザー名', '用户名'],
  ['Mật khẩu', 'Password', '비밀번호', 'パスワード', '密码'],
  ['↻ Làm mới', '↻ Refresh', '↻ 새로 고침', '↻ 更新', '↻ 刷新'],
  ['Nhận & QC', 'Receiving & QC', '입고 접수 및 품질 검사', '受入・品質検査', '收货与质检'],
  ['Cất hàng', 'Putaway', '적치', '棚入れ', '上架'],
  ['Lấy FEFO', 'FEFO picking', 'FEFO 피킹', 'FEFOピッキング', 'FEFO 拣货'],
  ['Kiểm kê', 'Stock count', '재고 실사', '棚卸し', '盘点'],
  ['Trạng thái', 'Status', '상태', 'ステータス', '状态'],
  ['Chọn', 'Select', '선택', '選択', '选择'],
  ['Mã đơn / Wave', 'Order / wave', '주문 / 웨이브', '注文 / ウェーブ', '订单 / 波次'],
  ['Khách hàng', 'Customer', '고객', '顧客', '客户'],
  ['SKU & SL', 'SKU & quantity', 'SKU 및 수량', 'SKUと数量', 'SKU 与数量'],
  ['Lô FEFO & Picking List', 'FEFO lots & pick list', 'FEFO 로트 및 피킹 목록', 'FEFOロットとピッキングリスト', 'FEFO 批次与拣货清单'],
  ['Quy trình xuất', 'Outbound workflow', '출고 절차', '出荷手順', '出库流程'],
  ['Danh sách Đơn xuất, Gom Wave, Picking FEFO, Đóng gói & Bàn giao (FR-OUT-03..09)', 'Outbound orders, wave grouping, FEFO picking, packing & handover (FR-OUT-03..09)', '출고 주문, 웨이브 편성, FEFO 피킹, 포장 및 인계 (FR-OUT-03..09)', '出荷注文、ウェーブ編成、FEFOピッキング、梱包・引渡し (FR-OUT-03..09)', '出库订单、波次分组、FEFO 拣货、打包与交接 (FR-OUT-03..09)'],
  ['Gom Wave các đơn đã chọn', 'Group selected orders into a wave', '선택한 주문을 웨이브로 묶기', '選択した注文をウェーブにまとめる', '将选中订单合并为波次'],
  ['Quản lý Xuất hàng (FEFO)', 'Outbound management (FEFO)', '출고 관리 (FEFO)', '出荷管理 (FEFO)', '出库管理 (FEFO)'],
  ['Chưa gán FEFO', 'FEFO not assigned', 'FEFO 미배정', 'FEFO未割当', '尚未按 FEFO 分配'],
  ['Chờ lấy', 'Awaiting picking', '피킹 대기', 'ピッキング待ち', '待拣货'],
  ['Đã lấy', 'Picked', '피킹 완료', 'ピッキング済み', '已拣货'],
  ['Quét lấy hàng FEFO (FR-OUT-05)', 'Scan to pick (FR-OUT-05)', '스캔하여 피킹 (FR-OUT-05)', 'スキャンしてピッキング (FR-OUT-05)', '扫码拣货 (FR-OUT-05)'],
  ['Đóng gói & Sinh QR (FR-OUT-06)', 'Pack & generate QR (FR-OUT-06)', '포장 및 QR 생성 (FR-OUT-06)', '梱包してQRを生成 (FR-OUT-06)', '打包并生成二维码 (FR-OUT-06)'],
  ['Bàn giao Tài xế (FR-OUT-07)', 'Hand over to driver (FR-OUT-07)', '운전기사에게 인계 (FR-OUT-07)', '運転手に引渡し (FR-OUT-07)', '交接给司机 (FR-OUT-07)'],
  ['In Tem PDF', 'Print PDF label', 'PDF 라벨 인쇄', 'PDFラベル印刷', '打印 PDF 标签'],
  ['Tải biên bản bàn giao', 'Download handover record', '인계 기록 다운로드', '引渡し記録をダウンロード', '下载交接记录'],
  ['Xác nhận Đã xuất kho (FR-OUT-09)', 'Confirm shipment (FR-OUT-09)', '출고 확정 (FR-OUT-09)', '出荷を確定 (FR-OUT-09)', '确认已出库 (FR-OUT-09)'],
  ['Tạo đơn & Gán FEFO', 'Create order & allocate FEFO lots', '주문 생성 및 FEFO 배정', '注文作成とFEFO割当', '创建订单并按 FEFO 分配'],
  ['Khối lượng đặt (kg)', 'Requested weight (kg)', '요청 중량 (kg)', '注文重量 (kg)', '申请重量 (kg)'],
  ['Email / SĐT nhận thông báo', 'Notification email / phone', '알림 이메일 / 전화번호', '通知先メール / 電話番号', '通知邮箱 / 电话'],
];
const dictionary = new Map(labels.map(row => [row[0], row]));
const localeIndex = languages.indexOf(language);
function t(label) {
  return dictionary.get(label)?.[localeIndex] ?? label;
}
function statusLabel(code, context) {
  const key = code === 'pending' && context === 'order' ? 'order_pending' : code;
  return (states[key] || states.unknown)[localeIndex];
}

document.querySelectorAll('[data-language-picker]').forEach(picker => {
  picker.value = language;
  picker.setAttribute('aria-label', t('Ngôn ngữ'));
  picker.addEventListener('change', () => {
    if (!languages.includes(picker.value)) return;
    localStorage.setItem(languageKey, picker.value);
    location.reload();
  });
});

if (language !== 'vi') {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.parentElement.closest('script, style, select, textarea')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const label = node.nodeValue.trim();
    if (dictionary.has(label)) node.nodeValue = node.nodeValue.replace(label, t(label));
  }
}
