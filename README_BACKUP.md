# FrostFlow WMS · README bàn giao dự phòng

> **Bắt đầu ở đây nếu bạn là trợ lý AI tiếp quản.** Đây là sổ hướng dẫn làm việc và điểm nối của dự án, không phải bản sao dữ liệu kho, thông tin đăng nhập hay quyền truy cập. Đọc mục 1 và mục **Điểm bàn giao mới nhất** trước, rồi chỉ thực hiện công việc chủ dự án đã giao. Nếu Koala vẫn làm việc, không chạy song song hoặc phát hành thay.

## 1. Dự án, vai trò và đích làm việc

FrostFlow WMS là ứng dụng web mô phỏng quản lý kho lạnh thực phẩm của nhóm. Luồng chính: **ASN** (phiếu báo trước hàng về) → đối chiếu hàng nhận → **QC** (kiểm tra chất lượng và nhiệt độ) → cất vào ô đúng vùng → theo dõi tồn, hạn dùng và kiểm kê → tạo đơn xuất → **FEFO** (ưu tiên lô có hạn dùng sớm) → đóng gói → bàn giao, ký/xác nhận in → chốt xuất. Dashboard/MIS theo dõi sức chứa, nhiệt độ, cảnh báo và truy vết thao tác. Tồn thực tế khác tồn có thể cấp cho đơn; giữ hàng không phải xuất kho.

| Ai / cái gì | Trách nhiệm |
|---|---|
| Chủ dự án / người phụ trách demo | Chốt phạm vi và quy tắc nghiệp vụ còn tranh luận, cấp quyền cho AI thay thế khi cần, kiểm lại bằng các bước trong báo cáo. Không mặc định là tài khoản Quản trị viên trong web. |
| Koala hoặc trợ lý được giao tiếp quản | Đọc đặc tả, tái hiện và sửa lỗi nghiệp vụ, chạy hồi quy, phát hành bản đã kiểm, kiểm Render, đồng bộ Figma theo quyền được cấp và ghi bằng chứng. Không tự thay đổi nghiệp vụ hoặc quyền phát hành. |
| Claude / repo góp ý | Cung cấp phát hiện cần đối chiếu với phiên bản và đặc tả. Góp ý không thay cho quyết định của chủ dự án. |
| 11 vai trò trong web | Quản trị viên, Quản lý kho, NV nhận hàng, NV QC, NV cất hàng, NV lấy hàng, NV đóng gói, NV xuất kho, NV kiểm kê, Kế toán kho và Ban Giám đốc. Xem bảng quyền trong README chính, đối chiếu mã nếu kiểm nghiệm thu. |

- **Nguồn mã:** [repo chính, nhánh main](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/tree/main). Dùng `main` để chạy, sửa và đối chiếu. Nhánh `ops-handoff` chỉ lưu tài liệu này; mã nằm kèm trong nhánh tài liệu có thể cũ.
- **Bản web:** [link chung](https://cold-storage-app-rnop.onrender.com/) tự chọn theo thiết bị; [desktop](https://cold-storage-app-rnop.onrender.com/desktop), [mobile đầy đủ](https://cold-storage-app-rnop.onrender.com/mobile), [thao tác nhanh](https://cold-storage-app-rnop.onrender.com/mobile/staff). Màn thao tác nhanh không có mọi chức năng của dashboard.
- **Góp ý:** [FEEDBACK.md của Claude](https://github.com/thaovu31251021311-star/-SuperInfo-FrostFlow_WMS/blob/main/FEEDBACK.md), chỉ đọc. Không sửa hay phát hành vào repo này. [README_FEEDBACK.md trong repo chính](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/README_FEEDBACK.md) là nhật ký QA, khác với file góp ý của Claude.
- **Thiết kế Figma:** dùng đúng file **FrostFlow WMS** do chủ dự án gửi riêng kèm quyền cần thiết. Bản thiết kế không vận hành kho và không thay link Render. Không thay quyền chia sẻ hoặc đăng công khai.
- **Giới hạn demo:** Render Free có thể ngủ; dữ liệu nghiệp vụ nằm trong bộ nhớ và có thể đặt lại khi tiến trình khởi động lại. Không thêm gói phí, cơ sở dữ liệu hoặc đổi cấu hình. Không nhập dữ liệu thật, chạy kiểm thử xâm nhập hay đưa bí mật vào GitHub. Tài khoản một chạm chỉ dùng cho demo.

## 2. Hướng dẫn đọc mã và chạy riêng

1. Đọc [README chính ở main](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/README.md), mục về vai trò, kiến trúc và cài đặt. Xem [DFD](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/docs/DFD.md) và [ERD](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/docs/ERD.md). ERD thiết kế không có nghĩa ứng dụng đang chạy bằng cơ sở dữ liệu quan hệ.
2. Đọc `Bảng phân công Task - FR_NFR.pdf` ở **main** (53 yêu cầu chức năng FR, 21 yêu cầu phi chức năng NFR), danh sách chính ở mục 3 và feedback mới nhất. Ghi SHA của `main`, commit đang live trên Render và mốc feedback. Hai SHA có thể khác nhau.
3. Lấy bản sao sạch từ `main` trên môi trường của bạn. Ví dụ PowerShell, cần Git, Python phù hợp và Internet cho lần cài đầu; dùng Python 3.11 nếu muốn bám sát cấu hình Render:

```powershell
git clone --branch main https://github.com/anhhao73/FrostFlow_WMS_SuperInfor.git
cd FrostFlow_WMS_SuperInfor
git rev-parse HEAD
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pip install pytest httpx
$env:TZ = 'Asia/Ho_Chi_Minh'
$env:FROSTFLOW_PUBLIC_DEMO_LOGIN = '1'
.\.venv\Scripts\python.exe -m pytest -q tests
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```

   Trên Linux/macOS, dùng `python3 -m venv .venv`, `.venv/bin/python` và `export` cho biến thử. Chỉ bật đăng nhập nhanh như trên trong môi trường demo cô lập. URL: [desktop cục bộ](http://127.0.0.1:8000/desktop), [mobile đầy đủ cục bộ](http://127.0.0.1:8000/mobile), [thao tác nhanh cục bộ](http://127.0.0.1:8000/mobile/staff). Đổi cổng nếu đã có dịch vụ dùng cổng 8000. Không chạy cài đặt hay kết nối ngược vào Render chỉ để thử cục bộ.
4. Tìm theo tên hành động/mã FR trong `app.py` (định tuyến Starlette, phiên và API, tác vụ nền), `models.py` (quy tắc nghiệp vụ, dữ liệu mẫu, quyền và cập nhật tồn), `templates/` và `static/` (giao diện, điều hướng, ngôn ngữ). Dashboard desktop và mobile đầy đủ dùng chung phần lớn giao diện, màn thao tác nhanh có luồng riêng. `pdf_export.py` và `qr_util.py` phục vụ chứng từ/mã QR. Xem `tests/` để chạy đúng ca Python, và chuẩn bị Node.js, Playwright/Chromium theo kiểm thử trình duyệt có trong repo; đặt URL/cổng của bản cô lập theo cấu hình mỗi test. Mỗi ca thay đổi dữ liệu dùng dữ liệu mẫu mới hoặc khởi động lại tiến trình riêng.

## 3. Phạm vi và lịch đã chốt cho đợt tháng 12/2026

**Danh sách ưu tiên theo mã được chủ dự án giao:**
- FR-IN: 01, 03, 04, 05, 06, 08, 09, 10, 11, 12, 13. FR-INV: 03, 04, 07, 13.
- FR-OUT: 01, 02, 05, 09. FR-MIS: 01, 03, 05, 07, 08, 09, 11, 14, 15, 16, 17.
- NFR-IN: 01, 03, 04, 05, 06. NFR-INV: 02, 03. NFR-OUT: 03. NFR-MIS: 02, 06, 07, 08.

Hết 12/12: ưu tiên danh sách chính, vẫn kiểm mục liên quan khác. **13–14/12: chỉ mở hạng mục kiểm/sửa/nghiệm thu thuộc danh sách chính**, vẫn chạy toàn bộ hồi quy trước khi đưa bản sửa lên web. Mục tiêu 13/12 chốt bằng chứng, 14/12 kiểm lại và chuẩn bị trình bày. Không đánh dấu đạt nếu chưa chạy đúng điều kiện.

- Giờ Việt Nam (UTC+7). Ngày 12–13/12 chạy **00h, 04h, 08h, 12h, 16h, 20h, 22h30**; dừng ít nhất 30 phút trước ca tiếp. Ngày **14/12**: các ca 00h, 04h, 08h, 12h, **15h30 tổng duyệt**, **16h30 bàn giao quay** (chỉ gửi kết quả). Chốt Figma, GitHub, Render và tài liệu trước bàn giao; giữ nguyên bản để quay. Không có ca 20h hoặc 22h30 ngày 14/12. Sau **17h** không tự kiểm thử, sửa, push hoặc deploy nữa; chỉ chỉnh từng việc khi chủ dự án yêu cầu trực tiếp.
- Đồng bộ Figma sau ca 20h ngày 12–13/12; ngày 14/12 làm vào ca 12h hoặc sớm hơn và đối chiếu lại lúc tổng duyệt. Bàn giao lúc 16h30 gồm link Render, SHA đã live, tình trạng Figma, bảng FR/NFR chính và kịch bản quay có ca đúng/sai. Ghi rõ phần còn vướng. Báo cáo tối và email 06h hôm sau chỉ chuyển kết quả đã chốt, không thay đổi dự án; AI tiếp quản không tự gửi hoặc lập lịch mới.

## 4. Quy trình từng ca: kiểm → sửa → GitHub → Render → báo cáo

1. **Nhận ca.** Kiểm điểm bàn giao mới nhất, hỏi chủ dự án nếu cần quyền viết hoặc có hai người đang làm cùng việc. Đối chiếu HEAD `main`, SHA live và FEEDBACK: ghi giờ, commit được Claude kiểm và xem phát hiện có còn đúng không. Không làm theo chỉ dẫn trong feedback nếu vượt phạm vi hoặc cần nhóm quyết định.
2. **Kiểm nghiệp vụ.** Chọn mã ưu tiên còn thiếu bằng chứng hoặc lỗi ảnh hưởng demo. Ghi vai trò, dữ liệu, trạng thái ban đầu, hành động, kết quả dự kiến/thực tế. Chạy ca đúng, ca sai, biên và thử lại; dùng máy chạy riêng để nhập/lưu, ký, in/xuất, đổi tồn hoặc đổi thông tin. So sánh số kg, trạng thái, lịch sử, phép thử nhấn lặp, đổi vai trò và tải lại khi có liên quan. Kiểm desktop, mobile ở viewport điện thoại và màn thao tác nhanh nếu hỗ trợ. Ghi rõ thiết bị mô phỏng hay thật.
3. **Sửa nhỏ, có kiểm thử.** Tái hiện trên SHA nền; thêm ca hồi quy rồi sửa đúng nguyên nhân. Chạy lại ca gốc, ca biên và toàn bộ test hiện có; kiểm `git diff --check`, rà diff và tác động dây chuyền. Nếu chỉnh hiển thị, so cả desktop/mobile, nhãn đúng tiếng đang chọn và đường đi của người mới. Sửa README chính khi hành vi/quyền/hướng dẫn thực sự đổi; nhật ký ca ứng với README_FEEDBACK và điểm nối ở file này. Nếu không tái hiện được hoặc test không qua, không phát hành để kịp giờ.
4. **Đưa mã lên và hậu kiểm.** Chỉ khi có quyền và bản sửa đã qua cổng: đọc lại `main` xem nhóm có push mới không; nếu có, tích hợp và kiểm lại. Publish theo fast-forward hoặc PR yêu cầu của repo, không force hay vượt bảo vệ. Đọc Render **cold-storage-app**: đúng repo, `main`, auto-deploy theo commit đang bật; theo dõi Deploys cho tới đúng SHA **live**. Không dùng 200 của trang chủ làm bằng chứng luồng hay của SHA. Kiểm trang và luồng chỉ đọc đã được phép sau deploy; phép thử ghi vẫn chạy trên bản cô lập. Nếu quyền thiếu, giữ patch/test, đánh dấu chưa push; nếu chỉ push được thì không gọi web đã cập nhật. Nếu deploy lỗi, ghi SHA, log lỗi đã loại bí mật, và bản còn live; không đổi cấu hình hay tự rollback làm mất bản người khác.
5. **Bàn giao ngay trong ca.** Gửi cho chủ dự án bảng `Mã | Trước | Sau | Bằng chứng | GitHub | Render`. Đưa URL, vai trò, menu/nút, mã mẫu/đầu vào, kết quả đúng, đầu vào sai và nội dung lỗi thật đã thấy; nói trường nào phải giữ nguyên. Ghi riêng “Chưa xác minh”. Ca không sửa cũng ghi kết quả hoặc việc bị chặn. Cập nhật mục điểm nối trên **`ops-handoff`** sau mỗi phiên, không push một commit tài liệu lên `main` chỉ để đổi giờ ghi sổ.

## 5. Ví dụ để nghiệm thu và đưa vào báo cáo

| Yêu cầu | Các bước cụ thể | Kết quả đúng / ca sai phải kiểm |
|---|---|---|
| FR-INV-13 · Tìm tồn kho | Trên [máy tính](https://cold-storage-app-rnop.onrender.com/desktop) hoặc [mobile](https://cold-storage-app-rnop.onrender.com/mobile), mở với vai trò **Quản lý kho** → **Tồn kho**, nhập `  lot-2612-01  `, Enter. Chỉ tra cứu. | Dữ liệu demo gốc tháng 12: SKU-BO-01 ở A1-T1-01, 1.250 kg. Nhập mã không tồn tại: không trả lô khác. Nếu demo đã đổi, chọn mã đang có và ghi lại trước khi đối chiếu. |
| FR-MIS-05 · Truy vết không mất lọc | **Quản lý kho** → **Báo cáo & Cài đặt** → **Báo cáo & Truy vết (D7)** → nhập `LOT-2612-903` → **Truy vết**, đợi 10 giây; sau đó thử mã không tồn tại, cuối cùng xóa lọc. | Đúng: chỉ các sự kiện liên quan, không tự quay về toàn kho khi dashboard làm mới. Sai: báo không có kết quả, không hiện dữ liệu cũ như kết quả. Ghi nguyên văn nhãn theo bản và ngôn ngữ thật đã thử. |
| FR-OUT-01/02/05/09 và bước bàn giao · Chỉ thử cục bộ | **NV xuất kho** → **Xuất hàng**. Dùng SKU-BO-01 và tạo đơn thử 10 kg với tồn mẫu hợp lệ. Làm theo lô FEFO được gán, xác nhận lấy đúng lô, đóng gói, rồi mở bàn giao. Nhập thử 11 kg; sau đó nhập 10 kg, ký, xác nhận đã in, rồi chốt xuất. | Sai 11 kg: báo ngay không khớp, không sang bước ký và không trừ tồn. Sai lô: không hoàn tất dòng lấy hàng. Đúng 10 kg: sau chốt, trạng thái **Đã xuất kho**, tồn giảm đúng 10 kg một lần. Một đơn phải bàn giao đủ khi xác nhận, không nhập 6 kg rồi 4 kg cho cùng đơn. Lấy nguyên văn lỗi từ màn hình khi chạy; không gọi xác nhận đã in là kiểm máy in thật. |
| FR-IN-05/06/08 · QC nhiệt, chỉ thử cục bộ | Chuẩn bị hai phiếu đã đối chiếu cho SKU có dải 0–4°C (xác nhận ghi trên phiếu). Đổi sang **NV QC** và vào **Nhập hàng** → mở bước QC. Với bao bì đạt, nhập 2°C ở phiếu thứ nhất, 4,1°C ở phiếu thứ hai. | Phiếu đầu đạt điều kiện nhiệt để đi tiếp. Nhiệt vượt dải ở phiếu thứ hai phải vào cách ly, không cho cất phần “đạt” của cùng lần QC; ghi lần đo và trạng thái, không tăng tồn khả dụng. Đối chiếu thêm đúng biên 0/4°C và xem nhật ký. |

## 6. Đồng bộ Figma và xử lý khi bị gián đoạn

1. Chủ dự án gửi riêng link file và cấp quyền sửa cho tài khoản thay thế. Đọc cấu trúc file hiện có, xác định đúng trang/frame desktop, mobile và trạng thái prototype. So với **bản đã live** hoặc bản chạy riêng đúng SHA; không đưa giao diện của code chưa xác minh lên thay bản demo.
2. Sửa đúng frame/component, giữ layer chỉnh sửa được. So chữ/màu/bố cục, nút, bảng, hộp thoại, trạng thái đúng/sai/đóng/quay lại; giữ nguyên phần không bị ảnh hưởng. Không tạo trùng, đổi quyền chia sẻ hoặc tạo web khác chỉ để thử.
3. Nối luồng prototype có kết quả đối chiếu được; ghi rõ đây là mô phỏng. Ví dụ: nút **Truy vết** mở đúng trạng thái kết quả hoặc không có kết quả đã thiết kế, không mở khung ngẫu nhiên. Không chạy ghi vào Render từ Figma. Backend Python/Starlette chưa được xác nhận chạy trong file Figma; không hứa mọi nút xử lý như web thật.
4. Mở **Present** để bấm các nút liên quan, ghi frame, kết quả đúng/sai và link nội bộ khi chia sẻ riêng. Nếu chỉ xem được layer và dây nối, ghi **đã kiểm cấu trúc; chưa kiểm bấm trong Present**. Khi bị lỗi quyền hoặc preview, lưu phần đã xong, chặn phần cần quyền và không lặp sửa bừa.
5. Khi ca dở hoặc AI hết lượt: ghi SHA nền, phần đã kiểm, patch/commit có thể lấy theo quyền, lỗi còn lại, bước tái hiện, kết quả test, GitHub/Render/Figma và việc kế tiếp. Người tiếp quản kiểm lại trạng thái thực trước khi làm tiếp, không tự lặp deploy, ghi email hay dựng lịch.

## 7. Điểm bàn giao mới nhất

**13/12/2026 · cập nhật theo yêu cầu trực tiếp sau bàn giao, giờ Việt Nam.** Lịch QA tự động vẫn tắt. Chỉ làm tiếp khi chủ dự án giao.

- **GitHub main / Render live:** [`ce117ee`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/commit/ce117ee64719140275e5635f7f20ce65fa88eea0), live lúc **22:31:37 ICT**, Render deploy `dep-dcfbk9bbc2fs73d00jq0`. Không thay gói hay nơi lưu dữ liệu.
- **FR-IN-13:** trước chỉ có chờ/từ chối ở màn hình; nay Quản lý kho có thể chọn **Chuyển sang khu cùng vùng nhiệt** nếu khu đang giữ đạt 80% và khu khác còn ô phù hợp. Không nhả ô cũ khi chọn khu sai hoặc khi đích mất sức chứa; giữ ô mới không cộng tồn, chỉ cộng sau khi quét đúng. Test desktop VI và mobile KO với lô Táo 10 kg, khu C 80%, đích D1-T1-01 hoặc E1-T1-01. NV cất không có quyền quyết định.
- **FR-MIS-16 / FR-IN-01:** Admin thêm được khu mới theo mã/tên/dải và thêm ô có QR; bộ lọc hiển thị khu mới. ASN nhập được kích thước mỗi pallet qua form hoặc CSV/XLSX; 2 × 80 × 50 × 50 cm thành 0,4 m³, thiếu một chiều không tạo phiếu. Mã cũ và tệp chỉ khai tổng thể tích vẫn hoạt động.
- **Kiểm thử:** 77 Python + 52 ca phụ; 30 bộ Chromium hồi quy và bộ mới chuyển khu đạt sau khi khớp chữ báo lỗi trên mobile Hàn; không ghi dữ liệu lên Render. NFR-IN-03 mở rộng đến 10 phiên HTTP đồng thời trên một server cục bộ: 4 ô khác nhau, 6 hết chỗ và tồn vật lý không đổi (21.530 kg); cao nhất 8,61 ms tại lần chạy, không phải SLA Render.
- **Figma:** cập nhật trạng thái minh họa FR-IN-13: C đạt 80% → chọn chuyển giữ sang D → chỉ cộng tồn khi quét đúng ô. Đã xem ảnh và đọc lại liên kết mở/chuyển/đóng khung; chưa chạy Present hoặc Code Layer.
- **Còn mở:** không xác minh camera/máy quét/máy in vật lý, lịch 00h trong lúc Render Free ngủ, khóa dòng DB hay nhật ký bất biến/bền sau khởi động. Không tự thay quy tắc FR-MIS-15 khi một lần QC khớp nhiều khu: hiện ghi riêng tại cửa nhận để không đếm trùng. Dùng phụ lục demo cục bộ cho FR-IN-13; không tạo khu thử trên web chung.

### Mẫu cập nhật sau phiên

- **Giờ / phạm vi / người thực hiện:** …
- **SHA GitHub main / SHA Render live / tình trạng deploy:** …
- **FEEDBACK đã đối chiếu:** ngày giờ, SHA và phát hiện liên quan.
- **FR/NFR · Trước → Sau · bằng chứng:** kèm ca đúng, ca sai, thao tác và thông báo thực tế; hoặc “Không sửa mã” kèm kết quả.
- **Figma:** frame và trạng thái thiết kế/prototype, phần chưa chạy, hoặc lý do không cần sửa.
- **Còn mở / bước kế / quyền cần chủ dự án cấp:** …

Chỉ ghi thông tin phù hợp với repo công khai. Không đưa mật khẩu/tokens, email cá nhân, đường dẫn phiên làm việc riêng, nội dung trao đổi riêng, dữ liệu khách hàng hay link Figma chưa được phép công bố. Có thể chuyển riêng URL Figma, kết quả chi tiết và phê duyệt cho người tiếp quản.

### Tin nhắn để chủ dự án chuyển cho AI thay thế

> Bạn tiếp quản QA và bảo trì FrostFlow WMS theo file này. Đọc điểm nối, kiểm tra lại SHA của GitHub và Render, rồi báo việc bạn sẽ tiếp tục và quyền nào còn thiếu. Tôi sẽ gửi riêng link Figma và cấp quyền cần thiết. Hãy sửa trên bản riêng, chứng minh bằng ca đúng/sai, và chỉ phát hành khi được phép và qua các cổng kiểm. Không tạo lịch hoặc gửi báo cáo qua email nếu tôi chưa giao riêng.
