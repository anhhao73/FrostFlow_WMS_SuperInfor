# 74 yêu cầu của FrostFlow WMS: biểu hiện và cách kiểm tra

Tài liệu này dành cho người mở lại dự án sau một thời gian dài. Mỗi yêu cầu có mô tả, chỗ nhìn thấy trên web, cách thử bằng tay và lệnh kiểm thử tự động.

**FR** là yêu cầu chức năng: hệ thống làm được việc gì. **NFR** là yêu cầu phi chức năng: làm nhanh, an toàn và đúng quyền đến mức nào. Nội dung yêu cầu được rút gọn từ bảng phân công FR/NFR của nhóm.

Giới thiệu chung và cách cài đặt nằm ở [README](../README.md).

## Tình trạng ngày 02/01/2027

| Trạng thái | Số yêu cầu | Ý nghĩa |
|---|---:|---|
| Đạt | 53 | Làm đúng mô tả và kiểm thử tự động đạt |
| Đạt trên máy thử | 9 | Đạt mốc thời gian hoặc đồng thời khi đo trên một máy, chưa đo ở kho thật hay qua mạng chậm |
| Đạt, có giới hạn | 11 | Chức năng chạy đúng, nhưng có giới hạn được ghi trong mục đó |
| Đạt một phần | 1 | `NFR-INV-03`: nhật ký mất khi máy chủ khởi động lại |

## Chuẩn bị để thử

Nên thử trên máy của bạn để không ảnh hưởng người đang dùng bản demo. Tại thư mục dự án:

```bash
pip install -r requirements.txt
export FROSTFLOW_DEMO_PASSWORD=mat-khau-thu FROSTFLOW_PUBLIC_DEMO_LOGIN=1
python app.py
```

Trên PowerShell, thay dòng `export` bằng:

```powershell
$env:FROSTFLOW_DEMO_PASSWORD='mat-khau-thu'; $env:FROSTFLOW_PUBLIC_DEMO_LOGIN='1'
```

Mở `http://127.0.0.1:8000/desktop` và bấm nút vai trò để đăng nhập.

- **Về dữ liệu gốc:** tắt rồi chạy lại `python app.py`. Nên làm vậy trước mỗi bài, vì các bước dưới đây dùng số liệu gốc.
- **Đổi vai trò:** bấm **Đăng xuất** rồi chọn vai trò khác, hoặc mở thêm cửa sổ ẩn danh.
- **Mã có dấu `…`:** phần giữa là năm và tháng khởi động máy chủ. Ví dụ `LOT-…-04` là `LOT-2701-04` vào tháng 01/2027.

## Chạy kiểm thử tự động

```bash
pip install pytest httpx
python -m pytest tests/test_fr_nfr.py -v
python -m pytest tests/test_fr_nfr.py -v -s -k FR_IN_09
```

Lệnh đầu cài công cụ. Lệnh thứ hai chạy 71 yêu cầu. Lệnh cuối chạy một yêu cầu, thay mã theo mục cần thử. Kết quả đúng là `PASSED`.

Ba yêu cầu còn lại (`NFR-OUT-02`, `NFR-MIS-07`, `NFR-MIS-09`) cần trình duyệt. Cài Node.js, chạy một máy chủ mới ở cổng 8000, rồi ở cửa sổ lệnh khác:

```bash
npm install --no-save playwright && npx playwright install chromium
FROSTFLOW_TEST_PORT=8000 node tests/test_fr_nfr_ui.cjs
```

Kết quả đúng là các dòng bắt đầu bằng `ĐẠT`. Bài này cũng bấm thử sáu chức năng khác ngay trên trình duyệt.

## Mục lục

- [1. Quản lý nhập hàng](#1-quản-lý-nhập-hàng): 13 FR, 6 NFR
- [2. Quản lý tồn kho](#2-quản-lý-tồn-kho): 14 FR, 3 NFR
- [3. Quản lý xuất hàng](#3-quản-lý-xuất-hàng): 9 FR, 3 NFR
- [4. Quản trị và phân tích](#4-quản-trị-và-phân-tích): 17 FR, 9 NFR

## 1. Quản lý nhập hàng

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| [FR-IN-01](#fr-in-01-nhập-hoặc-import-asn) | Nhập hoặc import ASN | Đạt |
| [FR-IN-02](#fr-in-02-sinh-mã-lô-và-tem-qr) | Sinh mã lô và tem QR | Đạt, có giới hạn |
| [FR-IN-03](#fr-in-03-quét-mã-nhận-hàng) | Quét mã nhận hàng | Đạt, có giới hạn |
| [FR-IN-04](#fr-in-04-đối-chiếu-thực-nhận-với-asn) | Đối chiếu thực nhận với ASN | Đạt |
| [FR-IN-05](#fr-in-05-nhập-nhiệt-độ-lõi-khi-qc) | Nhập nhiệt độ lõi khi QC | Đạt |
| [FR-IN-06](#fr-in-06-tự-kết-luận-đạt-hoặc-không-đạt) | Tự kết luận Đạt hoặc Không đạt | Đạt |
| [FR-IN-07](#fr-in-07-ghi-nhận-hàng-lỗi) | Ghi nhận hàng lỗi | Đạt |
| [FR-IN-08](#fr-in-08-cách-ly-lô-không-đạt) | Cách ly lô không đạt | Đạt |
| [FR-IN-09](#fr-in-09-lọc-vị-trí-hợp-lệ) | Lọc vị trí hợp lệ | Đạt |
| [FR-IN-10](#fr-in-10-xếp-hạng-theo-trọng-số) | Xếp hạng theo trọng số | Đạt |
| [FR-IN-11](#fr-in-11-giữ-chỗ-20-phút) | Giữ chỗ 20 phút | Đạt |
| [FR-IN-12](#fr-in-12-quét-ô-để-xác-nhận-cất) | Quét ô để xác nhận cất | Đạt |
| [FR-IN-13](#fr-in-13-cảnh-báo-hết-chỗ-hoặc-gần-đầy) | Cảnh báo hết chỗ hoặc gần đầy | Đạt |
| [NFR-IN-01](#nfr-in-01-gợi-ý-ô-trong-3-giây) | Gợi ý ô trong 3 giây | Đạt trên máy thử |
| [NFR-IN-02](#nfr-in-02-phản-hồi-quét-trong-2-giây) | Phản hồi quét trong 2 giây | Đạt trên máy thử |
| [NFR-IN-03](#nfr-in-03-10-nhân-viên-không-trùng-ô) | 10 nhân viên không trùng ô | Đạt trên máy thử |
| [NFR-IN-04](#nfr-in-04-kiểm-tra-dữ-liệu-nhập) | Kiểm tra dữ liệu nhập | Đạt |
| [NFR-IN-05](#nfr-in-05-phân-quyền-nhập-hàng) | Phân quyền nhập hàng | Đạt |
| [NFR-IN-06](#nfr-in-06-gợi-ý-tuân-thủ-100-ràng-buộc) | Gợi ý tuân thủ 100% ràng buộc | Đạt |

#### FR-IN-01: Nhập hoặc import ASN

- **Yêu cầu:** Nhập phiếu báo hàng (ASN) gồm nhà cung cấp, SKU, số lượng, hạn dùng, vùng nhiệt, kích thước và khối lượng pallet.
- **Biểu hiện trên web:** Biểu mẫu **Tiếp nhận ASN** và nút **Import ASN (.csv/.xlsx)** ở màn **Nhập hàng**. Vùng nhiệt lấy từ SKU.
- **Cách thử:**
  1. Vào vai **NV nhận hàng**, mở **Nhập hàng**.
  2. Chọn `SKU-BO-01`, nhập 100 kg, 2 pallet, mở **Kích thước mỗi pallet** và nhập 100 × 100 × 50 cm.
  3. Bấm **Lưu ASN & Sinh tem QR**.
- **Đúng khi:** Phiếu mới hiện trong danh sách, trạng thái chờ tiếp nhận, thể tích 1 m³.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_01`
- **Trạng thái:** Đạt.

#### FR-IN-02: Sinh mã lô và tem QR

- **Yêu cầu:** Sinh mã lô/pallet và tem QR khi nhận ASN.
- **Biểu hiện trên web:** Mỗi phiếu có mã `LOT-<năm tháng>-XXXX`, nút **Xem QR** và **In lại QR**.
- **Cách thử:**
  1. Tạo một ASN như FR-IN-01.
  2. Bấm **Xem QR**, quét mã bằng điện thoại.
- **Đúng khi:** Mã QR mở thẻ của đúng lô vừa tạo.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_02`
- **Trạng thái:** Đạt, có giới hạn. Mỗi lô có một mã dùng chung cho mọi pallet của lô, chưa có mã riêng cho từng pallet. Chưa in thử bằng máy in tem.

#### FR-IN-03: Quét mã nhận hàng

- **Yêu cầu:** Nhận diện lô bằng quét barcode/QR qua camera hoặc máy quét, có ô nhập tay dự phòng.
- **Biểu hiện trên web:** Khung **Quét mã & Đối chiếu thực nhận** có ô nhập mã và nút **Quét bằng camera**.
- **Cách thử:**
  1. Vai **NV nhận hàng**, nhập mã lô của phiếu đang chờ rồi nhấn Enter.
  2. Nhập tiếp mã sai `SAI-MA`.
- **Đúng khi:** Mã đúng được nhận ra và chờ nhập cân. Mã sai bị báo không tìm thấy.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_03`
- **Trạng thái:** Đạt, có giới hạn. Camera cần HTTPS hoặc máy cục bộ. Chưa thử bằng máy quét chuyên dụng.

#### FR-IN-04: Đối chiếu thực nhận với ASN

- **Yêu cầu:** Đối chiếu hàng thực nhận và ghi chênh lệch về số lượng hoặc mã hàng.
- **Biểu hiện trên web:** Nút **Đối chiếu thực nhận & Chuyển QC**. Ghi chú chênh lệch hiện trên phiếu.
- **Cách thử:**
  1. Dùng phiếu `ASN-…-101` (dự kiến 600 kg).
  2. Nhập khối lượng thực nhận 550 kg rồi đối chiếu.
- **Đúng khi:** Phiếu sang trạng thái có chênh lệch, chờ QC, kèm ghi chú số thực nhận. Nếu nhập SKU khác, phiếu bị từ chối.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_04`
- **Trạng thái:** Đạt.

#### FR-IN-05: Nhập nhiệt độ lõi khi QC

- **Yêu cầu:** Nhập nhiệt độ lõi sản phẩm khi kiểm tra chất lượng.
- **Biểu hiện trên web:** Nút **Kiểm tra QC (FR-IN-05)** mở hộp có ô nhiệt độ lõi.
- **Cách thử:**
  1. Vai **NV QC**, chọn phiếu `ASN-…-102` (sữa, dải 0 đến 4°C).
  2. Nhập 2°C và lưu.
- **Đúng khi:** Nhiệt độ được lưu và hiện trong nhật ký của lô.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_05`
- **Trạng thái:** Đạt.

#### FR-IN-06: Tự kết luận Đạt hoặc Không đạt

- **Yêu cầu:** So nhiệt độ đo với ngưỡng sản phẩm và tự đánh dấu lô.
- **Biểu hiện trên web:** Kết quả đổi theo nhiệt độ vừa nhập, người dùng không tự chọn.
- **Cách thử:**
  1. Làm lại FR-IN-05 với 4°C.
  2. Khởi động lại bản chạy thử, làm lại với 4,1°C.
- **Đúng khi:** 4°C là **Đạt**. 4,1°C là **Không đạt**.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_06`
- **Trạng thái:** Đạt.

#### FR-IN-07: Ghi nhận hàng lỗi

- **Yêu cầu:** Ghi loại lỗi, số lượng và ghi chú.
- **Biểu hiện trên web:** Hộp QC có loại lỗi, phạm vi lỗi, khối lượng lỗi và ghi chú.
- **Cách thử:**
  1. Ở hộp QC của `ASN-…-102`, nhập 2°C và chọn bao bì không đạt.
  2. Chọn lỗi cục bộ, nhập 50 kg và ghi chú.
- **Đúng khi:** Phiếu gốc còn 400 kg đạt. Một phiếu mới có mã lô đuôi `-LOI` giữ 50 kg lỗi và nằm ở trạng thái cách ly.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_07`
- **Trạng thái:** Đạt.

#### FR-IN-08: Cách ly lô không đạt

- **Yêu cầu:** Lô không đạt sang Cách ly/Chờ xử lý và không được cất.
- **Biểu hiện trên web:** Phiếu mang nhãn cách ly, không có nút cất hàng. Quản lý thấy nút **Trả NCC / Tái kiểm**.
- **Cách thử:**
  1. QC một lô sữa với 10°C.
  2. Đổi sang vai **NV cất hàng** và tìm phiếu đó.
- **Đúng khi:** Phiếu không có nút **Gợi ý & Cất hàng**.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_08`
- **Trạng thái:** Đạt.

#### FR-IN-09: Lọc vị trí hợp lệ

- **Yêu cầu:** Chỉ giữ ô đúng vùng nhiệt, đủ thể tích, đủ tải, không kề nhóm kỵ và không bị cách ly.
- **Biểu hiện trên web:** Danh sách gợi ý chỉ gồm ô đã qua bộ lọc. Nếu khu đang lệch nhiệt, các ô của khu đó cũng bị loại.
- **Cách thử:**
  1. Vai **NV cất hàng**, mở **Gợi ý & Cất hàng** cho lô cá hồi `ASN-…-103`.
- **Đúng khi:** Mọi ô đều thuộc khu A. Ô cách ly `A2-T2-02` không xuất hiện.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_09`
- **Trạng thái:** Đạt.

#### FR-IN-10: Xếp hạng theo trọng số

- **Yêu cầu:** Chấm điểm theo bốn tiêu chí: cân bằng tải, gần cửa, tầng phù hợp và cùng nhóm hàng. Quản lý cấu hình trọng số.
- **Biểu hiện trên web:** Mỗi gợi ý hiện điểm tổng và bốn điểm thành phần. Biểu mẫu trọng số nằm cuối màn **Nhập hàng**.
- **Cách thử:**
  1. Ghi lại thứ tự gợi ý của `ASN-…-103` rồi bấm **Hủy giữ chỗ 20p** trong chi tiết ô.
  2. Vai **Quản lý kho**, đổi trọng số thành 70 / 10 / 10 / 10 và bấm **Lưu trọng số**.
  3. Mở lại gợi ý.
- **Đúng khi:** Mặc định ô đầu là `A1-T2-01`. Sau khi đổi, ô đầu là `A2-T2-01`. Tổng khác 100 thì không lưu được.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_10`
- **Trạng thái:** Đạt.

#### FR-IN-11: Giữ chỗ 20 phút

- **Yêu cầu:** Giữ ô vừa gợi ý để người khác không được gợi ý trùng. Tự nhả sau 20 phút hoặc khi hủy.
- **Biểu hiện trên web:** Hộp gợi ý ghi giờ hết hạn giữ chỗ. Ô đổi trạng thái trên sơ đồ.
- **Cách thử:**
  1. Mở gợi ý cho `ASN-…-103`, ghi lại ô được giữ.
  2. Mở chi tiết ô đó trên sơ đồ và bấm **Hủy giữ chỗ 20p**.
- **Đúng khi:** Trước khi hủy, ô ở trạng thái giữ chỗ. Sau khi hủy hoặc đủ 20 phút, ô được nhả.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_11`
- **Trạng thái:** Đạt.

#### FR-IN-12: Quét ô để xác nhận cất

- **Yêu cầu:** Yêu cầu quét mã vị trí, chặn nếu sai vùng nhiệt hoặc khác ô gợi ý.
- **Biểu hiện trên web:** Ô quét và nút **Quét QR & Cất hàng (FR-IN-12)** trong hộp gợi ý.
- **Cách thử:**
  1. Ở hộp gợi ý của `ASN-…-103`, nhập `B1-T2-01`.
  2. Nhập một ô khu A khác ô được giữ.
  3. Nhập đúng ô được giữ.
- **Đúng khi:** Lần một báo sai vùng nhiệt. Lần hai báo sai vị trí gợi ý. Lần ba cất thành công.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_12`
- **Trạng thái:** Đạt.

#### FR-IN-13: Cảnh báo hết chỗ hoặc gần đầy

- **Yêu cầu:** Khi không còn ô phù hợp hoặc khu đầy từ 80%, chuyển cho quản lý quyết định.
- **Biểu hiện trên web:** Hộp gợi ý hiện cảnh báo và các nút **Giữ ở khu chờ**, **Từ chối nhận**, **Chuyển sang khu cùng vùng nhiệt** (khi có khu thay thế).
- **Cách thử:**
  1. Tạo ASN thịt bò 3.000 kg, đối chiếu đủ 3.000 kg và QC ở -20°C.
  2. Vai **Quản lý kho**, mở **Gợi ý & Cất hàng**.
- **Đúng khi:** Không có ô nào chứa nổi 3.000 kg, nên hộp báo hết chỗ và hiện nút quyết định. NV cất hàng chỉ thấy cảnh báo.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_IN_13`
- **Trạng thái:** Đạt.

#### NFR-IN-01: Gợi ý ô trong 3 giây

- **Yêu cầu:** Trả kết quả gợi ý trong 3 giây.
- **Biểu hiện trên web:** Danh sách ô hiện ngay sau khi bấm.
- **Cách thử:**
  1. Mở F12, tab **Network**.
  2. Mở gợi ý và xem thời gian của `/api/putaway/suggest`.
- **Đúng khi:** Dưới 3 giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_01`
- **Trạng thái:** Đạt trên máy thử. Bản Render miễn phí có thể mất khoảng một phút để thức dậy ở lần mở đầu.

#### NFR-IN-02: Phản hồi quét trong 2 giây

- **Yêu cầu:** Phản hồi mỗi lần quét trong 2 giây.
- **Biểu hiện trên web:** Thông báo hiện ngay sau khi nhập mã.
- **Cách thử:**
  1. Mở F12, tab **Network**.
  2. Quét một mã và xem `/api/asn/scan`.
- **Đúng khi:** Dưới 2 giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_02`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-IN-03: 10 nhân viên không trùng ô

- **Yêu cầu:** Ít nhất 10 nhân viên thao tác cùng lúc mà không được gợi ý trùng vị trí.
- **Biểu hiện trên web:** Mỗi người nhận một ô giữ chỗ khác nhau.
- **Cách thử:**
  1. Chuẩn bị hai lô đã đạt QC.
  2. Mở hai cửa sổ ẩn danh, mỗi cửa sổ mở gợi ý cho một lô.
- **Đúng khi:** Hai lô được giữ hai ô khác nhau. Kiểm thử tự động gửi 10 tài khoản cùng lúc và nhận 10 ô khác nhau.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_03`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-IN-04: Kiểm tra dữ liệu nhập

- **Yêu cầu:** Hạn dùng không ở quá khứ, số lượng lớn hơn 0, nhiệt độ trong khoảng hợp lý.
- **Biểu hiện trên web:** Lỗi hiện cạnh ô nhập và phiếu không được lưu.
- **Cách thử:**
  1. Tạo ASN với hạn dùng hôm qua.
  2. Tạo ASN với 0 kg.
  3. Ở hộp QC, nhập 51°C.
- **Đúng khi:** Cả ba lần đều bị chặn. Khoảng nhiệt độ nhập được là -50 đến 50°C.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_04`
- **Trạng thái:** Đạt.

#### NFR-IN-05: Phân quyền nhập hàng

- **Yêu cầu:** Chỉ NV QC ghi kết quả QC, chỉ Quản lý duyệt ngoại lệ.
- **Biểu hiện trên web:** Nút chỉ hiện với đúng vai trò. Máy chủ cũng từ chối yêu cầu sai quyền.
- **Cách thử:**
  1. Mở `ASN-…-102` bằng vai **Quản lý kho**.
  2. Mở lại bằng vai **NV QC**.
- **Đúng khi:** Chỉ NV QC thấy nút **Kiểm tra QC**.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_05`
- **Trạng thái:** Đạt.

#### NFR-IN-06: Gợi ý tuân thủ 100% ràng buộc

- **Yêu cầu:** Mọi gợi ý đúng vùng nhiệt, thể tích, tải trọng và lây nhiễm chéo.
- **Biểu hiện trên web:** Không có ô vi phạm trong danh sách.
- **Cách thử:**
  1. Chạy lệnh kiểm thử bên dưới.
- **Đúng khi:** Kiểm thử duyệt mọi SKU với bốn mức hàng và kiểm lại từng ô được gợi ý. Không ô nào vi phạm.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_IN_06`
- **Trạng thái:** Đạt.

## 2. Quản lý tồn kho

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| [FR-INV-01](#fr-inv-01-quản-lý-danh-mục-sku-và-lô) | Quản lý danh mục SKU và lô | Đạt |
| [FR-INV-02](#fr-inv-02-đặt-ngưỡng-tồn-an-toàn) | Đặt ngưỡng tồn an toàn | Đạt |
| [FR-INV-03](#fr-inv-03-tự-tính-hạn-dùng) | Tự tính hạn dùng | Đạt, có giới hạn |
| [FR-INV-04](#fr-inv-04-cập-nhật-tồn-ngay) | Cập nhật tồn ngay | Đạt |
| [FR-INV-05](#fr-inv-05-kiểm-kê-luân-phiên-abc) | Kiểm kê luân phiên ABC | Đạt, có giới hạn |
| [FR-INV-06](#fr-inv-06-cảnh-báo-đỏ-tồn-an-toàn) | Cảnh báo đỏ tồn an toàn | Đạt |
| [FR-INV-07](#fr-inv-07-chặn-quét-sai-lô-fefo) | Chặn quét sai lô FEFO | Đạt |
| [FR-INV-08](#fr-inv-08-cách-ly-vị-trí) | Cách ly vị trí | Đạt |
| [FR-INV-09](#fr-inv-09-luân-chuyển-nội-bộ) | Luân chuyển nội bộ | Đạt |
| [FR-INV-10](#fr-inv-10-duyệt-chênh-lệch-kiểm-kê) | Duyệt chênh lệch kiểm kê | Đạt |
| [FR-INV-11](#fr-inv-11-danh-sách-ô-lấp-đầy-thấp) | Danh sách ô lấp đầy thấp | Đạt |
| [FR-INV-12](#fr-inv-12-báo-cáo-tồn-kho-cũ) | Báo cáo tồn kho cũ | Đạt |
| [FR-INV-13](#fr-inv-13-tra-cứu-tồn) | Tra cứu tồn | Đạt |
| [FR-INV-14](#fr-inv-14-phiếu-hủy-hàng) | Phiếu hủy hàng | Đạt |
| [NFR-INV-01](#nfr-inv-01-tra-cứu-trong-2-giây) | Tra cứu trong 2 giây | Đạt trên máy thử |
| [NFR-INV-02](#nfr-inv-02-khóa-bản-ghi-tồn) | Khóa bản ghi tồn | Đạt, có giới hạn |
| [NFR-INV-03](#nfr-inv-03-nhật-ký-bất-biến) | Nhật ký bất biến | Đạt một phần |

#### FR-INV-01: Quản lý danh mục SKU và lô

- **Yêu cầu:** Thêm, sửa, vô hiệu hóa SKU và lô, không xóa vật lý.
- **Biểu hiện trên web:** **Tồn kho → Danh mục SKU & Lây nhiễm chéo** và nút **Sửa thông tin lô**.
- **Cách thử:**
  1. Vai **Quản lý kho**, bấm **Vô hiệu hóa** ở `SKU-TAO-08`.
  2. Sang **Nhập hàng**, thử tạo ASN cho SKU này.
- **Đúng khi:** SKU vẫn nằm trong danh mục nhưng không tạo được ASN mới. Bấm **Kích hoạt** thì dùng lại được.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_01`
- **Trạng thái:** Đạt.

#### FR-INV-02: Đặt ngưỡng tồn an toàn

- **Yêu cầu:** Lưu ngưỡng Safety Stock riêng cho từng SKU.
- **Biểu hiện trên web:** Ô tồn kho an toàn trong biểu mẫu SKU.
- **Cách thử:**
  1. Nhập mã `SKU-BO-01`, biểu mẫu tự điền số đang lưu.
  2. Đổi tồn an toàn thành 1.100 và lưu.
- **Đúng khi:** Bảng danh mục hiện 1.100 kg. Nhập 0 thì bị chặn.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_02`
- **Trạng thái:** Đạt.

#### FR-INV-03: Tự tính hạn dùng

- **Yêu cầu:** Lúc 00:00 hoặc khi bấm chạy ngay, chuyển lô sang Cận Date hay Hết hạn theo ngưỡng của SKU.
- **Biểu hiện trên web:** Nhãn trạng thái trong bảng tồn. Nút **Chạy quét Hạn dùng ngay (FR-INV-03)**.
- **Cách thử:**
  1. Bấm **Sửa thông tin lô** ở lô cá hồi `LOT-…-03`, đổi hạn dùng thành 7 ngày nữa.
  2. Bấm nút quét.
- **Đúng khi:** Lô chuyển sang cận hạn. Với hạn còn 8 ngày thì vẫn bình thường.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_03`
- **Trạng thái:** Đạt, có giới hạn. Lịch 00:00 chỉ chạy khi máy chủ đang thức.

#### FR-INV-04: Cập nhật tồn ngay

- **Yêu cầu:** Cộng hoặc trừ tồn và cập nhật ô kệ ngay sau giao dịch nhập/xuất.
- **Biểu hiện trên web:** Số kg của ô trên sơ đồ và trong bảng tồn thay đổi.
- **Cách thử:**
  1. Ghi lại số kg của ô sắp cất.
  2. Cất lô `ASN-…-103` vào ô đó theo FR-IN-12.
- **Đúng khi:** Ô tăng đúng 500 kg.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_04`
- **Trạng thái:** Đạt.

#### FR-INV-05: Kiểm kê luân phiên ABC

- **Yêu cầu:** Đầu mỗi ca tự lấy danh sách cần đếm theo phân loại ABC dựa trên tần suất xuất, hoặc khi bấm tạo ngay.
- **Biểu hiện trên web:** **Tồn kho → Kiểm kê ABC & Điều chỉnh**, nút **Tạo danh sách kiểm kê ABC ngay**. Nhóm A là SKU xuất từ 30 lần/tháng, B từ 10, C dưới 10. Chu kỳ đếm là 1, 3 và 7 ngày.
- **Cách thử:**
  1. Vai **NV kiểm kê**, bấm **Tạo danh sách kiểm kê ABC ngay**.
  2. Vai **Quản lý kho**, đổi tần suất xuất của một SKU thành 9 rồi lưu.
- **Đúng khi:** Danh sách mới ưu tiên nhóm A khi chưa lô nào được đếm. SKU vừa sửa chuyển sang nhóm C.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_05`
- **Trạng thái:** Đạt, có giới hạn. Ca 06:00, 14:00, 22:00 chỉ chạy khi máy chủ đang thức. Tần suất xuất cộng thêm 1 sau mỗi đơn đã xuất, chưa tự giảm theo tháng.

#### FR-INV-06: Cảnh báo đỏ tồn an toàn

- **Yêu cầu:** Cảnh báo đỏ khi tồn của SKU bằng hoặc thấp hơn ngưỡng.
- **Biểu hiện trên web:** Dòng SKU nền đỏ, khung cảnh báo ở màn Tồn kho và mục **Cảnh báo & Tải**.
- **Cách thử:**
  1. Đặt tồn an toàn của `SKU-CA-10` bằng 1.450 kg.
  2. Đổi thành 1.449 kg.
- **Đúng khi:** Ở 1.450 có cảnh báo vì bằng ngưỡng. Ở 1.449 hết cảnh báo.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_06`
- **Trạng thái:** Đạt.

#### FR-INV-07: Chặn quét sai lô FEFO

- **Yêu cầu:** Phát âm thanh, báo lỗi và chặn khi quét lô khác lô FEFO đề xuất.
- **Biểu hiện trên web:** Thông báo đỏ **SAI LÔ FEFO** và tiếng bíp.
- **Cách thử:**
  1. Vai **NV xuất kho**, tạo đơn 10 kg thịt bò.
  2. Bấm **Quét lấy hàng FEFO**, nhập lô `LOT-…-01`.
- **Đúng khi:** Hệ thống yêu cầu `LOT-…-04`. Dòng hàng chưa được xác nhận.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_07`
- **Trạng thái:** Đạt. Trình duyệt chỉ phát tiếng sau khi người dùng đã bấm vào trang.

#### FR-INV-08: Cách ly vị trí

- **Yêu cầu:** Khóa ô khi có sự cố: chặn cất mới và lấy FEFO, vẫn cho chuyển đi hoặc lập phiếu hủy.
- **Biểu hiện trên web:** Nút **Khóa Cách ly vị trí (FR-INV-08)** trong chi tiết ô. Ô hiện màu tím.
- **Cách thử:**
  1. Vai **Quản lý kho**, khóa ô `A1-T2-01`.
  2. Tạo đơn 10 kg thịt bò.
- **Đúng khi:** Đơn lấy `LOT-…-01` thay cho `LOT-…-04` đang bị khóa. Chi tiết ô vẫn có nút chuyển hàng và lập phiếu hủy.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_08`
- **Trạng thái:** Đạt.

#### FR-INV-09: Luân chuyển nội bộ

- **Yêu cầu:** Quản lý lập lệnh tới kệ hợp lệ. Nhân viên quét xác nhận thì kệ cũ trừ, kệ mới cộng.
- **Biểu hiện trên web:** Nút **Lập lệnh luân chuyển** trong chi tiết ô. Lệnh chờ nằm ở **Luân chuyển & Tiêu hủy** và trên `/mobile/staff`.
- **Cách thử:**
  1. Vai **Quản lý kho**, chuyển `LOT-…-04` sang `A2-T2-01`.
  2. Mở **Luân chuyển & Tiêu hủy**, bấm **Xác nhận chuyển**.
  3. Nhập `A1-T2-01`, rồi nhập `A2-T2-01`.
- **Đúng khi:** Tồn chỉ đổi sau khi nhập đúng cả hai mã. Ô cũ về 0, ô mới có 1.100 kg.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_09`
- **Trạng thái:** Đạt.

#### FR-INV-10: Duyệt chênh lệch kiểm kê

- **Yêu cầu:** Quét vị trí, nhập số đếm. Nếu lệch thì sinh phiếu chờ duyệt, tồn chỉ đổi khi Quản lý duyệt.
- **Biểu hiện trên web:** Mỗi nhiệm vụ có ô mã vị trí, ô số đếm, ô lý do và nút **Gửi đếm**.
- **Cách thử:**
  1. Vai **NV kiểm kê**, nhập đúng mã ô và số đếm lệch khoảng 1%, bấm **Gửi đếm**.
  2. Kiểm tra tồn của lô.
  3. Vai **Quản lý kho**, bấm **Duyệt**.
- **Đúng khi:** Tồn chỉ đổi sau khi duyệt. Nhập sai mã ô bị chặn. Lệch trên 10% phải có lý do.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_10`
- **Trạng thái:** Đạt.

#### FR-INV-11: Danh sách ô lấp đầy thấp

- **Yêu cầu:** Liệt kê vị trí dưới 30% để quản lý dồn hàng.
- **Biểu hiện trên web:** Khung ô lấp đầy thấp ở **Cảnh báo & Tải**. Nếu có ô nhận hợp lệ, hiện thêm nút **Lập lệnh dồn hàng**.
- **Cách thử:**
  1. Vai **Quản lý kho**, mở **Cảnh báo & Tải**.
- **Đúng khi:** Dữ liệu gốc có ô `C2-T2-02` ở 22%, chưa có ô cùng điều kiện để dồn.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_11`
- **Trạng thái:** Đạt. Ô đang cách ly không nằm trong danh sách vì không được điều chuyển thông thường.

#### FR-INV-12: Báo cáo tồn kho cũ

- **Yêu cầu:** Xuất Excel các lô lưu quá số ngày cấu hình, mặc định 90.
- **Biểu hiện trên web:** Khung **Báo cáo Tồn kho Cũ (Aging Report)** có ô số ngày.
- **Cách thử:**
  1. Mở **Báo cáo & Cài đặt**, để 90 ngày, bấm **Xuất Excel (.xlsx)**.
- **Đúng khi:** Tệp có `LOT-…-01` và `LOT-…-16`. Lô đúng 90 ngày chưa tính là vượt.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_12`
- **Trạng thái:** Đạt.

#### FR-INV-13: Tra cứu tồn

- **Yêu cầu:** Tra theo SKU hoặc lô, hiện vị trí, số lượng, hạn dùng và trạng thái.
- **Biểu hiện trên web:** Ô tìm ở **Tồn kho → Tra cứu Tồn & Hạn dùng**.
- **Cách thử:**
  1. Nhập `SKU-BO-01`.
- **Đúng khi:** Hiện hai lô thịt bò với đủ vị trí, khối lượng, hạn dùng và trạng thái.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_13`
- **Trạng thái:** Đạt.

#### FR-INV-14: Phiếu hủy hàng

- **Yêu cầu:** Tự lập và xuất phiếu hủy cho lô hết hạn, hư hỏng hoặc cách ly sau khi quản lý xác nhận.
- **Biểu hiện trên web:** Lần quét hạn dùng tự lập một phiếu chờ cho mỗi lô hết hạn. Phiếu nằm ở **Luân chuyển & Tiêu hủy**.
- **Cách thử:**
  1. Vai **Quản lý kho**, mở phiếu của `LOT-…-10` đang chờ.
  2. Bấm **Duyệt hủy**, rồi **Xuất PDF Biên bản hủy**.
- **Đúng khi:** Trước khi duyệt, tồn vẫn là 850 kg. Sau khi duyệt, lô về 0 và ô được giải phóng.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_INV_14`
- **Trạng thái:** Đạt. Lô cách ly chưa hết hạn vẫn do quản lý chủ động lập phiếu.

#### NFR-INV-01: Tra cứu trong 2 giây

- **Yêu cầu:** Trả toàn bộ kết quả trong tối đa 2 giây.
- **Biểu hiện trên web:** Kết quả hiện ngay khi gõ.
- **Cách thử:**
  1. Mở F12, tab **Network**.
  2. Tìm một SKU và xem `/api/inventory/search`.
- **Đúng khi:** Dưới 2 giây. Kiểm thử tự động tìm trên 1.016 lô.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_INV_01`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-INV-02: Khóa bản ghi tồn

- **Yêu cầu:** Khóa bản ghi khi đang cập nhật để không âm kho.
- **Biểu hiện trên web:** Hai thao tác cùng trừ một lô được xử lý lần lượt.
- **Cách thử:**
  1. Chạy lệnh kiểm thử bên dưới.
- **Đúng khi:** 20 luồng cùng trừ 100 kg từ lô 1.250 kg: đúng 12 luồng thành công, còn 50 kg.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_INV_02`
- **Trạng thái:** Đạt, có giới hạn. Dùng một khóa chung trong bộ nhớ, chặt hơn khóa từng dòng. Chỉ đúng khi chạy một tiến trình máy chủ.

#### NFR-INV-03: Nhật ký bất biến

- **Yêu cầu:** Lưu lịch sử bất biến cho 100% giao dịch đổi tồn, kèm mã nhân viên và thời gian.
- **Biểu hiện trên web:** Bảng nhật ký ở **Báo cáo & Truy vết**. Không có nút hay API sửa, xóa.
- **Cách thử:**
  1. Làm một giao dịch nhập hoặc xuất.
  2. Tìm mã lô ở **Truy vết**.
  3. Chạy lệnh kiểm thử bên dưới.
- **Đúng khi:** Có dòng ghi mã nhân viên và giờ. Mỗi dòng nối với dòng trước bằng mã băm, nên sửa hoặc xóa một dòng sẽ bị phát hiện.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_INV_03`
- **Trạng thái:** Đạt một phần. Nhật ký nằm trong RAM và **mất khi máy chủ khởi động lại**. Cần cơ sở dữ liệu để đạt đủ yêu cầu lưu trữ.

## 3. Quản lý xuất hàng

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| [FR-OUT-01](#fr-out-01-tạo-phiếu-xuất) | Tạo phiếu xuất | Đạt |
| [FR-OUT-02](#fr-out-02-đề-xuất-lô-theo-fefo) | Đề xuất lô theo FEFO | Đạt |
| [FR-OUT-03](#fr-out-03-gom-wave) | Gom Wave | Đạt |
| [FR-OUT-04](#fr-out-04-danh-sách-lấy-hàng) | Danh sách lấy hàng | Đạt |
| [FR-OUT-05](#fr-out-05-quét-xác-nhận-lấy-hàng) | Quét xác nhận lấy hàng | Đạt, có giới hạn |
| [FR-OUT-06](#fr-out-06-tem-vận-chuyển) | Tem vận chuyển | Đạt |
| [FR-OUT-07](#fr-out-07-biên-bản-bàn-giao) | Biên bản bàn giao | Đạt, có giới hạn |
| [FR-OUT-08](#fr-out-08-thông-báo-cho-khách) | Thông báo cho khách | Đạt |
| [FR-OUT-09](#fr-out-09-xác-nhận-đã-xuất-kho) | Xác nhận đã xuất kho | Đạt |
| [NFR-OUT-01](#nfr-out-01-phản-hồi-lấy-hàng-dưới-2-giây) | Phản hồi lấy hàng dưới 2 giây | Đạt trên máy thử |
| [NFR-OUT-02](#nfr-out-02-nút-48-px-và-tối-đa-3-lần-chạm) | Nút 48 px và tối đa 3 lần chạm | Đạt |
| [NFR-OUT-03](#nfr-out-03-quyền-chốt-xuất-kho) | Quyền chốt xuất kho | Đạt |

#### FR-OUT-01: Tạo phiếu xuất

- **Yêu cầu:** Tạo phiếu xuất từ yêu cầu của khách.
- **Biểu hiện trên web:** Biểu mẫu **Tạo Phiếu xuất kho** ở màn **Xuất hàng**.
- **Cách thử:**
  1. Vai **NV xuất kho**, nhập khách hàng, chọn thịt bò, 10 kg.
  2. Bấm **Tạo đơn & Gán FEFO**.
- **Đúng khi:** Đơn mới có mã `SO-…`. Đặt 99.999 kg thì báo thiếu hàng và không tạo đơn.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_01`
- **Trạng thái:** Đạt.

#### FR-OUT-02: Đề xuất lô theo FEFO

- **Yêu cầu:** Tự chọn lô hạn ngắn nhất khi tạo đơn.
- **Biểu hiện trên web:** Cột lô FEFO ghi ô, lô, số kg và hạn dùng.
- **Cách thử:**
  1. Tạo đơn 1.200 kg thịt bò trên dữ liệu gốc.
- **Đúng khi:** Lấy 1.100 kg từ `LOT-…-04` trước, rồi 100 kg từ `LOT-…-01`.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_02`
- **Trạng thái:** Đạt.

#### FR-OUT-03: Gom Wave

- **Yêu cầu:** Gom các đơn cùng SKU hoặc cùng khu lấy hàng.
- **Biểu hiện trên web:** Ô chọn **Theo mặt hàng** hoặc **Theo khu lấy hàng** cạnh nút gom đơn.
- **Cách thử:**
  1. Tích `SO-…-01` và `SO-…-03` (thịt bò và cá hồi).
  2. Chọn **Theo mặt hàng** và gom.
  3. Chọn **Theo khu lấy hàng** và gom lại.
- **Đúng khi:** Theo mặt hàng bị từ chối vì khác SKU. Theo khu thành công vì cả hai lấy ở khu A.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_03`
- **Trạng thái:** Đạt.

#### FR-OUT-04: Danh sách lấy hàng

- **Yêu cầu:** Chỉ rõ kệ và tầng cần đến.
- **Biểu hiện trên web:** Mỗi dòng ghi khu, dãy, tầng, ô, lô và số kg.
- **Cách thử:**
  1. Mở **Quét lấy hàng FEFO** ở một đơn thịt bò.
- **Đúng khi:** Hiện Khu A, Dãy 1, Tầng 2, Ô `A1-T2-01`.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_04`
- **Trạng thái:** Đạt.

#### FR-OUT-05: Quét xác nhận lấy hàng

- **Yêu cầu:** Quét mã trên kiện để xác nhận lấy đúng.
- **Biểu hiện trên web:** Ô quét và nút **Xác nhận Lấy hàng**.
- **Cách thử:**
  1. Ở đơn thịt bò, nhập `LOT-…-04` và xác nhận.
- **Đúng khi:** Dòng chuyển sang đã lấy. Xong mọi dòng thì đơn sang bước đóng gói.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_05`
- **Trạng thái:** Đạt, có giới hạn. Nhận mã qua ô nhập, kể cả máy quét gửi phím. Bước này chưa có nút camera.

#### FR-OUT-06: Tem vận chuyển

- **Yêu cầu:** Sinh mã QR và xuất tem PDF sau khi đóng gói.
- **Biểu hiện trên web:** Nút **Đóng gói & Sinh QR (FR-OUT-06)**, sau đó **In Tem PDF**.
- **Cách thử:**
  1. Đóng gói một đơn đã lấy.
  2. Bấm **In Tem PDF**.
- **Đúng khi:** Đơn có mã `AWB-…`, tem PDF tải về được.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_06`
- **Trạng thái:** Đạt. Chưa in thử bằng máy in tem.

#### FR-OUT-07: Biên bản bàn giao

- **Yêu cầu:** Cung cấp biên bản để tài xế đối chiếu số lượng và ký nhận.
- **Biểu hiện trên web:** Nút **Bàn giao Tài xế (FR-OUT-07)** và **Tải biên bản bàn giao**.
- **Cách thử:**
  1. Với đơn 10 kg, nhập thực giao 6 kg rồi 11 kg.
  2. Nhập 10 kg, ký và lưu.
- **Đúng khi:** 6 và 11 kg không mở bước ký. Đúng 10 kg mới ký được và tải được biên bản.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_07`
- **Trạng thái:** Đạt, có giới hạn. Chữ ký là tên do tài xế nhập, không phải chữ ký số.

#### FR-OUT-08: Thông báo cho khách

- **Yêu cầu:** Tự gửi thông báo “Đã xuất kho” (email, SMS giả lập).
- **Biểu hiện trên web:** Khung **Lịch sử Thông báo Khách hàng** ở màn **Xuất hàng**.
- **Cách thử:**
  1. Hoàn tất một đơn theo FR-OUT-09.
  2. Xem khung lịch sử thông báo.
- **Đúng khi:** Có đúng một thông báo cho đơn đó.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_08`
- **Trạng thái:** Đạt. Thông báo là giả lập như đặc tả cho phép, không gửi ra ngoài.

#### FR-OUT-09: Xác nhận đã xuất kho

- **Yêu cầu:** Xác nhận sau khi bàn giao và in biên bản, rồi cập nhật tồn.
- **Biểu hiện trên web:** Nút **Xác nhận đã in biên bản**, sau đó **Xác nhận Đã xuất kho (FR-OUT-09)**.
- **Cách thử:**
  1. Ký bàn giao một đơn 10 kg thịt bò và xem tồn.
  2. Xác nhận đã in, rồi xác nhận xuất kho.
- **Đúng khi:** Tồn chỉ giảm 10 kg ở bước cuối. Chưa xác nhận in thì không chốt được.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_OUT_09`
- **Trạng thái:** Đạt.

#### NFR-OUT-01: Phản hồi lấy hàng dưới 2 giây

- **Yêu cầu:** Xử lý quét xác nhận lấy hàng dưới 2 giây.
- **Biểu hiện trên web:** Kết quả hiện ngay sau khi quét.
- **Cách thử:**
  1. Mở F12, tab **Network**.
  2. Quét một lô và xem `/api/order/pick`.
- **Đúng khi:** Dưới 2 giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_OUT_01`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-OUT-02: Nút 48 px và tối đa 3 lần chạm

- **Yêu cầu:** Nút tối thiểu 48 px, mỗi dòng xác nhận trong tối đa 3 lần chạm.
- **Biểu hiện trên web:** Nút **Quét Lấy** ở `/mobile/staff`, mục **Lấy FEFO**.
- **Cách thử:**
  1. Mở `/mobile/staff` bằng vai **NV lấy hàng**.
  2. Bấm **Quét Lấy**, nhập mã lô và bấm OK.
- **Đúng khi:** Hai lần chạm cho một dòng, không tính thao tác gõ mã. Nút cao ít nhất 48 px.
- **Tự động:** `node tests/test_fr_nfr_ui.cjs`
- **Trạng thái:** Đạt. Đo bằng trình duyệt giả lập điện thoại.

#### NFR-OUT-03: Quyền chốt xuất kho

- **Yêu cầu:** Chỉ NV xuất kho hoặc Quản lý được chốt “Đã xuất kho”.
- **Biểu hiện trên web:** Nút chỉ hiện với hai vai trò này. Máy chủ từ chối các vai trò khác.
- **Cách thử:**
  1. Mở đơn đã in biên bản bằng vai **Quản trị viên**.
  2. Mở lại bằng vai **NV xuất kho**.
- **Đúng khi:** Quản trị viên không có nút chốt. NV xuất kho có.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_OUT_03`
- **Trạng thái:** Đạt.

## 4. Quản trị và phân tích

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| [FR-MIS-01](#fr-mis-01-heatmap-mức-đầy) | Heatmap mức đầy | Đạt |
| [FR-MIS-02](#fr-mis-02-dashboard-tổng-quan) | Dashboard tổng quan | Đạt |
| [FR-MIS-03](#fr-mis-03-thuộc-tính-hàng-và-nhóm-kỵ-nhau) | Thuộc tính hàng và nhóm kỵ nhau | Đạt |
| [FR-MIS-04](#fr-mis-04-gán-vai-trò) | Gán vai trò | Đạt |
| [FR-MIS-05](#fr-mis-05-truy-vết-thao-tác) | Truy vết thao tác | Đạt, có giới hạn |
| [FR-MIS-06](#fr-mis-06-khóa-tài-khoản-khẩn-cấp) | Khóa tài khoản khẩn cấp | Đạt |
| [FR-MIS-07](#fr-mis-07-sức-chứa-ô-kệ) | Sức chứa ô kệ | Đạt |
| [FR-MIS-08](#fr-mis-08-dải-nhiệt-chuẩn) | Dải nhiệt chuẩn | Đạt |
| [FR-MIS-09](#fr-mis-09-giả-lập-nhiệt-độ) | Giả lập nhiệt độ | Đạt |
| [FR-MIS-10](#fr-mis-10-báo-cáo-kiểm-kê) | Báo cáo kiểm kê | Đạt |
| [FR-MIS-11](#fr-mis-11-cảnh-báo-quá-tải-khu) | Cảnh báo quá tải khu | Đạt |
| [FR-MIS-12](#fr-mis-12-biểu-đồ-lô-hủy-theo-tháng) | Biểu đồ lô hủy theo tháng | Đạt, có giới hạn |
| [FR-MIS-13](#fr-mis-13-xuất-pdf-và-excel) | Xuất PDF và Excel | Đạt |
| [FR-MIS-14](#fr-mis-14-chỉ-số-điểm-nghẽn) | Chỉ số điểm nghẽn | Đạt |
| [FR-MIS-15](#fr-mis-15-phân-loại-điểm-nghẽn) | Phân loại điểm nghẽn | Đạt |
| [FR-MIS-16](#fr-mis-16-khai-báo-cấu-trúc-kho) | Khai báo cấu trúc kho | Đạt |
| [FR-MIS-17](#fr-mis-17-đăng-nhập-và-vai-trò) | Đăng nhập và vai trò | Đạt |
| [NFR-MIS-01](#nfr-mis-01-dấu-thời-gian-và-khóa-pdf) | Dấu thời gian và khóa PDF | Đạt, có giới hạn |
| [NFR-MIS-02](#nfr-mis-02-dashboard-dưới-3-giây) | Dashboard dưới 3 giây | Đạt trên máy thử |
| [NFR-MIS-03](#nfr-mis-03-xuất-excel-dưới-10-giây) | Xuất Excel dưới 10 giây | Đạt trên máy thử |
| [NFR-MIS-04](#nfr-mis-04-tự-đăng-xuất) | Tự đăng xuất | Đạt |
| [NFR-MIS-05](#nfr-mis-05-50-yêu-cầu-đồng-thời) | 50 yêu cầu đồng thời | Đạt trên máy thử |
| [NFR-MIS-06](#nfr-mis-06-quyền-cấu-hình-cốt-lõi) | Quyền cấu hình cốt lõi | Đạt |
| [NFR-MIS-07](#nfr-mis-07-heatmap-cập-nhật-trong-5-giây) | Heatmap cập nhật trong 5 giây | Đạt trên máy thử |
| [NFR-MIS-08](#nfr-mis-08-băm-mật-khẩu) | Băm mật khẩu | Đạt |
| [NFR-MIS-09](#nfr-mis-09-lưu-tạm-khi-mất-mạng) | Lưu tạm khi mất mạng | Đạt, có giới hạn |

#### FR-MIS-01: Heatmap mức đầy

- **Yêu cầu:** Hiện mức đầy từng ô và khu theo giá trị lớn hơn giữa thể tích và tải trọng, màu chuyển sang đỏ khi đầy.
- **Biểu hiện trên web:** Sơ đồ nhiệt ở **Tổng quan**.
- **Cách thử:**
  1. Bấm ô `A1-T1-01`.
- **Đúng khi:** Tải trọng 76%, thể tích 76,7%, mức đầy là 76,7%. Ô `A1-T2-02` ở 91,2% có màu đỏ.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_01`
- **Trạng thái:** Đạt.

#### FR-MIS-02: Dashboard tổng quan

- **Yêu cầu:** Tổng hợp tồn kho, mức đầy theo khu, cảnh báo và điểm nghẽn.
- **Biểu hiện trên web:** Màn **Tổng quan** và **Cảnh báo & Tải**.
- **Cách thử:**
  1. Vào vai **Ban Giám đốc**.
- **Đúng khi:** Thấy 21.530 kg tồn, ba khu và số cảnh báo.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_02`
- **Trạng thái:** Đạt.

#### FR-MIS-03: Thuộc tính hàng và nhóm kỵ nhau

- **Yêu cầu:** Gắn nhiệt độ, hạn dùng, ngưỡng cận hạn, nhóm hàng và nhóm không được xếp cạnh.
- **Biểu hiện trên web:** Biểu mẫu SKU ở **Danh mục SKU & Lây nhiễm chéo**.
- **Cách thử:**
  1. Nhập `SKU-BO-01`, tích thêm **Thủy hải sản sống** và lưu.
  2. Xem cột nhóm và xung đột.
- **Đúng khi:** Thịt sống và thủy hải sản sống cấm cạnh nhau theo cả hai chiều. Ô chứa tôm không còn được gợi ý cho thịt bò.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_03`
- **Trạng thái:** Đạt. Danh sách kỵ nhau áp dụng cho cả nhóm hàng, không riêng một SKU.

#### FR-MIS-04: Gán vai trò

- **Yêu cầu:** Quản trị viên và Quản lý gán vai trò cho tài khoản.
- **Biểu hiện trên web:** **Hồ sơ → Phân quyền** cho cả hai vai trò. Quản trị viên còn có bảng tài khoản ở **Cấu hình khu & Tài khoản RBAC**.
- **Cách thử:**
  1. Vai **Quản trị viên**, tạo tài khoản với mật khẩu từ 6 ký tự.
  2. Đổi vai trò của tài khoản đó.
  3. Đăng nhập bằng tài khoản mới.
- **Đúng khi:** Tài khoản mới đăng nhập được và thấy menu của vai trò mới. Quản lý không gán được vai trò Quản trị viên.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_04`
- **Trạng thái:** Đạt. Quyền đi theo vai trò, không chọn lẻ từng quyền.

#### FR-MIS-05: Truy vết thao tác

- **Yêu cầu:** Lưu thao tác kèm mã nhân viên và thời gian, tra theo mã lô hoặc pallet.
- **Biểu hiện trên web:** Khung **Nhật ký thao tác và truy vết** ở **Báo cáo & Truy vết**.
- **Cách thử:**
  1. Nhập, QC và cất một lô.
  2. Tìm mã lô đó và bấm **Truy vết**.
- **Đúng khi:** Thấy đủ người nhận, người QC và người cất, kèm giờ.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_05`
- **Trạng thái:** Đạt, có giới hạn. Pallet dùng chung mã với lô. Nhật ký mất khi máy chủ khởi động lại.

#### FR-MIS-06: Khóa tài khoản khẩn cấp

- **Yêu cầu:** Khóa tài khoản và buộc đăng xuất mọi phiên.
- **Biểu hiện trên web:** Nút **Khóa & Đăng xuất** trong bảng tài khoản.
- **Cách thử:**
  1. Mở hai cửa sổ bằng tài khoản **NV lấy hàng**.
  2. Từ cửa sổ thứ ba, Quản trị viên khóa tài khoản đó.
- **Đúng khi:** Cả hai cửa sổ bị đưa về màn đăng nhập và không vào lại được.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_06`
- **Trạng thái:** Đạt.

#### FR-MIS-07: Sức chứa ô kệ

- **Yêu cầu:** Đặt khối lượng và thể tích tối đa cho từng ô.
- **Biểu hiện trên web:** Khung **Cấu hình Sức chứa Ô kệ**, nút **Cập nhật sức chứa**.
- **Cách thử:**
  1. Chọn `A1-T1-01`, đổi thành 2.600 kg và lưu.
  2. Thử đổi thành 100 kg.
- **Đúng khi:** Lần một lưu được. Lần hai bị chặn vì ô đang chứa 1.900 kg.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_07`
- **Trạng thái:** Đạt.

#### FR-MIS-08: Dải nhiệt chuẩn

- **Yêu cầu:** Đặt dải nhiệt tiêu chuẩn cho từng khu.
- **Biểu hiện trên web:** Nút **Lưu dải chuẩn** ở cùng màn cấu hình.
- **Cách thử:**
  1. Chọn khu B, đặt 0 đến 4,5°C và lưu.
  2. Thử đặt hai đầu bằng nhau.
- **Đúng khi:** Lần một lưu được. Lần hai bị chặn.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_08`
- **Trạng thái:** Đạt.

#### FR-MIS-09: Giả lập nhiệt độ

- **Yêu cầu:** Giả lập nhiệt độ theo chu kỳ, cho Quản trị viên chỉnh và ghi nhận bất thường.
- **Biểu hiện trên web:** Nút **Khu B quá nhiệt (+5.8°C)** ở Tổng quan và **Áp dụng Nhiệt Demo** ở màn cấu hình. Chu kỳ là 5 phút.
- **Cách thử:**
  1. Vai **Quản trị viên**, bấm **Khu B quá nhiệt (+5.8°C)**.
  2. Bấm **Đưa Khu B về chuẩn (+2.0°C)**.
- **Đúng khi:** Khu B báo lệch nhiệt, có cảnh báo và không nhận hàng mới. Sau đó trở lại bình thường.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_09`
- **Trạng thái:** Đạt. Nhiệt độ là số giả lập như đặc tả, không có cảm biến thật.

#### FR-MIS-10: Báo cáo kiểm kê

- **Yêu cầu:** Xuất báo cáo kiểm kê và chênh lệch thực tế.
- **Biểu hiện trên web:** Khung **Báo cáo Kiểm kê Luân phiên & Chênh lệch**.
- **Cách thử:**
  1. Gửi một số đếm lệch theo FR-INV-10.
  2. Vai **Kế toán kho**, xuất Excel.
- **Đúng khi:** Dòng của phiếu có số hệ thống, số đếm và chênh lệch.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_10`
- **Trạng thái:** Đạt.

#### FR-MIS-11: Cảnh báo quá tải khu

- **Yêu cầu:** Khu đầy từ 80% thì đổi màu trên sơ đồ và báo quản lý.
- **Biểu hiện trên web:** Cảnh báo quá tải ở **Cảnh báo & Tải** và màu của khu.
- **Cách thử:**
  1. Vai **Quản trị viên**, thêm khu D dải 0 đến 4°C và một ô D dãy 1, tầng 1, cột 1, sức chứa 500 kg và 3 m³.
  2. Vai **Quản lý kho**, chuyển 450 kg từ `LOT-…-09` sang `D1-T1-01` theo FR-INV-09.
- **Đúng khi:** Khu D đạt 90% và có cảnh báo quá tải.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_11`
- **Trạng thái:** Đạt.

#### FR-MIS-12: Biểu đồ lô hủy theo tháng

- **Yêu cầu:** Đếm lô hủy do quá hạn hoặc hư hỏng nhiệt độ theo tháng.
- **Biểu hiện trên web:** **Biểu đồ Lô hủy theo tháng (FR-MIS-12)** ở **Báo cáo & Truy vết**.
- **Cách thử:**
  1. Duyệt phiếu hủy `LOT-…-10` theo FR-INV-14.
  2. Mở biểu đồ.
- **Đúng khi:** Cột tháng hiện tại tăng từ 0 lên 1 ở phần quá hạn.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_12`
- **Trạng thái:** Đạt, có giới hạn. Bốn tháng trước là số mẫu. Phiếu hủy vì hỏng bao bì không tính vào hai nhóm này.

#### FR-MIS-13: Xuất PDF và Excel

- **Yêu cầu:** Xuất báo cáo dạng PDF hoặc Excel.
- **Biểu hiện trên web:** Các nút **Xuất Excel** và **Xuất PDF (Khóa)**.
- **Cách thử:**
  1. Xuất báo cáo tổng hợp ở cả hai dạng.
- **Đúng khi:** Hai tệp mở được và có cùng số liệu.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_13`
- **Trạng thái:** Đạt.

#### FR-MIS-14: Chỉ số điểm nghẽn

- **Yêu cầu:** Tính mức đầy, thời gian cất và lấy trung bình, số lần lệch nhiệt theo khu. Thời gian nhận tính toàn kho.
- **Biểu hiện trên web:** Khung **Phân tích 3 Nhóm Điểm nghẽn Vận hành** ở **Cảnh báo & Tải**.
- **Cách thử:**
  1. Nhận, QC, cất và lấy một lô.
  2. Mở khung phân tích.
- **Đúng khi:** Các dòng “Chưa có mẫu” đổi thành số giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_14`
- **Trạng thái:** Đạt.

#### FR-MIS-15: Phân loại điểm nghẽn

- **Yêu cầu:** Chia ba loại: quá tải sức chứa, ùn tắc vận hành và bất thường nhiệt độ.
- **Biểu hiện trên web:** Nhãn loại điểm nghẽn trên từng khu.
- **Cách thử:**
  1. Làm khu B quá nhiệt theo FR-MIS-09.
  2. Làm khu D quá tải theo FR-MIS-11.
  3. Mở quét lấy hàng, chờ hơn 3 phút rồi quét đúng lô.
- **Đúng khi:** Khu B báo bất thường nhiệt độ, khu D báo quá tải, khu vừa lấy hàng báo ùn tắc.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_15`
- **Trạng thái:** Đạt. Ngưỡng ùn tắc là trung bình trên 180 giây.

#### FR-MIS-16: Khai báo cấu trúc kho

- **Yêu cầu:** Khai báo khu, dãy, tầng, vị trí, quan hệ liền kề và sinh QR.
- **Biểu hiện trên web:** Nút **Thêm khu vực** và **+ Thêm ô kệ & Sinh QR**.
- **Cách thử:**
  1. Thêm khu D, rồi thêm hai ô cột 1 và cột 2 cùng dãy, cùng tầng.
  2. Mở chi tiết ô thứ hai.
- **Đúng khi:** Ô có mã QR và mục **Ô liền kề** ghi ô thứ nhất.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_16`
- **Trạng thái:** Đạt.

#### FR-MIS-17: Đăng nhập và vai trò

- **Yêu cầu:** Đăng nhập bằng tài khoản, mật khẩu và xác định vai trò.
- **Biểu hiện trên web:** Màn đăng nhập. Menu thay đổi theo vai trò.
- **Cách thử:**
  1. Nhập đúng tài khoản với mật khẩu sai.
  2. Đăng nhập đúng.
- **Đúng khi:** Mật khẩu sai bị từ chối. Đăng nhập đúng thì hiện tên vai trò ở góc dưới bên trái.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k test_FR_MIS_17`
- **Trạng thái:** Đạt. Nút vai trò một chạm chỉ dùng cho bản demo.

#### NFR-MIS-01: Dấu thời gian và khóa PDF

- **Yêu cầu:** Báo cáo có dấu thời gian, ghi người xuất vào nhật ký, PDF khóa chỉnh sửa.
- **Biểu hiện trên web:** Đầu báo cáo ghi giờ xuất và người xuất.
- **Cách thử:**
  1. Xuất một PDF và mở bằng Adobe Acrobat Reader.
  2. Xem **Properties → Security**.
  3. Xem nhật ký.
- **Đúng khi:** Tệp mở không cần mật khẩu, quyền sửa là không cho phép. Nhật ký có dòng xuất báo cáo.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_01`
- **Trạng thái:** Đạt, có giới hạn. Khóa dựa trên quyền của định dạng PDF. Phần mềm không tôn trọng quyền này vẫn có thể gỡ khóa.

#### NFR-MIS-02: Dashboard dưới 3 giây

- **Yêu cầu:** Dashboard và Heatmap hiện xong dưới 3 giây.
- **Biểu hiện trên web:** Sơ đồ hiện ngay sau khi đăng nhập.
- **Cách thử:**
  1. Mở F12, tab **Network**.
  2. Tải lại trang và xem `/api/dashboard`.
- **Đúng khi:** Dưới 3 giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_02`
- **Trạng thái:** Đạt trên máy thử. Không tính thời gian Render miễn phí thức dậy.

#### NFR-MIS-03: Xuất Excel dưới 10 giây

- **Yêu cầu:** Xuất Excel dữ liệu một tháng không quá 10 giây.
- **Biểu hiện trên web:** Tệp tải về sau khi bấm.
- **Cách thử:**
  1. Chạy lệnh kiểm thử bên dưới với 1.500 lô, tương đương 50 lô mỗi ngày trong 30 ngày.
- **Đúng khi:** Dưới 10 giây.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_03`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-MIS-04: Tự đăng xuất

- **Yêu cầu:** Đăng xuất sau 15 phút không thao tác, có thể cấu hình.
- **Biểu hiện trên web:** Đồng hồ **Hết phiên sau** ở góc trái. Ô **Tự đăng xuất sau** ở màn cấu hình.
- **Cách thử:**
  1. Vai **Quản trị viên**, đặt 1 phút và lưu.
  2. Không chạm vào trang trong hơn 1 phút.
- **Đúng khi:** Trang về màn đăng nhập. Đặt lại 15 phút sau khi thử.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_04`
- **Trạng thái:** Đạt. Nhận giá trị từ 1 đến 480 phút, áp dụng cho mọi tài khoản.

#### NFR-MIS-05: 50 yêu cầu đồng thời

- **Yêu cầu:** Xử lý ít nhất 50 yêu cầu quét và cập nhật cùng lúc, không trễ dữ liệu, không kẹt lệnh.
- **Biểu hiện trên web:** Không có màn riêng.
- **Cách thử:**
  1. Chạy lệnh kiểm thử bên dưới.
- **Đúng khi:** 25 lượt xuất kho và 25 lượt quét gửi cùng lúc đều thành công. Tồn giảm đúng 25 kg.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_05`
- **Trạng thái:** Đạt trên máy thử. Đo trong tiến trình thử, chưa thử với 50 thiết bị thật qua mạng.

#### NFR-MIS-06: Quyền cấu hình cốt lõi

- **Yêu cầu:** Chỉ Quản trị viên đổi dải nhiệt và sơ đồ kho, mọi thay đổi được ghi lại.
- **Biểu hiện trên web:** Mục cấu hình chỉ hiện với Quản trị viên.
- **Cách thử:**
  1. Vào vai **Quản lý kho** và tìm mục cấu hình.
  2. Vai **Quản trị viên**, đổi một dải nhiệt rồi xem nhật ký.
- **Đúng khi:** Quản lý không thấy mục này. Nhật ký ghi người đổi là `U01`.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_06`
- **Trạng thái:** Đạt.

#### NFR-MIS-07: Heatmap cập nhật trong 5 giây

- **Yêu cầu:** Cập nhật trong 5 giây sau giao dịch nhập/xuất.
- **Biểu hiện trên web:** Trang đang mở tự làm mới mỗi 3 giây.
- **Cách thử:**
  1. Mở Tổng quan ở cửa sổ thứ hai.
  2. Cất một lô ở cửa sổ thứ nhất.
- **Đúng khi:** Cửa sổ thứ hai đổi số trong 5 giây mà không cần tải lại.
- **Tự động:** `node tests/test_fr_nfr_ui.cjs`
- **Trạng thái:** Đạt trên máy thử.

#### NFR-MIS-08: Băm mật khẩu

- **Yêu cầu:** Lưu mật khẩu dạng băm, không lưu văn bản thô.
- **Biểu hiện trên web:** Không hiện mật khẩu ở bất kỳ màn nào.
- **Cách thử:**
  1. Chạy lệnh kiểm thử bên dưới.
- **Đúng khi:** Mọi tài khoản chỉ lưu muối và chuỗi băm PBKDF2-HMAC-SHA256.
- **Tự động:** `python -m pytest tests/test_fr_nfr.py -v -k NFR_MIS_08`
- **Trạng thái:** Đạt.

#### NFR-MIS-09: Lưu tạm khi mất mạng

- **Yêu cầu:** Lưu tạm lượt quét nhận hàng khi mất mạng và tự đồng bộ. Gợi ý và giữ chỗ không hỗ trợ ngoại tuyến.
- **Biểu hiện trên web:** Dải báo ngoại tuyến và danh sách chờ đồng bộ ở `/mobile/staff`.
- **Cách thử:**
  1. Mở `/mobile/staff` bằng vai **NV nhận hàng**, vào **Nhận & QC**.
  2. Bấm **Trực tuyến** để giả lập mất mạng, hoặc tắt Wi-Fi.
  3. Nhập mã và số kg, bấm xác nhận.
  4. Bật mạng lại.
- **Đúng khi:** Lượt quét nằm trong danh sách chờ, rồi tự gửi khi có mạng.
- **Tự động:** `node tests/test_fr_nfr_ui.cjs`
- **Trạng thái:** Đạt, có giới hạn. Trang phải đang mở từ trước khi mất mạng. Mất mạng mà tải lại trang thì không vào được.
