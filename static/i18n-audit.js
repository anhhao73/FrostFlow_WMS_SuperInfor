// Translate only application-owned audit text; raw audit records never change.
const viAuditLabels = new Map(Object.entries({
  Auth:'Xác thực', Inbound:'Nhập hàng', Outbound:'Xuất hàng', Inventory:'Tồn kho',
  MIS:'Báo cáo và phân tích', Admin:'Quản trị', MasterData:'Dữ liệu danh mục',
  'Cảnh báo hết chỗ Putaway':'Cảnh báo hết chỗ cất hàng',
  'Lưu SKU & Thuộc tính':'Lưu mã hàng và thuộc tính',
  'Gom đợt Wave Picking':'Gom đợt lấy hàng',
}));
const auditRows = [
 ['Sửa thông tin lô','Edit lot details','로트 정보 수정','ロット情報を編集','编辑批次信息'],
 ['Đổi trạng thái cấp phát lô','Change lot allocation eligibility','로트 할당 상태 변경','ロットの引当設定を変更','更改批次分配状态'],
 ['Ngừng cấp phát lô','Pause lot allocation','로트 할당 중지','ロット引当を停止','暂停分配批次'],
 ['Mở cấp phát lô','Resume lot allocation','로트 할당 재개','ロット引当を再開','恢复分配批次'],
 ['Tự tạo kiểm kê đầu ca','Generate cycle count at shift start','교대 시작 시 순환 실사 생성','シフト開始時に循環棚卸を作成','班次开始时生成循环盘点'],
 ['Không có bản ghi phù hợp.','No matching records.','일치하는 기록이 없습니다.','該当する記録はありません。','没有匹配的记录。'],
 ['Auth','Authentication','인증','認証','身份验证'],
 ['Inbound','Inbound','입고','入荷','入库'],
 ['Outbound','Outbound','출고','出荷','出库'],
 ['Inventory','Inventory','재고','在庫','库存'],
 ['MIS','Reports & analytics','보고서 및 분석','レポートと分析','报表与分析'],
 ['Admin','Administration','관리','管理','系统管理'],
 ['MasterData','Master data','기준 정보','マスターデータ','主数据'],
 ['Hệ thống','System','시스템','システム','系统'],
 ['Đăng nhập','Sign in','로그인','ログイン','登录'],
 ['Đăng xuất','Sign out','로그아웃','ログアウト','退出登录'],
 ['Hết phiên tự động','Automatic session expiry','자동 세션 만료','自動セッション期限切れ','会话自动过期'],
 ['Khởi tạo hệ thống','System initialization','시스템 초기화','システム初期化','系统初始化'],
 ['Tiếp nhận ASN','Receive ASN','ASN 입고 접수','ASN受入','接收 ASN'],
 ['Kiểm tra QC','Quality check','품질 검사','品質検査','质检'],
 ['Kiểm tra QC Đạt','Quality check passed','품질 검사 통과','品質検査合格','质检通过'],
 ['QC Lỗi cục bộ & Tách lô','Partial QC failure & lot split','일부 품질 검사 실패 및 로트 분리','一部の品質検査不合格・ロット分割','部分质检不合格并拆分批次'],
 ['Cách ly lô không đạt QC','Quarantine failed lot','품질 검사 불합격 로트 격리','品質検査不合格ロットの隔離','隔离质检不合格批次'],
 ['Tiếp nhận ASN & Sinh QR','Receive ASN & generate QR code','ASN 입고 접수 및 QR 코드 생성','ASN受入とQRコード生成','接收 ASN 并生成二维码'],
 ['In lại tem QR','Reprint QR label','QR 라벨 재인쇄','QRラベルを再印刷','重印二维码标签'],
 ['Từ chối sai mã hàng','Reject incorrect item code','잘못된 상품 코드 거부','誤った商品コードを拒否','拒绝错误商品编码'],
 ['Quét mã lô tại cửa nhận','Scan lot at receiving dock','입고 도크에서 로트 스캔','荷受口でロットをスキャン','在收货口扫描批次'],
 ['Đọc mã {code}','Read code {code}','코드 {code} 읽음','コード {code} を読み取り','读取代码 {code}'],
 ['Đối chiếu thực nhận ASN','Reconcile ASN with actual receipt','ASN과 실제 입고 대조','ASNと実入荷を照合','核对 ASN 与实际收货'],
 ['Tự nhả giữ chỗ','Automatic reservation release','예약 자동 해제','予約自動解除','自动解除预留'],
 ['Hủy giữ chỗ','Release reservation','예약 해제','予約解除','解除预留'],
 ['Xếp hạng & Giữ chỗ 20p','Rank bins & reserve for 20 minutes','보관 위치 추천 순위 및 20분 예약','棚位置の順位付け・20分予約','库位排序并预留 20 分钟'],
 ['Cảnh báo hết chỗ Putaway','No putaway capacity warning','적치 공간 부족 경고','棚入れ先不足の警告','无可用上架库位警报'],
 ['Chặn cất sai vùng nhiệt','Block putaway in wrong temperature zone','온도 구역 불일치로 적치 차단','温度区画の不一致で棚入れを拒否','温区错误，禁止上架'],
 ['Quản lý từ chối nhận do hết chỗ','Manager rejected receipt: no space','공간 부족으로 관리자가 입고 거부','空きがないため管理者が受入を拒否','因无可用库位，主管拒绝收货'],
 ['Giữ lô ở khu chờ','Hold lot in staging area','로트 대기 구역 보관','ロットを待機区画に保留','批次暂放待处理区'],
 ['Chuyển khu cùng vùng nhiệt','Move within same temperature band','같은 온도 범위의 구역으로 이동','同じ温度帯の区画に移動','转移至相同温度范围的区域'],
 ['Quét hạn sử dụng','Scan expiry dates','유통기한 점검','使用期限を確認','检查有效期'],
 ['Tra cứu tồn kho','Look up inventory','재고 조회','在庫照会','查询库存'],
 ['Lưu SKU & Thuộc tính','Save SKU and attributes','SKU 및 속성 저장','SKUと属性を保存','保存 SKU 与属性'],
 ['Đổi trạng thái SKU','Change SKU status','SKU 상태 변경','SKUの状態を変更','更改 SKU 状态'],
 ['Khóa cách ly vị trí','Quarantine bin','보관 위치 격리','棚位置を隔離','隔离库位'],
 ['Mở khóa vị trí cách ly','Release bin from quarantine','보관 위치 격리 해제','棚位置の隔離を解除','解除库位隔离'],
 ['Tạo lệnh luân chuyển','Create transfer order','이동 지시 생성','移動指示を作成','创建调拨单'],
 ['Hoàn tất luân chuyển nội bộ','Complete internal transfer','내부 이동 완료','内部移動を完了','完成内部调拨'],
 ['Tạo danh sách kiểm kê ABC','Generate ABC count list','ABC 실사 목록 생성','ABC棚卸し一覧を作成','生成 ABC 盘点清单'],
 ['Kiểm kê khớp 100%','Physical count matched 100%','실사 수량 100% 일치','棚卸し実数が100%一致','实盘数量完全一致'],
 ['Sinh phiếu chênh lệch kiểm kê','Create count discrepancy record','실사 차이 기록 생성','棚卸し差異票を作成','生成盘点差异单'],
 ['Từ chối điều chỉnh kiểm kê','Reject inventory count adjustment','실사 조정 반려','棚卸し調整を却下','驳回盘点调整'],
 ['Lập đề nghị hủy hàng','Create disposal request','폐기 요청 생성','廃棄申請を作成','创建报废申请'],
 ['Phê duyệt tiêu hủy hàng','Approve disposal','폐기 승인','廃棄を承認','批准报废'],
 ['Từ chối tiêu hủy','Reject disposal','폐기 반려','廃棄を却下','驳回报废'],
 ['Đề xuất lô FEFO','Suggest FEFO lots','FEFO 로트 제안','FEFOでロットを提案','推荐 FEFO 批次'],
 ['Gom đợt Wave Picking','Group orders for wave picking','웨이브 피킹을 위한 주문 그룹화','ウェーブピッキング用に注文を集約','将订单合并为拣货波次'],
 ['Chặn lấy hàng Hết hạn/Cách ly','Block picking expired/quarantined stock','유통기한 만료·격리 재고 피킹 차단','期限切れ・隔離在庫のピッキングを拒否','禁止拣取过期或隔离库存'],
 ['Cảnh báo quét sai lô FEFO','Warn about incorrect FEFO lot scan','FEFO 로트 불일치 경고','FEFOロットの誤スキャン警告','FEFO 批次扫码错误警报'],
 ['Quét xác nhận lấy hàng','Scan to confirm picking','스캔하여 피킹 확인','スキャンでピッキングを確認','扫码确认拣货'],
 ['Đóng gói & Sinh vận đơn QR','Pack & create shipping QR code','포장 및 운송 QR 코드 생성','梱包と配送用QRコード作成','打包并生成运单二维码'],
 ['Ký biên bản bàn giao','Sign handover record','인계 기록 서명','引渡し記録に署名','签署交接记录'],
 ['Xác nhận đã in biên bản','Confirm handover record was printed','인계 기록 인쇄 확인','引渡し記録の印刷を確認','确认已打印交接记录'],
 ['Xác nhận xuất kho & Thông báo KH','Confirm shipment & notify customer','출고 확정 및 고객 알림','出荷確定と顧客通知','确认出库并通知客户'],
 ['Cập nhật trọng số Putaway','Update putaway weights','적치 가중치 업데이트','棚入れの重みを更新','更新上架推荐权重'],
 ['Xác nhận cảnh báo','Acknowledge alert','경고 확인','警告を確認','确认警报'],
 ['Cập nhật thông tin cá nhân','Update profile','프로필 업데이트','プロフィールを更新','更新个人信息'],
 ['Đổi mật khẩu','Change password','비밀번호 변경','パスワード変更','修改密码'],
 ['Phân quyền tài khoản','Assign account role','계정 역할 지정','アカウントロールを割り当て','分配账户角色'],
 ['Chỉnh nhiệt độ mô phỏng','Adjust simulated temperature','모의 온도 조정','模擬温度を調整','调整模拟温度'],
 ['Cấu hình sức chứa ô kệ','Configure bin capacity','보관 위치 용량 설정','棚位置の容量を設定','配置库位容量'],
 ['Cấu hình dải nhiệt khu vực','Configure zone temperature range','구역 온도 범위 설정','区画の温度範囲を設定','配置温区温度范围'],
 ['Khai báo ô kệ mới & Sinh QR','Create bin & generate QR code','보관 위치 생성 및 QR 코드 생성','棚位置とQRコードを作成','创建库位并生成二维码'],
 ['Mở khóa tài khoản','Unlock account','계정 잠금 해제','アカウントロックを解除','解锁账户'],
 ['Khóa tài khoản & Thu hồi phiên','Lock account & revoke sessions','계정 잠금 및 세션 철회','アカウントをロックしてセッションを失効','锁定账户并撤销会话'],
 ['Tạo tài khoản & Gán quyền','Create account & assign role','계정 생성 및 역할 지정','アカウント作成とロール割当','创建账户并分配角色'],
 ['Xuất báo cáo {format}','Export {format} report','{format} 보고서 내보내기','{format}レポートを出力','导出 {format} 报表'],
 ['Biến động tồn [{type}]','Stock movement [{type}]','재고 변동 [{type}]','在庫変動 [{type}]','库存变动 [{type}]'],
 ['Quyết định ngoại lệ QC: {decision}','QC exception decision: {decision}','품질 검사 예외 결정: {decision}','品質検査の例外判断：{decision}','质检异常处置决定：{decision}'],
 ['Người dùng đăng xuất','User signed out','사용자가 로그아웃했습니다','ユーザーがログアウトしました','用户已退出登录'],
 ['Khởi tạo dữ liệu mẫu FrostFlow WMS (D1-D8)','FrostFlow WMS demo data initialized (D1-D8)','FrostFlow WMS 데모 데이터 초기화 (D1-D8)','FrostFlow WMSのサンプルデータを初期化（D1-D8）','已初始化 FrostFlow WMS 演示数据（D1-D8）'],
 ['Đạt QC','Passed QC','품질 검사 통과','品質検査合格','质检通过'],
 ['Không đạt QC','Failed QC','품질 검사 불합격','品質検査不合格','质检未通过'],
 ['Nhân viên xác nhận đã in biên bản bàn giao.','Staff confirmed the handover record was printed.','담당자가 인계 기록 인쇄를 확인했습니다.','担当者が引渡し記録の印刷を確認しました。','员工已确认打印交接记录。'],
 ['Khôi phục trạng thái hoạt động','Restored operational status','운영 상태를 복원했습니다','稼働状態を復元しました','已恢复可用状态'],
 ['Giữ nguyên sổ cũ, yêu cầu tái kiểm kê','Retained existing records and requested a recount','기존 기록을 유지하고 재실사를 요청했습니다','既存記録を維持し、再棚卸しを依頼しました','保留现有记录并要求重新盘点'],
 ['Giữ lô ở trạng thái cách ly','Lot remains quarantined','로트를 격리 상태로 유지합니다','ロットの隔離を継続します','批次保持隔离状态'],
 ['Từ chối nhập kho','Inbound receipt rejected','입고를 거부했습니다','入荷を拒否しました','已拒绝收货入库'],
 ['Chờ giải phóng vị trí','Awaiting available bin','보관 위치가 비워지기를 기다리는 중','空き棚位置を待っています','正在等待可用库位'],
 ['Không còn vị trí hợp lệ sau lọc FR-IN-09','No eligible bin after FR-IN-09 checks','FR-IN-09 조건을 충족하는 위치가 없습니다','FR-IN-09条件を満たす棚位置はありません','按 FR-IN-09 筛选后无可用库位'],
 ['Đã ghi nhận xử lý cảnh báo','Alert acknowledgement recorded','경고 확인을 기록했습니다','警告への対応を記録しました','已记录警报确认'],
 ['Mật khẩu đã được cập nhật','Password updated','비밀번호가 업데이트되었습니다','パスワードを更新しました','密码已更新'],
 ['Đăng nhập thành công với vai trò {role}','Signed in successfully as {role}','{role} 역할로 로그인 성공','{role}としてログイン成功','以{role}角色登录成功'],
 ['Tự động đăng xuất sau {min} phút không thao tác (NFR-MIS-04)','Signed out automatically after {min} minutes of inactivity (NFR-MIS-04)','{min}분간 활동이 없어 자동 로그아웃 (NFR-MIS-04)','{min}分間操作がなかったため自動ログアウト（NFR-MIS-04）','{min} 分钟无操作后自动退出登录（NFR-MIS-04）'],
 ['Đo nhiệt độ lõi {temp}°C → {outcome}','Core temperature measured: {temp}°C → {outcome}','중심 온도 측정: {temp}°C → {outcome}','中心温度を測定：{temp}°C → {outcome}','测得核心温度 {temp}°C → {outcome}'],
 ['Nhận {code} từ {supplier}','Received {code} from {supplier}','{supplier}에서 {code} 입고 접수','{supplier}から{code}を受け入れ','已从 {supplier} 接收 {code}'],
 ['Tạo {code} từ {supplier}, SKU {sku}, {kg}kg','Created {code} from {supplier}, SKU {sku}, {kg} kg','{supplier}의 {code} 생성, SKU {sku}, {kg} kg','{supplier}の{code}を作成、SKU {sku}、{kg} kg','已创建 {supplier} 的 {code}，SKU {sku}，{kg} kg'],
 ['Đã quét {scanned} lô, cập nhật {changed} lô','Scanned {scanned} lots, updated {changed} lots','로트 {scanned}개 점검, {changed}개 업데이트','{scanned}ロットを確認、{changed}ロットを更新','已检查 {scanned} 个批次，更新 {changed} 个批次'],
 ['Tìm thấy {count} bản ghi','Found {count} records','기록 {count}건을 찾았습니다','{count}件の記録が見つかりました','找到 {count} 条记录'],
 ['Giữ chỗ ô {bin} (Điểm {score})','Reserved bin {bin} (score {score})','위치 {bin} 예약 (점수 {score})','棚位置 {bin} を予約（点数 {score}）','已预留库位 {bin}（得分 {score}）'],
 ['Nhả giữ chỗ cho lô {lot}','Released reservation for lot {lot}','로트 {lot}의 예약을 해제했습니다','ロット {lot} の予約を解除しました','已解除批次 {lot} 的库位预留'],
 ['Hết 20 phút giữ chỗ cho {lot}','20-minute reservation expired for {lot}','{lot}의 20분 예약이 만료되었습니다','{lot}の20分予約が期限切れになりました','{lot} 的 20 分钟预留已到期'],
 ['Lý do: {text}','Reason: {text}','사유: {text}','理由：{text}','原因：{text}'],
 ['Di chuyển {from} → {to} ({kg}kg)','Moved {from} → {to} ({kg} kg)','{from} → {to} 이동 ({kg} kg)','{from} → {to} に移動（{kg} kg）','从 {from} 调拨至 {to}（{kg} kg）'],
 ['Tài xế {name} đã ký nhận {kg}kg','Driver {name} signed for {kg} kg','운전기사 {name}이(가) {kg} kg 인수 서명','運転手 {name} が {kg} kg の受領に署名','司机 {name} 已签收 {kg} kg'],
 ['Mã vận đơn {code}','Tracking code {code}','운송장 번호 {code}','送り状番号 {code}','运单号 {code}'],
 ['Lần in lại #{n}','Reprint #{n}','재인쇄 #{n}','再印刷 #{n}','第 {n} 次重印'],
 ['Gán {n} lô theo hạn dùng ngắn nhất','Allocated {n} lots by earliest expiry','유통기한이 빠른 로트 {n}개 배정','期限が近い順に {n}ロットを割当','按最早到期分配 {n} 个批次'],
 ['Đổi tên → {name}','Name updated → {name}','이름 변경 → {name}','名前を変更 → {name}','名称已更新 → {name}'],
 ['[Email/SMS Giả lập -> {contact}] Đơn hàng {order} (Vận đơn {tracking}) ĐÃ XUẤT KHO lúc {time}.','[Simulated email/SMS to {contact}] Order {order} (tracking {tracking}) shipped at {time}.','[모의 이메일/SMS → {contact}] 주문 {order} (운송장 {tracking})이(가) {time}에 출고되었습니다.','[模擬メール／SMS：{contact}] 注文 {order}（送り状 {tracking}）を {time} に出荷しました。','[模拟邮件/短信发送至 {contact}] 订单 {order}（运单 {tracking}）已于 {time} 出库。'],
];

const auditTerms = new Map(auditRows.map(row => [row[0], row]));
const auditRoleLabels = {
 admin:'Quản trị viên', manager:'Quản lý kho', accountant:'Kế toán kho', director:'Giám đốc',
 receiver:'NV nhận hàng', qc:'NV QC', putaway:'NV cất hàng', picker:'NV lấy hàng',
 packer:'NV đóng gói', outbound:'NV xuất kho', auditor:'NV kiểm kê', system:'Hệ thống',
};
const movementTerms = {
 INBOUND:['Nhập','Inbound','입고','入荷','入库'],
 OUTBOUND:['Xuất','Outbound','출고','出荷','出库'],
 ADJUST:['Điều chỉnh','Adjustment','조정','調整','调整'],
};
const auditDecisionLabels = {
 tra_ncc:'Trả NCC', tai_kiem:'Tái kiểm', tieu_huy:'Tiêu hủy', chuyen_khu:'Chuyển khu',
 tu_choi:'Từ chối', cho:'Chờ',
};
function auditT(key, params = {}) {
  const s = (language === 'vi' ? viAuditLabels.get(key) : undefined) ?? auditTerms.get(key)?.[localeIndex] ?? t(key);
  return s.replace(/\{(\w+)\}/g,(k,n)=>Object.hasOwn(params,n) ? params[n] : k);
}
function localizedAuditRole(role) {
  return auditT(auditRoleLabels[role] || role);
}
function localizedAuditAction(action) {
  const m = /^(.*?)(\s+\((?:FR|NFR)-[^)]+\))?$/.exec(action);
  if (!m) return action;
  const [, bare, suffix=''] = m;
  const exp = /^Xuất báo cáo (PDF|XLSX)$/.exec(bare);
  if (exp) return auditT('Xuất báo cáo {format}', {format:exp[1]}) + suffix;
  const movement = /^Biến động tồn \[([A-Z_]+)\]$/.exec(bare);
  if (movement) return auditT('Biến động tồn [{type}]', {type:movementTerms[movement[1]]?.[localeIndex] || movement[1]}) + suffix;
  const q = /^Quyết định ngoại lệ QC: (\w+)$/.exec(bare);
  if (q) return auditT('Quyết định ngoại lệ QC: {decision}', {decision:t(auditDecisionLabels[q[1]] || q[1])}) + suffix;
  return auditT(bare) + suffix;
}
const auditPatterns = [
 [/^Đọc mã ([\w-]+)$/,'Đọc mã {code}',(m)=>({code:m[1]})],
 [/^Đăng nhập thành công với vai trò (.+)$/,'Đăng nhập thành công với vai trò {role}',(m)=>({role:t(m[1])})],
 [/^Tự động đăng xuất sau (\d+) phút không thao tác \(NFR-MIS-04\)$/,'Tự động đăng xuất sau {min} phút không thao tác (NFR-MIS-04)',(m)=>({min:m[1]})],
 [/^Đo nhiệt độ lõi (-?[\d.]+)°C\s*(?:->|→)\s*(Đạt QC|Không đạt QC)$/,'Đo nhiệt độ lõi {temp}°C → {outcome}',(m)=>({temp:m[1],outcome:auditT(m[2])})],
 [/^Nhận (ASN-[\w-]+) từ (.+)$/,'Nhận {code} từ {supplier}',(m)=>({code:m[1],supplier:m[2]})],
 [/^Tạo (ASN-[\w-]+) từ (.+), SKU ([\w-]+), ([\d.]+)kg$/,'Tạo {code} từ {supplier}, SKU {sku}, {kg}kg',(m)=>({code:m[1],supplier:m[2],sku:m[3],kg:m[4]})],
 [/^Đã quét (\d+) lô, cập nhật (\d+) lô$/,'Đã quét {scanned} lô, cập nhật {changed} lô',(m)=>({scanned:m[1],changed:m[2]})],
 [/^Tìm thấy (\d+) bản ghi$/,'Tìm thấy {count} bản ghi',(m)=>({count:m[1]})],
 [/^Giữ chỗ ô ([\w-]+) \(Điểm ([\d.]+)\)$/,'Giữ chỗ ô {bin} (Điểm {score})',(m)=>({bin:m[1],score:m[2]})],
 [/^Nhả giữ chỗ cho lô ([\w-]+)$/,'Nhả giữ chỗ cho lô {lot}',(m)=>({lot:m[1]})],
 [/^Hết 20 phút giữ chỗ cho ([\w-]+)$/,'Hết 20 phút giữ chỗ cho {lot}',(m)=>({lot:m[1]})],
 [/^Lý do: ([\s\S]*)$/,'Lý do: {text}',(m)=>({text:m[1]})],
 [/^Di chuyển ([\w-]+)\s*->\s*([\w-]+) \(([\d.]+)kg\)$/,'Di chuyển {from} → {to} ({kg}kg)',(m)=>({from:m[1],to:m[2],kg:m[3]})],
 [/^Tài xế (.+) đã ký nhận ([\d.]+)kg$/,'Tài xế {name} đã ký nhận {kg}kg',(m)=>({name:m[1],kg:m[2]})],
 [/^Mã vận đơn ([\w-]+)$/,'Mã vận đơn {code}',(m)=>({code:m[1]})],
 [/^Lần in lại #(\d+)$/,'Lần in lại #{n}',(m)=>({n:m[1]})],
 [/^Gán (\d+) lô theo hạn dùng ngắn nhất$/,'Gán {n} lô theo hạn dùng ngắn nhất',(m)=>({n:m[1]})],
 [/^Đổi tên → ([\s\S]*)$/,'Đổi tên → {name}',(m)=>({name:m[1]})],
 [/^\[Email\/SMS Giả lập -> (.*)\] Đơn hàng ([\w-]+) \(Vận đơn ([\w-]+)\) ĐÃ XUẤT KHO lúc ([\d -:]+)\.$/,'[Email/SMS Giả lập -> {contact}] Đơn hàng {order} (Vận đơn {tracking}) ĐÃ XUẤT KHO lúc {time}.',(m)=>({contact:m[1],order:m[2],tracking:m[3],time:m[4]})],
];
function localizedAuditDetail(record) {
  const s = record.detail || '';
  const action = record.action || '';
  // Avoid rewriting names, free-form notes or identifiers in Vietnamese.
  if (language === 'vi') {
    if (action.startsWith('Cấu hình sức chứa ô kệ') && /^Max [\d.]+kg \/ [\d.]+m³$/.test(s))
      return s.replace(/^Max /, 'Tối đa ');
    if (action.startsWith('Lưu SKU & Thuộc tính'))
      return s.replace(/ \| Safety ([\d.]+)kg$/, ' | Tồn kho an toàn $1 kg');
    return s;
  }
  for (const [pattern,key,params] of auditPatterns) {
    const match = pattern.exec(s);
    if (match) return auditT(key, params(match));
  }
  return auditTerms.has(s) ? auditT(s) : s;
}
