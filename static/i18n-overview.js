// Translation keys are presentation only. Bin, zone, and lot IDs are unchanged.
const overviewLabels = [
  ['Tổng Tồn kho','Total stock','총 재고','総在庫','总库存'],
  ['{fill}% sức chứa • {vol} / {max} m³','{fill}% capacity • {vol} / {max} m³','용량 {fill}% • {vol} / {max} m³','容量 {fill}% • {vol} / {max} m³','容量 {fill}% • {vol} / {max} m³'],
  ['Trạng thái {count} vùng nhiệt','Temperature zone status ({count})','온도 구역 {count}개 상태','温度区画の状態（{count}区画）','{count} 个温区的状态'],
  ['{count} / {total} Khu chuẩn','{count} / {total} zones in range','{count} / {total}개 구역 정상','{count} / {total} 区画が正常','{count} / {total} 个温区正常'],
  ['Khu {id} {temp}°C','Zone {id} {temp}°C','구역 {id} {temp}°C','区画 {id} {temp}°C','区域 {id} {temp}°C'],
  ['{zones} (Vượt ngưỡng)','{zones} (out of range)','{zones} (범위 초과)','{zones}（範囲外）','{zones}（超出范围）'],
  ['Tất cả đạt chuẩn nhiệt','All zones in range','모든 구역 온도 정상','全区画の温度が正常','所有温区温度正常'],
  ['Việc cần xử lý','Action required','처리 필요','対応が必要','待处理事项'],
  ['{count} cảnh báo','{count} alerts','경고 {count}건','警告 {count}件','{count} 条警报'],
  ['{count} đề xuất cân bằng • {lots} lô cận/hết HSD','{count} rebalancing suggestions • {lots} near-expiry/expired lots','재배치 제안 {count}건 • 유통기한 임박·만료 로트 {lots}개','再配置提案 {count}件 • 期限間近／期限切れ {lots}ロット','{count} 条调拨建议 • {lots} 批临期或过期'],
  ['Chú thích (bấm vào từng ô để xem chi tiết):','Legend (select a status for details):','범례 (상태를 선택하면 상세 설명이 표시됩니다):','凡例（状態を選ぶと詳細を表示）：','图例（点击状态查看详情）：'],
  ['Chú thích (bấm vào từng màu để xem giải thích chi tiết):','Legend (select a color for details):','범례 (색상을 선택하면 상세 설명이 표시됩니다):','凡例（色を選ぶと詳細を表示）：','图例（点击颜色查看详情）：'],
  ['Trống (0%)','Empty (0%)','비어 있음 (0%)','空き (0%)','空置（0%）'],
  ['Ổn định (< 60%)','Stable (< 60%)','안정 (< 60%)','安定（60%未満）','稳定（低于 60%）'],
  ['Tối ưu (60–79%)','Optimal (60–79%)','적정 (60–79%)','最適（60～79%）','适宜（60–79%）'],
  ['Quá tải (≥ 80%)','Overloaded (≥ 80%)','과적 (≥ 80%)','過負荷（80%以上）','超载（≥ 80%）'],
  ['Cách ly (Khóa)','Quarantined (locked)','격리 (잠김)','隔離（ロック済み）','隔离（锁定）'],
  ['Cách ly','Quarantined','격리','隔離','隔离'],
  ['Chưa cấu hình','Not configured','미설정','未設定','未配置'],
  ['Đạt chuẩn nhiệt độ','Temperature in range','온도 정상','温度正常','温度正常'],
  ['Vượt ngưỡng nhiệt độ (Báo động)','Temperature out of range (alarm)','온도 범위 초과 (경보)','温度範囲外（警報）','温度超出范围（警报）'],
  ['Vượt ngưỡng','Out of range','범위 초과','範囲外','超出范围'],
  ['Trống','Empty','비어 있음','空き','空置'],
  ['Cần khai báo','Needs configuration','설정 필요','要設定','需要配置'],
  ['Giữ chỗ ({time})','Reserved ({time})','예약됨 ({time})','予約済み（{time}）','已预留（{time}）'],
  ['Không tính cân bằng','Excluded from rebalancing','재배치 대상 제외','再配置の対象外','不参与调拨'],
  ['T{level} • {kg} kg','Level {level} • {kg} kg','{level}층 • {kg} kg','{level}段 • {kg} kg','{level} 层 • {kg} kg'],
  ['{value}% đầy','{value}% full','{value}% 사용','使用率 {value}%','占用 {value}%'],
  ['Dãy {code}','Aisle {code}','통로 {code}','通路 {code}','通道 {code}'],
  ['Khu A — Đông lạnh','Zone A — Frozen','A 냉동 구역','A 冷凍区','A 区 — 冷冻'],
  ['Khu B — Lạnh','Zone B — Chilled','B 냉장 구역','B 冷蔵区','B 区 — 冷藏'],
  ['Khu C — Mát','Zone C — Cool','C 저온 구역','C 低温区','C 区 — 凉藏'],
  ['FROZEN FOODS, SEAFOOD, thịt đông (-25°C ~ -18°C)','Frozen food, seafood and meat (−25°C to −18°C)','냉동식품, 해산물, 냉동육 (−25°C~−18°C)','冷凍食品・魚介類・冷凍肉（−25°C～−18°C）','冷冻食品、海鲜和肉类（−25°C 至 −18°C）'],
  ['DAIRY, DELI, EGGS, thịt tươi (0°C ~ 4°C)','Dairy, deli products, eggs and fresh meat (0°C to 4°C)','유제품, 즉석식품, 달걀, 신선육 (0°C~4°C)','乳製品・惣菜・卵・生肉（0°C～4°C）','乳制品、熟食、鸡蛋和鲜肉（0°C 至 4°C）'],
  ['PRODUCE — Rau củ quả (8°C ~ 12°C)','Fruit and vegetables (8°C to 12°C)','과일과 채소 (8°C~12°C)','青果（8°C～12°C）','果蔬（8°C 至 12°C）'],
  ['Dãy A1: Thịt & Hải sản sống đông','Aisle A1: Frozen raw meat and seafood','A1 통로: 냉동 생고기와 해산물','通路 A1：冷凍の生肉・魚介類','A1 通道：冷冻生肉和海鲜'],
  ['Dãy A2: Đồ đông lạnh đóng gói','Aisle A2: Packaged frozen food','A2 통로: 포장 냉동식품','通路 A2：包装済み冷凍食品','A2 通道：包装冷冻食品'],
  ['Dãy B1: Thịt sống tươi','Aisle B1: Fresh raw meat','B1 통로: 신선 생고기','通路 B1：生肉','B1 通道：鲜生肉'],
  ['Dãy B2: Sữa & Trứng','Aisle B2: Dairy and eggs','B2 통로: 유제품과 달걀','通路 B2：乳製品と卵','B2 通道：乳制品和鸡蛋'],
  ['Dãy B3: Đồ ăn liền (DELI)','Aisle B3: Ready-to-eat food (DELI)','B3 통로: 즉석식품 (DELI)','通路 B3：そのまま食べられる食品（DELI）','B3 通道：即食食品（DELI）'],
  ['Dãy C1: Rau lá & Quả tươi','Aisle C1: Leafy greens and fresh fruit','C1 통로: 잎채소와 신선 과일','通路 C1：葉物野菜と生鮮果実','C1 通道：叶菜和鲜果'],
  ['Dãy C2: Nông sản bảo quản mát','Aisle C2: Cool-stored produce','C2 통로: 저온 보관 농산물','通路 C2：低温保存の農産物','C2 通道：凉藏农产品'],
  ['Thịt sống','Raw meat','생고기','生肉','生肉'],
  ['Thủy hải sản sống','Raw seafood','날해산물','生の魚介類','生鲜水产'],
  ['Thực phẩm chín / Ăn liền','Cooked / ready-to-eat','조리식품 / 즉석식품','調理済み／即食食品','熟食 / 即食食品'],
  ['Sữa & Chế phẩm sữa','Dairy products','유제품','乳製品','乳制品'],
  ['Rau củ quả tươi','Fresh produce','신선 농산물','生鮮青果','新鲜果蔬'],
  ['Thực phẩm / Gia vị nặng mùi','Strong-smelling foods / seasonings','향이 강한 식품 / 조미료','においの強い食品／調味料','气味浓烈的食品 / 调味品'],
  ['Giải thích Trạng thái Heatmap','Heatmap status guide','히트맵 상태 안내','ヒートマップの状態ガイド','热力图状态说明'],
  ['Điều kiện hiển thị','Display condition','표시 조건','表示条件','显示条件'],
  ['Ý nghĩa & Tác động thực tế','Meaning and impact','의미 및 영향','意味と影響','含义及影响'],
  ['Hướng dẫn xử lý cho người dùng','What to do','처리 방법','対応方法','处理方法'],
  ['Chi tiết Vị trí {id} (Khu {zone} - Dãy {row} - Tầng {level})','Bin details {id} (Zone {zone} · Aisle {row} · Level {level})','보관 위치 상세 {id} (구역 {zone} · 통로 {row} · {level}층)','棚位置の詳細 {id}（区画 {zone}・通路 {row}・{level}段）','库位详情 {id}（区域 {zone} · 通道 {row} · {level} 层）'],
  ['Max(Thể tích, KL)','Max (volume, weight)','최댓값 (부피, 중량)','最大値（容積・重量）','最大值（体积、重量）'],
  ['KL: {weight}% | TT: {volume}%','Weight: {weight}% | Volume: {volume}%','중량: {weight}% | 부피: {volume}%','重量：{weight}% | 容積：{volume}%','重量：{weight}% | 体积：{volume}%'],
  ['Nhiệt độ ô','Bin temperature','보관 위치 온도','棚位置の温度','库位温度'],
  ['Đạt chuẩn','In range','정상','範囲内','符合标准'],
  ['Bất thường','Abnormal','이상','異常','异常'],
  ['Ô liền kề','Adjacent bins','인접 보관 위치','隣接棚位置','相邻库位'],
  ['Mở khóa Cách ly','Release quarantine','격리 해제','隔離解除','解除隔离'],
  ['Khóa Cách ly vị trí (FR-INV-08)','Quarantine bin (FR-INV-08)','보관 위치 격리 (FR-INV-08)','棚位置を隔離 (FR-INV-08)','锁定并隔离库位（FR-INV-08）'],
  ['Hủy giữ chỗ 20p','Release 20-minute reservation','20분 예약 해제','20分の予約を解除','取消 20 分钟预留'],
  ['Các lô hàng đang lưu ({count})','Stored lots ({count})','보관 중인 로트 ({count})','保管中のロット（{count}）','在库批次（{count}）'],
  ['{kg} kg • {vol} m³ • HSD: {date} ({days} ngày) • Trạng thái:','{kg} kg • {vol} m³ • Expiry: {date} ({days} days) • Status:','{kg} kg • {vol} m³ • 유통기한: {date} ({days}일) • 상태:','{kg} kg • {vol} m³ • 使用期限：{date}（{days}日） • 状態：','{kg} kg • {vol} m³ • 有效期：{date}（{days} 天） • 状态：'],
  ['Lập lệnh luân chuyển','Create transfer order','이동 지시 생성','移動指示を作成','创建调拨单'],
  ['Lập phiếu hủy','Create disposal request','폐기 요청 생성','廃棄申請を作成','创建报废申请'],
  ['Ô kệ hiện đang trống.','This bin is empty.','이 보관 위치는 비어 있습니다.','この棚位置は空です。','此库位没有货物。'],
  ['Nhập lý do khóa cách ly vị trí:','Enter the reason for quarantining this bin:','보관 위치를 격리할 사유를 입력하세요:','棚位置を隔離する理由を入力してください：','请输入隔离库位的原因：'],
  ['Sai lệch nhiệt độ dàn lạnh','Cooling temperature deviation','냉각 온도 편차','冷却温度のずれ','制冷温度偏差'],
  ['Đã khóa cách ly ô {id}.','Bin {id} quarantined.','보관 위치 {id} 격리 완료.','棚位置 {id} を隔離しました。','已隔离库位 {id}。'],
  ['Đã mở khóa ô {id}.','Bin {id} unlocked.','보관 위치 {id} 잠금 해제 완료.','棚位置 {id} のロックを解除しました。','已解锁库位 {id}。'],
  ['Đã nhả giữ chỗ ô {id}.','Bin {id} reservation released.','보관 위치 {id}의 예약을 해제했습니다.','棚位置 {id} の予約を解除しました。','已取消库位 {id} 的预留。'],
  ['Đã lập lệnh chuyển sang ô {id}. Nhân viên cất hàng cần xác nhận hai mã ô.','Created a transfer to bin {id}. Putaway staff must verify both bin codes.','보관 위치 {id}(으)로 이동 지시를 생성했습니다. 적치 직원이 두 위치 코드를 확인해야 합니다.','棚位置 {id} への移動指示を作成しました。棚入れ担当者は両方の位置コードを確認してください。','已创建调拨至库位 {id} 的指令。上架人员须确认两个库位编码。'],
  ['Lý do tiêu hủy (Quá hạn sử dụng / Hư hỏng nhiệt độ / Hư hỏng bao bì):','Reason for disposal (expired / temperature damage / package damage):','폐기 사유 (기한 만료 / 온도 손상 / 포장 손상):','廃棄理由（期限切れ／温度異常による損傷／包装破損）：','报废原因（过期 / 温度异常受损 / 包装破损）：'],
  ['Đã lập Phiếu đề nghị tiêu hủy (FR-INV-14). Vào mục Tồn kho -> Tiêu hủy để phê duyệt.','Disposal request created (FR-INV-14). Go to Inventory → Disposal to approve.','폐기 요청을 생성했습니다 (FR-INV-14). 재고 → 폐기에서 승인하세요.','廃棄申請を作成しました (FR-INV-14)。在庫 → 廃棄で承認してください。','已创建报废申请（FR-INV-14）。请在库存 → 报废中审批。'],
];

// In order: title, condition, meaning, action. Vietnamese uses the original text.
const overviewDetails = {
  empty: [
    ['Empty (0%) — Ready for stock','비어 있음 (0%) — 입고 가능','空き（0%）— 保管可能','空置（0%）— 可存放货物'],
    ['Configured bin with 0% weight and volume in use.','설정된 보관 위치의 중량 및 부피 사용률이 0%입니다.','設定済みの棚位置で重量と容積の使用率が0%です。','已配置库位的重量和体积使用率均为 0%。'],
    ['The bin is unlocked and at a normal temperature. It is a preferred location for new stock or stock from an overloaded bin.','잠금이 없고 온도가 정상인 빈 위치로, 새 재고나 과적 위치의 재고를 우선 보관할 수 있습니다.','施錠されていない正常温度の空き棚です。新規在庫や過負荷棚からの移動先として優先されます。','库位未锁定且温度正常，可优先存放新货或接收超载库位调出的货物。'],
    ['Choose it for putaway or for rebalancing from a bin at 80% or more.','적치 또는 80% 이상 사용 중인 위치의 재배치 대상으로 선택할 수 있습니다.','棚入れ、または使用率80%以上の棚からの再配置先として選べます。','可用于上架，或接收使用率达到 80% 的库位调出的货物。'],
  ],
  low: [
    ['Stable (< 60%) — Capacity available','안정 (< 60%) — 여유 공간 있음','安定（60%未満）— 余裕あり','稳定（低于 60%）— 容量充足'],
    ['The greater of weight and volume utilization is above 0% and below 60%.','중량·부피 사용률 중 큰 값이 0% 초과 60% 미만입니다.','重量と容積の使用率の大きい方が0%超、60%未満です。','重量和体积使用率中的较大值大于 0% 且低于 60%。'],
    ['There is ample capacity and cold air can circulate between pallets.','공간이 충분하여 팔레트 사이로 찬 공기가 잘 순환합니다.','空間に余裕があり、パレット間で冷気が循環します。','剩余容量充足，冷空气可在托盘之间流通。'],
    ['Add compatible stock. Long-term use below 30% may trigger a consolidation suggestion.','같거나 서로 호환되는 식품을 적치하세요. 30% 미만이 오래 지속되면 재고 통합을 제안할 수 있습니다.','適合する在庫を追加できます。30%未満が長く続く場合は集約が提案されることがあります。','可增加相容货物。长期低于 30% 时，系统可能建议合并存放。'],
  ],
  optimal: [
    ['Optimal (60–79%) — Efficient capacity use','적정 (60–79%) — 효율적인 용량 사용','最適（60～79%）— 効率的な利用','适宜（60–79%）— 容量利用高效'],
    ['The greater of weight and volume utilization is 60% to 79.9%.','중량·부피 사용률 중 큰 값이 60~79.9%입니다.','重量と容積の使用率の大きい方が60～79.9%です。','重量和体积使用率中的较大值为 60% 至 79.9%。'],
    ['Good use of space while allowing cold air to circulate.','공간을 효율적으로 쓰면서 냉기를 순환시킬 수 있습니다.','スペースを効率よく使いながら冷気を循環させられます。','兼顾空间利用与冷空气循环。'],
    ['Maintain this level and ship lots with the earliest expiry first (FEFO).','현재 수준을 유지하고 유통기한이 빠른 로트부터 출고하세요 (FEFO).','現在の水準を保ち、期限が早いロットから出荷してください（FEFO）。','保持当前水平，按先到期先出（FEFO）发货。'],
  ],
  overload: [
    ['Overloaded (≥ 80%) — Rebalance stock','과적 (≥ 80%) — 재배치 필요','過負荷（80%以上）— 再配置が必要','超载（≥ 80%）— 需要调拨'],
    ['The greater of weight and volume utilization is at least 80%; 90% and above is severe.','중량·부피 사용률 중 큰 값이 80% 이상이며 90% 이상은 심각 상태입니다.','重量と容積の使用率の大きい方が80%以上です。90%以上は重大です。','重量和体积使用率中的较大值达到 80%；达到 90% 为严重超载。'],
    ['High utilization may restrict airflow, create temperature differences, and obstruct warehouse tasks.','높은 사용률은 냉기 흐름을 막아 온도 편차를 만들고 작업을 방해할 수 있습니다.','高い使用率は冷気を遮り、温度むらや作業の妨げにつながります。','高占用率可能阻碍冷空气流动，造成局部温差并影响仓库作业。'],
    ['Putaway suggestions exclude this bin. Open the bin or Alerts & capacity to move stock to a suitable empty bin.','적치 추천에서 해당 위치를 제외합니다. 위치 상세 또는 경고 및 용량에서 적절한 빈 위치로 이동하세요.','棚入れ提案から除外されます。棚位置の詳細または警告と容量から適切な空き棚へ移動してください。','上架建议将排除此库位。请在库位详情或警报与容量页面选择合适的空库位调拨。'],
  ],
  quarantine: [
    ['Quarantined (locked) — Restricted bin','격리 (잠김) — 사용 제한 위치','隔離（ロック済み）— 使用制限棚','隔离（锁定）— 受限库位'],
    ['The bin is quarantined or contains stock awaiting disposal.','위치가 격리되어 있거나 폐기 대기 재고가 있습니다.','棚位置が隔離中、または廃棄待ちの在庫があります。','库位已隔离，或存有待报废货物。'],
    ['Stock is blocked from ordinary use. The bin is excluded from rebalancing.','일반 작업이 제한되며 재배치 대상에서 제외됩니다.','通常の出入庫には使用できず、再配置の対象外です。','禁止常规出入库，此库位也不参与调拨。'],
    ['Open the bin to see the reason. Ask an authorized operator to resolve the quarantine or arrange disposal.','위치 상세에서 사유를 확인하세요. 권한이 있는 담당자가 격리 해제 또는 폐기를 처리해야 합니다.','棚位置の詳細で理由を確認し、権限のある担当者が隔離解除または廃棄を処理してください。','打开库位详情查看原因，由有权限的人员解除隔离或办理报废。'],
  ],
  unconfigured: [
    ['Not configured — Capacity missing','미설정 — 용량 없음','未設定 — 容量が未入力','未配置 — 缺少容量'],
    ['The maximum weight or volume is zero.','최대 중량 또는 부피가 0입니다.','最大重量または最大容積が0です。','最大承重或最大体积为 0。'],
    ['Utilization cannot be calculated. The bin is unavailable for putaway.','사용률을 계산할 수 없으며 적치할 수 없습니다.','使用率を計算できないため棚入れできません。','无法计算占用率，该库位不能上架。'],
    ['Set the maximum weight (kg) and volume (m³) under Reports & settings.','보고서 및 설정에서 최대 중량 (kg)과 부피 (m³)를 설정하세요.','レポートと設定で最大重量 (kg) と最大容積 (m³) を設定してください。','在报表与设置中配置最大承重（kg）与体积（m³）。'],
  ],
  temp_ok: [
    ['Temperature in range — Safe storage','온도 정상 — 안전 보관','温度正常 — 安全に保管可能','温度正常 — 安全存储'],
    ['The sensor reading is within the zone range: A −25 to −18°C, B 0 to 4°C, C 8 to 12°C.','센서 온도가 구역 범위 안에 있습니다: A −25~−18°C, B 0~4°C, C 8~12°C.','センサー温度は区画の範囲内です：A −25～−18°C、B 0～4°C、C 8～12°C。','传感器温度在温区范围内：A −25 至 −18°C，B 0 至 4°C，C 8 至 12°C。'],
    ['Stable temperature supports food quality and shelf life.','안정적인 온도는 식품 품질과 유통기한 유지에 도움이 됩니다.','安定した温度は食品の品質と保存性を保ちます。','稳定温度有助于维持食品品质及保质期。'],
    ['Continue monitoring. The system records temperature every five minutes.','계속 모니터링하세요. 시스템은 5분마다 온도를 기록합니다.','監視を続けてください。システムは5分ごとに温度を記録します。','继续监测，系统每 5 分钟记录一次温度。'],
  ],
  temp_bad: [
    ['Temperature out of range — Cooling alarm','온도 범위 초과 — 냉각 경보','温度範囲外 — 冷却警報','温度超出范围 — 制冷警报'],
    ['The reading is outside the zone minimum–maximum range.','측정값이 구역의 최저·최고 허용 범위를 벗어났습니다.','測定値が区画の許容最小・最大範囲を外れています。','测量值超出温区允许的最低和最高温度范围。'],
    ['Food may thaw or spoil. Putaway is blocked until the temperature returns to range.','해동이나 변질 위험이 있습니다. 온도가 정상으로 돌아올 때까지 적치를 제한합니다.','解凍や劣化のおそれがあります。温度が正常に戻るまで棚入れできません。','货物可能解冻或变质。温度恢复前禁止上架。'],
    ['Check doors and refrigeration. In the demo, reset the simulated temperature after resolving the issue.','문과 냉각장치를 확인하세요. 데모에서는 해결 후 모의 온도를 정상 범위로 되돌리세요.','扉や冷却設備を確認してください。デモでは原因解消後にシミュレーターで温度を戻してください。','请检查库门和制冷设备。演示中处理完成后，将模拟温度恢复至正常范围。'],
  ],
};

overviewLabels.push(
  ['Đã xử lý','Resolved','처리 완료','対応済み','已处理'],
  ['Không có cảnh báo.','No alerts.','경고가 없습니다.','警告はありません。','没有警报。'],
  ['Khu {zone} đạt mức lấp đầy {fill}% (≥80%)','Zone {zone} reached {fill}% utilization (≥80%)','구역 {zone} 사용률 {fill}% (≥80%)','区画 {zone} の使用率は {fill}%（80%以上）','区域 {zone} 占用率达到 {fill}%（≥80%）'],
  ['{zone} cần cân bằng tải hoặc điều phối sang khu khác (FR-MIS-11).','Rebalance stock in {zone} or move it to another zone (FR-MIS-11).','{zone} 재고를 재배치하거나 다른 구역으로 옮기세요 (FR-MIS-11).','{zone} の在庫を再配置するか、別の区画へ移動してください（FR-MIS-11）。','请在 {zone} 内调拨或移至其他区域（FR-MIS-11）。'],
  ['Bất thường nhiệt độ tại {zone}','Temperature out of range in {zone}','{zone} 온도 범위 초과','{zone} で温度異常','{zone} 温度异常'],
  ['Nhiệt độ hiện tại {temp}°C (Chuẩn: {min}°C ~ {max}°C).','Current temperature: {temp}°C (range: {min}°C to {max}°C).','현재 온도: {temp}°C (정상 범위: {min}°C~{max}°C).','現在の温度：{temp}°C（許容範囲：{min}°C～{max}°C）。','当前温度：{temp}°C（正常范围：{min}°C 至 {max}°C）。'],
  ['Chạm ngưỡng Safety Stock: {sku}','Safety stock threshold: {sku}','안전재고 기준 도달: {sku}','安全在庫の基準に到達：{sku}','达到安全库存阈值：{sku}'],
  ['Tồn khả dụng {kg} kg ≤ ngưỡng an toàn {limit} kg (FR-INV-06).','Available {kg} kg ≤ safety stock {limit} kg (FR-INV-06).','가용 재고 {kg} kg ≤ 안전재고 {limit} kg (FR-INV-06).','引当可能 {kg} kg ≤ 安全在庫 {limit} kg（FR-INV-06）。','可用库存 {kg} kg ≤ 安全库存 {limit} kg（FR-INV-06）。'],
  ['{sku} tại {bin} ({kg} kg) — {expiry}.','{sku} in {bin} ({kg} kg) — {expiry}.','{bin}의 {sku} ({kg} kg) — {expiry}.','{bin} の {sku}（{kg} kg）— {expiry}。','{bin} 中的 {sku}（{kg} kg）— {expiry}。'],
  ['Quá hạn {days} ngày','Expired {days} days ago','유통기한 {days}일 경과','期限切れから {days} 日','已过期 {days} 天'],
  ['Còn {days} ngày','{days} days remaining','{days}일 남음','残り {days} 日','还剩 {days} 天'],
  ['Hạn dùng hôm nay','Expires today','오늘 유통기한 만료','本日が期限','今天到期'],
  ['Thời gian nhận hàng trung bình toàn kho (Cửa nhận): {sec} giây','Average warehouse receiving time (dock): {sec} seconds','창고 평균 입고 시간 (도크): {sec}초','倉庫全体の平均入荷時間（荷受口）：{sec}秒','仓库平均收货时间（收货口）：{sec} 秒'],
  ['Chưa có mẫu', 'No samples yet', '측정값 없음', '測定データなし', '暂无样本'],
  ['{sec} giây', '{sec} s', '{sec}초', '{sec}秒', '{sec} 秒'],
  ['Đang ngừng cấp phát','Allocation paused','할당 중지됨','引当停止中','已暂停分配'],
  ['Sửa thông tin lô','Edit lot details','로트 정보 수정','ロット情報を編集','编辑批次信息'],
  ['Lưu thông tin lô','Save lot details','로트 정보 저장','ロット情報を保存','保存批次信息'],
  ['Mở cấp phát cho đơn mới','Resume allocation to new orders','신규 주문 할당 재개','新規注文への引当を再開','恢复向新订单分配'],
  ['Ngừng cấp phát cho đơn mới','Pause allocation to new orders','신규 주문 할당 중지','新規注文への引当を停止','暂停向新订单分配'],
  ['Đổi quyền cấp phát cho đơn mới? Tồn thực tế vẫn giữ nguyên.','Change eligibility for new orders? On-hand stock stays unchanged.','신규 주문 할당 상태를 변경하시겠습니까? 실제 재고는 그대로입니다.','新規注文への引当設定を変更しますか？実在庫は変わりません。','更改新订单分配状态？实际库存保持不变。'],
  ['Đã cập nhật lô hàng.','Lot updated.','로트가 업데이트되었습니다.','ロットを更新しました。','批次已更新。'],
  ['Hạn sử dụng không hợp lệ.','Invalid expiry date.','유통기한이 올바르지 않습니다.','有効期限が無効です。','有效期无效。'],
  ['Hạn sử dụng không được trước ngày nhập kho.','Expiry date cannot be before the receiving date.','유통기한은 입고일 이전일 수 없습니다.','有効期限は入荷日より前にできません。','有效期不能早于入库日期。'],
  ['Nhà cung cấp không được để trống.','Supplier cannot be blank.','공급업체를 비워 둘 수 없습니다.','仕入先は必須です。','供应商不能为空。'],
  ['Lô đang giữ cho đơn xuất hoặc đang điều chuyển; chưa thể đổi hạn hoặc ngừng cấp phát.','Lot is allocated to an outbound order or is being transferred. Expiry and allocation cannot be changed yet.','로트가 출고 주문에 할당되었거나 이동 중입니다. 아직 유통기한 또는 할당을 바꿀 수 없습니다.','出荷注文への引当中か移動中です。有効期限や引当設定は変更できません。','批次已分配给出库单或正在调拨，暂不能修改有效期或暂停分配。'],
  ['Không tìm thấy lô còn tồn để cập nhật.','No on-hand lot found to update.','수정할 재고 로트를 찾을 수 없습니다.','更新対象の在庫ロットが見つかりません。','未找到可更新的在库批次。'],
  ['TB nhận tại cửa (quét → đối chiếu): {duration}', 'Avg. receiving at dock (scan to match): {duration}', '하역장 평균 입고 시간 (스캔 → 대조): {duration}', '荷受口の平均入荷時間（スキャン→照合）：{duration}', '收货口平均收货时间（扫码→核对）：{duration}'],
  ['QC tại cửa lệch nhiệt, hàng phù hợp khu này (24 giờ): {count}', 'Out-of-range dock QC for goods suited to this zone (24 h): {count}', '이 구역에 적합한 화물의 입고 QC 온도 이탈(24시간): {count}건', 'このゾーン向け荷物の荷受口QC温度逸脱（24時間）：{count}件', '适合本区货物的收货口 QC 温度超限（24 小时）：{count} 次'],
  ['QC lệch nhiệt chưa xác định khu (24 giờ): {count}', 'Unassigned out-of-range QC readings (24 h): {count}', '구역 미지정 QC 온도 이탈(24시간): {count}건', 'ゾーン未割当のQC温度逸脱（24時間）：{count}件', '未归区的 QC 温度超限（24 小时）：{count} 次'],
  ['Đầy: {fill}% | TB cất: {put} | TB lấy: {pick} | Mẫu nhiệt lệch (24 giờ): {faults}', 'Utilization: {fill}% | Avg. putaway: {put} | Avg. picking: {pick} | Out-of-range readings (24 h): {faults}', '사용률: {fill}% | 평균 적치: {put} | 평균 피킹: {pick} | 온도 범위 초과(24시간): {faults}건', '使用率：{fill}% | 平均棚入れ：{put} | 平均ピッキング：{pick} | 温度範囲外（24時間）：{faults}件', '占用率：{fill}% | 平均上架：{put} | 平均拣货：{pick} | 温度超限记录（24 小时）：{faults} 次'],
  ['Ô từ 80% chuyển đỏ. Cảnh báo quá tải chỉ phát khi cả khu đạt từ 80%.', 'Bins turn red at 80%. Overload alerts are triggered only when the zone reaches 80%.', '칸 사용률이 80% 이상이면 빨간색으로 표시됩니다. 구역 전체가 80%에 도달해야 과부하 경고가 발생합니다.', '棚の使用率が80%以上になると赤色で表示されます。過負荷警告はゾーン全体が80%以上になった場合にのみ発生します。', '库位占用率达到 80% 时显示红色。仅当整个库区达到 80% 时才发出超载警报。'],
  ['Xem đề xuất cân bằng tải và kiểm tra sức chứa trước khi điều chuyển.', 'Review load balancing suggestions and check capacity before transferring.', '이동 전에 적재 균형 제안과 수용량을 확인하세요.', '移動前に負荷分散の提案と空き容量を確認してください。', '移库前请查看负载均衡建议并检查剩余容量。'],
  ['Đầy: {fill}% | TB Cất/Lấy: {sec}s | Lỗi nhiệt: {faults}','Utilization: {fill}% | Avg. putaway/pick: {sec}s | Temperature anomalies: {faults}','사용률: {fill}% | 평균 적치·피킹: {sec}초 | 온도 이상: {faults}건','使用率：{fill}% | 平均棚入れ・ピッキング：{sec}秒 | 温度異常：{faults}件','占用率：{fill}% | 平均上架/拣货：{sec} 秒 | 温度异常：{faults} 次'],
  ['Vận hành ổn định','Operating normally','정상 운영','正常稼働','运行正常'],
  ['Lập lệnh điều chuyển','Create transfer','이동 지시 생성','移動指示を作成','创建调拨'],
  ['Tải trọng các kệ đang cân bằng.','Rack loads are balanced.','선반 하중이 균형을 이루고 있습니다.','棚の荷重は均衡しています。','货架载荷已平衡。'],
  ['Ô {bin} ({fill}% < 30%)','Bin {bin} ({fill}% < 30%)','보관 위치 {bin} ({fill}% < 30%)','棚位置 {bin}（{fill}% < 30%）','库位 {bin}（{fill}% < 30%）'],
  ['Gợi ý dồn sang {bin} ({fill}%)','Suggested consolidation into {bin} ({fill}%)','{bin} ({fill}%)로 통합 제안','{bin}（{fill}%）への集約を推奨','建议合并到 {bin}（{fill}%）'],
  ['Lập lệnh dồn hàng','Create consolidation order','재고 통합 지시 생성','集約指示を作成','创建合并调拨指令'],
  ['Không có ô kệ lấp đầy dưới 30%.','No bins below 30% utilization.','사용률이 30% 미만인 위치가 없습니다.','使用率30%未満の棚位置はありません。','没有占用率低于 30% 的库位。'],
  ['Đã lập lệnh chuyển sang ô {id}.','Created a transfer to {id}.','{id}(으)로 이동 지시를 생성했습니다.','{id} への移動指示を作成しました。','已创建调拨至 {id} 的指令。'],
);

function localizedWarehouseAlert(alert) {
  if (language === 'vi' || !alert.presentation) return alert;
  const p = alert.presentation;
  if (alert.type === 'overload') {
    return {
      title:t('Khu {zone} đạt mức lấp đầy {fill}% (≥80%)', {zone:p.zone_id, fill:p.fill}),
      message:t('{zone} cần cân bằng tải hoặc điều phối sang khu khác (FR-MIS-11).', {zone:t(p.zone_name)}),
    };
  }
  if (alert.type === 'temperature') {
    return {
      title:t('Bất thường nhiệt độ tại {zone}', {zone:t(p.zone_name)}),
      message:t('Nhiệt độ hiện tại {temp}°C (Chuẩn: {min}°C ~ {max}°C).', p),
    };
  }
  const sku = skuDisplayName(p.sku_code, p.sku_name);
  if (alert.type === 'safety_stock') {
    return {
      title:t('Chạm ngưỡng Safety Stock: {sku}', {sku}),
      message:t('Tồn khả dụng {kg} kg ≤ ngưỡng an toàn {limit} kg (FR-INV-06).', p),
    };
  }
  if (alert.type === 'expiry') {
    const expiry = p.days < 0 ? t('Quá hạn {days} ngày', {days:-p.days})
      : p.days === 0 ? t('Hạn dùng hôm nay') : t('Còn {days} ngày', p);
    return {
      title:`${statusLabel(p.days < 0 ? 'expired' : 'near_expiry')}: ${p.lot_code}`,
      message:t('{sku} tại {bin} ({kg} kg) — {expiry}.', {...p, sku, expiry}),
    };
  }
  return alert;
}
