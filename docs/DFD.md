# Luồng dữ liệu FrostFlow WMS

[← Về README](../README.md)

Các sơ đồ dưới đây diễn giải [DFD_WMS.pptx](../DFD_WMS.pptx) trong [thư mục thiết kế của nhóm](https://drive.google.com/drive/folders/1kru3-LgZ69TGuP2mqDiFXmbdp_4PetXN) và đối chiếu với [API hiện tại](../app.py), [mô hình và nghiệp vụ](../models.py). Bản PowerPoint trong repo trùng với bản tải từ Drive. Cấp 0 và cấp 1 gom các luồng của bản thiết kế cho dễ đọc; hai luồng nghiệp vụ bên dưới mô tả các đường xử lý đã có trong mã.

**Cách đọc:** hình chữ nhật là tác nhân, hình bo tròn là tiến trình, hình trụ là nhóm dữ liệu. Mũi tên có nhãn cho biết dữ liệu được trao đổi, không hàm ý thứ tự thời gian. Với thứ tự xử lý, xem hai luồng nghiệp vụ dọc.

## 1. DFD cấp 0 — Ranh giới hệ thống

Các tác nhân bên ngoài là người/bên trao đổi dữ liệu với hệ thống. Đường ASN từ nhà cung cấp đi qua nhân viên nhận hàng trong bản hiện tại. Tài xế đối chiếu và ký trên luồng bàn giao do nhân viên mở, không có cổng tài xế riêng. Khách hàng chỉ là đích của thông báo **mô phỏng**.

```mermaid
flowchart TB
    I["Nhà cung cấp qua nhân viên nhận<br/>Nhóm nhập, tồn, xuất và tài xế"]
    W("0. FrostFlow WMS")
    M["Quản trị, Giám đốc và Kế toán"]
    C["Khách hàng"]
    I <-->|Dữ liệu và kết quả nghiệp vụ| W
    W <-->|Cấu hình và báo cáo| M
    W -.->|Thông báo mô phỏng| C
```

| Tác nhân | Trao đổi chính |
|---|---|
| Nhà cung cấp qua nhân viên nhận | Thông tin ASN; không có cổng nhà cung cấp riêng. |
| Nhóm nhận, QC và cất | Số thực nhận, nhiệt độ, bao bì, mã ô; nhận tem, kết quả và vị trí gợi ý. |
| Nhóm tồn và Quản lý kho | Số đếm, quyết định duyệt, lệnh điều chuyển; nhận tồn, chênh lệch và cảnh báo. |
| Nhóm xuất và tài xế | Đơn, mã quét, đóng gói, lượng giao và chữ ký; nhận danh sách lấy, nhãn và biên bản. |
| Quản trị, Giám đốc, Kế toán | Cấu hình hoặc yêu cầu xem theo quyền; nhận kết quả, dashboard, nhật ký và báo cáo. |
| Khách hàng | Thông báo xuất kho mô phỏng, không phát email/SMS thật. |

## 2. DFD cấp 1 — Bốn tiến trình và tám nhóm dữ liệu

Giữ các mã tiến trình **1.0–4.0** và nhóm **D1–D8** trong bản thiết kế. Sơ đồ trực quan tách ba cụm để chữ không bị thu nhỏ. Bảng bên dưới giữ các hướng đọc/ghi chi tiết. Cổng xác thực của API kiểm nguồn yêu cầu và quyền trước khi nghiệp vụ truy cập dữ liệu; sơ đồ gom phần này vào **4.0** để tránh lặp.

**Nhập kho**

```mermaid
flowchart TB
    P("1.0 Nhập hàng")
    A[("D1 · ASN và QC")]
    B[("D2 · Tồn")]
    C[("D4 · SKU")]
    D[("D5 · Ô kệ")]
    C --> P
    P <--> D
    A <--> P
    P -->|Cất đúng ô| B
```

**Tồn và xuất kho**

```mermaid
flowchart TB
    P("2.0 Tồn kho")
    D[("D2 · Tồn")]
    X("3.0 Xuất kho")
    O[("D3 · Đơn và FEFO")]
    P <-->|Đọc và cập nhật| D
    D <-->|Phân bổ và trừ tồn| X
    X <--> O
```

**Quản trị và giám sát**

```mermaid
flowchart TB
    A[("D6 · Tài khoản và phiên")]
    P("4.0 Quản trị và giám sát")
    L[("D7 · Nhật ký<br/>D8 · Nhiệt và thời gian")]
    A <--> P
    P <--> L
```

| Nguồn | Đích | Dữ liệu trao đổi chi tiết |
|---|---|---|
| I | P1 | ASN, đối chiếu, phép đo, mã ô |
| P1 | I | Tem QR, kết quả QC, vị trí gợi ý |
| V | P2 | Kiểm kê, điều chuyển, tra cứu, quyết định ngoại lệ |
| P2 | V | Tồn khả dụng, chênh lệch, kết quả cập nhật |
| O | P3 | Đơn, mã lô đã quét, chữ ký, xác nhận in và xuất |
| P3 | O | Danh sách lấy, tem vận chuyển, biên bản |
| M | P4 | Đăng nhập, cấu hình, yêu cầu dashboard và báo cáo |
| P4 | M | Phiên theo vai trò, cảnh báo, truy vết, tệp báo cáo |
| D1 | P1 | Phiếu dự kiến và trạng thái QC |
| P1 | D1 | Phiếu, số thực nhận và kết quả QC |
| D4 | P1 | Dải nhiệt SKU và nhóm tương thích |
| D5 | P1 | Dải nhiệt vùng, sức chứa và vị trí |
| P1 | D5 | Giữ hoặc nhả chỗ |
| P1 | D2 | Lô và số lượng sau xác nhận cất |
| D2 | P1 | Lô đang có ở ô và các ô liền kề |
| D2 | P2 | Số tồn, vị trí và hạn dùng |
| P2 | D2 | Tồn sau duyệt, điều chuyển, cách ly hoặc hủy |
| D4 | P2 | Ngưỡng cận hạn và tồn an toàn |
| D5 | P2 | Ô kệ và sức chứa |
| P2 | D5 | Trạng thái khóa cách ly ô |
| D2 | P3 | Tồn khả dụng và HSD để chọn FEFO |
| D5 | P3 | Vị trí lấy và trạng thái ô |
| D3 | P3 | Đơn và trạng thái từng dòng lấy |
| P3 | D3 | FEFO, xác nhận lấy, bàn giao và trạng thái xuất |
| P3 | D2 | Trừ tồn sau chốt xuất hợp lệ |
| D2 | P4 | Tồn, khối lượng và thể tích đang chứa |
| D5 | P4 | Cấu trúc và định mức sức chứa |
| D6 | P4 | Tài khoản, vai trò, phiên hiện có |
| P4 | D6 | Tạo hoặc thu hồi phiên, cập nhật tài khoản |
| P4 | D4 | Danh mục và thông số SKU |
| P4 | D5 | Cấu hình ô, vùng và trọng số |
| P4 | D8 | Mẫu nhiệt và xác nhận cảnh báo |
| P1 | D8 | Mẫu thời gian nhận và cất hàng |
| P3 | D8 | Mẫu thời gian lấy hàng |
| D8 | P4 | Lịch sử nhiệt và mẫu thời gian xử lý |
| D7 | P4 | Lịch sử phục vụ truy vết |
| P1 | D7 | Sự kiện nhập và QC |
| P2 | D7 | Sự kiện thay đổi tồn |
| P3 | D7 | Sự kiện lấy, bàn giao và xuất |
| P4 | D7 | Sự kiện quản trị, xác thực và tải báo cáo |

Trong bảng: I = nhóm nhập; V = nhóm tồn; O = nhóm xuất/tài xế; M = nhóm quản trị, quản lý, giám đốc và kế toán. P1–P4 lần lượt là nhập, tồn, xuất và quản trị.

| Nhóm dữ liệu trong thiết kế | Ánh xạ tiêu biểu tới `FrostFlowStore` | Khi nào đọc hoặc ghi |
| --- | --- | --- |
| **D1** ASN và phiếu nhận | `asns` (`ASNRecord`) | Nhập tệp hoặc tạo phiếu, đối chiếu lượng thực nhận, QC và cập nhật tình trạng cất. |
| **D2** Lô hàng và tồn kho | `lots` (`InventoryLot`); `cycle_counts`, `transfers`, `disposals` phục vụ xử lý tồn | Ghi vào tồn khi xác nhận cất hoặc xuất; nghiệp vụ tồn đọc vị trí và hạn dùng. Biến động ghi thêm vào D7, không phải sổ SQL riêng. |
| **D3** Đơn xuất và Picking List | `orders`, `OutboundOrder.assigned_lots`, `waves`, `notifications_log` | Lưu phân bổ FEFO, tiến độ lấy, vận đơn, chữ ký và mốc in/xuất. Log thông báo là mô phỏng. |
| **D4** Danh mục SKU và thuộc tính | `skus`, `food_groups`, `incompatibility_matrix` | Đọc dải nhiệt, ngưỡng tồn và nhóm hàng khi lọc vị trí, đánh giá QC và tính cảnh báo. |
| **D5** Cấu trúc kho và vị trí | `zones`, `bins`, `reservations`, `putaway_weights` | Đọc sức chứa, quan hệ ô liền kề và dải nhiệt; lưu giữ chỗ hoặc cấu hình vị trí. |
| **D6** Tài khoản và phân quyền | `users`, `sessions`, danh mục vai trò | Xác minh người dùng, quyền, trạng thái khóa và thời hạn phiên. |
| **D7** Nhật ký thao tác | `audit_logs` (`AuditEntry`) | Ghi thời gian, tác nhân, phân hệ, hành động và mã đối tượng; đọc khi truy vết. |
| **D8** Nhiệt độ và cảnh báo | `temp_history`, `acknowledged_alerts`, `operation_samples` | Lưu mẫu nhiệt và thời gian thao tác; một số cảnh báo/điểm nghẽn được **tính từ trạng thái hiện tại** chứ không lưu thành hàng riêng. |

Các ID D1–D8 chỉ là **kho dữ liệu logic**. Bản web không kết nối cơ sở dữ liệu, cảm biến thật hay dịch vụ gửi Email/SMS. Giao diện nhận mã qua ô nhập, có thể dùng máy quét kiểu bàn phím; chưa tích hợp camera hoặc xác minh thiết bị thật. Dữ liệu hoạt động của bản demo ở RAM; khởi động lại sẽ nạp lại dữ liệu mẫu. Chế độ ngoại tuyến trên màn nhân viên chỉ xếp hàng một số lượt quét nhận hàng trong trình duyệt, không đồng bộ toàn bộ kho.

## 3. Luồng nhập hàng — ASN → đối chiếu → QC → cất → tồn

**Điểm cần nhớ khi trình bày:** ASN là phiếu báo hàng, chưa phải tồn kho. Đối chiếu sai SKU bị từ chối; chênh khối lượng có thể được ghi nhận với lý do và sang QC theo luồng. Chỉ xác nhận đúng ô mới tạo bản ghi tồn. Hình chỉ vẽ nhánh hợp lệ; bảng dưới ghi cách xử lý trường hợp sai mã, cách ly hoặc hết chỗ. Màn thao tác nhanh hỗ trợ QC bao bì nguyên lô; lỗi cục bộ cần ghi ở dashboard đầy đủ.

```mermaid
flowchart TB
    A["NV nhận: tạo hoặc nhập phiếu ASN"]
    B["Đối chiếu mã và khối lượng"]
    C{"Đúng mã hàng?"}
    D["NV QC: đo nhiệt độ và xem bao bì"]
    Q{"Có phần hàng đạt?"}
    E["NV cất: gợi ý và giữ ô"]
    F{"Ô đúng và còn hợp lệ?"}
    G["Tạo lô tồn và ghi nhật ký"]
    A --> B --> C
    C -->|Đúng| D --> Q
    Q -->|Có| E --> F
    F -->|Có| G
```

| Bước | API / dữ liệu chính |
|---|---|
| Tạo hoặc nhập phiếu | `/api/asn/create`, `/api/asn/import`: tạo mã ASN/mã lô; nhật ký không làm tăng tồn. |
| Đối chiếu | `/api/asn/match`: sai mã hàng bị chặn; lệch khối lượng được ghi rõ, có thể chuyển QC. |
| QC | `/api/asn/qc`: cập nhật D1; cả lô không đạt thì cách ly. Nếu lỗi cục bộ, ghi phần lỗi trên giao diện đầy đủ để phần đạt đi tiếp. |
| Gợi ý | `/api/putaway/suggest`: đọc dải nhiệt, sức chứa và tương thích; giữ ô hợp lệ trong D5. Nếu không có ô thì thông báo để Quản lý kho xử lý. |
| Xác nhận | `/api/putaway/confirm`: kiểm mã, thời hạn giữ chỗ và điều kiện ô trước khi ghi D2 và D7. |

Các endpoint chính: [`api_asn_match`, `api_asn_qc` và nhóm `api_putaway_*`](../app.py). Quy tắc giữ ô và kiểm lại ở bước xác nhận nằm trong [`suggest_and_reserve_putaway` và `confirm_putaway_scan`](../models.py); gợi ý giữ chỗ là thao tác thay đổi trạng thái, không phải thao tác chỉ xem.

## 4. Luồng xuất hàng — Đơn → FEFO → lấy → đóng gói → bàn giao → xuất

**FEFO** ưu tiên các lô hợp lệ sắp hết hạn hơn. Gán lô và quét đúng cập nhật tiến độ lấy; **chưa trừ tồn tại bước quét, ký hoặc in**. Đơn chỉ được chốt sau chữ ký, khớp đủ khối lượng và xác nhận in của người có quyền. Nút xác nhận in ghi thao tác của người dùng, không phải phản hồi từ máy in.

```mermaid
flowchart TB
    A["Tạo đơn và phân bổ lô FEFO"]
    B["Mở bước quét từng dòng"]
    C{"Đúng lô FEFO và đủ điều kiện?"}
    D["Đóng gói và tạo nhãn"]
    E["Đúng khối lượng, ký bàn giao"]
    F["Xác nhận đã in biên bản"]
    G["Xác nhận xuất"]
    H["Trừ tồn và ghi nhật ký"]
    A --> B --> C
    C -->|Đủ mọi dòng| D --> E --> F --> G --> H
    C -->|Sai| J["Báo lỗi, quét lại"]
    J --> B
```

| Bước | API / dữ liệu chính |
|---|---|
| Tạo và phân bổ đơn | `/api/order/create` ghi D3, dùng tồn khả dụng và hạn dùng D2 để gán FEFO. |
| Lấy hàng | `/api/order/pick/start` mở bước đo; `/api/order/pick` chặn lô sai, hết hạn hoặc cách ly và chỉ ghi lấy đúng lô. Mở lượt mới cho từng dòng. |
| Đóng gói | `/api/order/pack` sau khi lấy đủ; tạo vận đơn và QR. |
| Bàn giao | `/api/order/handover` yêu cầu đúng toàn bộ lượng của đơn và có chữ ký. Đã ký chưa trừ tồn. |
| In và xác nhận xuất | `/api/order/handover/confirm-print` ghi xác nhận in. `/api/order/ship` cập nhật D2, D3 và D7, đồng thời ghi thông báo mô phỏng. |

Luồng từ tồn sang xuất có hai điểm kiểm soát khác nhau: bước FEFO dùng **tồn khả dụng** để phân bổ; bước chốt kiểm lại **toàn bộ lô** trước khi trừ. Điều này giúp đơn phát sinh muộn không được chốt khi hàng đã đổi trạng thái hoặc không còn đủ tồn.
