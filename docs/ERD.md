# FrostFlow WMS · Sơ đồ thực thể và quan hệ dữ liệu (ERD)

[Tổng quan dự án](../README.md) · [DFD và luồng dữ liệu](DFD.md) · [ERD và lược đồ quan hệ gốc của nhóm](https://drive.google.com/drive/folders/1KT-gTHOklQvLQSlx2wcpBnBdX2Gca8Nt)

Tài liệu có hai góc nhìn. **Mô hình đang chạy** trả lời câu hỏi “mã hiện tại lưu và liên kết dữ liệu như thế nào?”. **Thiết kế quan hệ của nhóm** trả lời “nếu triển khai cơ sở dữ liệu, các bảng nghiệp vụ được tách thế nào?”. Các hình ở phần thiết kế được vẽ lại ở mức tổng hợp từ các bộ `ERD_*.drawio` và các trang `Schema`/`Relationships` của 5 tệp `Relational_Schema_FrostFlow_TV1.xlsx` đến `TV5.xlsx` trong Drive. Dùng workbook từng phân hệ nếu cần kiểu dữ liệu, khóa và điều kiện chi tiết của từng cột.

## 1. Mô hình đang chạy: đối tượng trong RAM

[`app.py`](../app.py) tạo `FrostFlowStore` từ [`models.py`](../models.py). Phần lớn bản ghi là các lớp dữ liệu Python, tra theo khóa của từ điển hoặc giữ trong danh sách. **Không có bảng SQL đang chạy, migration hay khóa ngoại được CSDL thực thi.** Quan hệ dưới đây mô tả tham chiếu logic mà mã xử lý; “khóa” nghĩa là mã định danh để tra bản ghi, không phải khai báo PK/FK vật lý.

### 1.1 Hàng hóa, nhận hàng, tồn kho và xuất hàng

```mermaid
erDiagram
    SKU ||--o{ ASN_RECORD : "mã hàng nhận"
    SKU ||--o{ INVENTORY_LOT : "mã hàng của lô"
    ZONE ||--o{ BIN_LOCATION : "chứa ô kệ"
    BIN_LOCATION ||--o{ INVENTORY_LOT : "vị trí hiện tại"
    BIN_LOCATION ||--o| ACTIVE_RESERVATION : "giữ chỗ hiện tại"
    ASN_RECORD ||--o| ACTIVE_RESERVATION : "giữ ô theo ID phiếu"
    ASN_RECORD |o..o| INVENTORY_LOT : "mã lô khi cất thành công"
    INVENTORY_LOT ||--o{ CYCLE_COUNT_TASK : "đối tượng kiểm kê"
    INVENTORY_LOT ||--o{ TRANSFER_ORDER : "đối tượng điều chuyển"
    INVENTORY_LOT ||--o{ DISPOSAL_REQUEST : "đối tượng đề nghị hủy"
    SKU ||--o{ OUTBOUND_ORDER : "mã hàng yêu cầu"
    WAVE |o--o{ OUTBOUND_ORDER : "gom theo đợt"
    OUTBOUND_ORDER ||--o{ FEFO_LINE : "danh sách gắn trong đơn"
    INVENTORY_LOT ||--o{ FEFO_LINE : "lô được phân bổ"
    BIN_LOCATION ||--o{ FEFO_LINE : "vị trí lúc phân bổ"

    ASN_RECORD {
        string id
        string asn_code
        string lot_code
        string sku_code
        float received_weight_kg
        float qc_temp
        string qc_result
        string status
    }
    INVENTORY_LOT {
        string id
        string lot_code
        string sku_code
        string bin_id
        float weight_kg
        float volume_m3
        string expiry_date
        string status
    }
    FEFO_LINE {
        string lot_id
        string bin_id
        float take_kg
        boolean picked
    }
    OUTBOUND_ORDER {
        string id
        string order_code
        float requested_weight_kg
        string wave_id
        string status
    }
```

- **ASN (phiếu báo hàng về):** `asns[id]` có một SKU và mang cả khối lượng dự kiến/thực nhận, nhiệt độ QC, kết quả kiểm, lỗi, quyết định ngoại lệ. Khi xác nhận cất thành công, mã chép `ASNRecord.lot_code` sang đối tượng `InventoryLot` mới; lô mẫu có thể không đi qua ASN. Không có cột `asn_id` trong lớp `InventoryLot` và không có bảng nhận hàng/QC riêng.
- **Kho và giữ chỗ:** `zones[id]` quản lý dải nhiệt. `bins[id]` lưu khu, dãy, tầng, cột, tải trọng, thể tích và danh sách ô liền kề. `reservations[bin_id]` chỉ giữ trạng thái đang hoạt động, không phải kho lịch sử; quy trình gợi ý cất giữ theo ID ASN và nhả sau xác nhận/hủy/hết hạn. Một `InventoryLot` có một ô hiện tại; điều chuyển đổi `bin_id`, không tạo thêm dòng tồn song song cho cùng đối tượng lô.
- **Kiểm kê, điều chuyển, tiêu hủy:** các đối tượng lưu `lot_id` và thông tin tại lúc lập phiếu. `TransferOrder` có cả `from_bin` và `to_bin`. `CycleCountTask` lưu lượng sổ sách, lượng đếm và trạng thái duyệt; `DisposalRequest` lưu lượng, lý do và trạng thái. Mã nghiệp vụ kiểm điều kiện khi ghi, không trông chờ vào FK của cơ sở dữ liệu.
- **Xuất hàng:** `orders[id]` hiện chứa một SKU; `assigned_lots` là danh sách dòng FEFO (ưu tiên lô hết hạn trước) bên trong đơn, không phải bảng `FEFO_LINE`. Một đơn có thể lấy từ nhiều lô; một lô có thể cấp cho nhiều đơn trong hạn tồn khả dụng. Wave là từ điển chứa danh sách ID đơn. Thông tin đóng gói, mã vận đơn, tên/chữ ký tài xế, khối lượng thực giao, xác nhận in và thời điểm xuất nằm trong đơn. Thông báo khách hàng là dữ liệu mô phỏng; tồn chỉ trừ khi xác nhận xuất đúng quy trình. Chia **nguồn lấy hàng** qua nhiều lô không đồng nghĩa với bàn giao một đơn thành nhiều lần.

### 1.2 Quyền, truy vết và giám sát

```mermaid
erDiagram
    USER_ACCOUNT ||--o{ SESSION_INFO : "cấp phiên đăng nhập"
    USER_ACCOUNT |o..o{ AUDIT_ENTRY : "tài khoản thực hiện nếu có"
    USER_ACCOUNT ||--o{ ACTIVE_RESERVATION : "người giữ chỗ"
    ZONE ||--o{ TEMP_RECORD : "ghi nhận mẫu nhiệt"

    USER_ACCOUNT {
        string id
        string username
        string role
        string status
        string password_hash
    }
    SESSION_INFO {
        string token
        string user_id
        datetime last_activity
    }
    AUDIT_ENTRY {
        string id
        string user_id
        string target_id
        string module
        string action
        string timestamp
    }
    TEMP_RECORD {
        string zone_id
        float temp_c
        boolean in_range
        string timestamp
        string source
    }
```

- **Tài khoản và quyền:** `users[id]` lưu mã vai trò trực tiếp; quyền do máy chủ kiểm theo thao tác. `sessions[token]` là tập riêng trong RAM, không nằm trong bản ghi tài khoản. Một thao tác tự động có thể ghi `user_id = SYSTEM`, không đòi hỏi một tài khoản người thật.
- **Nhật ký:** `audit_logs` lưu hành động, phân hệ, đối tượng, người thao tác và thời gian. `target_id` có thể là mã lô, ID tài khoản, mã đơn hoặc nhóm đối tượng; không phải một FK duy nhất bắt buộc trỏ về `InventoryLot.id`.
- **Giám sát:** `temp_history` chứa các mẫu nhiệt theo khu. Cảnh báo được tính khi đọc dữ liệu; `acknowledged_alerts` ghi các mã đã xác nhận. `operation_samples` giữ mẫu thời gian thao tác; điểm nghẽn được suy ra từ sức chứa, mẫu thời gian, mẫu nhiệt và các ngưỡng. Heatmap tính từ sức chứa và tồn của ô/khu, không có bảng Heatmap. Báo cáo Excel/PDF được dựng từ trạng thái lúc xuất và ghi sự kiện vào nhật ký, không tạo bảng báo cáo hay kho tệp bền vững.
- **Vòng đời:** khi máy chủ khởi động lại thì bộ nhớ nghiệp vụ và phiên đăng nhập được khởi tạo lại. Các khóa dùng trong tiến trình Python không phải giao dịch hoặc khóa hàng của cơ sở dữ liệu.

## 2. Thiết kế lược đồ quan hệ trong Drive

Trong sơ đồ dưới, `||` là đúng một, `o|` (hoặc `|o` phía trái) là không hoặc một, `o{` là không hoặc nhiều. Khóa ngoại ghi nhận người tạo, người duyệt hoặc người thực hiện được lược bớt để hình dễ đọc; kiểm tra tính bắt buộc của từng cột ở trang `DataDictionary` hoặc `Relationships` của phân hệ liên quan.

### 2.1 TV1 và TV2 · Nhập hàng và tồn kho

```mermaid
erDiagram
    SUPPLIER ||--o{ ASN : "nhà cung cấp"
    ASN ||--o{ ASN_DETAIL : "dòng phiếu nhập"
    SKU ||--o{ ASN_DETAIL : "mã hàng"
    ASN_DETAIL |o--o{ LOT : "dòng ASN nguồn nếu có"
    SKU ||--o{ LOT : "mã hàng của lô"
    LOT ||--o| RECEIVING_RECORD : "đối chiếu thực nhận"
    LOT ||--o{ QC_RECORD : "các lượt kiểm chất lượng"
    QC_RECORD ||--o{ DEFECT_REPORT : "ghi nhận lỗi"
    LOT ||--o{ QUARANTINE_CASE : "các lượt cách ly"
    LOT ||--o{ PUTAWAY_RESERVATION : "giữ chỗ"
    LOCATION ||--o{ PUTAWAY_RESERVATION : "vị trí giữ"
    PUTAWAY_WEIGHT_CONFIG ||--o{ PUTAWAY_RESERVATION : "bộ trọng số"
    LOT ||--o{ PUTAWAY_EXCEPTION : "ngoại lệ cất hàng"
    ZONE ||--o{ PUTAWAY_EXCEPTION : "khu phát sinh"
    ZONE |o--o{ PUTAWAY_EXCEPTION : "khu đích nếu chọn"
    LOT ||--o{ STOCK : "tồn theo vị trí"
    LOCATION ||--o{ STOCK : "tồn trong ô"
    LOT ||--o{ STOCK_TRANSACTION : "biến động của lô"
    LOCATION ||--o{ STOCK_TRANSACTION : "ô phát sinh biến động"
    LOCATION ||--o{ LOCATION_QUARANTINE : "lịch sử cách ly"
    LOT ||--o{ TRANSFER_ORDER : "lô luân chuyển"
    LOCATION ||--o{ TRANSFER_ORDER : "vị trí nguồn"
    LOCATION ||--o{ TRANSFER_ORDER : "vị trí đích"
    LOT ||--o{ STOCKTAKE_ORDER : "đối tượng kiểm kê"
    LOCATION ||--o{ STOCKTAKE_ORDER : "vị trí kiểm kê"
    LOT ||--o{ DISPOSAL_ORDER : "đối tượng tiêu hủy"
    LOCATION ||--o{ DISPOSAL_ORDER : "vị trí tiêu hủy"
```

- **Khóa ghép:** `ASN_DETAIL(asn_id, line_no)`; `STOCK(lot_id, location_id)`. Một lô có thể có nhiều dòng tồn ở thiết kế, khác với tham chiếu một ô hiện tại trong demo.
- **Ví dụ quan hệ một-một có thể chưa tồn tại:** `RECEIVING_RECORD.lot_id` là duy nhất; lô chưa nhận thì chưa có bản ghi thực nhận. QC cho phép nhiều lượt tái kiểm trên một lô.
- Lịch sử giữ chỗ cho phép nhiều bản ghi theo thời gian cho một ô, nhưng nghiệp vụ chỉ chấp nhận tối đa một lượt giữ hoạt động tại một thời điểm.

### 2.2 TV3 · Xuất hàng, lấy hàng và bàn giao

```mermaid
erDiagram
    CUSTOMER ||--o{ OUTBOUND_ORDER : "khách của đơn"
    WAVE |o--o{ OUTBOUND_ORDER : "đợt lấy nếu có"
    OUTBOUND_ORDER ||--o{ OUTBOUND_DETAIL : "dòng đơn"
    SKU ||--o{ OUTBOUND_DETAIL : "mã hàng"
    OUTBOUND_DETAIL ||--o{ PICK_ALLOCATION : "phân bổ FEFO"
    LOT ||--o{ PICK_ALLOCATION : "lô được phân bổ"
    LOCATION ||--o{ PICK_ALLOCATION : "ô lấy hàng"
    WAVE |o--o{ PICKING_LIST : "danh sách lấy theo đợt"
    OUTBOUND_ORDER |o--o{ PICKING_LIST : "danh sách lấy theo đơn"
    PICKING_LIST ||--o{ PICKING_LINE : "dòng lấy hàng"
    PICK_ALLOCATION ||--o| PICKING_LINE : "dòng quét của phân bổ"
    OUTBOUND_ORDER ||--o{ PACKAGE : "các kiện"
    HANDOVER |o--o{ PACKAGE : "bàn giao nếu đã gán"
    DRIVER ||--o{ HANDOVER : "tài xế ký"
    CUSTOMER ||--o{ NOTIFICATION_LOG : "người nhận"
    OUTBOUND_ORDER ||--o{ NOTIFICATION_LOG : "thông báo theo đơn"
```

`OUTBOUND_DETAIL(outbound_order_id, line_no)` là khóa ghép mà `PICK_ALLOCATION` tham chiếu. `PICKING_LINE.allocation_id` là duy nhất; một danh sách lấy hàng có thể gắn theo Wave hoặc theo đơn lẻ. Thiết kế tách `PACKAGE`, `DRIVER`, `HANDOVER` và trạng thái gửi thông báo. Demo hiện gộp các bước đó vào đơn và nhật ký mô phỏng, không đồng nghĩa đã hỗ trợ gửi Email/SMS thật hoặc bàn giao nhiều kiện bằng một bảng riêng.

### 2.3 TV4 và TV5 · Cấu hình, phân quyền và giám sát

```mermaid
erDiagram
    PRODUCT_GROUP ||--o{ SKU : "phân nhóm"
    PRODUCT_GROUP ||--o{ GROUP_INCOMPATIBILITY : "nhóm A"
    PRODUCT_GROUP ||--o{ GROUP_INCOMPATIBILITY : "nhóm B"
    ZONE ||--o{ LOCATION : "chứa vị trí"
    LOCATION ||--o{ LOCATION_ADJACENCY : "ô gốc"
    LOCATION ||--o{ LOCATION_ADJACENCY : "ô liền kề"
    ROLE ||--o{ USER_ACCOUNT : "vai trò"
    ROLE ||--o{ ROLE_PERMISSION : "phân quyền"
    PERMISSION ||--o{ ROLE_PERMISSION : "quyền thao tác"
    ZONE ||--o{ TEMP_LOG : "mẫu nhiệt"
    ZONE ||--o{ ALERT : "cảnh báo theo khu"
    TEMP_LOG |o--o{ ALERT : "mẫu kích hoạt nếu có"
    USER_ACCOUNT |o--o{ ALERT : "người xác nhận nếu có"
    ZONE ||--o{ BOTTLENECK_METRIC : "ảnh chụp chỉ số"
    USER_ACCOUNT ||--o{ AUDIT_LOG : "người thao tác"
    LOT |o--o{ AUDIT_LOG : "mã lô nếu liên quan"
    USER_ACCOUNT ||--o{ REPORT_EXPORT_LOG : "lượt xuất báo cáo"
```

- `GROUP_INCOMPATIBILITY(group_a_id, group_b_id)`, `LOCATION_ADJACENCY(location_id, adjacent_location_id)` và `ROLE_PERMISSION(role_id, permission_id)` là các bảng nối trong thiết kế. Demo dùng danh mục/ma trận trong mã, danh sách ô liền kề và kiểm quyền theo vai trò; không truy vấn các bảng nối SQL.
- `BOTTLENECK_METRIC` dự kiến duy nhất theo `(zone_id, snapshot_date, metric_type)`. Trong thiết kế TV5, `ALERT.zone_id` là bắt buộc; trong demo có cả cảnh báo theo lô/SKU (ví dụ hạn sử dụng, tồn tối thiểu). Vì vậy không nên dùng quan hệ thiết kế TV5 để suy ngược rằng mọi cảnh báo hiện tại đều có FK đến khu.
- Tên tham chiếu nhật ký còn khác giữa tài liệu TV4 và TV5: sơ đồ chọn tên `AUDIT_LOG` và quy ước TV5 `object_type + object_id` như một tham chiếu mềm. Nó không phải FK đa bảng. Demo dùng `AuditEntry.target_id` cùng thông tin phân hệ/hành động. Không dùng bảng thiết kế này để suy ra demo đã đáp ứng lưu giữ nhật ký bền vững.
