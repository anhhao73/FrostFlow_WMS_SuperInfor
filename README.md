# FrostFlow WMS: hệ thống mô phỏng quản lý kho lạnh thực phẩm theo lô, vị trí và hạn dùng

[![Bản phát hành](https://img.shields.io/github/v/release/anhhao73/FrostFlow_WMS_SuperInfor?label=b%E1%BA%A3n%20ph%C3%A1t%20h%C3%A0nh)](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest)
![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-3776AB)
![Starlette](https://img.shields.io/badge/Starlette-ASGI-0e7490)

Ứng dụng giúp người làm kho lạnh biết lô hàng đang ở đâu, nên cất vào ô nào và phải xuất lô nào trước. Dùng được trên web, Android và Windows. Đây là dự án học tập, mọi dữ liệu đều là mô phỏng.

| Dùng thử trên web | Tải app Android | Tải app Windows |
|:---:|:---:|:---:|
| [**Mở FrostFlow**](https://cold-storage-app-rnop.onrender.com/) | [**FrostFlow.apk**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow.apk) (khoảng 0,4 MB) | [**FrostFlow-Setup.exe**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow-Setup.exe) (khoảng 1,9 MB) |

Xem [cách cài từng bước](#52-tải-và-cài-app) hoặc [bắt đầu dùng ngay](#bắt-đầu-nhanh).

![Màn hình tổng quan của FrostFlow WMS](docs/images/tong-quan.png)

*Hình 1. Màn hình tổng quan với vai trò Quản lý kho: tổng tồn, trạng thái ba vùng nhiệt, việc cần xử lý và sơ đồ nhiệt.*

## FrostFlow là gì?

Kho lạnh thực phẩm phải giữ cùng lúc ba điều kiện: đúng nhiệt độ, không để các nhóm hàng kỵ nhau ở gần nhau và xuất lô sắp hết hạn trước. FrostFlow WMS mô phỏng trọn vòng đời của một lô hàng, từ lúc báo hàng về đến khi xuất kho, và kiểm tra các điều kiện đó ngay tại từng thao tác.

Bạn có thể dùng FrostFlow để:

- **Nhận hàng:** nhập phiếu báo hàng (ASN), đối chiếu lô và kiểm tra chất lượng.
- **Cất hàng:** nhận gợi ý ô kệ đúng nhiệt độ, đủ chỗ và không cạnh nhóm hàng kỵ nhau.
- **Theo dõi tồn kho:** tìm lô, xem sơ đồ nhiệt, cảnh báo cận hạn và kiểm kê.
- **Xuất hàng:** lấy lô hết hạn sớm trước (FEFO), chặn quét sai lô, ký bàn giao.
- **Quản lý:** phân việc theo 11 vai trò, truy vết thao tác, xuất báo cáo Excel và PDF.

Dữ liệu hiện nằm trong bộ nhớ của máy chủ và mất khi máy chủ khởi động lại, nên FrostFlow chỉ phù hợp để học tập và trình diễn.

## Bắt đầu nhanh

1. Mở [FrostFlow trên web](https://cold-storage-app-rnop.onrender.com/). Không cần cài gì. Lần mở đầu có thể chậm vì máy chủ miễn phí tạm ngủ khi ít người dùng.
2. Ở màn đăng nhập, bấm vai trò **Quản lý kho**. Không cần mật khẩu.
3. Vào **Tồn kho**, tìm `LOT-` để hiện các lô, rồi ghi lại mã ô của một lô.
4. Vào **Tổng quan**, bấm đúng ô đó trên sơ đồ nhiệt để xem lô và khối lượng trong ô.

Bản web là bản dùng chung, nên hãy chỉ xem và đừng nhập dữ liệu thật. Muốn thử nhập, cất hay xuất hàng, hãy [chạy bản riêng trên máy](#phụ-lục-a-chạy-từ-mã-nguồn).

**Bạn muốn làm gì?**

| Việc cần làm | Chọn vai trò | Hướng dẫn |
|---|---|---|
| Nhập phiếu báo hàng từ Excel hoặc CSV | Nhân viên nhận hàng | [C.2](#c2-nhập-asn-từ-csv-hoặc-excel) |
| Kiểm tra chất lượng hàng về | Nhân viên QC | [C.3](#c3-tiếp-nhận-và-qc) |
| Tìm ô và cất hàng | Nhân viên cất hàng | [C.4](#c4-gợi-ý-và-xác-nhận-putaway) |
| Tra tồn kho, xem cảnh báo | Quản lý kho | [C.5](#c5-theo-dõi-tồn-kho-và-cảnh-báo) |
| Kiểm kê | Nhân viên kiểm kê | [C.6](#c6-kiểm-kê-điều-chuyển-và-hủy-hàng) |
| Tạo đơn, bàn giao và xuất kho | Nhân viên xuất kho | [C.7](#c7-xuất-hàng) |
| Xuất báo cáo, truy vết, in tem QR | Quản lý kho | [C.8](#c8-báo-cáo-và-tem-qr) |

**Muốn hiểu hệ thống phải làm gì và kiểm tra nó làm đúng chưa?** Xem [74 yêu cầu FR/NFR: biểu hiện trên web và cách test từng yêu cầu](docs/FR_NFR.md).

## Mục lục

**Cài đặt và sử dụng**

- [Bắt đầu nhanh](#bắt-đầu-nhanh)
- [Tải và cài app Android, Windows](#52-tải-và-cài-app)
- [Hướng dẫn thao tác từng phần](#phụ-lục-c-hướng-dẫn-thao-tác)
- [Tài khoản và dữ liệu mẫu](#phụ-lục-b-tài-khoản-và-dữ-liệu-mẫu)
- [Chạy từ mã nguồn](#phụ-lục-a-chạy-từ-mã-nguồn)
- [Khắc phục sự cố](#phụ-lục-h-khắc-phục-sự-cố)
- [74 yêu cầu FR/NFR và cách test](docs/FR_NFR.md)

**Tìm hiểu dự án**

1. [Giới thiệu](#1-giới-thiệu)
2. [Cơ sở nghiệp vụ](#2-cơ-sở-nghiệp-vụ)
3. [Cách hoạt động](#3-cách-hoạt-động)
4. [Thiết kế hệ thống](#4-thiết-kế-hệ-thống)
5. [Cách dùng và cài đặt app](#5-cách-dùng-và-cài-đặt-app)
6. [FrostFlow trên dữ liệu mẫu](#6-frostflow-trên-dữ-liệu-mẫu)
7. [Nhận xét và hạn chế](#7-nhận-xét-và-hạn-chế)
8. [Hướng phát triển](#8-hướng-phát-triển)
9. [Tài liệu tham khảo](#tài-liệu-tham-khảo)

**Tra cứu**

- [Chức năng theo phân hệ](#phụ-lục-d-chức-năng-theo-phân-hệ)
- [Vai trò và quyền hạn](#phụ-lục-e-vai-trò-và-quyền-hạn)
- [Các API](#phụ-lục-f-các-api)
- [Tệp và thư viện](#phụ-lục-g-tệp-và-thư-viện)
- [Tài liệu đi kèm](#phụ-lục-i-tài-liệu-đi-kèm)

---

## 1. Giới thiệu

### 1.1 Bối cảnh và vấn đề

Ở kho thường, cất một kiện hàng chủ yếu là tìm chỗ còn trống. Ở kho lạnh thực phẩm, chỗ trống chưa đủ. Cá hồi đông lạnh cần khoảng -25°C đến -18°C, sữa thanh trùng cần 0°C đến 4°C, và thịt sống không nên nằm cạnh đồ ăn liền. Mỗi lô còn có hạn dùng riêng, nên lấy nhầm lô mới trước lô cũ có thể khiến lô cũ hết hạn ngay trong kho.

Dự án tập trung vào bốn câu hỏi mà người làm kho cần trả lời nhanh:

1. Lô này đang ở ô nào và còn bao nhiêu kg?
2. Lô mới về nên cất vào ô nào để không vi phạm điều kiện bảo quản?
3. Đơn này phải lấy lô nào trước?
4. Ai đã làm gì với lô này, vào lúc nào?

### 1.2 Mục tiêu

- Nối các bước nhập, tồn và xuất thành một chuỗi có trạng thái, không cho nhảy bước.
- Gợi ý ô cất dựa trên nhiệt độ, sức chứa, khoảng cách cửa, tầng kệ và nhóm thực phẩm.
- Phân bổ hàng xuất theo FEFO và chặn lô sai, lô hết hạn, lô cách ly.
- Cho quản lý thấy tình trạng kho qua sơ đồ nhiệt, cảnh báo, điểm nghẽn và báo cáo.
- Phân chia công việc theo vai trò và lưu dấu vết từng thao tác.

### 1.3 Phạm vi

FrostFlow là **ứng dụng mô phỏng nghiệp vụ**. Hệ thống không kết nối cảm biến, thiết bị lạnh, email hay SMS thật, và chưa phải phần mềm vận hành kho thương mại. Đối tượng phù hợp là người học về WMS, nhóm phát triển cần ứng dụng mẫu và người cần trình diễn quy trình kho lạnh.

### 1.4 Điểm nổi bật

| Điểm nổi bật | Xem ở |
|---|---|
| Quy trình nhập, xuất có trạng thái và điểm chặn rõ ràng | [Mục 3.1](#31-vòng-đời-của-một-lô-hàng) |
| Quy tắc lọc rồi chấm điểm để gợi ý ô cất | [Mục 3.3](#33-gợi-ý-vị-trí-cất-hàng) |
| Phân bổ FEFO có trừ phần đã giữ cho đơn khác | [Mục 3.4](#34-phân-bổ-lô-theo-fefo) |
| Ứng dụng chạy thật trên web, Android và Windows | [Mục 5](#5-cách-dùng-và-cài-đặt-app) |
| Kết quả trên dữ liệu mẫu, có thể chạy lại | [Mục 6](#6-frostflow-trên-dữ-liệu-mẫu) |

---

## 2. Cơ sở nghiệp vụ

### 2.1 Thuật ngữ

| Thuật ngữ | Nghĩa trong dự án |
|---|---|
| **SKU** | Mã mặt hàng, ví dụ `SKU-BO-01` là thịt bò Úc đông lạnh. |
| **Lô (lot)** | Một đợt hàng cùng SKU, cùng hạn dùng, ví dụ `LOT-2701-01`. |
| **ASN** | Phiếu báo trước hàng sắp về. ASN chưa phải tồn kho. |
| **QC** | Kiểm tra chất lượng: đo nhiệt độ lõi và xem bao bì. |
| **Putaway** | Cất hàng vào ô kệ. |
| **FEFO** | *First Expired, First Out*: lô hết hạn sớm hơn được xuất trước. |
| **Wave** | Nhóm đơn được lấy hàng cùng đợt. |
| **Safety Stock** | Mức tồn an toàn, xuống tới mức này thì cảnh báo. |
| **ABC** | Nhóm SKU theo tần suất xuất, A xuất nhiều nhất và được đếm thường xuyên nhất. |
| **Nhật ký (Audit Trail)** | Ai làm gì, khi nào, với đối tượng nào. |

### 2.2 FEFO

FIFO (nhập trước, xuất trước) giả định hàng đến trước sẽ hết hạn trước. FEFO thay giả định đó bằng hạn dùng còn lại của sản phẩm. Herron và cộng sự nghiên cứu hàng bị lệch nhiệt khi vận chuyển và cho rằng dùng FEFO có thể giúp giảm lãng phí thực phẩm; họ cũng lưu ý FEFO cần chia sẻ thông tin giữa các bên trong chuỗi lạnh [[1]](#ref-1).

FrostFlow chỉ dùng hạn dùng khai báo của lô và chưa dự báo hạn dùng còn lại từ lịch sử nhiệt độ. [Mục 6.3](#63-xuất-hàng-theo-fefo) so sánh FEFO với FIFO trên dữ liệu mẫu.

### 2.3 Lấy hàng và vị trí lưu

De Koster và cộng sự ghi nhận lấy hàng là hoạt động tốn nhân công và chi phí nhất ở hầu hết các kho, ước tính chiếm tới 55% tổng chi phí vận hành kho. Phân bổ vị trí lưu là một trong các hướng cải thiện mà bài tổng quan này xem xét [[2]](#ref-2). Nhóm chọn thêm tiêu chí gần cửa cho hàng xuất nhiều hoặc sắp hết hạn để rút ngắn đường đi. Dự án chưa đo mức rút ngắn này.

### 2.4 Nhiệt độ và lây nhiễm chéo

Bộ nguyên tắc vệ sinh thực phẩm CXC 1-1969 của Codex nêu việc ngăn hư hỏng bằng các biện pháp như kiểm soát nhiệt độ, độ ẩm, và tách các khu có mức vệ sinh khác nhau, ví dụ khu nguyên liệu thô và khu thành phẩm, để giảm lây nhiễm chéo [[3]](#ref-3). FrostFlow mô hình hóa hai yêu cầu này bằng ba khu nhiệt độ và một ma trận nhóm hàng kỵ nhau. Ma trận là dữ liệu mẫu của nhóm, không thay thế quy trình HACCP của một kho thật.

**Bảng 1. Ba khu nhiệt độ trong dữ liệu mẫu**

| Khu | Loại hàng | Dải nhiệt | Số ô |
|---|---|---:|---:|
| A, Đông lạnh | Thịt, thủy hải sản đông lạnh | -25°C đến -18°C | 8 |
| B, Lạnh | Sữa, trứng, đồ ăn chế biến | 0°C đến 4°C | 12 |
| C, Mát | Rau củ, nông sản | 8°C đến 12°C | 8 |

**Bảng 2. Các nhóm hàng kỵ nhau (✗ là không đặt cùng ô hoặc ô liền kề)**

| | Thịt sống | Hải sản sống | Đồ chín | Sữa | Rau củ quả | Nặng mùi |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Thịt sống** | | | ✗ | ✗ | ✗ | |
| **Hải sản sống** | | | ✗ | ✗ | ✗ | |
| **Đồ chín, ăn liền** | ✗ | ✗ | | | | ✗ |
| **Sữa, chế phẩm sữa** | ✗ | ✗ | | | | ✗ |
| **Rau củ quả** | ✗ | ✗ | | | | ✗ |
| **Nặng mùi** | | | ✗ | ✗ | ✗ | |

---

## 3. Cách hoạt động

### 3.1 Vòng đời của một lô hàng

```mermaid
flowchart TB
    subgraph IN["Nhập kho"]
        direction LR
        A["Tạo ASN"] --> B["Đối chiếu<br/>thực nhận"] --> C["QC"]
        C -->|Đạt| D["Gợi ý ô<br/>và giữ chỗ"] --> E["Quét đúng ô<br/><b>cộng tồn</b>"]
        C -->|Không đạt| Q["Cách ly"]
    end
    subgraph OUT["Xuất kho"]
        direction LR
        F["Phân bổ<br/>FEFO"] --> G["Lấy hàng"] --> H["Đóng gói"] --> I["Ký<br/>bàn giao"] --> K["Xác nhận xuất<br/><b>trừ tồn</b>"]
    end
    IN --> OUT
```

*Hình 2. Đường đi chính của lô hàng. Tồn chỉ tăng khi quét đúng ô cất và chỉ giảm khi xác nhận đã xuất kho.*

Hai điểm dễ nhầm: QC đạt **chưa** làm tăng tồn, và ký bàn giao **chưa** làm giảm tồn.

**Trạng thái của phiếu nhập**

```mermaid
stateDiagram-v2
    state "Chờ tiếp nhận" as P
    state "Đã đối chiếu, chờ QC" as M
    state "Đạt QC" as Q
    state "Cách ly" as C
    state "Từ chối" as R
    state "Đã cất kho" as D
    [*] --> P
    P --> M: đúng SKU, ghi chênh lệch nếu có
    P --> R: sai SKU
    M --> Q: đạt, hoặc chỉ lỗi bao bì một phần
    M --> C: sai nhiệt độ hoặc lỗi bao bì cả lô
    C --> M: quản lý cho kiểm lại
    C --> R: trả nhà cung cấp hoặc tiêu hủy
    Q --> D: quét đúng ô đã giữ
    Q --> R: quản lý từ chối do hết chỗ
    D --> [*]
```

*Hình 3. Trạng thái của phiếu ASN.*

Nhiệt độ lõi đo một lần cho cả lô. Nếu nhiệt độ sai, hệ thống cách ly cả lô và không cho tách phần đạt. Chỉ lỗi bao bì cục bộ mới được tách khối lượng lỗi.

> **Dẫn chứng:** [`match_asn_receiving`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L941-L967), [`perform_qc`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L969-L1037), [`decide_quarantine_asn`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1039-L1053).

**Trạng thái của đơn xuất**

```mermaid
stateDiagram-v2
    state "Chờ phân bổ" as P
    state "Đã gán lô FEFO" as F
    state "Đã lấy đủ" as K
    state "Đã đóng gói" as G
    state "Đã bàn giao" as H
    state "Đã xuất kho" as S
    [*] --> P
    P --> F: đủ tồn khả dụng
    F --> K: quét đúng từng lô
    K --> G: sinh mã vận đơn
    G --> H: đúng khối lượng và có chữ ký
    H --> S: đã in biên bản, trừ tồn
    S --> [*]
```

*Hình 4. Trạng thái của đơn xuất. Trong lúc chốt xuất, nếu một lô gặp lỗi thì hệ thống hoàn lại toàn bộ thay đổi tồn của đơn.*

> **Dẫn chứng:** [`handover_order`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2150-L2174), [`confirm_handover_print`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2176-L2190), [`_confirm_shipped`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2198-L2253).

### 3.2 Mức lấp đầy

Một ô có thể hết chỗ vì nặng hoặc vì cồng kềnh. Hệ thống lấy tỷ lệ lớn hơn:

$$
F = 100 \times \max\left(\frac{W}{W_{max}}, \frac{V}{V_{max}}\right)
$$

Trong đó $W$, $V$ là khối lượng và thể tích đang chứa; $W_{max}$, $V_{max}$ là sức chứa của ô. Ví dụ ô `A1-T1-01` chứa 1.900 kg trên 2.500 kg (76,0%) và 9,2 m³ trên 12 m³ (76,7%), nên mức lấp đầy là **76,7%**.

| Màu trên sơ đồ nhiệt | Điều kiện |
|---|---|
| Trống | 0% |
| Ổn định | Trên 0% và dưới 60% |
| Tối ưu | Từ 60% đến dưới 80% |
| Quá tải | Từ 80% |
| Cách ly | Ô bị khóa |
| Chưa cấu hình | Chưa khai báo sức chứa |

Mức của cả khu được tính từ tổng khối lượng và tổng thể tích các ô. Khu đạt từ 80% thì phát cảnh báo, từ 90% thì cảnh báo nghiêm trọng.

> **Dẫn chứng:** [`get_bin_metrics`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L674-L755), [`get_zone_fill_pct`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2258-L2270), [`compute_alerts`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2426-L2502).

### 3.3 Gợi ý vị trí cất hàng

```mermaid
flowchart TB
    S["Lô đạt QC"] --> A{"Ô bị cách ly, đang giữ<br/>cho lô khác hoặc chưa<br/>khai báo sức chứa?"}
    A -->|Có| X["Loại ô"]
    A -->|Không| B{"Dải nhiệt của khu nằm<br/>trong dải của SKU?"}
    B -->|Không| X
    B -->|Có| C{"Còn đủ tải trọng<br/>và thể tích?"}
    C -->|Không| X
    C -->|Có| D{"Có nhóm kỵ nhau ở ô này<br/>hoặc ô liền kề?"}
    D -->|Có| X
    D -->|Không| E["Chấm điểm theo 4 tiêu chí"]
    E --> F["Hiện tối đa 4 ô tốt nhất<br/>giữ ô đầu tiên 20 phút"]
    F --> G["Quét mã ô, kiểm lại<br/>mọi điều kiện rồi cộng tồn"]
```

*Hình 5. Quy tắc lọc rồi chấm điểm. Điều kiện an toàn là bộ lọc bắt buộc, điểm cao không bù được cho một vi phạm.*

Điểm của mỗi ô hợp lệ:

$$
S = 0{,}40 S_{\text{tải}} + 0{,}25 S_{\text{cửa}} + 0{,}20 S_{\text{tầng}} + 0{,}15 S_{\text{nhóm}}
$$

**Bảng 3. Cách tính từng tiêu chí**

| Tiêu chí | Trọng số mặc định | Cách tính (thang 100) |
|---|---:|---|
| Cân bằng tải | 40% | 100 trừ mức lấp đầy dự kiến sau khi cất |
| Gần cửa | 25% | Nếu hàng cận hạn hoặc tần suất xuất từ 30: lấy 100 - 25 × (khoảng cách - 1), thấp nhất là 20. Hàng khác: 60 |
| Tầng phù hợp | 20% | 100 nếu lô từ 700 kg ở tầng 1, hoặc lô nhẹ hơn ở tầng 2. Còn lại: 45 |
| Cùng nhóm hàng | 15% | 100 nếu ô này hoặc ô liền kề đã có cùng nhóm. Còn lại: 50 |

Quản lý kho đổi được bốn trọng số, tổng phải bằng 100. Trong 20 phút giữ chỗ, ô đó không được gợi ý cho lô khác.

> **Dẫn chứng:** [`filter_valid_bins`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1068-L1111), [`_has_cross_contamination`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1055-L1066), [`_score_bin_for_lot`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1113-L1153), [`suggest_and_reserve_putaway`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1183-L1295), [`confirm_putaway_scan`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1303-L1378).

### 3.4 Phân bổ lô theo FEFO

```mermaid
flowchart TB
    A["Đơn cần Q kg của một SKU"] --> B["Lấy các lô cùng SKU còn hạn,<br/>không cách ly, không ngừng cấp phát"]
    B --> C["Trừ phần đã giữ cho đơn khác"]
    C --> D{"Tổng khả dụng ≥ Q?"}
    D -->|Không| E["Báo thiếu hàng,<br/>không tạo phân bổ"]
    D -->|Có| F["Xếp theo hạn dùng tăng dần"]
    F --> G["Lấy lần lượt từng lô<br/>đến khi đủ Q"]
```

*Hình 6. Phân bổ FEFO. Một đơn có thể lấy từ nhiều lô.*

Hệ thống kiểm tra lại ở hai lần sau đó. Khi lấy hàng, mã quét phải trùng lô đã phân bổ. Khi chốt xuất, lô phải còn hạn và còn đủ lượng. Lô vẫn dùng được đến hết ngày hạn dùng theo giờ Việt Nam.

> **Dẫn chứng:** [`assign_fefo`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1980-L2026), [`_is_fefo_stock`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1963-L1969), [`_scan_pick_lot`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2097-L2135).

### 3.5 Kiểm kê và cảnh báo

- **Kiểm kê:** SKU xuất từ 30 lần/tháng thuộc nhóm A, từ 10 là B, còn lại là C. Chu kỳ đếm mục tiêu lần lượt là 1, 3 và 7 ngày. Lô quá kỳ lâu nhất được đếm trước. Nhiệm vụ tự tạo lúc 06:00, 14:00 và 22:00 khi máy chủ đang chạy. Số đếm lệch phải được Quản lý duyệt mới sửa tồn. Lệch trên 10% bắt buộc ghi lý do.
- **Hạn dùng:** quét lúc 00:00 hằng ngày để chuyển lô sang cận hạn hoặc hết hạn. Mỗi lô hết hạn có một phiếu hủy tự lập, chờ Quản lý duyệt.
- **Điểm nghẽn:** một khu bị đánh dấu khi đầy từ 80%, thời gian cất hoặc lấy trung bình trên 180 giây, nhiệt độ đang ngoài dải, hoặc có từ 3 lần lệch nhiệt trong 24 giờ.

> **Dẫn chứng:** [`generate_abc_cycle_count`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1729-L1765), [`submit_cycle_count`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1781-L1811), [`run_expiry_scan`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L1581-L1599), [`compute_bottlenecks`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2314-L2383).

---

## 4. Thiết kế hệ thống

### 4.1 Kiến trúc

```mermaid
flowchart TB
    subgraph Client["Thiết bị người dùng"]
        W["Trình duyệt"]
        AP["App Android<br/>(chạy trên Chrome)"]
        EX["App Windows<br/>(Tauri)"]
    end
    subgraph Server["Máy chủ Render hoặc máy cá nhân"]
        API["app.py · Starlette<br/>phiên đăng nhập và API"]
        BL["models.py<br/>quyền, quy tắc, trạng thái"]
        MEM[("Dữ liệu trong RAM")]
        OUT["Xuất Excel, PDF, QR"]
        JOB["Tác vụ nền<br/>nhiệt độ, hạn dùng, kiểm kê"]
    end
    W & AP & EX <-->|HTTPS| API
    API <--> BL <--> MEM
    API --> OUT
    JOB --> BL
```

*Hình 7. Kiến trúc hệ thống. Web và app dùng chung một máy chủ nên luôn thấy cùng dữ liệu.*

- **Giao diện** viết bằng HTML, CSS và JavaScript thuần, không cần bước build. Dữ liệu trên màn hình tự làm mới khoảng 3 giây một lần.
- **Máy chủ** kiểm tra phiên và quyền trước khi sửa dữ liệu. Ẩn nút trên giao diện chỉ để dễ dùng, không phải lớp bảo vệ.
- **Dữ liệu** nằm trong RAM của tiến trình Python. Khởi động lại máy chủ là quay về dữ liệu mẫu.
- **Trình duyệt** chỉ giữ phiên đăng nhập, ngôn ngữ, chế độ sáng/tối và hàng chờ quét nhận khi mất mạng.

### 4.2 Mô hình dữ liệu

```mermaid
erDiagram
    KHU ||--o{ O_KE : "gồm"
    O_KE ||--o{ LO_TON : "chứa"
    SKU ||--o{ LO_TON : "mã hàng"
    SKU ||--o{ PHIEU_ASN : "báo nhận"
    PHIEU_ASN |o..o| LO_TON : "sinh ra khi cất"
    DON_XUAT ||--o{ DONG_FEFO : "phân bổ"
    LO_TON ||--o{ DONG_FEFO : "lô nguồn"
    LO_TON ||--o{ PHIEU_KIEM_KE : "được đếm"
    LO_TON ||--o{ LENH_DIEU_CHUYEN : "được chuyển"
```

*Hình 8. Quan hệ dữ liệu rút gọn. Đây là các đối tượng Python trong bộ nhớ, chưa phải bảng SQL.*

Mã ô có dạng `A1-T1-01`: khu A, dãy 1, tầng 1, cột 01. Chi tiết nằm trong [ERD](docs/ERD.md) và [sơ đồ luồng dữ liệu](docs/DFD.md).

### 4.3 Phân quyền

```mermaid
flowchart LR
    subgraph Nhập
        R["NV nhận hàng"] --> Q["NV QC"] --> P["NV cất hàng"]
    end
    subgraph Xuất
        O["NV xuất kho"] --> K["NV lấy hàng"] --> G["NV đóng gói"]
    end
    subgraph Kiểm_soát["Kiểm soát"]
        M["Quản lý kho"]
        U["NV kiểm kê"]
        T["Kế toán"]
        D["Ban Giám đốc"]
        A["Quản trị viên"]
    end
    Nhập --> Kiểm_soát
    Xuất --> Kiểm_soát
```

*Hình 9. Mười một vai trò, xếp theo phần việc.*

Nguyên tắc là tách người thực hiện và người duyệt. Ví dụ chỉ NV QC ghi kết quả đo, còn chỉ Quản lý kho quyết định xử lý lô cách ly. Bảng quyền đầy đủ ở [phụ lục E](#phụ-lục-e-vai-trò-và-quyền-hạn).

### 4.4 Bảo mật

- Mật khẩu được băm bằng PBKDF2-HMAC-SHA256 với salt riêng và 100.000 vòng lặp.
- Phiên đăng nhập dùng token ngẫu nhiên, hết hạn sau 15 phút không thao tác (Quản trị viên đổi được từ 1 đến 480 phút), và bị thu hồi khi đăng xuất hoặc khóa tài khoản.
- Mật khẩu demo đọc từ biến môi trường, không nằm trong mã nguồn.
- PDF mở không cần mật khẩu nhưng bị khóa quyền chỉnh sửa. Phần mềm không tôn trọng quyền của định dạng PDF vẫn có thể gỡ khóa này.
- Mỗi dòng nhật ký chứa mã băm của dòng trước, nên sửa hoặc xóa một dòng sẽ bị phát hiện.

> **Dẫn chứng:** [`hash_password`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L53-L56), [`get_session_user`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L626-L643), [`require_roles`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L651-L656), [`admin_manage_user`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L2599-L2645).

---

## 5. Cách dùng và cài đặt app

### 5.1 Ba cách dùng FrostFlow

| Cách | Phù hợp khi | Cần cài |
|---|---|---|
| Web | Muốn xem ngay | Không |
| App Android hoặc Windows | Muốn có biểu tượng và cửa sổ riêng | Có, theo mục 5.2 |
| Chạy từ mã nguồn | Muốn thử thao tác ghi dữ liệu mà không ảnh hưởng người khác | Python, theo [phụ lục A](#phụ-lục-a-chạy-từ-mã-nguồn) |

Web có ba địa chỉ: [/desktop](https://cold-storage-app-rnop.onrender.com/desktop) cho máy tính, [/mobile](https://cold-storage-app-rnop.onrender.com/mobile) đầy đủ chức năng cho điện thoại và [/mobile/staff](https://cold-storage-app-rnop.onrender.com/mobile/staff) để nhân viên thao tác nhanh. [Link chung](https://cold-storage-app-rnop.onrender.com/) tự chọn giao diện theo thiết bị.

### 5.2 Tải và cài app

App dùng chung máy chủ và dữ liệu với web nên **cần có mạng**.

```mermaid
flowchart TB
    S{"Bạn dùng thiết bị nào?"}
    S -->|Android| A1["Tải FrostFlow.apk"] --> A2["Mở file vừa tải"] --> A3["Cho phép từ nguồn này"] --> A4["Bấm Cài đặt"]
    S -->|Windows| W1["Tải FrostFlow-Setup.exe"] --> W2["Bấm đúp để chạy"] --> W3["More info → Run anyway<br/>nếu có cảnh báo"] --> W4["Bấm Next đến khi xong"]
    S -->|iPhone, iPad| I1["Mở web bằng Safari"] --> I2["Chia sẻ → Thêm vào MH chính"]
    S -->|Mac, Linux| M1["Mở web bằng Chrome hoặc Edge"] --> M2["Cài đặt ứng dụng<br/>trên thanh địa chỉ"]
    A4 & W4 & I2 & M2 --> Z["Mở FrostFlow WMS và đăng nhập"]
```

*Hình 10. Cách cài theo từng thiết bị.*

#### Android

**Cần có:** Android 6.0 trở lên ([`minSdk 23`](android/app/build.gradle)) và trình duyệt Chrome. Chế độ toàn màn hình cần Chrome 72 trở lên [[4]](#ref-4).

Tên nút và cảnh báo dưới đây có thể khác đôi chút tùy hãng máy. Nhóm chưa kiểm tra từng bước trên máy thật.

| Bước | Việc cần làm | Nếu gặp vấn đề |
|:---:|---|---|
| 1 | Mở trang này trên điện thoại, bấm [**FrostFlow.apk**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow.apk). | Trình duyệt báo file có thể gây hại: chọn **Vẫn tải xuống**. Máy hiện cảnh báo này với mọi file APK tải ngoài Google Play. |
| 2 | Mở file từ thông báo tải xong, hoặc vào **Tệp → Tải xuống → FrostFlow.apk**. | Không thấy file: vào mục **Tải xuống** của trình duyệt. |
| 3 | Khi máy hỏi, bật **Cho phép từ nguồn này** rồi bấm quay lại. | Thường máy chỉ hỏi ở lần đầu. |
| 4 | Bấm **Cài đặt** và chờ vài giây. | Play Protect cảnh báo: chọn **Vẫn cài đặt**. |
| 5 | Mở **FrostFlow WMS** từ màn hình ứng dụng. | Màn hình trắng: chờ khoảng một phút để máy chủ miễn phí khởi động lại. |
| 6 | Chọn một vai trò demo, ví dụ **Quản lý kho**. | Khi quét mã bằng camera, chọn **Cho phép** quyền camera. |

Cài xong, bạn có thể tắt lại quyền **Cho phép từ nguồn này** trong Cài đặt.

<table>
  <tr>
    <td align="center"><img src="docs/images/mobile-day-du.png" width="200" alt="Giao diện đầy đủ trên điện thoại"><br><sub>a. Giao diện đầy đủ</sub></td>
    <td align="center"><img src="docs/images/mobile-nhan-hang.png" width="200" alt="Màn nhận hàng của nhân viên"><br><sub>b. Nhận hàng, có quét camera</sub></td>
    <td align="center"><img src="docs/images/mobile-cat-hang.png" width="200" alt="Màn cất hàng của nhân viên"><br><sub>c. Cất hàng</sub></td>
    <td align="center"><img src="docs/images/mobile-lay-hang.png" width="200" alt="Màn lấy hàng theo FEFO"><br><sub>d. Lấy hàng FEFO</sub></td>
  </tr>
</table>

*Hình 11. Giao diện cỡ điện thoại, chụp bằng trình duyệt giả lập Pixel 7. App Android mở cùng giao diện này.*

#### Windows

1. Tải [**FrostFlow-Setup.exe**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow-Setup.exe), file nằm trong thư mục **Tải xuống**.
2. Bấm đúp để chạy. Nếu hiện **Windows protected your PC**, chọn **More info → Run anyway**. Cảnh báo này xuất hiện vì bộ cài chưa có chữ ký số trả phí.
3. Bấm **Next** đến khi xong, rồi mở **FrostFlow WMS** từ menu Start.

#### iPhone, iPad, Mac và Linux

- **iPhone, iPad:** mở [web FrostFlow](https://cold-storage-app-rnop.onrender.com/) bằng Safari, bấm **Chia sẻ → Thêm vào MH chính**.
- **Mac, Linux:** mở web bằng Chrome hoặc Edge, bấm biểu tượng **Cài đặt ứng dụng** trên thanh địa chỉ.

#### Cập nhật và gỡ app

- **Cập nhật:** web thay đổi thì app tự thấy, chỉ cần mở lại. Chỉ cài lại khi có [bản phát hành](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases) mới cho phần vỏ app.
- **Gỡ:** trên Android, nhấn giữ biểu tượng rồi chọn **Gỡ cài đặt**. Trên Windows, vào **Cài đặt → Ứng dụng → FrostFlow WMS → Gỡ cài đặt**.
- **Hai mục Source code** ở trang Releases là mã nguồn, không phải app.

### 5.3 App được tạo ra như thế nào

```mermaid
flowchart LR
    C["Mã nguồn trên GitHub"] --> G["GitHub Actions"]
    G --> U["APK chưa ký"] --> K["Ký bằng khóa<br/>giữ ngoài GitHub"] --> R["Releases"]
    G --> W["Bộ cài Windows"] --> R
    R --> P["Người dùng tải về"]
```

*Hình 12. Quy trình tạo bản phát hành.*

App Android là một Trusted Web Activity: trang web chạy toàn màn hình bằng Chrome trên máy, nhờ vậy file chỉ khoảng 0,4 MB [[4]](#ref-4). Tệp `assetlinks.json` trên máy chủ xác nhận app và trang web thuộc cùng một chủ. App Windows dùng Tauri để mở web trong cửa sổ riêng.

Người phát hành bản mới vào **Actions → Build app → Run workflow** hoặc đẩy tag `v*`. APK đã ký phải có sẵn ở nhánh `app-signed` trước khi chạy.

---

## 6. FrostFlow trên dữ liệu mẫu

Số liệu trong mục này lấy từ dữ liệu mẫu, chạy ngày 02/01/2027 (giờ Việt Nam). Mã lô đổi theo tháng khởi động máy chủ, nên bạn có thể thấy `LOT-2702-...` vào tháng sau.

### 6.1 Theo dõi toàn kho

![Sơ đồ nhiệt của ba khu](docs/images/heatmap.png)

*Hình 13. Sơ đồ nhiệt 28 ô kệ. Mỗi khu mang dải nhiệt và mức đầy riêng.*

**Bảng 4. Tình trạng kho ban đầu**

| Chỉ số | Giá trị |
|---|---:|
| Tổng tồn | 21.530 kg |
| Mức đầy khu A | 52,4% |
| Mức đầy khu B | 21,2% |
| Mức đầy khu C | 27,4% |
| Ô quá tải | 2 (`A1-T2-02` 91,2% và `B2-T1-01` 86,0%) |
| Ô cách ly | 1 (`A2-T2-02`) |
| Ô chưa khai báo sức chứa | 1 (`C2-T2-01`) |
| Cảnh báo | 6, gồm 2 dưới tồn an toàn, 1 hết hạn và 3 cận hạn |

Hai ô đỏ nằm ở khu A và khu B, nhưng cả hai khu đều dưới 80% nên chưa có cảnh báo toàn khu. Hệ thống đề xuất chuyển bớt hàng sang ô còn trống.

![Chi tiết một ô kệ](docs/images/chi-tiet-o-ke.png)

*Hình 14. Bấm vào một ô để xem mã QR, hai tỷ lệ tải, nhiệt độ, ô liền kề và các lô đang chứa.*

### 6.2 Nhập hàng và gợi ý ô cất

![Màn hình nhập hàng](docs/images/nhap-hang.png)

*Hình 15. Màn nhập hàng: tạo ASN, đối chiếu thực nhận và danh sách lô theo trạng thái.*

Xét lô cá hồi 500 kg, 2,4 m³ của phiếu `ASN-2701-103`. Sau khi lọc, hệ thống xếp hạng như sau:

![Gợi ý bốn ô cất tốt nhất](docs/images/goi-y-cat-hang.png)

*Hình 16. Bốn ô tốt nhất và chỗ giữ 20 phút cho ô đầu tiên.*

![Biểu đồ điểm của bốn ô](docs/images/diem-cat-hang.svg)

*Hình 17. Điểm đóng góp của từng tiêu chí.*

**Bảng 5. Kiểm tra lại điểm bằng tay**

| Ô | Tải | Cửa | Tầng | Nhóm | Phép tính | Điểm |
|---|---:|---:|---:|---:|---|---:|
| `A1-T2-01` | 36 | 100 | 100 | 100 | 14,4 + 25 + 20 + 15 | **74,4** |
| `A2-T2-01` | 80 | 50 | 100 | 50 | 32 + 12,5 + 20 + 7,5 | 72,0 |
| `A1-T1-02` | 22 | 75 | 45 | 100 | 8,8 + 18,75 + 9 + 15 | 51,5 |
| `A1-T1-01` | 3,3 | 100 | 45 | 100 | 1,3 + 25 + 9 + 15 | 50,3 |

Ô `A2-T2-01` còn trống nên thắng ở tiêu chí cân bằng tải, nhưng xa cửa hơn và không ở cạnh hàng cùng nhóm. Kết quả phụ thuộc vào trọng số:

**Bảng 6. Ô đứng đầu khi đổi trọng số**

| Trọng số (tải / cửa / tầng / nhóm) | Hạng 1 | Hạng 2 |
|---|---|---|
| 40 / 25 / 20 / 15 (mặc định) | `A1-T2-01`, 74,4 | `A2-T2-01`, 72,0 |
| 25 / 25 / 25 / 25 | `A1-T2-01`, 84,0 | `A2-T2-01`, 70,0 |
| 70 / 10 / 10 / 10 | `A2-T2-01`, 76,0 | `A1-T2-01`, 55,2 |
| 10 / 10 / 70 / 10 | `A1-T2-01`, 93,6 | `A2-T2-01`, 88,0 |
| 10 / 70 / 10 / 10 | `A1-T2-01`, 93,6 | `A1-T1-01`, 84,8 |

Trong năm bộ trọng số đã thử, `A1-T2-01` đứng đầu bốn lần. Ô này chỉ mất hạng khi trọng số cân bằng tải tăng lên 70%.

Nếu nhân viên quét nhầm một ô ở khu lạnh, hệ thống chặn và nêu lý do:

![Chặn cất hàng sai vùng nhiệt](docs/images/chan-sai-vung-nhiet.png)

*Hình 18. Cá hồi đông lạnh không được cất vào khu 0°C đến 4°C.*

### 6.3 Xuất hàng theo FEFO

![Màn hình xuất hàng](docs/images/xuat-hang.png)

*Hình 19. Hai đơn thịt bò được gom vào một Wave và cùng nhận lô `LOT-2701-04`.*

**Bảng 7. Phân bổ ba đơn mẫu**

| Đơn | Yêu cầu | Lô được chọn | Ô | Hạn dùng |
|---|---:|---|---|---|
| `SO-2701-01` | 400 kg thịt bò | `LOT-2701-04` | `A1-T2-01` | 04/01/2027 |
| `SO-2701-02` | 300 kg thịt bò | `LOT-2701-04` | `A1-T2-01` | 04/01/2027 |
| `SO-2701-03` | 250 kg cá hồi | `LOT-2701-03` | `A1-T1-02` | 21/02/2027 |

Thịt bò có hai lô. Lô `LOT-2701-01` nhập trước nhưng đến 26/01/2027 mới hết hạn, còn `LOT-2701-04` nhập sau mà chỉ còn 2 ngày. Nếu chọn theo ngày nhập, kho sẽ xuất nhầm lô còn hạn dài. FEFO chọn đúng `LOT-2701-04`.

**Bảng 8. Lô được chọn đầu tiên nếu dùng FIFO và FEFO**

| Mặt hàng có từ hai lô dùng được | FIFO (hạn dùng) | FEFO (hạn dùng) | Kết quả |
|---|---|---|---|
| Thịt bò Úc đông lạnh | `LOT-2701-01` (26/01/2027) | `LOT-2701-04` (04/01/2027) | **Khác** |
| Sườn heo nhập khẩu | `LOT-2701-05` (26/02/2027) | `LOT-2701-07` (11/01/2027) | **Khác** |
| Xúc xích tiệt trùng ăn liền (DELI) | `LOT-2701-11` (11/02/2027) | `LOT-2701-11` (11/02/2027) | Giống |
| Xà lách thủy canh Đà Lạt | `LOT-2701-13` (05/01/2027) | `LOT-2701-13` (05/01/2027) | Giống |

FIFO xếp theo ngày nhập, FEFO xếp theo hạn dùng. Hai cách cho kết quả khác nhau ở thịt bò và sườn heo. Bảng này chỉ so sánh lựa chọn trên 16 lô mẫu, không phải ước tính lượng thực phẩm tiết kiệm được.

![Chặn quét sai lô](docs/images/chan-sai-lo-fefo.png)

*Hình 20. Quét `LOT-2701-01` bị từ chối, hệ thống chỉ rõ lô và ô cần đến.*

Khối lượng bàn giao cũng phải khớp đơn trước khi tài xế ký:

![Chặn bàn giao lệch khối lượng](docs/images/chan-lech-khoi-luong.png)

*Hình 21. Đơn 400 kg, nhập 350 kg thì chưa mở bước ký.*

### 6.4 Tồn kho, cảnh báo và báo cáo

![Màn hình tồn kho](docs/images/ton-kho.png)

*Hình 22. Tra cứu tồn theo lô, SKU, tên hàng hoặc vị trí, lô gần hết hạn đứng trước.*

![Màn hình cảnh báo](docs/images/canh-bao.png)

*Hình 23. Cảnh báo, điểm nghẽn và đề xuất cân bằng tải.*

![Màn hình báo cáo và truy vết](docs/images/bao-cao.png)

*Hình 24. Xuất báo cáo Excel, PDF và tra cứu nhật ký. Trong biểu đồ lô hủy, các tháng trước là số mẫu, tháng hiện tại đếm phiếu hủy đã duyệt.*

<p align="center"><img src="docs/images/bao-cao-pdf.png" width="420" alt="Báo cáo tồn kho PDF"></p>

*Hình 25. Báo cáo tồn kho xuất ra PDF khổ A4.*

### 6.5 Kiểm thử và thời gian phản hồi

Ngày 02/01/2027, **151/151 ca kiểm thử Python** và **33/33 bài kiểm thử giao diện** (Playwright, Chromium) đạt.

Trong đó, bộ [`test_fr_nfr.py`](tests/test_fr_nfr.py) có một ca cho từng mã yêu cầu (71 mã) và [`test_fr_nfr_ui.cjs`](tests/test_fr_nfr_ui.cjs) thử ba mã cần trình duyệt. Cách test từng yêu cầu, kể cả test tay, nằm ở [docs/FR_NFR.md](docs/FR_NFR.md).

**Bảng 9. Quy tắc và bài kiểm thử tương ứng**

| Quy tắc | Kiểm thử |
|---|---|
| Đủ 74 yêu cầu FR/NFR | [`test_fr_nfr.py`](tests/test_fr_nfr.py), [`test_fr_nfr_ui.cjs`](tests/test_fr_nfr_ui.cjs) |
| Nhập ASN từ tệp, lỗi một dòng thì không ghi dòng nào | [`test_asn_import.py`](tests/test_asn_import.py) |
| Trọng số gợi ý ô cất | [`test_putaway_weights.py`](tests/test_putaway_weights.py), [`test_putaway_weights_ui.cjs`](tests/test_putaway_weights_ui.cjs) |
| Giữ chỗ và hết chỗ | [`test_putaway_hold_retry.py`](tests/test_putaway_hold_retry.py), [`test_putaway_exception.py`](tests/test_putaway_exception.py) |
| Ô liền kề | [`test_bin_adjacency.py`](tests/test_bin_adjacency.py) |
| Tồn khả dụng FEFO và ngày hết hạn | [`test_fefo_availability.py`](tests/test_fefo_availability.py), [`test_fefo_expiry_rollover.py`](tests/test_fefo_expiry_rollover.py) |
| Gom Wave | [`test_wave.py`](tests/test_wave.py) |
| Bàn giao và xác nhận in | [`test_handover_print.py`](tests/test_handover_print.py), [`test_handover_stale.cjs`](tests/test_handover_stale.cjs) |
| Duyệt chênh lệch kiểm kê, lịch theo ca | [`test_cycle_approval.py`](tests/test_cycle_approval.py), [`test_cycle_shift.py`](tests/test_cycle_shift.py) |
| Quét camera khi nhận hàng | [`test_receiving_scanner.cjs`](tests/test_receiving_scanner.cjs) |
| Ngôn ngữ giao diện và Excel | [`test_localization.cjs`](tests/test_localization.cjs), [`test_workbook_locale.py`](tests/test_workbook_locale.py) |
| Cấu hình cài app | [`test_installable_app.py`](tests/test_installable_app.py) |

Kiểm thử đạt nghĩa là phần mềm chạy đúng các tình huống đã viết. Kết quả này không chứng minh hệ thống phù hợp với mọi kho hoặc mọi thiết bị.

**Bảng 10. Thời gian xử lý trong tiến trình máy chủ, dữ liệu mẫu**

| Thao tác | Số lần | Trung vị | 95% số lần không quá |
|---|---:|---:|---:|
| Tải dữ liệu tổng quan | 200 | 11,3 ms | 15,3 ms |
| Tra cứu tồn kho | 200 | 2,0 ms | 2,7 ms |
| Gợi ý ô cất | 200 | 2,1 ms | 2,4 ms |
| Xuất Excel tồn kho | 30 | 7,9 ms | 9,0 ms |
| Xuất PDF tồn kho | 30 | 44,6 ms | 63,3 ms |

Phép đo dùng Starlette TestClient trên máy 4 CPU, Python 3.13, một người dùng. Số này **không gồm** thời gian mạng, thời gian vẽ màn hình hay thời gian Render khởi động lại, nên không đại diện cho tốc độ người dùng cảm nhận.

Để chạy lại kiểm thử:

```bash
pip install -r requirements.txt pytest httpx
python -m pytest -q tests
```

Để tự tính lại Bảng 5 từ mã nguồn:

```bash
python - <<'PY'
from models import FrostFlowStore
s = FrostFlowStore()
u = next(x for x in s.users.values() if x.role == "manager")
for r in s.suggest_and_reserve_putaway(u, "ASN03", reserve_top1=False)["suggestions"]:
    print(r["bin_id"], r["total_score"], r["breakdown"])
PY
```

---

## 7. Nhận xét và hạn chế

### 7.1 Nhận xét

Tách bộ lọc an toàn khỏi phần chấm điểm giúp quy tắc dễ giải thích. Người quản lý có thể đổi trọng số mà không vô tình cho phép cất sai nhiệt độ. Điểm thành phần hiện ngay trên màn gợi ý, nên nhân viên biết vì sao một ô đứng đầu.

Với FEFO, kiểm tra ở cả ba bước phân bổ, lấy hàng và chốt xuất bắt được trường hợp lô hết hạn hoặc bị cách ly sau khi đơn đã được phân bổ.

### 7.2 Hạn chế

- **Dữ liệu không bền vững.** Mọi thay đổi, kể cả nhật ký, mất khi máy chủ khởi động lại. Chưa có cơ sở dữ liệu, sao lưu hay nhiều tiến trình máy chủ.
- **Chưa kiểm chứng ở kho thật.** Trọng số và các ngưỡng là lựa chọn của nhóm, chưa hiệu chỉnh bằng dữ liệu vận hành. Kết quả mục 6 chỉ minh họa trên một bộ dữ liệu nhỏ.
- **Chưa đo tải qua mạng thật.** Kiểm thử gửi 50 yêu cầu cùng lúc trên một máy. Nhóm chưa thử với nhiều thiết bị thật, và chưa nghiệm thu bằng máy quét chuyên dụng.
- **App chưa được nhóm nghiệm thu trên máy thật.** App cần mạng và máy chủ Render.
- **Ngoại tuyến rất hạn chế.** Chỉ hàng chờ quét nhận được giữ tạm, các nghiệp vụ khác cần kết nối.
- **Phân quyền đọc còn rộng.** Một số API chỉ kiểm tra đã đăng nhập, chưa giới hạn theo vai trò.
- **API mở cho mọi nguồn gọi (CORS `*`).** Phù hợp để trình diễn, cần thu hẹp trước khi dùng thật.
- **Lịch nền phụ thuộc máy chủ.** Khi Render miễn phí ngủ, việc quét hạn dùng lúc 00:00 và tạo kiểm kê đầu ca có thể không chạy.

> Không nhập dữ liệu khách hàng hoặc dữ liệu kho thật vào bản demo công khai. Ai có link cũng đăng nhập được các tài khoản mẫu, kể cả Quản trị viên.

---

## 8. Hướng phát triển

Các bước phát triển tiếp theo, theo thứ tự ưu tiên:

1. Lưu dữ liệu và nhật ký vào cơ sở dữ liệu, dùng giao dịch cho cập nhật tồn.
2. Siết quyền đọc dữ liệu theo từng vai trò.
3. Đo với nhiều người dùng đồng thời và thử bằng thiết bị quét thật.
4. Hiệu chỉnh trọng số bằng dữ liệu vận hành, sau đó xét đến dự báo hạn dùng còn lại theo lịch sử nhiệt độ.

## Tài liệu tham khảo

<a id="ref-1"></a>[1] C. B. Herron, L. J. Garner, A. Siddique, T.-S. Huang, J. C. Campbell, S. Rao, A. Morey, "Building 'First Expire, First Out' models to predict food losses at retail due to cold chain disruption in the last mile", *Frontiers in Sustainable Food Systems*, tập 6, 1018807, 2022. [doi:10.3389/fsufs.2022.1018807](https://doi.org/10.3389/fsufs.2022.1018807)

<a id="ref-2"></a>[2] R. de Koster, T. Le-Duc, K. J. Roodbergen, "Design and control of warehouse order picking: A literature review", *European Journal of Operational Research*, tập 182, số 2, trang 481-501, 2007. [doi:10.1016/j.ejor.2006.07.009](https://doi.org/10.1016/j.ejor.2006.07.009)

<a id="ref-3"></a>[3] Codex Alimentarius, *General Principles of Food Hygiene*, CXC 1-1969, bản sửa đổi 2022, mục 8.3 và 9.1.2. [Xem PDF](https://www.mpi.govt.nz/dmsdocument/44455/direct)

<a id="ref-4"></a>[4] Chrome for Developers, "Trusted Web Activities". [Xem tài liệu](https://developer.chrome.com/docs/android/trusted-web-activity)

Tài liệu thiết kế của nhóm được liệt kê ở [phụ lục I](#phụ-lục-i-tài-liệu-đi-kèm).

---

## Phụ lục A. Chạy từ mã nguồn

### A.1 Yêu cầu

- Python **3.10 trở lên**.
- Windows 10/11, Linux hoặc macOS có Python và PowerShell/Terminal.
- Truy cập Internet chỉ cần thiết khi cài dependencies lần đầu (nếu máy chưa có sẵn các gói). Khi đã cài xong, ứng dụng chạy trên máy cục bộ.

Khi tự chạy trên máy, đặt biến môi trường `FROSTFLOW_DEMO_PASSWORD` bằng mật khẩu bạn tự chọn trước khi chạy. Ví dụ PowerShell: `$env:FROSTFLOW_DEMO_PASSWORD = Read-Host "Nhap mat khau demo"`. Trên Bash: `read -rs -p "Nhap mat khau demo: " FROSTFLOW_DEMO_PASSWORD; export FROSTFLOW_DEMO_PASSWORD`. Không ghi mật khẩu vào repo. Nút một chạm mặc định tắt ở bản tự chạy; chỉ đặt thêm `FROSTFLOW_PUBLIC_DEMO_LOGIN=1` khi muốn bật truy cập demo công khai. Nếu không đặt mật khẩu, tài khoản demo không đăng nhập bằng mật khẩu chia sẻ được.

### A.2 Windows — PowerShell

Mở PowerShell tại thư mục chứa `app.py` (thư mục gốc của dự án), sau đó chạy:

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Sau khi server khởi động, mở `http://127.0.0.1:8000/` hoặc `http://127.0.0.1:8000/mobile`.

`start_server.bat` trong thư mục gốc gọi lệnh `python` có trên PATH. Nếu cài packages vào `.venv`, hãy dùng các lệnh PowerShell ở trên để chắc chắn khởi chạy đúng môi trường.

### A.3 Linux hoặc macOS — Terminal

Từ thư mục dự án:

```bash
python3 --version
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Dừng server bằng `Ctrl+C` trong cửa sổ terminal đang chạy.

### A.4 Đổi cổng

Mặc định server dùng cổng `8000`. Nếu cổng này đang được chương trình khác sử dụng, có thể chọn cổng khác.

PowerShell:

```powershell
$env:PORT = "8001"
.\.venv\Scripts\python.exe app.py
```

Linux/macOS:

```bash
PORT=8001 python app.py
```

Khi đó hãy mở `http://127.0.0.1:8001/`. Máy chủ lắng nghe ở `0.0.0.0`, nên máy khác cùng mạng LAN có thể mở bằng địa chỉ IP của máy bạn nếu tường lửa cho phép. Mã QR dùng đúng địa chỉ bạn đang mở: QR tạo từ `127.0.0.1` chỉ dùng được trên chính máy đó.

### A.5 Bản demo Render và cách triển khai riêng

Bản demo của nhóm đang ở [cold-storage-app-rnop.onrender.com](https://cold-storage-app-rnop.onrender.com/). Người xem chỉ cần mở trình duyệt. Dịch vụ hiện tại theo nhánh `main` trên GitHub và tự triển khai sau khi nhánh nhận bản cập nhật hợp lệ.

Nếu cần **tự dựng một bản riêng**, kết nối repository với Render và dùng [`render.yaml`](render.yaml) làm cấu hình Blueprint. Dùng URL HTTPS mà Render thông báo cho dịch vụ mới; tên miền của bản mới có thể khác bản demo của nhóm. Gói miễn phí có thể ngủ khi ít truy cập, vì vậy lần mở đầu có thể chậm hơn. Khi dịch vụ khởi động lại, dữ liệu mẫu được nạp lại; dữ liệu nhập trong phiên cũ không được lưu bền.

---

## Phụ lục B. Tài khoản và dữ liệu mẫu

### B.1 Tài khoản mẫu

![Màn đăng nhập với các tài khoản demo](docs/images/dang-nhap.png)

*Hình B.1. Màn đăng nhập. Bấm một vai trò để vào thẳng tài khoản demo.*

Các tài khoản demo dùng chung mật khẩu được cấu hình trên máy chủ. Mật khẩu không hiển thị trên trang và không có trong mã nguồn; hỏi người quản lý bản demo nếu cần đăng nhập bằng cách nhập tay.

| Tên đăng nhập | Chức danh | Tên hiển thị |
|---|---|---|
| `admin` | Quản trị viên | Nguyễn Quản Trị |
| `quanly` | Quản lý kho | Trần Quản Lý Kho |
| `nhanhang` | Nhân viên nhận hàng | Lê Văn Nhận |
| `qc` | Nhân viên QC | Phạm Thị QC |
| `cathang` | Nhân viên cất hàng | Hoàng Văn Cất |
| `layhang` | Nhân viên lấy hàng | Đỗ Văn Lấy |
| `donggoi` | Nhân viên đóng gói | Vũ Thị Đóng Gói |
| `xuatkho` | Nhân viên xuất kho | Bùi Văn Xuất |
| `kiemke` | Nhân viên kiểm kê | Ngô Thị Kiểm Kê |
| `ketoan` | Kế toán kho | Đặng Kế Toán |
| `giamdoc` | Ban Giám đốc | Phan Giám Đốc |

Trên Render công khai, nút chọn vai trò đăng nhập một chạm vào tài khoản demo, kể cả Quản trị viên. Với mọi chức vụ demo, khi chọn hoặc nhập đúng tên tài khoản mẫu, ô mật khẩu hiện dấu chấm báo có thể bấm **Đăng nhập** ngay. Các dấu chấm không chứa mật khẩu thật; nếu tự nhập mật khẩu, biểu mẫu dùng luồng đăng nhập thường. Tài khoản không thuộc danh sách demo hoặc bản chạy đã tắt demo vẫn cần mật khẩu. Ai có link đều có thể dùng các nút này; không đưa dữ liệu thật vào bản demo. Mật khẩu chỉ bảo vệ luồng nhập tay, không hạn chế nút demo đã bật. Tài khoản do người dùng tạo không tham gia đăng nhập một chạm.

### B.2 Dữ liệu khởi tạo

Mỗi lần chạy, ứng dụng nạp bộ dữ liệu minh họa gồm danh mục SKU, ba khu vực nhiệt độ, các ô kệ, lô tồn, ASN, đơn xuất, nhiệm vụ kiểm kê và nhật ký mẫu. Ngày nhập/hạn sử dụng của một số bản ghi được tính tương đối theo ngày chạy, vì vậy trạng thái cận hạn có thể thay đổi theo thời gian.

**Bảng B.1. Mười một mặt hàng mẫu**

| SKU | Tên | Nhóm | Dải nhiệt | ABC | Tồn an toàn | Báo cận hạn khi còn |
|---|---|---|---|:---:|---:|---:|
| `SKU-BO-01` | Thịt bò Úc đông lạnh | Thịt sống | -25°C đến -18°C | A | 1.000 kg | 7 ngày |
| `SKU-HEO-02` | Sườn heo nhập khẩu | Thịt sống | -25°C đến -18°C | A | 900 kg | 7 ngày |
| `SKU-GA-03` | Đùi gà góc tư Mỹ | Thịt sống | -25°C đến -18°C | B | 800 kg | 7 ngày |
| `SKU-CHIN-04` | Xúc xích tiệt trùng ăn liền (DELI) | Thực phẩm chín / Ăn liền | 0°C đến 4°C | B | 600 kg | 7 ngày |
| `SKU-SUA-05` | Sữa tươi thanh trùng (DAIRY) | Sữa & Chế phẩm sữa | 0°C đến 4°C | A | 1.100 kg | 5 ngày |
| `SKU-PHOMAI-06` | Phô mai & Trứng tươi (EGGS) | Sữa & Chế phẩm sữa | 0°C đến 4°C | B | 700 kg | 10 ngày |
| `SKU-RAU-07` | Xà lách thủy canh Đà Lạt | Rau củ quả tươi | 8°C đến 12°C | A | 500 kg | 4 ngày |
| `SKU-TAO-08` | Táo Envy New Zealand | Rau củ quả tươi | 8°C đến 12°C | B | 800 kg | 7 ngày |
| `SKU-TOM-09` | Tôm sú size 20 xuất khẩu | Thủy hải sản sống | -25°C đến -18°C | A | 900 kg | 10 ngày |
| `SKU-CA-10` | Cá hồi Na Uy fillet | Thủy hải sản sống | -25°C đến -18°C | A | 1.200 kg | 7 ngày |
| `SKU-MAM-11` | Gia vị chế biến đóng hũ | Thực phẩm / Gia vị nặng mùi | 8°C đến 12°C | C | 300 kg | 15 ngày |

**Bảng B.2. Mười sáu lô mẫu khi khởi động ngày 02/01/2027**

| Lô | Mặt hàng | Ô | Khối lượng (kg) | Ngày nhập | Hạn dùng |
|---|---|---|---:|---|---|
| `LOT-2701-01` | Thịt bò Úc đông lạnh | `A1-T1-01` | 1.250 | 16/09/2026 | 26/01/2027 |
| `LOT-2701-02` | Tôm sú size 20 xuất khẩu | `A1-T1-01` | 650 | 12/12/2026 | 05/01/2027 |
| `LOT-2701-03` | Cá hồi Na Uy fillet | `A1-T1-02` | 1.450 | 08/12/2026 | 21/02/2027 |
| `LOT-2701-04` | Thịt bò Úc đông lạnh | `A1-T2-01` | 1.100 | 21/11/2026 | 04/01/2027 |
| `LOT-2701-05` | Sườn heo nhập khẩu | `A2-T1-01` | 1.800 | 25/12/2026 | 26/02/2027 |
| `LOT-2701-06` | Đùi gà góc tư Mỹ | `A2-T2-02` | 400 | 25/12/2026 | 03/03/2027 |
| `LOT-2701-07` | Sườn heo nhập khẩu | `A1-T2-02` | 2.280 | 27/12/2026 | 11/01/2027 |
| `LOT-2701-08` | Đùi gà góc tư Mỹ | `A2-T1-02` | 1.550 | 26/12/2026 | 16/01/2027 |
| `LOT-2701-09` | Sữa tươi thanh trùng (DAIRY) | `B2-T1-01` | 2.150 | 19/12/2026 | 08/01/2027 |
| `LOT-2701-10` | Phô mai & Trứng tươi (EGGS) | `B2-T1-02` | 850 | 17/12/2026 | 31/12/2026 |
| `LOT-2701-11` | Xúc xích tiệt trùng ăn liền (DELI) | `B3-T1-01` | 1.850 | 17/12/2026 | 11/02/2027 |
| `LOT-2701-12` | Xúc xích tiệt trùng ăn liền (DELI) | `B3-T1-02` | 1.500 | 21/12/2026 | 18/02/2027 |
| `LOT-2701-13` | Xà lách thủy canh Đà Lạt | `C1-T1-01` | 1.400 | 29/12/2026 | 05/01/2027 |
| `LOT-2701-14` | Táo Envy New Zealand | `C1-T1-02` | 1.100 | 17/12/2026 | 31/01/2027 |
| `LOT-2701-15` | Xà lách thủy canh Đà Lạt | `C2-T1-01` | 1.650 | 30/12/2026 | 07/01/2027 |
| `LOT-2701-16` | Gia vị chế biến đóng hũ | `C2-T2-02` | 550 | 21/08/2026 | 20/08/2027 |

Dữ liệu được dựng bởi [`_seed_all`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/19f7d5bb15e239046de18041e09fa001d809ab3e/models.py#L450-L595). Tên nhà cung cấp và khách hàng trong dữ liệu mẫu chỉ dùng để minh họa, không thể hiện quan hệ hợp tác thật.

---

## Phụ lục C. Hướng dẫn thao tác

### C.1 Bắt đầu

1. Để **xem bản demo**, mở [web Render](https://cold-storage-app-rnop.onrender.com/) hoặc [mobile đầy đủ](https://cold-storage-app-rnop.onrender.com/mobile) rồi chọn nút demo **Quản lý kho**.
2. Để **thực hành có thay đổi dữ liệu**, khởi chạy bản riêng theo [phụ lục A](#phụ-lục-a-chạy-từ-mã-nguồn), rồi chọn tài khoản demo theo công việc trong [bảng vai trò](#phụ-lục-e-vai-trò-và-quyền-hạn).
3. Tên các mục và nút dưới đây dùng tiếng Việt. Nếu menu không xuất hiện, kiểm tra vai trò đang đăng nhập trước.
4. Khi xong, chọn **Đăng xuất**. Chỉ dùng `Ctrl+C` nếu bạn đang chạy server riêng của mình.

### C.2 Nhập ASN từ CSV hoặc Excel

Khi tạo ASN bằng biểu mẫu trên dashboard, web gợi ý hạn sử dụng là ngày hiện tại tại kho (giờ Việt Nam) cộng 90 ngày. Hãy thay bằng hạn sử dụng thực tế của lô. Nếu nhập tệp, dùng ngày ghi trong từng dòng.

Endpoint nhập chấp nhận CSV UTF-8 hoặc tệp `.xlsx`. Hàng đầu tiên của bảng tính cần có các tiêu đề sau:

| Cột | Ý nghĩa | Ví dụ |
|---|---|---|
| `supplier` | Nhà cung cấp | `MeatMaster VN` |
| `sku_code` | Mã SKU đã có trong danh mục | `SKU-BO-01` |
| `expected_weight_kg` | Khối lượng dự kiến | `600` |
| `expected_pallets` | Số pallet | `2` |
| `pallet_volume_m3` | Tổng thể tích lô (m³); dùng khi không khai kích thước từng pallet | `2.8` |
| `pallet_length_cm`, `pallet_width_cm`, `pallet_height_cm` | Kích thước mỗi pallet đồng cỡ; nếu dùng phải có đủ 3, hệ thống tự tính tổng thể tích | `80`, `50`, `50` |
| `expiry_date` | Hạn sử dụng theo `YYYY-MM-DD` | `2027-03-15` |

Trên bản riêng, chọn **NV nhận hàng → Nhập hàng → Import ASN (.csv/.xlsx)**. `sku_code` phải trỏ tới SKU đang hoạt động. Hệ thống kiểm cả tệp trước khi ghi: nếu một dòng không hợp lệ, sửa dòng được báo và tải lại; các dòng còn lại không được nhập dở.

### C.3 Tiếp nhận và QC

![Hộp kiểm tra QC](docs/images/kiem-tra-qc.png)

*Hình C.1. Nhân viên QC ghi nhiệt độ lõi, tình trạng bao bì và phạm vi lỗi.*

- Chọn ASN đang chờ nhận.
- Nhập hoặc quét mã ASN/mã lô, rồi tự nhập khối lượng đã cân, lớn hơn 0. Ô khối lượng ban đầu để trống; nút chọn lô chỉ điền mã, không lấy số dự kiến làm số thực nhận. Khi online, phím Enter hoặc chuyển khỏi ô sau khi nhập mã hợp lệ ghi mốc đọc mã đầu tiên, nhưng không xác nhận phiếu; sau khi cân và nhập, bấm nút đối chiếu. Cả màn đầy đủ và màn thao tác nhanh đều nhận số lẻ như `0,5` hoặc `0.5` kg; để trống, nhập 0 hoặc số âm thì phải nhập lại ở ô khối lượng.
- Mã hàng không khớp sẽ bị từ chối; chênh lệch khối lượng được ghi nhận để kiểm tra.
- Không thể đối chiếu nhận lại lô đã cất. Vào **Tồn kho** để tra lô đã hoàn tất.
- **NV QC → Nhập hàng → Kiểm tra QC** trên dashboard đầy đủ: ghi nhiệt độ lõi và bao bì. Số đo ngoài phạm vi nhập hợp lý (-50°C đến 50°C) phải nhập lại; số đo hợp lý nhưng ngoài dải chuẩn của mặt hàng là kết quả không đạt, không được sửa thành số đẹp để qua bước.
- Nếu nhiệt độ lõi ngoài dải chuẩn, cách ly cả lô để Quản lý kho xử lý; không tách phần đạt từ một phép đo nhiệt không đạt. Nếu nhiệt độ đúng chuẩn và lỗi bao bì chỉ ở một phần, ghi khối lượng phần lỗi. Phần đạt được cất kho, phần lỗi tách thành phiếu riêng có đuôi `-LOI` và vào cách ly.

### C.4 Gợi ý và xác nhận Putaway

- Chọn ASN đã đạt QC và yêu cầu gợi ý.
- Đọc các vị trí đề xuất cùng thông tin sức chứa, nhiệt độ và lý do loại trừ.
- Hệ thống giữ chỗ cho vị trí đề xuất hàng đầu trong 20 phút. Nếu mở lại gợi ý cho cùng lô khi chỗ giữ vẫn hợp lệ, hệ thống giữ nguyên mã ô và giờ hết hạn ban đầu. Lô khác không được dùng ô đang giữ.
- Nhân viên scan hoặc nhập mã ô kệ để xác nhận. Nếu vị trí thực tế khác đề xuất, dùng luồng ngoại lệ phù hợp thay vì xác nhận sai mã.
- Trên dashboard máy tính hoặc mobile đầy đủ, khi không còn ô phù hợp hoặc khu của ô đề xuất đã đạt 80% sức chứa, **Quản lý kho** có thể chọn **Giữ ở khu chờ** hoặc **Từ chối nhận**. Cả hai nhả chỗ của lô và không cộng tồn. Lô ở khu chờ cần yêu cầu gợi ý mới trước khi cất; lô bị từ chối không đi tiếp. NV cất hàng thấy cảnh báo nhưng không có quyền quyết định.
- Khi khu đang giữ đạt ít nhất 80%, nếu có **khu khác** cùng dải phù hợp và còn ô đủ điều kiện, Quản lý kho có thể chọn **Chuyển sang khu cùng vùng nhiệt**. Hệ thống kiểm lại nền nhiệt, tải, thể tích và lây nhiễm chéo, chỉ nhả ô cũ khi đã giữ được ô mới. Thực hiện quét/xác nhận ô mới để cộng tồn. Nếu không thấy lựa chọn, không có ô phù hợp ở khu thay thế tại thời điểm gợi ý.

Trọng số mặc định của thuật toán gợi ý là cân bằng tải 40%, khoảng cách cửa 25%, tầng phù hợp trọng lượng 20% và ưu tiên cùng nhóm hàng 15%. Để thay đổi, vào **Quản lý kho → Nhập hàng → Cấu hình trọng số xếp hạng vị trí cất hàng**: nhập bốn số nguyên 0–100 có tổng đúng 100, rồi chọn **Lưu trọng số**. Số đã lưu được dùng khi chấm điểm gợi ý mới; ô giữ hợp lệ đã có không tự đổi khi tải lại. Tập vị trí được lọc theo điều kiện trước khi chấm điểm. Điểm gần cửa có ảnh hưởng rõ hơn với SKU cận hạn hoặc có tần suất xuất cao; với các SKU khác, thành phần này dùng điểm nền.

### C.5 Theo dõi tồn kho và cảnh báo

- Dùng tìm kiếm theo mã lô, SKU, tên mặt hàng hoặc vị trí.
- Theo dõi tình trạng hạn sử dụng, sức chứa, vị trí và trạng thái cách ly.
- Xem cảnh báo về lô cận hạn/hết hạn, tồn dưới Safety Stock, sức chứa và nhiệt độ.
- Việc xác nhận cảnh báo chỉ đánh dấu đã ghi nhận; cần xử lý nguyên nhân vận hành bên ngoài nếu có.

### C.6 Kiểm kê, điều chuyển và hủy hàng

- Danh sách kiểm kê ABC được tạo vào đầu ca **06:00, 14:00 và 22:00 giờ Việt Nam** khi ứng dụng đang hoạt động. **Tạo danh sách kiểm kê ABC ngay** vẫn dùng được. Lô đã có nhiệm vụ chờ đếm hoặc chờ duyệt không được tạo trùng. Khi Render Free ngủ hoặc dịch vụ đã tắt, không bảo đảm chạy đúng giờ; có thể dùng **Tạo danh sách kiểm kê ABC ngay** sau khi truy cập lại.

- Lớp ABC tự tính từ **Tần suất xuất** trong biểu mẫu SKU, số này cộng thêm 1 sau mỗi đơn đã xuất.
- Quét hoặc nhập mã vị trí, rồi nhập khối lượng đếm được; nếu có chênh lệch, ghi lý do khi được yêu cầu.
- Quản lý/Admin duyệt phiếu chênh lệch trước khi điều chỉnh tồn. Nếu lô đã đổi vị trí hoặc số lượng sau khi đếm, không dùng phiếu cũ để ghi đè.
- Trên bản riêng, **Quản lý kho/Quản trị viên → Tồn kho → Sửa thông tin lô** để sửa nhà cung cấp hoặc hạn sử dụng. **Ngừng cấp phát cho đơn mới** giữ nguyên số kg và chỗ chiếm kệ, nhưng FEFO không chọn lô đó cho đơn mới. Không ngừng cấp phát hoặc đổi hạn khi lô đang giữ cho đơn xuất hay đang điều chuyển. **Mở cấp phát cho đơn mới** không bỏ qua các điều kiện hết hạn hoặc cách ly. Tạo lô mới qua luồng nhập, QC và xác nhận cất hàng.
- Quản lý kho lập lệnh điều chuyển tới vị trí hợp lệ. Bấm **Xác nhận chuyển** ở **Luân chuyển & Tiêu hủy** hoặc trên màn thao tác nhanh, nhập đúng mã ô nguồn rồi mới tới ô đích. Tồn chỉ đổi sau bước này.
- Chỉ lập đề nghị hủy cho lô đã hết hạn hoặc bị cách ly. Việc duyệt hủy do quản lý/Admin thực hiện.

### C.7 Xuất hàng

![Ký bàn giao](docs/images/ky-ban-giao.png)

*Hình C.2. Khi khối lượng khớp đơn, ô chữ ký của tài xế mới hiện ra.*

- Tạo đơn bằng khách hàng, SKU và khối lượng cần giao. Khối lượng phải lớn hơn 0 và chính xác đến 0,1 kg; có thể nhập `0,5` hoặc `0.5` trong ô **Khối lượng đặt (kg)** trên máy tính và giao diện mobile đầy đủ. Nếu số không hợp lệ, sửa ngay tại ô trước khi tạo đơn.
- Hệ thống phân bổ một hoặc nhiều lô theo FEFO, loại các lô không đủ điều kiện. **Khả dụng** là số kg đủ điều kiện cho đơn mới sau khi trừ phần đã giữ cho đơn khác. Tổng tồn và diện tích chiếm kệ vẫn phản ánh lượng hàng thực tế; chỉ số tồn an toàn tính hàng đủ điều kiện nhưng chưa trừ phần đã giữ, cho đến khi thực sự xuất. Lô còn hiệu lực hết ngày HSD theo giờ Việt Nam. Khi đã qua ngày đó, hệ thống không phân bổ, xác nhận lấy hoặc chốt xuất lô đó, kể cả khi lượt quét cập nhật trạng thái chưa chạy. Nếu đơn cũ bị chặn, báo Quản lý kho để xử lý; hệ thống không tự đổi lô hay xóa biên bản đã ký.
- Chọn **Theo mặt hàng** hoặc **Theo khu lấy hàng** rồi gom từ hai đơn phù hợp trở lên thành một Wave.
- Khi picking, nhập/scan mã lô được yêu cầu; quét nhầm lô sẽ bị chặn và có cảnh báo.
- Sau khi lấy đủ, xác nhận **Đóng gói**, rồi mở **Bàn giao Tài xế**. Ví dụ đơn **10 kg**: **6 kg** hay **11 kg** đều không mở bước ký; đúng **10 kg** mới ký. Nếu cần giao 6 kg và 4 kg cho hai nơi, tạo hai đơn riêng từ đầu, không dùng một đơn 10 kg cho hai lần xác nhận.
- Sau khi ký, đơn ở trạng thái **Đã bàn giao**, chưa trừ tồn. Nếu một cửa sổ khác đã ký đơn, quay về danh sách để xem biên bản và không ký lại.
- Tải và in biên bản, bấm **Xác nhận đã in biên bản**, sau đó **Xác nhận Đã xuất kho** theo quyền. Đừng thử ký hoặc chốt xuất trên demo công khai.

### C.8 Báo cáo và tem QR

- Trên bản riêng, chọn **Quản lý kho → Báo cáo & Cài đặt → Báo cáo & Truy vết**. Chọn báo cáo tồn kho, lưu kho lâu hoặc kiểm kê, rồi chọn **Xuất Excel** hoặc **Xuất PDF**. Việc tạo tệp có ghi nhật ký xuất.
- Trong **Báo cáo & Truy vết**, nhật ký hiển thị tên vai trò và phân hệ theo ngôn ngữ giao diện (ví dụ **Xác thực**, **Nhập hàng**, **Tồn kho** khi chọn tiếng Việt). Tên đăng nhập, mã lô và mã đối tượng vẫn giữ nguyên để đối chiếu. Nhập mã lô, pallet hoặc ô kệ ở ô đầu; lọc theo tên tài khoản hoặc mã nhân viên đầy đủ (ví dụ `U04`) ở ô thứ hai, rồi bấm **Truy vết** (hoặc Enter). Cột Nhân viên hiển thị cả mã đã lưu và tên tài khoản để đối chiếu. Kết quả giữ nguyên khi bảng tổng quan tự làm mới; muốn lấy kết quả mới, bấm lại **Truy vết**. Xóa cả hai ô rồi bấm **Truy vết** để quay về nhật ký gần nhất.
- Excel theo ngôn ngữ đã chọn. Cột kg/m³ có thể tính tổng; ô **0 kg** là đã đếm bằng 0, còn ô trống là chưa có số đếm. PDF có bố cục A4 nhưng chưa hỗ trợ đủ ngôn ngữ như Excel.
- QR mở thẻ lô, mã ô kệ hoặc đơn xuất. Ví dụ chỉ xem: [thẻ lô mẫu tháng 01/2027 trên Render](https://cold-storage-app-rnop.onrender.com/qr?type=lot&code=LOT-2701-01). QR chứa `127.0.0.1` thuộc bản chạy trên máy riêng, không phải link demo.

---

## Phụ lục D. Chức năng theo phân hệ

### D.1 Nhập hàng (Inbound)

- Tạo **ASN** (*Advance Shipping Notice*) với nhà cung cấp, SKU, khối lượng dự kiến, số pallet, thể tích và hạn sử dụng. Nếu các pallet cùng kích thước, có thể nhập chiều dài/rộng/cao mỗi pallet (cm), hệ thống tính tổng m³ theo số pallet.
- Nhập danh sách ASN từ tệp CSV hoặc Excel `.xlsx`.
- Đối chiếu lượng/mã hàng thực nhận với ASN; ghi nhận trường hợp khớp hoặc có sai lệch.
- Tạo mã lô và mã QR để tra cứu thông tin lô.
- Ghi nhận kết quả QC: nhiệt độ lõi và tình trạng bao bì.
- Xử lý lô đạt, không đạt hoặc chỉ có một phần khối lượng đạt; hỗ trợ cách ly và quyết định xử lý ngoại lệ.
- Đề xuất vị trí lưu kho hợp lệ, giữ chỗ tạm thời và xác nhận cất hàng bằng mã ô kệ.
- Ghi nhận Audit Trail cho các thao tác chính của quy trình.

### D.2 Tồn kho (Inventory)

- Tra cứu lô theo mã lô, SKU, tên hàng hoặc vị trí; lọc theo khu vực. Có thể dán mã lô hoặc SKU: khoảng trắng ở đầu và cuối được bỏ qua.
- Xem khối lượng, thể tích, vị trí, nhóm hàng, trạng thái và số ngày còn lại đến hạn.
- Quản lý danh mục SKU: tạo/cập nhật và bật/tắt mặt hàng.
- Phân loại lô thành bình thường, cận hạn, hết hạn, cách ly, đã hủy hoặc không còn hoạt động.
- Tạo và xử lý lệnh điều chuyển giữa các ô kệ; xác nhận vị trí nguồn/đích khi thao tác.
- Sinh nhiệm vụ kiểm kê theo mức ưu tiên ABC; nộp kết quả và yêu cầu duyệt khi phát sinh chênh lệch.
- Lập và duyệt đề nghị hủy đối với lô hết hạn hoặc bị cách ly.
- Truy vết lô qua lịch sử thao tác và xem báo cáo hàng lưu kho lâu (Aging).

### D.3 Xuất hàng (Outbound)

- Tạo đơn xuất theo khách hàng, SKU và khối lượng yêu cầu.
- Tự động đề xuất lô khả dụng theo FEFO: hạn dùng sớm hơn được ưu tiên xuất trước.
- Gom từ hai đơn phù hợp trở lên thành một Wave để minh họa soạn hàng theo đợt.
- Xác nhận lấy hàng bằng mã lô; hệ thống chặn lô không đúng thứ tự FEFO hoặc lô hết hạn/cách ly.
- Xác nhận đóng gói, tạo mã vận đơn và nội dung QR.
- Kiểm đủ khối lượng của đơn trước khi mở bước ký xác nhận bàn giao.
- Người có quyền xác nhận đã in biên bản đã ký, sau đó mới chốt xuất kho. Chỉ khi chốt xuất, hệ thống mới trừ tồn và ghi thông báo mô phỏng. Lô vẫn được tính trong số lượng trên kệ nếu còn 0,1 kg; lô hết khối lượng khi còn 0 kg. Điều kiện hạn dùng, cách ly và cấp phát vẫn được kiểm riêng.

### D.4 Dashboard, Heatmap và cảnh báo

- Tổng hợp chỉ số tồn kho, sức chứa và trạng thái các khu vực.
- Hiển thị các ô kệ theo tình trạng sử dụng, cách ly hoặc chưa khai báo sức chứa.
- Tính mức lấp đầy dựa trên chỉ số cao hơn giữa tỷ lệ khối lượng và tỷ lệ thể tích.
- Phát hiện cảnh báo về mức đầy, nhiệt độ, tồn an toàn và hạn sử dụng.
- Tổng hợp một số điểm nghẽn về sức chứa, thời gian thao tác và nhiệt độ.
- Thời gian lấy hàng tính riêng từng dòng, từ lúc bấm mở bước quét FEFO đến khi quét đúng; không tính lúc đơn hoặc dòng tiếp theo còn chờ bắt đầu. Lượt đo bỏ dở, không có mốc bắt đầu hoặc kéo dài quá 60 phút không đưa vào số trung bình. Thời gian nhận hàng tính chung tại cửa nhận, từ lần đọc mã hợp lệ đầu tiên khi online đến khi đối chiếu. Không tính thời gian chờ hàng từ lúc tạo ASN, lượt thiếu mốc quét hoặc thời gian chờ đồng bộ ngoại tuyến.
- Khu được phân loại bất thường khi đang ngoài dải hoặc tổng số mẫu cảm biến và số lần QC tại cửa lệch nhiệt đạt ngưỡng (mặc định 3 trong 24 giờ). Hai nguồn được hiển thị riêng. QC chỉ gắn với một khu nếu có đúng một khu phù hợp dải của phiếu lúc đo; nếu không xác định được duy nhất, số lần đó hiện riêng ở cửa nhận. QC tại cửa không phải số đo nhiệt độ của khu.
- Đồng hồ trên dashboard, nhật ký, chứng từ và thời gian xuất báo cáo dùng giờ Việt Nam (UTC+7), kể cả khi thiết bị ở múi giờ khác. Khi ứng dụng đang chạy, lịch quét hạn dùng hoạt động lúc 00:00 giờ Việt Nam; nếu một lượt lỗi, ứng dụng ghi lỗi và vẫn thử lại đêm sau. Render Free có thể ngủ nên không bảo đảm chạy đúng giờ khi dịch vụ không hoạt động.
- Đưa ra gợi ý cân bằng tải hoặc gom hàng ở mức mô phỏng; người dùng vẫn cần xem xét trước khi thực hiện điều chuyển.
- Cho phép xác nhận đã xử lý cảnh báo (ACK). Riêng cảnh báo quá tải, xác nhận chỉ áp dụng cho đợt hiện tại. Khi mức đầy giảm dưới 80% rồi đạt lại 80% trở lên, khu có cảnh báo mới.
- Có chế độ sáng/tối và bộ chọn tiếng Việt, Anh, Hàn, Nhật, Trung giản thể. Lựa chọn được giữ trong trình duyệt. Nhãn ứng dụng và một số nội dung mẫu được hiển thị theo ngôn ngữ đã chọn; mã, tên riêng và nội dung người dùng nhập không tự dịch. Một số thông báo ít gặp và nội dung PDF chưa theo đủ mọi ngôn ngữ.

### D.5 MIS, quản trị và báo cáo

- Xem lịch sử nhiệt độ và kích hoạt mô phỏng nhiệt độ để trình diễn cảnh báo.
- Điều chỉnh một số trọng số gợi ý cất hàng.
- Quản lý người dùng, trạng thái tài khoản và một số thao tác phân quyền.
- Cấu hình sức chứa ô kệ, dải nhiệt khu vực và khai báo vị trí mới (quyền quản trị). Trên dashboard máy tính hoặc mobile đầy đủ, vào **Quản trị viên → Báo cáo & Cài đặt → Cấu hình khu & Tài khoản RBAC**. Quản trị viên có thể thêm khu mới bằng mã một chữ A–Z, tên và dải nhiệt. Sau đó thêm ô kệ để dùng trong Heatmap hoặc luồng cất hàng. Chọn ô kệ hoặc khu để xem số đang lưu trước khi sửa; dải chuẩn cũng hiện tại phần giả lập nhiệt độ.
- Xem Audit Trail để tra cứu người thao tác, thời điểm, nội dung và đối tượng liên quan.
- Xuất báo cáo Excel `.xlsx` hoặc PDF dạng hình ảnh:
  - Báo cáo tồn kho tổng hợp.
  - Báo cáo hàng lưu kho lâu (Aging).
  - Báo cáo kiểm kê luân phiên.
  - Biên bản/đề nghị hủy hàng.
  - Nhãn vận chuyển và biên bản bàn giao cho đơn xuất.

Tên trang tính, tiêu đề, cột và các trạng thái chính của Excel theo ngôn ngữ chọn trên web. Ô khối lượng, thể tích và số liệu kiểm kê lưu dạng số để cộng và sắp xếp. PDF dùng mẫu hiện có, không mặc định đổi nội dung theo ngôn ngữ web.

PDF được dựng thành trang ảnh và khóa quyền chỉnh sửa. Cách này không phải bảo vệ tài liệu tuyệt đối.

### D.6 Giao diện nhân viên trên thiết bị nhỏ

Giao diện thao tác nhanh `/mobile/staff` có năm khu vực thao tác:

1. **Tổng quan:** KPI và tóm tắt khu vực.
2. **Nhận & QC:** đối chiếu nhận hàng, xem lượt chờ đồng bộ. Với vai trò NV QC, chọn **Đo QC**, nhập nhiệt độ lõi đo được rồi chọn tình trạng bao bì. Nếu bao bì không đạt, màn thao tác nhanh cách ly cả lô; nếu chỉ một phần bị lỗi, hủy và mở **Giao diện đầy đủ** để ghi phần lỗi. Nhấn hủy không lưu kết quả.
3. **Cất hàng:** xem gợi ý vị trí và xác nhận cất.
4. **Lấy FEFO:** xem danh sách lấy hàng và xác nhận mã lô.
5. **Kiểm kê:** mở nhiệm vụ, xác nhận vị trí và nhập khối lượng thực đếm nếu có quyền. Lệnh điều chuyển chờ được hiển thị cho vai trò phù hợp; ô nguồn sai phải sửa trước khi nhập ô đích.

Trạng thái offline có thể được bật để minh họa việc xếp hàng một số lượt đối chiếu nhận hàng. Khi trực tuyến trở lại, ứng dụng thử đồng bộ các lượt này; bản ghi lỗi được giữ lại trong trình duyệt để người dùng xem lại. Ở bước nhận hàng, có thể bấm **Quét bằng camera** hoặc nhập mã, kể cả bằng máy quét gửi phím. Các bước cất, lấy, điều chuyển và kiểm kê nhận mã qua ô nhập.

---

## Phụ lục E. Vai trò và quyền hạn

Ứng dụng có 11 tài khoản mẫu tương ứng với các vai trò nghiệp vụ dưới đây. Mô tả “vai trò” là trách nhiệm trong quy trình; cột “thao tác được kiểm tra” nêu các hành động ghi dữ liệu hiện có kiểm tra vai trò ở phía server.

| Mã vai trò | Chức danh | Vai trò trong quy trình | Thao tác chính được kiểm tra ở server |
|---|---|---|---|
| `admin` | Quản trị viên | Chịu trách nhiệm cấu hình và kiểm soát toàn hệ thống; xử lý ngoại lệ quản trị. | Cấu hình nhiệt độ/sức chứa/vị trí và khóa/mở khóa tài khoản. Có thể gán Admin và tham gia nhiều nghiệp vụ; không thay NV QC ghi kết quả, không thay Quản lý kho tạo lệnh điều chuyển, và không tự chốt xuất. |
| `manager` | Quản lý kho | Điều phối hoạt động nhập, tồn và xuất; duyệt các thay đổi cần kiểm soát. | Tạo/đối chiếu ASN; xử lý ngoại lệ QC và hết chỗ; duyệt kiểm kê, lập/duyệt hủy; tạo lệnh điều chuyển; ký bàn giao, xác nhận đã in và chốt xuất. Có thể gán vai trò cho tài khoản không phải Admin, nhưng không gán Admin hoặc khóa tài khoản. |
| `receiver` | Nhân viên nhận hàng | Tiếp nhận hàng từ nhà cung cấp và đối chiếu chứng từ/số lượng thực tế. | Tạo/nhập ASN, in lại QR, đối chiếu hàng nhận và thêm/cập nhật SKU. |
| `qc` | Nhân viên kiểm soát chất lượng | Kiểm tra nhiệt độ, bao bì và ghi nhận đạt/không đạt trước khi đưa hàng vào kho. | Ghi kết quả QC cho ASN đã đối chiếu. Quyết định xử lý lô cách ly do Quản lý kho thực hiện. |
| `putaway` | Nhân viên cất hàng | Thực hiện đưa hàng đạt QC vào vị trí phù hợp, xác nhận đúng ô kệ. | Xem gợi ý, giữ/nhả chỗ, xác nhận cất hàng và hoàn tất lệnh điều chuyển; Quản lý kho tạo lệnh. |
| `picker` | Nhân viên lấy hàng | Soạn đúng lô và vị trí theo danh sách FEFO. | Xác nhận lấy lô theo thứ tự FEFO; không tự tạo/hoàn tất đơn xuất. |
| `packer` | Nhân viên đóng gói | Đóng gói đơn đã lấy đủ và chuẩn bị nhãn vận chuyển. | Xác nhận đóng gói và chỉ xuất tem nhãn vận chuyển. Không ký bàn giao, xác nhận in biên bản bàn giao hay chốt xuất. |
| `outbound` | Nhân viên xuất kho | Điều phối quy trình đơn xuất từ lúc lập đơn đến bàn giao và xác nhận xuất. | Tạo đơn, gom Wave, lấy hàng, đóng gói, bàn giao tài xế, xác nhận đã in biên bản và chốt xuất. Tải chứng từ ở các bước được hiển thị. |
| `auditor` | Nhân viên kiểm kê | Kiểm đếm thực tế, ghi nhận chênh lệch và chuyển kết quả chờ duyệt. | Tạo nhiệm vụ và nộp kết quả kiểm kê; không tự duyệt điều chỉnh tồn. |
| `accountant` | Kế toán kho | Theo dõi số liệu phục vụ đối soát, báo cáo và kiểm tra chứng từ. | Được gọi chức năng xuất báo cáo; việc lập/duyệt phiếu hủy trong phiên bản hiện tại do quản lý/Admin kiểm soát ở server. |
| `director` | Ban Giám đốc | Theo dõi tình hình chung và xem báo cáo phục vụ quyết định. | Xem dashboard/cảnh báo và xuất báo cáo; không được cấp các thao tác cấu hình kho hoặc sửa tồn qua các kiểm tra nghiệp vụ hiện có. |

### E.1 Lưu ý về phân quyền hiện tại

- Các tab giao diện hiện được phân bổ như sau: `admin` và `manager` thấy tổng quan, nhập, tồn, xuất, cảnh báo và báo cáo; `receiver` thấy nhập/tồn; `qc` thấy nhập; `putaway` thấy tổng quan/nhập/tồn; `picker` thấy xuất/tồn; `packer` thấy xuất; `outbound` thấy xuất/tồn; `auditor` thấy tồn; `accountant` thấy tồn/báo cáo; `director` thấy tổng quan/cảnh báo/báo cáo.
- Giao diện ẩn/hiện một số màn hình dựa trên vai trò, nhưng việc ẩn menu không thay thế kiểm tra quyền ở server.
- Một số endpoint đọc dữ liệu chỉ kiểm tra đã đăng nhập, chưa giới hạn chi tiết theo vai trò.
- Trong **Hồ sơ → Phân quyền**: Quản trị viên thấy 11 vai trò; Quản lý kho chỉ thấy 10 vai trò ngoài Admin và không gán quyền cho tài khoản Admin. Các vai trò khác không có mục này. Chức năng khóa/mở khóa thuộc Admin; phiên đã bị thu hồi khi khóa không tự có hiệu lực sau mở khóa. Danh sách quyền trong Hồ sơ là mô tả; quyền cho từng thao tác được kiểm ở máy chủ.
- Vì vậy, RBAC hiện phù hợp để minh họa quy trình và phân công; chưa nên xem là mô hình phân quyền hoàn chỉnh để triển khai thực tế.

---

## Phụ lục F. Các API

Các endpoint dưới đây phục vụ giao diện web và nhận JSON/biểu mẫu tùy chức năng. Phần lớn thao tác nghiệp vụ yêu cầu session; một số chức năng tra cứu QR và liệt kê tài khoản demo không yêu cầu đăng nhập. Quyền cụ thể còn phụ thuộc vào kiểm tra trong mã nguồn.

### Trang và xác thực

| Method | Đường dẫn | Mục đích |
|---|---|---|
| `GET` | `/` | Tự chọn giao diện theo thiết bị |
| `GET` | `/desktop` | Dashboard máy tính |
| `GET` | `/mobile` | Dashboard đầy đủ với bố cục thích ứng |
| `GET` | `/mobile/staff` | Giao diện thao tác nhanh cho nhân viên |
| `GET` | `/qr` | Trang thông tin QR |
| `GET` | `/.well-known/assetlinks.json` | Xác nhận app Android thuộc trang web này |
| `GET` | `/api/qr-svg` | Tạo QR SVG theo yêu cầu |
| `POST` | `/api/login` | Đăng nhập và tạo session token |
| `POST` | `/api/logout` | Đăng xuất |
| `GET` | `/api/profile` | Hồ sơ và vai trò hiện tại |
| `POST` | `/api/profile/update` | Cập nhật thông tin cá nhân |
| `POST` | `/api/profile/change-password` | Đổi mật khẩu |
| `GET` | `/api/demo-accounts` | Danh sách vai trò demo và trạng thái một chạm, không trả mật khẩu |
| `POST` | `/api/demo-login` | Đăng nhập một chạm vào tài khoản mẫu nếu bản demo cho phép |
| `POST` | `/api/admin/assign-role` | Gán vai trò trong giới hạn hiện thực hóa |

### Nhập hàng và Putaway

| Method | Đường dẫn | Mục đích |
|---|---|---|
| `POST` | `/api/asn/create` | Tạo ASN |
| `POST` | `/api/asn/import` | Nhập ASN từ CSV/XLSX |
| `POST` | `/api/asn/reprint` | Tạo lại nội dung QR ASN |
| `POST` | `/api/asn/scan` | Ghi mốc đọc mã hợp lệ đầu tiên tại cửa nhận; không đối chiếu hay cộng tồn |
| `POST` | `/api/asn/match` | Đối chiếu hàng thực nhận |
| `POST` | `/api/asn/qc` | Ghi kết quả QC |
| `POST` | `/api/asn/quarantine-decide` | Quyết định xử lý ngoại lệ QC |
| `POST` | `/api/putaway/suggest` | Gợi ý và giữ chỗ vị trí |
| `POST` | `/api/putaway/release` | Nhả chỗ giữ |
| `POST` | `/api/putaway/confirm` | Xác nhận cất hàng |
| `POST` | `/api/putaway/exception` | Xử lý ngoại lệ Putaway |

### Tồn kho và kiểm soát

| Method | Đường dẫn | Mục đích |
|---|---|---|
| `GET` | `/api/inventory/search` | Tra cứu tồn kho |
| `GET` | `/api/audit/trace` | Tra cứu lịch sử theo lô/người/thao tác |
| `POST` | `/api/lot/update` | Sửa nhà cung cấp hoặc hạn dùng của lô |
| `POST` | `/api/lot/allocation` | Ngừng hoặc mở cấp phát lô cho đơn mới |
| `POST` | `/api/sku/upsert` | Thêm/cập nhật SKU |
| `POST` | `/api/sku/toggle` | Bật/tắt SKU |
| `POST` | `/api/inventory/expiry-scan` | Quét và cập nhật trạng thái hạn sử dụng |
| `POST` | `/api/bin/quarantine` | Cách ly hoặc mở cách ly ô kệ |
| `POST` | `/api/transfer/create` | Tạo lệnh điều chuyển |
| `POST` | `/api/transfer/complete` | Xác nhận điều chuyển |
| `POST` | `/api/cycle/generate` | Tạo nhiệm vụ kiểm kê |
| `POST` | `/api/cycle/submit` | Nộp kết quả kiểm kê |
| `POST` | `/api/cycle/approve` | Duyệt/từ chối điều chỉnh kiểm kê |
| `POST` | `/api/disposal/create` | Lập đề nghị hủy |
| `POST` | `/api/disposal/approve` | Duyệt/từ chối đề nghị hủy |

### Xuất hàng, MIS và quản trị

| Method | Đường dẫn | Mục đích |
|---|---|---|
| `POST` | `/api/order/create` | Tạo đơn và phân bổ FEFO |
| `POST` | `/api/order/wave` | Gom đơn vào Wave |
| `POST` | `/api/order/pick/start` | Mở bước quét dòng FEFO và bắt đầu đo thời gian |
| `POST` | `/api/order/pick` | Xác nhận quét đúng lô và ghi thời gian nếu có mốc bắt đầu |
| `POST` | `/api/order/pack` | Đóng gói và tạo tracking QR |
| `POST` | `/api/order/handover` | Kiểm khối lượng và lưu chữ ký bàn giao |
| `POST` | `/api/order/handover/confirm-print` | Ghi nhận xác nhận đã in biên bản ký |
| `POST` | `/api/order/ship` | Xác nhận xuất kho |
| `GET` | `/api/dashboard` | Dữ liệu dashboard và Heatmap |
| `POST` | `/api/mis/weights` | Cập nhật trọng số gợi ý Putaway |
| `POST` | `/api/mis/temp-sim` | Mô phỏng nhiệt độ |
| `POST` | `/api/admin/bin-capacity` | Cập nhật sức chứa ô kệ |
| `POST` | `/api/admin/bin-create` | Tạo ô kệ và mã QR; cột 1 dùng `-01`, cột 10 dùng `-10`. Không đổi mã vị trí đã có |
| `POST` | `/api/admin/zone-create` | Thêm khu vực mới |
| `POST` | `/api/admin/zone-temp` | Cập nhật dải nhiệt khu vực |
| `POST` | `/api/admin/users` | Tạo/khóa/mở khóa tài khoản theo quyền |
| `POST` | `/api/admin/session-timeout` | Đổi thời gian tự đăng xuất |
| `POST` | `/api/alerts/ack` | Đánh dấu cảnh báo đã được ghi nhận |
| `GET` | `/api/export` | Xuất báo cáo Excel/PDF và ghi nhật ký; tham số `lang` chọn ngôn ngữ Excel |

---

## Phụ lục G. Tệp và thư viện

### G.2 Tệp và thư mục

| Đường dẫn | Trách nhiệm |
|---|---|
| [`app.py`](app.py) | Định tuyến Starlette, xác thực phiên, trả giao diện, gọi nghiệp vụ, lấy dữ liệu cho báo cáo, quản lý tác vụ nền. |
| [`models.py`](models.py) | `FrostFlowStore`, cấu trúc bản ghi, dữ liệu mẫu, quyền nghiệp vụ, vòng trạng thái và cập nhật tồn. |
| [`templates/dashboard.html`](templates/dashboard.html), [`static/dashboard.js`](static/dashboard.js) | Giao diện đầy đủ cho máy tính và điện thoại, biểu mẫu và hiển thị kết quả API. |
| [`templates/mobile.html`](templates/mobile.html), [`static/mobile.js`](static/mobile.js) | Màn thao tác nhanh, quét bằng ô nhập mã, hàng chờ đối chiếu khi ngoại tuyến. |
| [`static/styles.css`](static/styles.css), [`static/i18n.js`](static/i18n.js) và các tệp `i18n-*.js` | Bố cục thích ứng, nhãn ngôn ngữ và định dạng giao diện. |
| [`qr_util.py`](qr_util.py) | Tạo hình QR SVG/ảnh. Thẻ nội dung QR được phục vụ qua `/qr`. |
| [`excel_export.py`](excel_export.py), [`export_locale.py`](export_locale.py), [`pdf_export.py`](pdf_export.py), `fonts/` | Tạo và định dạng báo cáo/tài liệu. Excel giữ cột số và nhãn theo ngôn ngữ; PDF dựng trang dạng ảnh. |
| [`requirements.txt`](requirements.txt), [`render.yaml`](render.yaml), [`start_server.bat`](start_server.bat) | Thư viện Python, cấu hình triển khai và tiện ích chạy cục bộ. |
| [`tests/`](tests/), [`docs/`](docs/) | Ca kiểm thử, sơ đồ chi tiết và đối chiếu tài liệu thiết kế. |


### G.3 Thư viện

- **Python:** xử lý nghiệp vụ và khởi chạy ứng dụng.
- **Starlette:** web framework bất đồng bộ và định tuyến API.
- **Uvicorn:** ASGI server.
- **HTML/CSS/JavaScript thuần:** giao diện; không cần Node.js hay bước build frontend.
- **openpyxl:** đọc XLSX nhập ASN và tạo workbook báo cáo.
- **Pillow:** dựng ảnh và PDF.
- **qrcode:** tạo QR.
- **pypdf:** khóa quyền chỉnh sửa PDF.
- **python-multipart:** đọc dữ liệu upload dạng form.

Danh sách phiên bản tối thiểu được giữ trong `requirements.txt`:

| Gói | Phiên bản tối thiểu | Công dụng |
|---|---:|---|
| `starlette` | `0.40.0` | Web framework và định tuyến |
| `uvicorn` | `0.30.0` | ASGI server |
| `openpyxl` | `3.1.0` | Đọc/ghi tệp Excel |
| `pillow` | `10.0.0` | Tạo ảnh và PDF |
| `qrcode` | `7.4.2` | Sinh mã QR |
| `python-multipart` | `0.0.9` | Nhận tệp upload qua biểu mẫu |
| `pypdf` | `5.0.0` | Khóa quyền chỉnh sửa PDF |

Cài các gói bằng `python -m pip install -r requirements.txt`.

---

## Phụ lục H. Khắc phục sự cố

### `python` không được nhận diện

Cài Python 3.10 trở lên và bật tùy chọn thêm Python vào `PATH`, hoặc dùng lệnh `py`/đường dẫn Python tương ứng trên máy.

### Không tìm thấy module như `starlette`, `PIL` hoặc `qrcode`

Đảm bảo đang cài và chạy bằng cùng một Python:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Trên Linux/macOS, kích hoạt `.venv` trước khi cài và chạy.

### Cổng 8000 đang được sử dụng

Chọn cổng khác theo hướng dẫn [Đổi cổng](#a4-đổi-cổng), rồi mở đúng địa chỉ mới trong trình duyệt.

### Đăng nhập không thành công

Kiểm tra tên đăng nhập trong bảng và mật khẩu được người quản lý bản demo cung cấp. Khi tự chạy, kiểm tra đã đặt `FROSTFLOW_DEMO_PASSWORD` trước khi khởi động. Nếu đã đổi mật khẩu trong phiên hiện tại, mật khẩu mới chỉ có hiệu lực đến khi server được khởi động lại.

### Trang không tải được hoặc thiếu giao diện

Nếu dùng link Render, đợi một chút khi trang khởi động lại sau thời gian không truy cập, rồi mở lại link demo. Nếu tự chạy trên máy, khởi chạy từ thư mục dự án chứa `app.py`, `templates/` và `static/`, rồi mở đúng cổng server thông báo. Tải lại trang nếu vừa đổi ngôn ngữ hoặc thấy mã giao diện cũ.

---

## Phụ lục I. Tài liệu đi kèm

| Tài liệu | Dùng để xem |
|---|---|
| [74 yêu cầu FR/NFR](docs/FR_NFR.md) | Mô tả, biểu hiện trên web, cách test và tình trạng của từng yêu cầu. |
| [DFD và luồng dữ liệu](docs/DFD.md) | Sơ đồ và diễn giải theo chương trình đang chạy. |
| [ERD và đối chiếu lược đồ](docs/ERD.md) | Quan hệ dữ liệu thực tế, đối chiếu bản thiết kế quan hệ của nhóm. |
| [DFD PowerPoint của nhóm](DFD_WMS.pptx) | Bản thiết kế gốc, nội dung tệp trùng với PowerPoint trong thư mục Drive. |
| [Dữ liệu nghiên cứu](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/ops-handoff/DATA%20use.zip) và [gói thử nghiệm thuật toán](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/ops-handoff/data%20test.zip) | Hai gói lưu ở nhánh `ops-handoff` để tham khảo và tái lập nghiên cứu. |
| [Thư mục thiết kế của nhóm trên Drive](https://drive.google.com/drive/folders/1kru3-LgZ69TGuP2mqDiFXmbdp_4PetXN) và [bộ ERD + Relational Schema](https://drive.google.com/drive/folders/1KT-gTHOklQvLQSlx2wcpBnBdX2Gca8Nt) | Các tài liệu gốc để xem thêm theo phân hệ. |

PDF, PowerPoint và sơ đồ thiết kế không phải thư viện cần để chạy ứng dụng.
