# FrostFlow WMS · Sơ đồ thực thể và quan hệ dữ liệu (ERD)

[Tổng quan dự án](../README.md) · [DFD và luồng dữ liệu](DFD.md) · [ERD và lược đồ quan hệ gốc của nhóm](https://drive.google.com/drive/folders/1KT-gTHOklQvLQSlx2wcpBnBdX2Gca8Nt)

Tài liệu có hai góc nhìn. **Mô hình đang chạy** trả lời câu hỏi “mã hiện tại lưu và liên kết dữ liệu như thế nào?”. **Thiết kế quan hệ của nhóm** trả lời “nếu triển khai cơ sở dữ liệu, các bảng nghiệp vụ được tách thế nào?”. Các hình ở phần thiết kế được vẽ lại ở mức tổng hợp từ các bộ `ERD_*.drawio` và các trang `Schema`/`Relationships` của 5 tệp `Relational_Schema_FrostFlow_TV1.xlsx` đến `TV5.xlsx` trong Drive. Dùng workbook từng phân hệ nếu cần kiểu dữ liệu, khóa và điều kiện chi tiết của từng cột.

**Cách đọc:** mỗi hình chỉ vẽ các quan hệ cốt lõi; bảng ngay bên dưới giữ đủ quan hệ và trường đã mô tả. Ở hai đầu quan hệ, vòng tròn là không bắt buộc, vạch là một, chân quạ là nhiều.

## 1. Mô hình đang chạy: đối tượng trong RAM

[`app.py`](../app.py) tạo `FrostFlowStore` từ [`models.py`](../models.py). Phần lớn bản ghi là các lớp dữ liệu Python, tra theo khóa của từ điển hoặc giữ trong danh sách. **Không có bảng SQL đang chạy, migration hay khóa ngoại được CSDL thực thi.** Quan hệ dưới đây mô tả tham chiếu logic mà mã xử lý; “khóa” nghĩa là mã định danh để tra bản ghi, không phải khai báo PK/FK vật lý.

### 1.1 Hàng hóa, nhận hàng, tồn kho và xuất hàng

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    SKU ||--o{ ASN_RECORD : "mã hàng nhận"
    SKU ||--o{ INVENTORY_LOT : "mã hàng của lô"
    ZONE ||--o{ BIN_LOCATION : "chứa ô kệ"
    BIN_LOCATION ||--o{ INVENTORY_LOT : "vị trí hiện tại"
    ASN_RECORD |o..o| INVENTORY_LOT : "mã lô khi cất thành công"
```

| Từ thực thể | Đến thực thể | Bội số (cú pháp ERD) | Ý nghĩa |
|---|---|---|---|
| `SKU` | `ASN_RECORD` | &#124;&#124;--o{ | mã hàng nhận |
| `SKU` | `INVENTORY_LOT` | &#124;&#124;--o{ | mã hàng của lô |
| `ZONE` | `BIN_LOCATION` | &#124;&#124;--o{ | chứa ô kệ |
| `BIN_LOCATION` | `INVENTORY_LOT` | &#124;&#124;--o{ | vị trí hiện tại |
| `BIN_LOCATION` | `ACTIVE_RESERVATION` | &#124;&#124;--o&#124; | giữ chỗ hiện tại |
| `ASN_RECORD` | `ACTIVE_RESERVATION` | &#124;&#124;--o&#124; | giữ ô theo ID phiếu |
| `ASN_RECORD` | `INVENTORY_LOT` | &#124;o..o&#124; | mã lô khi cất thành công |
| `INVENTORY_LOT` | `CYCLE_COUNT_TASK` | &#124;&#124;--o{ | đối tượng kiểm kê |
| `INVENTORY_LOT` | `TRANSFER_ORDER` | &#124;&#124;--o{ | đối tượng điều chuyển |
| `INVENTORY_LOT` | `DISPOSAL_REQUEST` | &#124;&#124;--o{ | đối tượng đề nghị hủy |
| `SKU` | `OUTBOUND_ORDER` | &#124;&#124;--o{ | mã hàng yêu cầu |
| `WAVE` | `OUTBOUND_ORDER` | &#124;o--o{ | gom theo đợt |
| `OUTBOUND_ORDER` | `FEFO_LINE` | &#124;&#124;--o{ | danh sách gắn trong đơn |
| `INVENTORY_LOT` | `FEFO_LINE` | &#124;&#124;--o{ | lô được phân bổ |
| `BIN_LOCATION` | `FEFO_LINE` | &#124;&#124;--o{ | vị trí lúc phân bổ |

| Thực thể | Trường minh họa |
|---|---|
| `ASN_RECORD` | `string id`, `string asn_code`, `string lot_code`, `string sku_code`, `float received_weight_kg`, `float qc_temp`, `string qc_result`, `string status` |
| `INVENTORY_LOT` | `string id`, `string lot_code`, `string sku_code`, `string bin_id`, `float weight_kg`, `float volume_m3`, `string expiry_date`, `string status` |
| `FEFO_LINE` | `string lot_id`, `string bin_id`, `float take_kg`, `boolean picked` |
| `OUTBOUND_ORDER` | `string id`, `string order_code`, `float requested_weight_kg`, `string wave_id`, `string status` |

- **ASN (phiếu báo hàng về):** `asns[id]` có một SKU và mang cả khối lượng dự kiến/thực nhận, nhiệt độ QC, kết quả kiểm, lỗi, quyết định ngoại lệ. Khi xác nhận cất thành công, mã chép `ASNRecord.lot_code` sang đối tượng `InventoryLot` mới; lô mẫu có thể không đi qua ASN. Không có cột `asn_id` trong lớp `InventoryLot` và không có bảng nhận hàng/QC riêng.
- **Kho và giữ chỗ:** `zones[id]` quản lý dải nhiệt. `bins[id]` lưu khu, dãy, tầng, cột, tải trọng, thể tích và danh sách ô liền kề. `reservations[bin_id]` chỉ giữ trạng thái đang hoạt động, không phải kho lịch sử; quy trình gợi ý cất giữ theo ID ASN và nhả sau xác nhận/hủy/hết hạn. Một `InventoryLot` có một ô hiện tại; điều chuyển đổi `bin_id`, không tạo thêm dòng tồn song song cho cùng đối tượng lô.
- **Kiểm kê, điều chuyển, tiêu hủy:** các đối tượng lưu `lot_id` và thông tin tại lúc lập phiếu. `TransferOrder` có cả `from_bin` và `to_bin`. `CycleCountTask` lưu lượng sổ sách, lượng đếm và trạng thái duyệt; `DisposalRequest` lưu lượng, lý do và trạng thái. Mã nghiệp vụ kiểm điều kiện khi ghi, không trông chờ vào FK của cơ sở dữ liệu.
- **Xuất hàng:** `orders[id]` hiện chứa một SKU; `assigned_lots` là danh sách dòng FEFO (ưu tiên lô hết hạn trước) bên trong đơn, không phải bảng `FEFO_LINE`. Một đơn có thể lấy từ nhiều lô; một lô có thể cấp cho nhiều đơn trong hạn tồn khả dụng. Wave là từ điển chứa danh sách ID đơn. Thông tin đóng gói, mã vận đơn, tên/chữ ký tài xế, khối lượng thực giao, xác nhận in và thời điểm xuất nằm trong đơn. Thông báo khách hàng là dữ liệu mô phỏng; tồn chỉ trừ khi xác nhận xuất đúng quy trình. Chia **nguồn lấy hàng** qua nhiều lô không đồng nghĩa với bàn giao một đơn thành nhiều lần.

### 1.2 Quyền, truy vết và giám sát

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    USER_ACCOUNT ||--o{ SESSION_INFO : "cấp phiên đăng nhập"
    USER_ACCOUNT |o..o{ AUDIT_ENTRY : "liên kết"
```

| Từ thực thể | Đến thực thể | Bội số (cú pháp ERD) | Ý nghĩa |
|---|---|---|---|
| `USER_ACCOUNT` | `SESSION_INFO` | &#124;&#124;--o{ | cấp phiên đăng nhập |
| `USER_ACCOUNT` | `AUDIT_ENTRY` | &#124;o..o{ | tài khoản thực hiện nếu có |
| `USER_ACCOUNT` | `ACTIVE_RESERVATION` | &#124;&#124;--o{ | người giữ chỗ |
| `ZONE` | `TEMP_RECORD` | &#124;&#124;--o{ | ghi nhận mẫu nhiệt |

| Thực thể | Trường minh họa |
|---|---|
| `USER_ACCOUNT` | `string id`, `string username`, `string role`, `string status`, `string password_hash` |
| `SESSION_INFO` | `string token`, `string user_id`, `datetime last_activity` |
| `AUDIT_ENTRY` | `string id`, `string user_id`, `string target_id`, `string module`, `string action`, `string timestamp` |
| `TEMP_RECORD` | `string zone_id`, `float temp_c`, `boolean in_range`, `string timestamp`, `string source` |

- **Tài khoản và quyền:** `users[id]` lưu mã vai trò trực tiếp; quyền do máy chủ kiểm theo thao tác. `sessions[token]` là tập riêng trong RAM, không nằm trong bản ghi tài khoản. Một thao tác tự động có thể ghi `user_id = SYSTEM`, không đòi hỏi một tài khoản người thật.
- **Nhật ký:** `audit_logs` lưu hành động, phân hệ, đối tượng, người thao tác và thời gian. `target_id` có thể là mã lô, ID tài khoản, mã đơn hoặc nhóm đối tượng; không phải một FK duy nhất bắt buộc trỏ về `InventoryLot.id`.
- **Giám sát:** `temp_history` chứa các mẫu nhiệt theo khu. Cảnh báo được tính khi đọc dữ liệu; `acknowledged_alerts` ghi các mã đã xác nhận. `operation_samples` giữ mẫu thời gian thao tác; điểm nghẽn được suy ra từ sức chứa, mẫu thời gian, mẫu nhiệt và các ngưỡng. Heatmap tính từ sức chứa và tồn của ô/khu, không có bảng Heatmap. Báo cáo Excel/PDF được dựng từ trạng thái lúc xuất và ghi sự kiện vào nhật ký, không tạo bảng báo cáo hay kho tệp bền vững.
- **Vòng đời:** khi máy chủ khởi động lại thì bộ nhớ nghiệp vụ và phiên đăng nhập được khởi tạo lại. Các khóa dùng trong tiến trình Python không phải giao dịch hoặc khóa hàng của cơ sở dữ liệu.

## 2. Thiết kế lược đồ quan hệ trong Drive

Trong sơ đồ dưới, `||` là đúng một, `o|` (hoặc `|o` phía trái) là không hoặc một, `o{` là không hoặc nhiều. Khóa ngoại ghi nhận người tạo, người duyệt hoặc người thực hiện được lược bớt để hình dễ đọc; kiểm tra tính bắt buộc của từng cột ở trang `DataDictionary` hoặc `Relationships` của phân hệ liên quan.

### 2.1 TV1 và TV2 · Nhập hàng và tồn kho

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    SUPPLIER ||--o{ ASN : "nhà cung cấp"
    ASN ||--o{ ASN_DETAIL : "dòng phiếu nhập"
    ASN_DETAIL |o--o{ LOT : "dòng ASN nguồn nếu có"
    LOT ||--o{ STOCK : "tồn theo vị trí"
    LOCATION ||--o{ STOCK : "tồn trong ô"
```

| Từ thực thể | Đến thực thể | Bội số (cú pháp ERD) | Ý nghĩa |
|---|---|---|---|
| `SUPPLIER` | `ASN` | &#124;&#124;--o{ | nhà cung cấp |
| `ASN` | `ASN_DETAIL` | &#124;&#124;--o{ | dòng phiếu nhập |
| `SKU` | `ASN_DETAIL` | &#124;&#124;--o{ | mã hàng |
| `ASN_DETAIL` | `LOT` | &#124;o--o{ | dòng ASN nguồn nếu có |
| `SKU` | `LOT` | &#124;&#124;--o{ | mã hàng của lô |
| `LOT` | `RECEIVING_RECORD` | &#124;&#124;--o&#124; | đối chiếu thực nhận |
| `LOT` | `QC_RECORD` | &#124;&#124;--o{ | các lượt kiểm chất lượng |
| `QC_RECORD` | `DEFECT_REPORT` | &#124;&#124;--o{ | ghi nhận lỗi |
| `LOT` | `QUARANTINE_CASE` | &#124;&#124;--o{ | các lượt cách ly |
| `LOT` | `PUTAWAY_RESERVATION` | &#124;&#124;--o{ | giữ chỗ |
| `LOCATION` | `PUTAWAY_RESERVATION` | &#124;&#124;--o{ | vị trí giữ |
| `PUTAWAY_WEIGHT_CONFIG` | `PUTAWAY_RESERVATION` | &#124;&#124;--o{ | bộ trọng số |
| `LOT` | `PUTAWAY_EXCEPTION` | &#124;&#124;--o{ | ngoại lệ cất hàng |
| `ZONE` | `PUTAWAY_EXCEPTION` | &#124;&#124;--o{ | khu phát sinh |
| `ZONE` | `PUTAWAY_EXCEPTION` | &#124;o--o{ | khu đích nếu chọn |
| `LOT` | `STOCK` | &#124;&#124;--o{ | tồn theo vị trí |
| `LOCATION` | `STOCK` | &#124;&#124;--o{ | tồn trong ô |
| `LOT` | `STOCK_TRANSACTION` | &#124;&#124;--o{ | biến động của lô |
| `LOCATION` | `STOCK_TRANSACTION` | &#124;&#124;--o{ | ô phát sinh biến động |
| `LOCATION` | `LOCATION_QUARANTINE` | &#124;&#124;--o{ | lịch sử cách ly |
| `LOT` | `TRANSFER_ORDER` | &#124;&#124;--o{ | lô luân chuyển |
| `LOCATION` | `TRANSFER_ORDER` | &#124;&#124;--o{ | vị trí nguồn |
| `LOCATION` | `TRANSFER_ORDER` | &#124;&#124;--o{ | vị trí đích |
| `LOT` | `STOCKTAKE_ORDER` | &#124;&#124;--o{ | đối tượng kiểm kê |
| `LOCATION` | `STOCKTAKE_ORDER` | &#124;&#124;--o{ | vị trí kiểm kê |
| `LOT` | `DISPOSAL_ORDER` | &#124;&#124;--o{ | đối tượng tiêu hủy |
| `LOCATION` | `DISPOSAL_ORDER` | &#124;&#124;--o{ | vị trí tiêu hủy |

- **Khóa ghép:** `ASN_DETAIL(asn_id, line_no)`; `STOCK(lot_id, location_id)`. Một lô có thể có nhiều dòng tồn ở thiết kế, khác với tham chiếu một ô hiện tại trong demo.
- **Ví dụ quan hệ một-một có thể chưa tồn tại:** `RECEIVING_RECORD.lot_id` là duy nhất; lô chưa nhận thì chưa có bản ghi thực nhận. QC cho phép nhiều lượt tái kiểm trên một lô.
- Lịch sử giữ chỗ cho phép nhiều bản ghi theo thời gian cho một ô, nhưng nghiệp vụ chỉ chấp nhận tối đa một lượt giữ hoạt động tại một thời điểm.

### 2.2 TV3 · Xuất hàng, lấy hàng và bàn giao

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    CUSTOMER ||--o{ OUTBOUND_ORDER : "khách của đơn"
    OUTBOUND_ORDER ||--o{ OUTBOUND_DETAIL : "dòng đơn"
    OUTBOUND_DETAIL ||--o{ PICK_ALLOCATION : "phân bổ FEFO"
    LOT ||--o{ PICK_ALLOCATION : "lô được phân bổ"
```

| Từ thực thể | Đến thực thể | Bội số (cú pháp ERD) | Ý nghĩa |
|---|---|---|---|
| `CUSTOMER` | `OUTBOUND_ORDER` | &#124;&#124;--o{ | khách của đơn |
| `WAVE` | `OUTBOUND_ORDER` | &#124;o--o{ | đợt lấy nếu có |
| `OUTBOUND_ORDER` | `OUTBOUND_DETAIL` | &#124;&#124;--o{ | dòng đơn |
| `SKU` | `OUTBOUND_DETAIL` | &#124;&#124;--o{ | mã hàng |
| `OUTBOUND_DETAIL` | `PICK_ALLOCATION` | &#124;&#124;--o{ | phân bổ FEFO |
| `LOT` | `PICK_ALLOCATION` | &#124;&#124;--o{ | lô được phân bổ |
| `LOCATION` | `PICK_ALLOCATION` | &#124;&#124;--o{ | ô lấy hàng |
| `WAVE` | `PICKING_LIST` | &#124;o--o{ | danh sách lấy theo đợt |
| `OUTBOUND_ORDER` | `PICKING_LIST` | &#124;o--o{ | danh sách lấy theo đơn |
| `PICKING_LIST` | `PICKING_LINE` | &#124;&#124;--o{ | dòng lấy hàng |
| `PICK_ALLOCATION` | `PICKING_LINE` | &#124;&#124;--o&#124; | dòng quét của phân bổ |
| `OUTBOUND_ORDER` | `PACKAGE` | &#124;&#124;--o{ | các kiện |
| `HANDOVER` | `PACKAGE` | &#124;o--o{ | bàn giao nếu đã gán |
| `DRIVER` | `HANDOVER` | &#124;&#124;--o{ | tài xế ký |
| `CUSTOMER` | `NOTIFICATION_LOG` | &#124;&#124;--o{ | người nhận |
| `OUTBOUND_ORDER` | `NOTIFICATION_LOG` | &#124;&#124;--o{ | thông báo theo đơn |

`OUTBOUND_DETAIL(outbound_order_id, line_no)` là khóa ghép mà `PICK_ALLOCATION` tham chiếu. `PICKING_LINE.allocation_id` là duy nhất; một danh sách lấy hàng có thể gắn theo Wave hoặc theo đơn lẻ. Thiết kế tách `PACKAGE`, `DRIVER`, `HANDOVER` và trạng thái gửi thông báo. Demo hiện gộp các bước đó vào đơn và nhật ký mô phỏng, không đồng nghĩa đã hỗ trợ gửi Email/SMS thật hoặc bàn giao nhiều kiện bằng một bảng riêng.

### 2.3 TV4 và TV5 · Cấu hình, phân quyền và giám sát

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    ROLE ||--o{ USER_ACCOUNT : "vai trò"
    ROLE ||--o{ ROLE_PERMISSION : "phân quyền"
    PERMISSION ||--o{ ROLE_PERMISSION : "quyền thao tác"
```

| Từ thực thể | Đến thực thể | Bội số (cú pháp ERD) | Ý nghĩa |
|---|---|---|---|
| `PRODUCT_GROUP` | `SKU` | &#124;&#124;--o{ | phân nhóm |
| `PRODUCT_GROUP` | `GROUP_INCOMPATIBILITY` | &#124;&#124;--o{ | nhóm A |
| `PRODUCT_GROUP` | `GROUP_INCOMPATIBILITY` | &#124;&#124;--o{ | nhóm B |
| `ZONE` | `LOCATION` | &#124;&#124;--o{ | chứa vị trí |
| `LOCATION` | `LOCATION_ADJACENCY` | &#124;&#124;--o{ | ô gốc |
| `LOCATION` | `LOCATION_ADJACENCY` | &#124;&#124;--o{ | ô liền kề |
| `ROLE` | `USER_ACCOUNT` | &#124;&#124;--o{ | vai trò |
| `ROLE` | `ROLE_PERMISSION` | &#124;&#124;--o{ | phân quyền |
| `PERMISSION` | `ROLE_PERMISSION` | &#124;&#124;--o{ | quyền thao tác |
| `ZONE` | `TEMP_LOG` | &#124;&#124;--o{ | mẫu nhiệt |
| `ZONE` | `ALERT` | &#124;&#124;--o{ | cảnh báo theo khu |
| `TEMP_LOG` | `ALERT` | &#124;o--o{ | mẫu kích hoạt nếu có |
| `USER_ACCOUNT` | `ALERT` | &#124;o--o{ | người xác nhận nếu có |
| `ZONE` | `BOTTLENECK_METRIC` | &#124;&#124;--o{ | ảnh chụp chỉ số |
| `USER_ACCOUNT` | `AUDIT_LOG` | &#124;&#124;--o{ | người thao tác |
| `LOT` | `AUDIT_LOG` | &#124;o--o{ | mã lô nếu liên quan |
| `USER_ACCOUNT` | `REPORT_EXPORT_LOG` | &#124;&#124;--o{ | lượt xuất báo cáo |

- `GROUP_INCOMPATIBILITY(group_a_id, group_b_id)`, `LOCATION_ADJACENCY(location_id, adjacent_location_id)` và `ROLE_PERMISSION(role_id, permission_id)` là các bảng nối trong thiết kế. Demo dùng danh mục/ma trận trong mã, danh sách ô liền kề và kiểm quyền theo vai trò; không truy vấn các bảng nối SQL.
- `BOTTLENECK_METRIC` dự kiến duy nhất theo `(zone_id, snapshot_date, metric_type)`. Trong thiết kế TV5, `ALERT.zone_id` là bắt buộc; trong demo có cả cảnh báo theo lô/SKU (ví dụ hạn sử dụng, tồn tối thiểu). Vì vậy không nên dùng quan hệ thiết kế TV5 để suy ngược rằng mọi cảnh báo hiện tại đều có FK đến khu.
- Tên tham chiếu nhật ký còn khác giữa tài liệu TV4 và TV5: sơ đồ chọn tên `AUDIT_LOG` và quy ước TV5 `object_type + object_id` như một tham chiếu mềm. Nó không phải FK đa bảng. Demo dùng `AuditEntry.target_id` cùng thông tin phân hệ/hành động. Không dùng bảng thiết kế này để suy ra demo đã đáp ứng lưu giữ nhật ký bền vững.
