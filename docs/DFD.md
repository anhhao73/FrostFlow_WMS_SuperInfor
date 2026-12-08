# Luồng dữ liệu FrostFlow WMS

[← Về README](../README.md)

Các sơ đồ dưới đây diễn giải [DFD_WMS.pptx](../DFD_WMS.pptx) trong [thư mục thiết kế của nhóm](https://drive.google.com/drive/folders/1kru3-LgZ69TGuP2mqDiFXmbdp_4PetXN) và đối chiếu với [API hiện tại](../app.py), [mô hình và nghiệp vụ](../models.py). Bản PowerPoint trong repo trùng với bản tải từ Drive. Cấp 0 và cấp 1 gom các luồng của bản thiết kế cho dễ đọc; hai sơ đồ tuần tự bên dưới mô tả các đường xử lý đã có trong mã.

**Cách đọc:** hình chữ nhật là tác nhân, hình bo tròn là tiến trình, hình trụ là nhóm dữ liệu. Mũi tên có nhãn cho biết dữ liệu được trao đổi, không hàm ý thứ tự thời gian. Với thứ tự xử lý, xem hai sơ đồ tuần tự.

## 1. DFD cấp 0 — Ranh giới hệ thống

Các tác nhân bên ngoài là người/bên trao đổi dữ liệu với hệ thống. Đường ASN từ nhà cung cấp đi qua nhân viên nhận hàng trong bản hiện tại. Tài xế đối chiếu và ký trên luồng bàn giao do nhân viên mở, không có cổng tài xế riêng. Khách hàng chỉ là đích của thông báo **mô phỏng**.

```mermaid
flowchart LR
    SUP["Nhà cung cấp"]
    IN["NV nhận hàng, QC, cất hàng"]
    WH["NV kiểm kê và Quản lý kho"]
    OUT["NV xuất kho, lấy hàng, đóng gói"]
    DRIVER["Tài xế"]
    CLIENT["Khách hàng"]
    ADM["Quản trị viên"]
    MIS["Ban Giám đốc và Kế toán kho"]
    WMS("0. FrostFlow WMS")

    SUP -->|"Thông tin ASN"| IN
    IN -->|"ASN, lượng thực nhận, QC, mã vị trí"| WMS
    WMS -->|"Tem QR, chênh lệch, kết quả QC, gợi ý ô"| IN
    WH -->|"Số đếm, quyết định duyệt, lệnh điều chuyển, tra cứu"| WMS
    WMS -->|"Tồn, lệch kiểm kê, cảnh báo, báo cáo"| WH
    OUT -->|"Đơn, mã lô quét, xác nhận đóng gói và xuất"| WMS
    WMS -->|"Danh sách FEFO, đợt Wave, nhãn vận chuyển"| OUT
    DRIVER -->|"Khối lượng thực giao và chữ ký qua màn bàn giao"| WMS
    WMS -->|"Biên bản bàn giao"| DRIVER
    WMS -.->|"Nội dung thông báo xuất kho mô phỏng"| CLIENT
    ADM -->|"Hồ sơ, vai trò, cấu hình kho và nhiệt độ mô phỏng"| WMS
    WMS -->|"Kết quả cập nhật, nhật ký truy vết"| ADM
    MIS -->|"Yêu cầu xem tổng quan và báo cáo theo quyền"| WMS
    WMS -->|"Sơ đồ nhiệt, chỉ số, báo cáo tổng hợp theo quyền"| MIS
```

## 2. DFD cấp 1 — Bốn tiến trình và tám nhóm dữ liệu

Giữ các mã tiến trình **1.0–4.0** và nhóm **D1–D8** trong bản thiết kế. Hai chiều đọc/ghi được tách riêng khi ý nghĩa khác nhau. Cổng xác thực của API kiểm nguồn yêu cầu và quyền trước khi nghiệp vụ truy cập dữ liệu; sơ đồ gom phần này vào **4.0** để tránh lặp.

```mermaid
flowchart LR
    I["NV nhận hàng, QC, cất hàng"]
    V["NV kiểm kê và Quản lý kho"]
    O["Nhóm xuất hàng và tài xế"]
    M["Quản trị, Quản lý, Giám đốc, Kế toán"]
    P1("1.0 Quản lý nhập hàng")
    P2("2.0 Quản lý tồn kho")
    P3("3.0 Quản lý xuất kho")
    P4("4.0 Quản trị và giám sát")
    D1[("D1 ASN và tiếp nhận")]
    D2[("D2 Lô hàng và tồn")]
    D3[("D3 Đơn xuất và danh sách lấy")]
    D4[("D4 SKU và thuộc tính")]
    D5[("D5 Cấu trúc kho và vị trí")]
    D6[("D6 Tài khoản và phiên")]
    D7[("D7 Nhật ký thao tác")]
    D8[("D8 Nhiệt độ và giám sát")]

    I -->|"ASN, đối chiếu, phép đo, mã ô"| P1
    P1 -->|"Tem QR, kết quả QC, vị trí gợi ý"| I
    V -->|"Kiểm kê, điều chuyển, tra cứu, quyết định ngoại lệ"| P2
    P2 -->|"Tồn khả dụng, chênh lệch, kết quả cập nhật"| V
    O -->|"Đơn, mã lô đã quét, chữ ký, xác nhận in và xuất"| P3
    P3 -->|"Danh sách lấy, tem vận chuyển, biên bản"| O
    M -->|"Đăng nhập, cấu hình, yêu cầu dashboard và báo cáo"| P4
    P4 -->|"Phiên theo vai trò, cảnh báo, truy vết, tệp báo cáo"| M

    D1 -->|"Phiếu dự kiến và trạng thái QC"| P1
    P1 -->|"Phiếu, số thực nhận và kết quả QC"| D1
    D4 -->|"Dải nhiệt SKU và nhóm tương thích"| P1
    D5 -->|"Dải nhiệt vùng, sức chứa và vị trí"| P1
    P1 -->|"Giữ hoặc nhả chỗ"| D5
    P1 -->|"Lô và số lượng sau xác nhận cất"| D2
    D2 -->|"Lô đang có ở ô và các ô liền kề"| P1

    D2 -->|"Số tồn, vị trí và hạn dùng"| P2
    P2 -->|"Tồn sau duyệt, điều chuyển, cách ly hoặc hủy"| D2
    D4 -->|"Ngưỡng cận hạn và tồn an toàn"| P2
    D5 -->|"Ô kệ và sức chứa"| P2
    P2 -->|"Trạng thái khóa cách ly ô"| D5

    D2 -->|"Tồn khả dụng và HSD để chọn FEFO"| P3
    D5 -->|"Vị trí lấy và trạng thái ô"| P3
    D3 -->|"Đơn và trạng thái từng dòng lấy"| P3
    P3 -->|"FEFO, xác nhận lấy, bàn giao và trạng thái xuất"| D3
    P3 -->|"Trừ tồn sau chốt xuất hợp lệ"| D2

    D2 -->|"Tồn, khối lượng và thể tích đang chứa"| P4
    D5 -->|"Cấu trúc và định mức sức chứa"| P4
    D6 -->|"Tài khoản, vai trò, phiên hiện có"| P4
    P4 -->|"Tạo hoặc thu hồi phiên, cập nhật tài khoản"| D6
    P4 -->|"Danh mục và thông số SKU"| D4
    P4 -->|"Cấu hình ô, vùng và trọng số"| D5
    P4 -->|"Mẫu nhiệt và xác nhận cảnh báo"| D8
    P1 -->|"Mẫu thời gian nhận và cất hàng"| D8
    P3 -->|"Mẫu thời gian lấy hàng"| D8
    D8 -->|"Lịch sử nhiệt và mẫu thời gian xử lý"| P4
    D7 -->|"Lịch sử phục vụ truy vết"| P4
    P1 -->|"Sự kiện nhập và QC"| D7
    P2 -->|"Sự kiện thay đổi tồn"| D7
    P3 -->|"Sự kiện lấy, bàn giao và xuất"| D7
    P4 -->|"Sự kiện quản trị, xác thực và tải báo cáo"| D7
```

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

**Điểm cần nhớ khi trình bày:** ASN là phiếu báo hàng, chưa phải tồn kho. Đối chiếu sai SKU bị từ chối; chênh khối lượng có thể được ghi nhận với lý do và sang QC theo luồng. Chỉ xác nhận đúng ô mới tạo bản ghi tồn. Màn thao tác nhanh hỗ trợ QC bao bì nguyên lô; lỗi cục bộ cần ghi ở dashboard đầy đủ.

```mermaid
sequenceDiagram
    actor NVN as Nhân viên nhận hàng
    actor QC as Nhân viên QC
    actor NVC as Nhân viên cất hàng
    participant API as API trong app.py
    participant W as FrostFlowStore
    NVN->>API: /api/asn/create hoặc /api/asn/import
    API->>W: Kiểm tra dữ liệu và tạo phiếu ASN, mã lô
    W-->>NVN: Phiếu ASN và tem QR theo chức năng
    NVN->>API: /api/asn/match với mã và lượng thực nhận
    API->>W: So sánh SKU và lượng dự kiến, ghi D1 và D7
    alt SKU không khớp
        W-->>NVN: Từ chối tiếp nhận, không tạo tồn
    else SKU hợp lệ
        W-->>NVN: Trạng thái chờ QC, giữ ghi chú chênh nếu có
    end
    QC->>API: /api/asn/qc với nhiệt lõi và trạng thái bao bì
    API->>W: Đối chiếu dải nhiệt và cập nhật kết quả D1
    alt Cách ly toàn lô
        W-->>QC: Không đạt, chuyển sang xử lý ngoại lệ
    else Đạt hoặc phần đạt sau ghi nhận lỗi cục bộ
        NVC->>API: /api/putaway/suggest
        API->>W: Lọc ô bằng dải nhiệt, sức chứa, cách ly, nhóm lân cận
        alt Không có ô phù hợp
            W-->>NVC: Báo hết chỗ, chưa được cất
        else Có ô phù hợp
            W-->>NVC: Xếp hạng và giữ ô
            NVC->>API: /api/putaway/confirm với mã ô
            API->>W: Kiểm lại ô, hạn giữ chỗ và điều kiện bảo quản
            alt Mã sai hoặc điều kiện không còn hợp lệ
                W-->>NVC: Báo lỗi, không tăng tồn
            else Xác nhận hợp lệ
                W->>W: Thêm lô vào D2, nhả giữ chỗ và ghi D7
                W-->>NVC: Cất hàng thành công
            end
        end
    end
```

Các endpoint chính: [`api_asn_match`, `api_asn_qc` và nhóm `api_putaway_*`](../app.py). Quy tắc giữ ô và kiểm lại ở bước xác nhận nằm trong [`suggest_and_reserve_putaway` và `confirm_putaway_scan`](../models.py); gợi ý giữ chỗ là thao tác thay đổi trạng thái, không phải thao tác chỉ xem.

## 4. Luồng xuất hàng — Đơn → FEFO → lấy → đóng gói → bàn giao → xuất

**FEFO** ưu tiên các lô hợp lệ sắp hết hạn hơn. Gán lô và quét đúng cập nhật tiến độ lấy; **chưa trừ tồn tại bước quét, ký hoặc in**. Đơn chỉ được chốt sau chữ ký, khớp đủ khối lượng và xác nhận in của người có quyền. Nút xác nhận in ghi thao tác của người dùng, không phải phản hồi từ máy in.

```mermaid
sequenceDiagram
    actor NVX as Nhân viên xuất kho
    actor NVL as Nhân viên lấy hàng
    actor NVD as Nhân viên đóng gói
    actor TX as Tài xế qua màn bàn giao
    participant API as API trong app.py
    participant W as FrostFlowStore
    NVX->>API: /api/order/create với SKU và số lượng
    API->>W: Lọc tồn khả dụng và phân bổ FEFO vào D3
    W-->>NVX: Đơn và các dòng lô cần lấy
    Note over NVX,W: Có thể gom các đơn đủ điều kiện thành Wave
    NVL->>API: /api/order/pick/start khi mở bước quét dòng hiện tại
    API-->>NVL: Mã lô cần lấy và mã lần đo thời gian
    NVL->>API: /api/order/pick với mã lô đã quét
    API->>W: Kiểm lô hợp lệ và đúng thứ tự FEFO
    alt Mã hoặc trạng thái lô không hợp lệ
        W-->>NVL: Báo lỗi, không đánh dấu đã lấy
    else Lô đúng
        W-->>NVL: Xác nhận dòng đã lấy, ghi mẫu thời gian nếu hợp lệ
    end
    NVD->>API: /api/order/pack sau khi lấy đủ
    W-->>NVD: Mã vận đơn và thông tin QR
    TX->>API: /api/order/handover với khối lượng và chữ ký
    API->>W: Kiểm trạng thái đóng gói và đủ khối lượng của đơn
    W-->>NVX: Bản ghi bàn giao để xuất và in biên bản
    NVX->>API: /api/order/handover/confirm-print
    NVX->>API: /api/order/ship
    API->>W: Kiểm quyền, biên bản, mốc in và tồn các lô
    W->>W: Trừ tồn D2, đánh dấu D3 đã xuất, ghi D7
    W-->>NVX: Kết quả xuất và nội dung thông báo mô phỏng
```

Luồng từ tồn sang xuất có hai điểm kiểm soát khác nhau: bước FEFO dùng **tồn khả dụng** để phân bổ; bước chốt kiểm lại **toàn bộ lô** trước khi trừ. Điều này giúp đơn phát sinh muộn không được chốt khi hàng đã đổi trạng thái hoặc không còn đủ tồn.
