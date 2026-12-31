# FrostFlow WMS

**Dự án nhóm mô phỏng quản lý kho lạnh thực phẩm, có bản demo trực tuyến trên Render.**

FrostFlow WMS giúp nhóm kho theo dõi một lô hàng từ lúc dự kiến nhận, kiểm tra chất lượng và cất đúng vị trí, đến lúc lấy hàng, đóng gói, bàn giao và xuất kho. Nhờ vậy, người dùng có thể tra cứu **hàng đang ở đâu, còn bao nhiêu, lô nào gần hết hạn và ai đã xử lý từng bước**. Đây là bản mô phỏng phục vụ học tập và trình diễn, không kết nối kho hoặc thiết bị lạnh thật.

## Bắt đầu nhanh

1. Mở [FrostFlow trên Render](https://cold-storage-app-rnop.onrender.com/) hoặc [giao diện đầy đủ trên điện thoại](https://cold-storage-app-rnop.onrender.com/mobile). Không cần cài đặt hay bật máy chạy chương trình. Muốn dùng dạng app thì xem [tải và cài app](#cài-frostflow-như-một-app).
2. Ở trang đăng nhập, chọn nút demo **Quản lý kho** (`quanly`). Đây là vai trò phù hợp để xem tổng quan các phân hệ.
3. Vào **Tồn kho**, nhập `LOT-2612-01` vào ô tìm kiếm. Trong dữ liệu mẫu chưa bị thay đổi, lô có SKU `SKU-BO-01`, ở ô `A1-T1-01` và có **1.250 kg**. Nếu mã lô đã đổi theo tháng hoặc lô không còn, chọn một dòng đang có và ghi lại mã ô của dòng đó.
4. Mở **Tổng quan → Heatmap** (sơ đồ màu của kho), bấm đúng ô kệ vừa ghi để so sánh lô và khối lượng. Đây là thao tác xem, không cần lưu hay xác nhận.

> Hãy chỉ xem và tra cứu trên demo công khai. Nếu muốn thử nhập tệp, giữ chỗ kệ, đổi tài khoản, ký bàn giao hay tải báo cáo (có ghi nhật ký), hãy dùng bản chạy riêng theo [hướng dẫn cài đặt](#6-cài-đặt-và-khởi-chạy). Dữ liệu demo do bạn tạo có thể mất khi server khởi động lại.

**Âm báo:** Đăng nhập, đăng xuất và thông báo thành công không phát tiếng. Lỗi nhập/quét và cảnh báo nghiệp vụ cần thao tác như lô bị cách ly hoặc hết chỗ cất có thể phát tiếng; lượt làm mới nền không phát âm. Trình duyệt có thể chặn âm nếu chưa tương tác hoặc tab bị tắt tiếng.

**Một vài chữ thường gặp:** SKU = mã mặt hàng; ASN = phiếu báo trước hàng về; QC = kiểm tra chất lượng; FEFO = ưu tiên lấy lô có hạn dùng sớm nhất; Wave = nhóm đơn lấy hàng cùng đợt; Nhật ký thao tác (Audit Trail) = ai làm gì, khi nào và với bản ghi nào.

---

## Cài FrostFlow như một app

Không bắt buộc: web chạy ngay trên trình duyệt. Cài app nếu muốn có biểu tượng riêng và cửa sổ riêng. App dùng chung server và dữ liệu với bản web nên **cần có mạng**.

### Tải về

| Thiết bị | Bấm để tải | Dung lượng |
|---|---|---|
| Điện thoại Android | [**FrostFlow.apk**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow.apk) | khoảng 0,4 MB |
| Laptop / PC Windows | [**FrostFlow-Setup.exe**](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest/download/FrostFlow-Setup.exe) | khoảng 1,9 MB |

iPhone, iPad, Mac và Linux không cần tải file, xem hướng dẫn bên dưới. Các bản phát hành nằm ở [trang Releases](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/releases/latest); hai mục **Source code** ở đó là mã nguồn, không phải app.

### Cài đặt

**Android**

1. Mở trang này trên điện thoại rồi bấm link `FrostFlow.apk` ở trên. Máy cần có Chrome.
2. Mở file vừa tải (trong thông báo, hoặc **Tệp → Tải xuống**).
3. Nếu máy hỏi, bật **Cho phép từ nguồn này**, quay lại rồi chọn **Cài đặt**. Nếu Play Protect cảnh báo, chọn **Vẫn cài đặt**.
4. Mở **FrostFlow WMS** từ màn hình ứng dụng.

**Windows**

1. Tải `FrostFlow-Setup.exe` (file nằm trong thư mục **Tải xuống**).
2. Bấm đúp để chạy. Nếu hiện **Windows protected your PC** (app chưa mua chữ ký số), chọn **More info → Run anyway**.
3. Bấm **Next** đến khi xong, rồi mở **FrostFlow WMS** từ menu Start.

**iPhone / iPad:** mở [web FrostFlow](https://cold-storage-app-rnop.onrender.com/) bằng Safari → nút **Chia sẻ** → **Thêm vào MH chính**.

**Mac / Linux:** mở web bằng Chrome hoặc Edge → biểu tượng **Cài đặt ứng dụng** trên thanh địa chỉ.

### Dùng app

- **Mở lần đầu:** nếu thấy trắng hoặc chờ lâu, đợi khoảng một phút để server Render khởi động lại.
- **Đăng nhập:** giống bản web, chọn nút demo theo vai trò hoặc nhập tài khoản ([mục 7](#7-đăng-nhập-và-dữ-liệu-mẫu)).
- **Giao diện:** điện thoại mở bản mobile, app Windows mở bản máy tính.
- **Quét mã bằng camera:** khi được hỏi quyền camera, chọn **Cho phép**.
- **Tải báo cáo về máy:** đăng nhập **Quản lý kho → Báo cáo & Cài đặt → Báo cáo & Truy vết**, chọn báo cáo rồi bấm **Xuất Excel** hoặc **Xuất PDF**. Tìm file trong thư mục **Tải xuống** (Download) của máy.
- **Cập nhật:** web đổi gì thì app tự thấy, chỉ cần mở lại. Không phải cài lại.
- **Gỡ app:** Android thì nhấn giữ biểu tượng → **Gỡ cài đặt**; Windows thì vào **Cài đặt → Ứng dụng → FrostFlow WMS → Gỡ cài đặt**.

Dành cho người phát hành bản mới: vào **Actions → Build app → Run workflow** (hoặc đẩy tag `v*`). GitHub build file Windows; file APK được ký ngoài GitHub rồi đặt ở nhánh `app-signed`. Chỉ cần phát hành lại khi đổi phần vỏ app.

---

## Mục lục

- [Cài FrostFlow như một app](#cài-frostflow-như-một-app)

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Phạm vi sử dụng và giới hạn](#2-phạm-vi-sử-dụng-và-giới-hạn)
3. [Chức năng theo phân hệ](#3-chức-năng-theo-phân-hệ)
4. [Vai trò người dùng và quyền hạn](#4-vai-trò-người-dùng-và-quyền-hạn)
5. [Luồng nghiệp vụ tiêu biểu](#5-luồng-nghiệp-vụ-tiêu-biểu)
6. [Cài đặt và khởi chạy](#6-cài-đặt-và-khởi-chạy)
7. [Đăng nhập và dữ liệu mẫu](#7-đăng-nhập-và-dữ-liệu-mẫu)
8. [Hướng dẫn sử dụng](#8-hướng-dẫn-sử-dụng)
9. [Kho lạnh, Heatmap và quy tắc lưu trữ](#9-kho-lạnh-heatmap-và-quy-tắc-lưu-trữ)
10. [Kiến trúc và cấu trúc thư mục](#10-kiến-trúc-và-cấu-trúc-thư-mục)
11. [Các API chính](#11-các-api-chính)
12. [Công nghệ và thư viện](#12-công-nghệ-và-thư-viện)
13. [Bảo mật, dữ liệu và vận hành](#13-bảo-mật-dữ-liệu-và-vận-hành)
14. [Khắc phục sự cố](#14-khắc-phục-sự-cố)
15. [Tài liệu đi kèm](#15-tài-liệu-đi-kèm)

---

## 1. Tổng quan dự án

### 1.1 Mục tiêu

FrostFlow WMS mô phỏng cách một kho lạnh có thể phối hợp nhiều vị trí công việc trên cùng một hệ thống. Thay vì quản lý riêng lẻ phiếu nhận hàng, lô tồn, vị trí kệ và đơn xuất, ứng dụng kết nối các bước này thành một chuỗi có trạng thái và có ghi nhận thao tác.

Các mục tiêu chính:

- Theo dõi lô hàng từ lúc dự kiến nhận đến khi được cất vào vị trí.
- Hỗ trợ kiểm tra nhiệt độ, tình trạng bao bì và xử lý lô không đạt.
- Gợi ý vị trí lưu kho dựa trên nhiệt độ, sức chứa, mức độ đầy, vị trí và nhóm thực phẩm.
- Tra cứu tồn kho theo lô, SKU, vị trí, trạng thái và hạn sử dụng.
- Hỗ trợ nguyên tắc **FEFO** (*First Expired, First Out*) khi soạn hàng xuất.
- Minh họa Heatmap, cảnh báo, kiểm kê, điều chuyển và báo cáo quản trị.
- Thể hiện cách phân chia công việc giữa quản lý và nhân viên kho thông qua các vai trò mẫu.

### 1.2 Đối tượng sử dụng

- Người muốn xem thử một quy trình WMS dành cho kho lạnh.
- Nhóm phát triển hoặc học tập cần một ứng dụng mẫu có giao diện web, API và dữ liệu minh họa.
- Người cần trình diễn nghiệp vụ nhận hàng, kiểm kho, xuất hàng và báo cáo trên máy cá nhân.

Đây là **ứng dụng mô phỏng nghiệp vụ**, không phải hệ thống điều khiển thiết bị lạnh hoặc phần mềm vận hành kho thương mại đã được chứng nhận.

### 1.3 Các màn hình

| Màn hình | Địa chỉ demo trên Render | Khi nào dùng |
|---|---|---|
| Dashboard máy tính | [Mở giao diện máy tính](https://cold-storage-app-rnop.onrender.com/desktop) | Dùng màn hình đầy đủ để xem tổng quan và thực hiện nghiệp vụ theo vai trò. |
| Mobile đầy đủ | [Mở trên điện thoại](https://cold-storage-app-rnop.onrender.com/mobile) | Cùng các phân hệ và quyền như dashboard, bố cục thích ứng với màn hình nhỏ. |
| Thao tác nhanh cho nhân viên | [Mở màn thao tác nhanh](https://cold-storage-app-rnop.onrender.com/mobile/staff) | Nhận hàng, ghi nhiệt độ và tình trạng bao bì QC, cất hàng, lấy hàng FEFO, kiểm kê và xác nhận điều chuyển nếu vai trò cho phép. |

Dùng [link chung](https://cold-storage-app-rnop.onrender.com/) để web tự mở giao diện máy tính hoặc mobile theo thiết bị. Nút 📱 hoặc 🖥️ ở góc trên cho phép đổi giao diện trong cùng tab mà không cần đăng nhập lại. Link /mobile và /desktop mở đúng giao diện đã chọn.

Cả ba đều chạy được trong trình duyệt, không bắt buộc cài [app](#cài-frostflow-như-một-app). Dùng **Mobile đầy đủ** khi cần ghi lỗi QC cục bộ, đóng gói, bàn giao, xem báo cáo hoặc quản trị. Địa chỉ dành cho bản tự chạy trên máy nằm ở [mục 6](#6-cài-đặt-và-khởi-chạy).

---

## 2. Phạm vi sử dụng và giới hạn

### 2.1 Phạm vi mạng

Bản trình diễn của nhóm đã có [địa chỉ Render](https://cold-storage-app-rnop.onrender.com/). Khi tự chạy chương trình trên máy để thử riêng, Uvicorn lắng nghe tại `0.0.0.0`; máy khác trong LAN có thể truy cập nếu tường lửa và mạng cho phép.

Các mã QR có thể chứa đường dẫn tra cứu dựa trên địa chỉ mà trình duyệt đang dùng. Nếu mở ứng dụng bằng `127.0.0.1`, QR sẽ dùng địa chỉ đó và chỉ hoạt động trên cùng máy. Khi sử dụng bản gốc qua IP LAN, QR có thể trỏ về IP LAN tương ứng nếu thiết bị quét nằm trong cùng mạng và được phép kết nối. Ở bản sao chỉ bind loopback, QR chỉ dùng được trên máy chạy ứng dụng.

### 2.2 Dữ liệu là dữ liệu mô phỏng

- Dữ liệu nghiệp vụ được giữ trong bộ nhớ của tiến trình Python, không ghi vào cơ sở dữ liệu hay tệp lưu trữ.
- Mỗi lần khởi động, ứng dụng dựng lại dữ liệu mẫu ban đầu.
- Thao tác thử nghiệm như nhận hàng, đổi tồn, tạo đơn, đổi mật khẩu hoặc tạo người dùng sẽ mất sau khi dừng/khởi động lại server.
- Một số hành động như gửi thông báo khách hàng và mô phỏng nhiệt độ chỉ được ghi nhận trong ứng dụng; không kết nối dịch vụ email, SMS hay cảm biến thật.
- Hàng chờ offline trên giao diện nhân viên được lưu trong `localStorage` của trình duyệt và chỉ áp dụng cho dữ liệu quét nhận hàng; đây không phải cơ chế lưu trữ ngoại tuyến cho toàn bộ hệ thống.

### 2.3 Không nên dùng trực tiếp cho vận hành thật

Ứng dụng chưa có cơ sở dữ liệu bền vững, sao lưu/khôi phục, cấu hình bí mật, triển khai đa người dùng an toàn hay tích hợp thiết bị và dịch vụ thực tế. Tài khoản mặc định và dữ liệu mẫu chỉ phục vụ trình diễn. Không nhập dữ liệu cá nhân, dữ liệu khách hàng thật hoặc thông tin vận hành nhạy cảm vào bản demo.

---

## 3. Chức năng theo phân hệ

### 3.1 Nhập hàng (Inbound)

- Tạo **ASN** (*Advance Shipping Notice*) với nhà cung cấp, SKU, khối lượng dự kiến, số pallet, thể tích và hạn sử dụng. Nếu các pallet cùng kích thước, có thể nhập chiều dài/rộng/cao mỗi pallet (cm), hệ thống tính tổng m³ theo số pallet.
- Nhập danh sách ASN từ tệp CSV hoặc Excel `.xlsx`.
- Đối chiếu lượng/mã hàng thực nhận với ASN; ghi nhận trường hợp khớp hoặc có sai lệch.
- Tạo mã lô và mã QR để tra cứu thông tin lô.
- Ghi nhận kết quả QC: nhiệt độ lõi và tình trạng bao bì.
- Xử lý lô đạt, không đạt hoặc chỉ có một phần khối lượng đạt; hỗ trợ cách ly và quyết định xử lý ngoại lệ.
- Đề xuất vị trí lưu kho hợp lệ, giữ chỗ tạm thời và xác nhận cất hàng bằng mã ô kệ.
- Ghi nhận Audit Trail cho các thao tác chính của quy trình.

### 3.2 Tồn kho (Inventory)

- Tra cứu lô theo mã lô, SKU, tên hàng hoặc vị trí; lọc theo khu vực. Có thể dán mã lô hoặc SKU: khoảng trắng ở đầu và cuối được bỏ qua.
- Xem khối lượng, thể tích, vị trí, nhóm hàng, trạng thái và số ngày còn lại đến hạn.
- Quản lý danh mục SKU: tạo/cập nhật và bật/tắt mặt hàng.
- Phân loại lô thành bình thường, cận hạn, hết hạn, cách ly, đã hủy hoặc không còn hoạt động.
- Tạo và xử lý lệnh điều chuyển giữa các ô kệ; xác nhận vị trí nguồn/đích khi thao tác.
- Sinh nhiệm vụ kiểm kê theo mức ưu tiên ABC; nộp kết quả và yêu cầu duyệt khi phát sinh chênh lệch.
- Lập và duyệt đề nghị hủy đối với lô hết hạn hoặc bị cách ly.
- Truy vết lô qua lịch sử thao tác và xem báo cáo hàng lưu kho lâu (Aging).

### 3.3 Xuất hàng (Outbound)

- Tạo đơn xuất theo khách hàng, SKU và khối lượng yêu cầu.
- Tự động đề xuất lô khả dụng theo FEFO: hạn dùng sớm hơn được ưu tiên xuất trước.
- Gom từ hai đơn phù hợp trở lên thành một Wave để minh họa soạn hàng theo đợt.
- Xác nhận lấy hàng bằng mã lô; hệ thống chặn lô không đúng thứ tự FEFO hoặc lô hết hạn/cách ly.
- Xác nhận đóng gói, tạo mã vận đơn và nội dung QR.
- Kiểm đủ khối lượng của đơn trước khi mở bước ký xác nhận bàn giao.
- Người có quyền xác nhận đã in biên bản đã ký, sau đó mới chốt xuất kho. Chỉ khi chốt xuất, hệ thống mới trừ tồn và ghi thông báo mô phỏng. Lô vẫn được tính trong số lượng trên kệ nếu còn 0,1 kg; lô hết khối lượng khi còn 0 kg. Điều kiện hạn dùng, cách ly và cấp phát vẫn được kiểm riêng.

### 3.4 Dashboard, Heatmap và cảnh báo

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

### 3.5 MIS, quản trị và báo cáo

- Xem lịch sử nhiệt độ và kích hoạt mô phỏng nhiệt độ để trình diễn cảnh báo.
- Điều chỉnh một số trọng số gợi ý cất hàng.
- Quản lý người dùng, trạng thái tài khoản và một số thao tác phân quyền.
- Cấu hình sức chứa ô kệ, dải nhiệt khu vực và khai báo vị trí mới (quyền quản trị). Trên dashboard máy tính hoặc mobile đầy đủ, vào **Quản trị viên → Báo cáo & Cài đặt → Cấu hình 3 Khu & Tài khoản RBAC**. Quản trị viên có thể thêm khu mới bằng mã một chữ A–Z, tên và dải nhiệt. Sau đó thêm ô kệ để dùng trong Heatmap hoặc luồng cất hàng. Chọn ô kệ hoặc khu để xem số đang lưu trước khi sửa; dải chuẩn cũng hiện tại phần giả lập nhiệt độ.
- Xem Audit Trail để tra cứu người thao tác, thời điểm, nội dung và đối tượng liên quan.
- Xuất báo cáo Excel `.xlsx` hoặc PDF dạng hình ảnh:
  - Báo cáo tồn kho tổng hợp.
  - Báo cáo hàng lưu kho lâu (Aging).
  - Báo cáo kiểm kê luân phiên.
  - Biên bản/đề nghị hủy hàng.
  - Nhãn vận chuyển và biên bản bàn giao cho đơn xuất.

Tên trang tính, tiêu đề, cột và các trạng thái chính của Excel theo ngôn ngữ chọn trên web. Ô khối lượng, thể tích và số liệu kiểm kê lưu dạng số để cộng và sắp xếp. PDF dùng mẫu hiện có, không mặc định đổi nội dung theo ngôn ngữ web.

PDF được dựng thành trang ảnh để hạn chế sửa nội dung trực tiếp; đây không phải biện pháp mã hóa hay bảo vệ tài liệu tuyệt đối.

### 3.6 Giao diện nhân viên trên thiết bị nhỏ

Giao diện thao tác nhanh `/mobile/staff` có năm khu vực thao tác:

1. **Tổng quan:** KPI và tóm tắt khu vực.
2. **Nhận & QC:** đối chiếu nhận hàng, xem lượt chờ đồng bộ. Với vai trò NV QC, chọn **Đo QC**, nhập nhiệt độ lõi đo được rồi chọn tình trạng bao bì. Nếu bao bì không đạt, màn thao tác nhanh cách ly cả lô; nếu chỉ một phần bị lỗi, hủy và mở **Giao diện đầy đủ** để ghi phần lỗi. Nhấn hủy không lưu kết quả.
3. **Cất hàng:** xem gợi ý vị trí và xác nhận cất.
4. **Lấy FEFO:** xem danh sách lấy hàng và xác nhận mã lô.
5. **Kiểm kê:** mở nhiệm vụ, xác nhận vị trí và nhập khối lượng thực đếm nếu có quyền. Lệnh điều chuyển chờ được hiển thị cho vai trò phù hợp; ô nguồn sai phải sửa trước khi nhập ô đích.

Trạng thái offline có thể được bật để minh họa việc xếp hàng một số lượt đối chiếu nhận hàng. Khi trực tuyến trở lại, ứng dụng thử đồng bộ các lượt này; bản ghi lỗi được giữ lại trong trình duyệt để người dùng xem lại. Việc quét trong bản hiện tại là nhập mã vào trường văn bản (có thể dùng máy quét gửi phím); giao diện chưa tích hợp camera để đọc QR.

---

## 4. Vai trò người dùng và quyền hạn

Ứng dụng có 11 tài khoản mẫu tương ứng với các vai trò nghiệp vụ dưới đây. Mô tả “vai trò” là trách nhiệm trong quy trình; cột “thao tác được kiểm tra” nêu các hành động ghi dữ liệu hiện có kiểm tra vai trò ở phía server.

| Mã vai trò | Chức danh | Vai trò trong quy trình | Thao tác chính được kiểm tra ở server |
|---|---|---|---|
| `admin` | Quản trị viên | Chịu trách nhiệm cấu hình và kiểm soát toàn hệ thống; xử lý ngoại lệ quản trị. | Cấu hình nhiệt độ/sức chứa/vị trí và khóa/mở khóa tài khoản. Có thể gán Admin và tham gia nhiều nghiệp vụ; không thay NV QC ghi kết quả, không thay Quản lý kho tạo lệnh điều chuyển, và không tự chốt xuất. |
| `manager` | Quản lý kho | Điều phối hoạt động nhập, tồn và xuất; duyệt các thay đổi cần kiểm soát. | Tạo/đối chiếu ASN; xử lý ngoại lệ QC và hết chỗ; duyệt kiểm kê, lập/duyệt hủy; tạo lệnh điều chuyển; ký bàn giao, xác nhận đã in và chốt xuất. Có thể gán vai trò cho tài khoản không phải Admin, nhưng không gán Admin hoặc khóa tài khoản. |
| `receiver` | Nhân viên nhận hàng | Tiếp nhận hàng từ nhà cung cấp và đối chiếu chứng từ/số lượng thực tế. | Tạo/nhập ASN, in lại QR và đối chiếu hàng nhận. |
| `qc` | Nhân viên kiểm soát chất lượng | Kiểm tra nhiệt độ, bao bì và ghi nhận đạt/không đạt trước khi đưa hàng vào kho. | Ghi kết quả QC cho ASN đã đối chiếu. Quyết định xử lý lô cách ly do Quản lý kho thực hiện. |
| `putaway` | Nhân viên cất hàng | Thực hiện đưa hàng đạt QC vào vị trí phù hợp, xác nhận đúng ô kệ. | Xem gợi ý, giữ/nhả chỗ, xác nhận cất hàng và hoàn tất lệnh điều chuyển; Quản lý kho tạo lệnh. |
| `picker` | Nhân viên lấy hàng | Soạn đúng lô và vị trí theo danh sách FEFO. | Xác nhận lấy lô theo thứ tự FEFO; không tự tạo/hoàn tất đơn xuất. |
| `packer` | Nhân viên đóng gói | Đóng gói đơn đã lấy đủ và chuẩn bị nhãn vận chuyển. | Xác nhận đóng gói và chỉ xuất tem nhãn vận chuyển. Không ký bàn giao, xác nhận in biên bản bàn giao hay chốt xuất. |
| `outbound` | Nhân viên xuất kho | Điều phối quy trình đơn xuất từ lúc lập đơn đến bàn giao và xác nhận xuất. | Tạo đơn, gom Wave, lấy hàng, đóng gói, bàn giao tài xế, xác nhận đã in biên bản và chốt xuất. Tải chứng từ ở các bước được hiển thị. |
| `auditor` | Nhân viên kiểm kê | Kiểm đếm thực tế, ghi nhận chênh lệch và chuyển kết quả chờ duyệt. | Tạo nhiệm vụ và nộp kết quả kiểm kê; không tự duyệt điều chỉnh tồn. |
| `accountant` | Kế toán kho | Theo dõi số liệu phục vụ đối soát, báo cáo và kiểm tra chứng từ. | Được gọi chức năng xuất báo cáo; việc lập/duyệt phiếu hủy trong phiên bản hiện tại do quản lý/Admin kiểm soát ở server. |
| `director` | Ban Giám đốc | Theo dõi tình hình chung và xem báo cáo phục vụ quyết định. | Xem dashboard/cảnh báo và xuất báo cáo; không được cấp các thao tác cấu hình kho hoặc sửa tồn qua các kiểm tra nghiệp vụ hiện có. |

### 4.1 Lưu ý về phân quyền hiện tại

- Các tab giao diện hiện được phân bổ như sau: `admin` và `manager` thấy tổng quan, nhập, tồn, xuất, cảnh báo và báo cáo; `receiver` thấy nhập/tồn; `qc` thấy nhập; `putaway` thấy tổng quan/nhập/tồn; `picker` thấy xuất/tồn; `packer` thấy xuất; `outbound` thấy xuất/tồn; `auditor` thấy tồn; `accountant` thấy tồn/báo cáo; `director` thấy tổng quan/cảnh báo/báo cáo.
- Giao diện ẩn/hiện một số màn hình dựa trên vai trò, nhưng việc ẩn menu không thay thế kiểm tra quyền ở server.
- Một số endpoint đọc dữ liệu chỉ kiểm tra đã đăng nhập, chưa giới hạn chi tiết theo vai trò.
- Trong **Hồ sơ → Phân quyền**: Quản trị viên thấy 11 vai trò; Quản lý kho chỉ thấy 10 vai trò ngoài Admin và không gán quyền cho tài khoản Admin. Các vai trò khác không có mục này. Chức năng khóa/mở khóa thuộc Admin; phiên đã bị thu hồi khi khóa không tự có hiệu lực sau mở khóa. Danh sách quyền trong Hồ sơ là mô tả; quyền cho từng thao tác được kiểm ở máy chủ.
- Vì vậy, RBAC hiện phù hợp để minh họa quy trình và phân công; chưa nên xem là mô hình phân quyền hoàn chỉnh để triển khai thực tế.

---

## 5. Luồng nghiệp vụ tiêu biểu

### 5.1 Nhập hàng

1. Nhân viên nhận hàng tạo ASN hoặc nhập danh sách ASN từ CSV/XLSX.
2. Khi xe đến, đối chiếu mã hàng và khối lượng thực nhận với ASN.
3. Chuyển lô đã đối chiếu sang bước QC.
4. Nhân viên QC ghi nhiệt độ lõi và tình trạng bao bì:
   - Nếu đạt, lô đủ điều kiện được cất.
   - Nếu không đạt, lô được cách ly; trường hợp lỗi một phần có thể tách phần không đạt.
5. Quản lý kho quyết định xử lý lô cách ly khi cần.
6. Nhân viên cất hàng yêu cầu gợi ý vị trí; hệ thống loại vị trí sai nhiệt độ, thiếu sức chứa, đang bị giữ/cách ly hoặc có nguy cơ lây nhiễm chéo.
7. Xác nhận đúng ô kệ bằng cách quét hoặc nhập mã QR/mã vị trí.

### 5.2 Xuất hàng

1. Tạo đơn xuất với khách hàng, SKU và khối lượng. Web tự cấp mã dạng `SO-YYMM-XXXXXX` (năm/tháng theo giờ kho Việt Nam); mã của các đơn đã có giữ nguyên.
2. Hệ thống tìm tồn kho khả dụng và phân bổ lô theo hạn sử dụng FEFO.
3. Có thể gom ít nhất hai đơn phù hợp vào một Wave; một đơn đã vào Wave không được đưa vào Wave khác.
4. Nhân viên lấy hàng xác nhận từng lô; lô sai thứ tự hoặc lô không được phép xuất sẽ bị chặn.
5. Sau khi lấy đủ, nhân viên đóng gói và tạo mã vận đơn.
6. Nhập tên tài xế và khối lượng thực giao. Khối lượng phải khớp toàn bộ đơn trước khi nút tiếp tục cho phép ký.
7. Tải biên bản đã ký, in và chọn **Xác nhận đã in biên bản**. Hệ thống ghi lại xác nhận của nhân viên, không tự kiểm tra máy in.
8. **NV xuất kho** hoặc **Quản lý kho** chọn **Xác nhận Đã xuất kho** để trừ tồn. Thông báo khách hàng chỉ là bản ghi mô phỏng, không gửi email/SMS thật.

### 5.3 Kiểm kê và điều chỉnh tồn

1. Tạo nhiệm vụ kiểm kê ưu tiên theo phân loại ABC.
2. Nhân viên kiểm kê xác nhận đúng vị trí và nhập khối lượng thực tế.
3. Nếu có chênh lệch, nhiệm vụ chuyển trạng thái chờ duyệt.
4. Quản lý/Admin duyệt hoặc từ chối. Nếu vị trí hoặc tồn của lô đã thay đổi kể từ lúc đếm, hệ thống chặn duyệt số cũ; từ chối phiếu cũ và kiểm lại thay vì ghi đè tồn mới.

---

## 6. Cài đặt và khởi chạy

### 6.1 Yêu cầu

- Python **3.10 trở lên**.
- Windows 10/11, Linux hoặc macOS có Python và PowerShell/Terminal.
- Truy cập Internet chỉ cần thiết khi cài dependencies lần đầu (nếu máy chưa có sẵn các gói). Khi đã cài xong, ứng dụng chạy trên máy cục bộ.

Khi tự chạy trên máy, đặt biến môi trường `FROSTFLOW_DEMO_PASSWORD` bằng mật khẩu bạn tự chọn trước khi chạy. Ví dụ PowerShell: `$env:FROSTFLOW_DEMO_PASSWORD = Read-Host "Nhap mat khau demo"`. Trên Bash: `read -rs -p "Nhap mat khau demo: " FROSTFLOW_DEMO_PASSWORD; export FROSTFLOW_DEMO_PASSWORD`. Không ghi mật khẩu vào repo. Nút một chạm mặc định tắt ở bản tự chạy; chỉ đặt thêm `FROSTFLOW_PUBLIC_DEMO_LOGIN=1` khi muốn bật truy cập demo công khai. Nếu không đặt mật khẩu, tài khoản demo không đăng nhập bằng mật khẩu chia sẻ được.

### 6.2 Windows — PowerShell

Mở PowerShell tại thư mục chứa `app.py` (thư mục gốc của dự án), sau đó chạy:

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Sau khi server khởi động, mở `http://127.0.0.1:8000/` hoặc `http://127.0.0.1:8000/mobile`.

`start_server.bat` trong thư mục gốc gọi lệnh `python` có trên PATH. Nếu cài packages vào `.venv`, hãy dùng các lệnh PowerShell ở trên để chắc chắn khởi chạy đúng môi trường.

### 6.3 Linux hoặc macOS — Terminal

Từ thư mục dự án:

```bash
python3 --version
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Dừng server bằng `Ctrl+C` trong cửa sổ terminal đang chạy.

### 6.4 Đổi cổng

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

Khi đó hãy mở `http://127.0.0.1:8001/`. Bản sao chỉ chạy nội bộ vẫn bind vào loopback kể cả khi đổi cổng; bản gốc tiếp tục bind theo cấu hình `0.0.0.0` trong `app.py`.

### 6.5 Bản demo Render và cách triển khai riêng

Bản demo của nhóm đang ở [cold-storage-app-rnop.onrender.com](https://cold-storage-app-rnop.onrender.com/). Người xem chỉ cần mở trình duyệt. Dịch vụ hiện tại theo nhánh `main` trên GitHub và tự triển khai sau khi nhánh nhận bản cập nhật hợp lệ.

Nếu cần **tự dựng một bản riêng**, kết nối repository với Render và dùng [`render.yaml`](render.yaml) làm cấu hình Blueprint. Dùng URL HTTPS mà Render thông báo cho dịch vụ mới; tên miền của bản mới có thể khác bản demo của nhóm. Gói miễn phí có thể ngủ khi ít truy cập, vì vậy lần mở đầu có thể chậm hơn. Khi dịch vụ khởi động lại, dữ liệu mẫu được nạp lại; dữ liệu nhập trong phiên cũ không được lưu bền.

---

## 7. Đăng nhập và dữ liệu mẫu

### 7.1 Tài khoản mẫu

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

### 7.2 Dữ liệu khởi tạo

Mỗi lần chạy, ứng dụng nạp bộ dữ liệu minh họa gồm danh mục SKU, ba khu vực nhiệt độ, các ô kệ, lô tồn, ASN, đơn xuất, nhiệm vụ kiểm kê và nhật ký mẫu. Ngày nhập/hạn sử dụng của một số bản ghi được tính tương đối theo ngày chạy, vì vậy trạng thái cận hạn có thể thay đổi theo thời gian.

---

## 8. Hướng dẫn sử dụng

### 8.1 Bắt đầu

1. Để **xem bản demo**, mở [web Render](https://cold-storage-app-rnop.onrender.com/) hoặc [mobile đầy đủ](https://cold-storage-app-rnop.onrender.com/mobile) và làm theo [Bắt đầu nhanh](#bắt-đầu-nhanh).
2. Để **thực hành có thay đổi dữ liệu**, khởi chạy bản riêng theo [mục 6](#6-cài-đặt-và-khởi-chạy), rồi chọn tài khoản demo theo công việc trong [bảng vai trò](#4-vai-trò-người-dùng-và-quyền-hạn).
3. Tên các mục và nút dưới đây dùng tiếng Việt. Nếu menu không xuất hiện, kiểm tra vai trò đang đăng nhập trước.
4. Khi xong, chọn **Đăng xuất**. Chỉ dùng `Ctrl+C` nếu bạn đang chạy server riêng của mình.

### 8.2 Nhập ASN từ CSV hoặc Excel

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

### 8.3 Tiếp nhận và QC

- Chọn ASN đang chờ nhận.
- Nhập hoặc quét mã ASN/mã lô, rồi tự nhập khối lượng đã cân, lớn hơn 0. Ô khối lượng ban đầu để trống; nút chọn lô chỉ điền mã, không lấy số dự kiến làm số thực nhận. Khi online, phím Enter hoặc chuyển khỏi ô sau khi nhập mã hợp lệ ghi mốc đọc mã đầu tiên, nhưng không xác nhận phiếu; sau khi cân và nhập, bấm nút đối chiếu. Cả màn đầy đủ và màn thao tác nhanh đều nhận số lẻ như `0,5` hoặc `0.5` kg; để trống, nhập 0 hoặc số âm thì phải nhập lại ở ô khối lượng.
- Mã hàng không khớp sẽ bị từ chối; chênh lệch khối lượng được ghi nhận để kiểm tra.
- Không thể đối chiếu nhận lại lô đã cất. Vào **Tồn kho** để tra lô đã hoàn tất.
- **NV QC → Nhập hàng → Kiểm tra QC** trên dashboard đầy đủ: ghi nhiệt độ lõi và bao bì. Số đo ngoài phạm vi nhập hợp lý (-50°C đến 50°C) phải nhập lại; số đo hợp lý nhưng ngoài dải chuẩn của mặt hàng là kết quả không đạt, không được sửa thành số đẹp để qua bước.
- Nếu nhiệt độ lõi ngoài dải chuẩn, cách ly cả lô để Quản lý kho xử lý; không tách phần đạt từ một phép đo nhiệt không đạt. Nếu nhiệt độ đúng chuẩn và lỗi bao bì chỉ ở một phần, ghi khối lượng phần lỗi để phần đạt có thể được cất kho.

### 8.4 Gợi ý và xác nhận Putaway

- Chọn ASN đã đạt QC và yêu cầu gợi ý.
- Đọc các vị trí đề xuất cùng thông tin sức chứa, nhiệt độ và lý do loại trừ.
- Hệ thống giữ chỗ cho vị trí đề xuất hàng đầu trong 20 phút. Nếu mở lại gợi ý cho cùng lô khi chỗ giữ vẫn hợp lệ, hệ thống giữ nguyên mã ô và giờ hết hạn ban đầu. Lô khác không được dùng ô đang giữ.
- Nhân viên scan hoặc nhập mã ô kệ để xác nhận. Nếu vị trí thực tế khác đề xuất, dùng luồng ngoại lệ phù hợp thay vì xác nhận sai mã.
- Trên dashboard máy tính hoặc mobile đầy đủ, khi không còn ô phù hợp hoặc khu của ô đề xuất đã đạt 80% sức chứa, **Quản lý kho** có thể chọn **Giữ ở khu chờ** hoặc **Từ chối nhận**. Cả hai nhả chỗ của lô và không cộng tồn. Lô ở khu chờ cần yêu cầu gợi ý mới trước khi cất; lô bị từ chối không đi tiếp. NV cất hàng thấy cảnh báo nhưng không có quyền quyết định.
- Khi khu đang giữ đạt ít nhất 80%, nếu có **khu khác** cùng dải phù hợp và còn ô đủ điều kiện, Quản lý kho có thể chọn **Chuyển sang khu cùng vùng nhiệt**. Hệ thống kiểm lại nền nhiệt, tải, thể tích và lây nhiễm chéo, chỉ nhả ô cũ khi đã giữ được ô mới. Thực hiện quét/xác nhận ô mới để cộng tồn. Nếu không thấy lựa chọn, không có ô phù hợp ở khu thay thế tại thời điểm gợi ý.

Trọng số mặc định của thuật toán gợi ý là cân bằng tải 40%, khoảng cách cửa 25%, tầng phù hợp trọng lượng 20% và ưu tiên cùng nhóm hàng 15%. Để thay đổi, vào **Quản lý kho → Nhập hàng → Cấu hình trọng số xếp hạng vị trí cất hàng**: nhập bốn số nguyên 0–100 có tổng đúng 100, rồi chọn **Lưu trọng số**. Số đã lưu được dùng khi chấm điểm gợi ý mới; ô giữ hợp lệ đã có không tự đổi khi tải lại. Tập vị trí được lọc theo điều kiện trước khi chấm điểm. Điểm gần cửa có ảnh hưởng rõ hơn với SKU cận hạn hoặc có tần suất xuất cao; với các SKU khác, thành phần này dùng điểm nền.

### 8.5 Theo dõi tồn kho và cảnh báo

- Dùng tìm kiếm theo mã lô, SKU, tên mặt hàng hoặc vị trí.
- Theo dõi tình trạng hạn sử dụng, sức chứa, vị trí và trạng thái cách ly.
- Xem cảnh báo về lô cận hạn/hết hạn, tồn dưới Safety Stock, sức chứa và nhiệt độ.
- Việc xác nhận cảnh báo chỉ đánh dấu đã ghi nhận; cần xử lý nguyên nhân vận hành bên ngoài nếu có.

### 8.6 Kiểm kê, điều chuyển và hủy hàng

- Danh sách kiểm kê ABC được tạo vào đầu ca **06:00, 14:00 và 22:00 giờ Việt Nam** khi ứng dụng đang hoạt động. **Tạo ngay** vẫn dùng được. Lô đã có nhiệm vụ chờ đếm hoặc chờ duyệt không được tạo trùng. Khi Render Free ngủ hoặc dịch vụ đã tắt, không bảo đảm chạy đúng giờ; có thể dùng **Tạo ngay** sau khi truy cập lại.

- Tạo nhiệm vụ kiểm kê; ưu tiên được xác định theo lớp ABC của SKU.
- Nhập khối lượng đếm được và mã vị trí; nếu có chênh lệch, ghi lý do khi được yêu cầu.
- Quản lý/Admin duyệt phiếu chênh lệch trước khi điều chỉnh tồn. Nếu lô đã đổi vị trí hoặc số lượng sau khi đếm, không dùng phiếu cũ để ghi đè.
- Trên bản riêng, **Quản lý kho/Quản trị viên → Tồn kho → Sửa thông tin lô** để sửa nhà cung cấp hoặc hạn sử dụng. **Ngừng cấp phát cho đơn mới** giữ nguyên số kg và chỗ chiếm kệ, nhưng FEFO không chọn lô đó cho đơn mới. Không ngừng cấp phát hoặc đổi hạn khi lô đang giữ cho đơn xuất hay đang điều chuyển. **Mở cấp phát cho đơn mới** không bỏ qua các điều kiện hết hạn hoặc cách ly. Tạo lô mới qua luồng nhập, QC và xác nhận cất hàng.
- Quản lý kho lập lệnh điều chuyển tới vị trí hợp lệ. Khi xác nhận trên màn thao tác nhanh, nhập đúng mã ô nguồn rồi mới tới ô đích.
- Chỉ lập đề nghị hủy cho lô đã hết hạn hoặc bị cách ly. Việc duyệt hủy do quản lý/Admin thực hiện.

### 8.7 Xuất hàng

- Tạo đơn bằng khách hàng, SKU và khối lượng cần giao. Khối lượng phải lớn hơn 0 và chính xác đến 0,1 kg; có thể nhập `0,5` hoặc `0.5` trong ô **Khối lượng đặt (kg)** trên máy tính và giao diện mobile đầy đủ. Nếu số không hợp lệ, sửa ngay tại ô trước khi tạo đơn.
- Hệ thống phân bổ một hoặc nhiều lô theo FEFO, loại các lô không đủ điều kiện. **Khả dụng** là số kg đủ điều kiện cho đơn mới sau khi trừ phần đã giữ cho đơn khác. Tổng tồn và diện tích chiếm kệ vẫn phản ánh lượng hàng thực tế; chỉ số tồn an toàn tính hàng đủ điều kiện nhưng chưa trừ phần đã giữ, cho đến khi thực sự xuất. Lô còn hiệu lực hết ngày HSD theo giờ Việt Nam. Khi đã qua ngày đó, hệ thống không phân bổ, xác nhận lấy hoặc chốt xuất lô đó, kể cả khi lượt quét cập nhật trạng thái chưa chạy. Nếu đơn cũ bị chặn, báo Quản lý kho để xử lý; hệ thống không tự đổi lô hay xóa biên bản đã ký.
- Tạo Wave khi có tối thiểu hai đơn phù hợp.
- Khi picking, nhập/scan mã lô được yêu cầu; quét nhầm lô sẽ bị chặn và có cảnh báo.
- Sau khi lấy đủ, xác nhận **Đóng gói**, rồi mở **Bàn giao Tài xế**. Ví dụ đơn **10 kg**: **6 kg** hay **11 kg** đều không mở bước ký; đúng **10 kg** mới ký. Nếu cần giao 6 kg và 4 kg cho hai nơi, tạo hai đơn riêng từ đầu, không dùng một đơn 10 kg cho hai lần xác nhận.
- Sau khi ký, đơn ở trạng thái **Đã bàn giao**, chưa trừ tồn. Nếu một cửa sổ khác đã ký đơn, quay về danh sách để xem biên bản và không ký lại.
- Tải và in biên bản, bấm **Xác nhận đã in biên bản**, sau đó **Xác nhận Đã xuất kho** theo quyền. Đừng thử ký hoặc chốt xuất trên demo công khai.

### 8.8 Báo cáo và tem QR

- Trên bản riêng, chọn **Quản lý kho → Báo cáo & Cài đặt → Báo cáo & Truy vết**. Chọn báo cáo tồn kho, lưu kho lâu hoặc kiểm kê, rồi chọn **Xuất Excel** hoặc **Xuất PDF**. Việc tạo tệp có ghi nhật ký xuất.
- Trong **Báo cáo & Truy vết**, nhật ký hiển thị tên vai trò và phân hệ theo ngôn ngữ giao diện (ví dụ **Xác thực**, **Nhập hàng**, **Tồn kho** khi chọn tiếng Việt). Tên đăng nhập, mã lô và mã đối tượng vẫn giữ nguyên để đối chiếu. Nhập mã lô, pallet hoặc ô kệ ở ô đầu; lọc theo tên tài khoản hoặc mã nhân viên đầy đủ (ví dụ `U04`) ở ô thứ hai, rồi bấm **Truy vết** (hoặc Enter). Cột Nhân viên hiển thị cả mã đã lưu và tên tài khoản để đối chiếu. Kết quả giữ nguyên khi bảng tổng quan tự làm mới; muốn lấy kết quả mới, bấm lại **Truy vết**. Xóa cả hai ô rồi bấm **Truy vết** để quay về nhật ký gần nhất.
- Excel theo ngôn ngữ đã chọn. Cột kg/m³ có thể tính tổng; ô **0 kg** là đã đếm bằng 0, còn ô trống là chưa có số đếm. PDF có bố cục A4 nhưng chưa hỗ trợ đủ ngôn ngữ như Excel.
- QR mở thẻ lô, mã ô kệ hoặc đơn xuất. Ví dụ chỉ xem: [thẻ lô mẫu trên Render](https://cold-storage-app-rnop.onrender.com/qr?type=lot&code=LOT-2612-01). QR chứa `127.0.0.1` thuộc bản chạy trên máy riêng, không phải link demo.

---

## 9. Kho lạnh, Heatmap và quy tắc lưu trữ

### 9.1 Các khu vực mẫu

| Khu | Mục đích minh họa | Dải nhiệt độ |
|---|---|---:|
| A | Đông lạnh; thịt và thủy hải sản đông lạnh | `-25°C` đến `-18°C` |
| B | Bảo quản lạnh; sữa, trứng, đồ ăn chế biến | `0°C` đến `4°C` |
| C | Bảo quản mát; rau củ và nông sản | `8°C` đến `12°C` |

Dữ liệu mẫu có 28 ô kệ trên ba khu vực. Đây là cấu hình minh họa trong `models.py`, không phải sơ đồ chuẩn cho một kho thật.

### 9.2 Mã vị trí

Mã có dạng gần như `A1-T1-01`:

- Ký tự đầu: khu vực, ví dụ `A`.
- Phần tiếp theo: dãy, ví dụ `1`.
- `T1`/`T2`: tầng 1 hoặc tầng 2.
- Phần cuối: cột, ví dụ `01`.

Mã QR vị trí có tiền tố `QR-BIN-`; giao diện có thể nhận mã QR hoặc mã vị trí dạng thường.

### 9.3 Tính mức lấp đầy

Ứng dụng so sánh tỷ lệ sử dụng trọng lượng và thể tích:

```text
mức lấp đầy = max(đang dùng / sức chứa trọng lượng,
                  đang dùng / sức chứa thể tích) × 100%
```

Từ mức lấp đầy và trạng thái ô, dashboard phân biệt vị trí còn trống, đang sử dụng, cảnh báo, quá tải, cách ly hoặc chưa khai báo sức chứa. Các ngưỡng cảnh báo chính được cấu hình ở mức 80% và 90%; không nên xem màu Heatmap thay thế quy trình kiểm tra an toàn thực tế.

### 9.4 Nhóm hàng và tương thích

Danh mục mẫu gồm sáu nhóm:

- `thit_song` — thịt sống.
- `hai_san_song` — thủy hải sản sống.
- `thuc_pham_chin` — thực phẩm chín/ăn liền.
- `sua_che_pham` — sữa và chế phẩm sữa.
- `rau_cu_qua` — rau củ quả.
- `nang_mui` — thực phẩm/gia vị nặng mùi.

Khi gợi ý vị trí, ứng dụng kiểm tra nhóm hàng tương kỵ trong cùng ô và các ô liền kề, đồng thời xem nhiệt độ khu vực, sức chứa, trạng thái cách ly và chỗ đang được giữ. Khi Quản trị viên thêm ô, hệ thống tự nối các ô liền kề theo dãy, tầng hoặc cột trong cùng khu; mở chi tiết ô trên Heatmap để xem danh sách. Bộ quy tắc hiện là dữ liệu mẫu có thể cấu hình, không thay thế tiêu chuẩn vệ sinh hoặc quy trình HACCP của đơn vị vận hành.

---

## 10. Kiến trúc và cấu trúc thư mục

**Đọc sơ đồ theo nhu cầu:** xem [kiến trúc chạy thực tế](#101-kiến-trúc-ở-mức-tổng-quát) để biết các phần nối với nhau ra sao; xem [DFD và luồng dữ liệu chi tiết](docs/DFD.md) để theo dõi dữ liệu đi đâu; xem [ERD và đối chiếu lược đồ](docs/ERD.md) để hiểu các bản ghi liên kết thế nào.

### 10.1 Kiến trúc ở mức tổng quát

```mermaid
flowchart TB
    U["Người dùng theo vai trò"]
    B["Trình duyệt<br/>Web, mobile và màn quét nhanh"]
    A["API Starlette · app.py<br/>Xác thực phiên và nhận yêu cầu"]
    W["Nghiệp vụ · models.py<br/>Quyền, kiểm tra và cập nhật"]
    R[("Dữ liệu trong RAM")]
    U --> B
    B <-->|HTML, JSON, QR và báo cáo| A
    A <-->|Yêu cầu và kết quả| W
    W <--> R
    E["Excel / PDF / QR"]
    A --> E
```

- **Trình duyệt:** hai địa chỉ `/` và `/mobile` dùng chung dashboard đầy đủ; `/mobile/staff` dùng màn thao tác nhanh riêng. Hàng chờ ngoại tuyến chỉ dành cho thao tác **quét nhận**, không phải bản sao toàn bộ kho dữ liệu.
- **Kho dữ liệu trong trình duyệt:** `localStorage` giữ phiên, ngôn ngữ, chế độ sáng/tối và hàng chờ quét nhận. Đây không phải cơ sở dữ liệu kho.
- **Máy chủ:** một lần bấm trên web gửi yêu cầu vào `app.py`. API xác thực phiên khi cần rồi gọi `FrostFlowStore`; quy tắc và quyền được kiểm tại máy chủ, không chỉ dựa vào việc hiện/ẩn nút.
- **Triển khai:** dùng cùng kiến trúc khi chạy cục bộ hoặc trên Render. Tình trạng nghiệp vụ trong RAM không phải cơ sở dữ liệu bền vững. Tác vụ 00:00 theo giờ Việt Nam chỉ có thể chạy khi tiến trình đang hoạt động. Thông báo email/SMS và nhiệt độ là mô phỏng trong bản demo.

### 10.2 Tệp và thư mục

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

### 10.3 Luồng dữ liệu xuyên suốt một lô

**DFD** là sơ đồ mô tả tác nhân gửi dữ liệu gì, tiến trình xử lý gì và lưu vào nhóm dữ liệu nào. Luồng dưới đây minh họa đường đi chính; [tài liệu DFD](docs/DFD.md) có sơ đồ ngữ cảnh, phân rã theo phân hệ và các nhánh lỗi.

```mermaid
flowchart TB
    A["1. Tạo phiếu ASN và đối chiếu"]
    B["2. Kiểm tra chất lượng"]
    C["3. Gợi ý và xác nhận ô cất"]
    D[("Tồn kho tại ô kệ")]
    E["4. Lấy hàng FEFO và đóng gói"]
    F["5. Bàn giao, ký và xác nhận in"]
    G["6. Xác nhận xuất kho"]
    A --> B
    B -->|Đạt QC| C
    C -->|Cộng tồn| D
    D -->|Lô đủ điều kiện| E
    E --> F --> G
    G -->|Trừ tồn| H["Cập nhật tồn và nhật ký"]
```

Nhật ký **D7** ghi các bước đổi trạng thái; sơ đồ chính lược bớt mũi tên nhật ký để dễ theo dõi. Hai mốc dễ nhầm khi trình bày: **QC đạt chưa làm tăng tồn**; tồn chỉ tăng khi xác nhận cất đúng ô. **Ký bàn giao chưa làm giảm tồn**; hệ thống trừ tồn tại bước xác nhận xuất sau điều kiện bàn giao và in. Hàng bị cách ly không đi tiếp theo nhánh đạt.

### 10.4 ERD rút gọn của dữ liệu đang chạy

**ERD** mô tả đối tượng và quan hệ. Sơ đồ này giải thích bản ghi trong mã hiện tại, **không phải các bảng SQL đang được triển khai**. Phiếu ASN tham chiếu SKU; khi cất thành công, mã lô trên phiếu được dùng cho lô tồn. Dòng phân bổ FEFO là phần tử trong danh sách `assigned_lots` của đơn, không phải bảng riêng.

```mermaid
%%{init: {"er":{"layoutDirection":"TB"}}}%%
erDiagram
    KHU ||--o{ O_KE : "gồm"
    O_KE ||--o{ LO_TON : "chứa"
    SKU ||--o{ LO_TON : "mã hàng"
    LO_TON ||--o{ DONG_FEFO : "lô nguồn"
    DON_XUAT ||--o{ DONG_FEFO : "phân bổ"
```

Ví dụ, [thẻ QR lô mẫu](https://cold-storage-app-rnop.onrender.com/qr?type=lot&code=LOT-2612-01) cho thấy **mã lô**. Trong dữ liệu demo nguyên gốc tháng 12, lô đó thuộc **SKU-BO-01** và nằm ở **A1-T1-01**. Để hiểu phần giữ chỗ, điều chuyển, kiểm kê, bàn giao và quản trị, xem [ERD chi tiết và đối chiếu lược đồ thiết kế](docs/ERD.md).

---

## 11. Các API chính

Các endpoint dưới đây phục vụ giao diện web và nhận JSON/biểu mẫu tùy chức năng. Phần lớn thao tác nghiệp vụ yêu cầu session; một số chức năng tra cứu QR và liệt kê tài khoản demo không yêu cầu đăng nhập. Quyền cụ thể còn phụ thuộc vào kiểm tra trong mã nguồn.

### Trang và xác thực

| Method | Đường dẫn | Mục đích |
|---|---|---|
| `GET` | `/` | Dashboard |
| `GET` | `/mobile` | Dashboard đầy đủ với bố cục thích ứng |
| `GET` | `/mobile/staff` | Giao diện thao tác nhanh cho nhân viên |
| `GET` | `/qr` | Trang thông tin QR |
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
| `POST` | `/api/admin/zone-temp` | Cập nhật dải nhiệt khu vực |
| `POST` | `/api/admin/users` | Tạo/khóa/mở khóa tài khoản theo quyền |
| `POST` | `/api/alerts/ack` | Đánh dấu cảnh báo đã được ghi nhận |
| `GET` | `/api/export` | Xuất báo cáo Excel/PDF và ghi nhật ký; tham số `lang` chọn ngôn ngữ Excel |

---

## 12. Công nghệ và thư viện

- **Python:** xử lý nghiệp vụ và khởi chạy ứng dụng.
- **Starlette:** web framework bất đồng bộ và định tuyến API.
- **Uvicorn:** ASGI server.
- **HTML/CSS/JavaScript thuần:** giao diện; không cần Node.js hay bước build frontend.
- **openpyxl:** đọc XLSX nhập ASN và tạo workbook báo cáo.
- **Pillow:** dựng ảnh và PDF.
- **qrcode:** tạo QR.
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

Cài các gói bằng `python -m pip install -r requirements.txt`.

---

## 13. Bảo mật, dữ liệu và vận hành

- Session token là token ngẫu nhiên lưu trong bộ nhớ server; phiên bị thu hồi khi đăng xuất và hết hạn sau khoảng 15 phút không hoạt động.
- Mật khẩu được băm bằng PBKDF2-HMAC-SHA256 với salt; mật khẩu demo ban đầu vẫn đơn giản để thuận tiện thử nghiệm.
- Dữ liệu session và dữ liệu nghiệp vụ đều mất khi server dừng.
- Các thay đổi không được ghi xuống database; tải báo cáo là xuất dữ liệu tại thời điểm hiện tại.
- Email/SMS, cảm biến nhiệt độ và kết nối thiết bị kho chưa được tích hợp.
- Chế độ offline của giao diện nhân viên lưu hàng chờ trong trình duyệt; không đồng nghĩa toàn bộ ứng dụng có thể vận hành ngoại tuyến.
- Bản Render công khai chỉ để trình diễn với dữ liệu giả. Không dùng cho kho thật hoặc nhập dữ liệu thật khi chưa có lưu trữ bền vững, cấu hình bảo mật và kiểm thử quyền truy cập đầy đủ.

---

## 14. Khắc phục sự cố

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

Chọn cổng khác theo hướng dẫn [Đổi cổng](#64-đổi-cổng), rồi mở đúng địa chỉ mới trong trình duyệt.

### Đăng nhập không thành công

Kiểm tra tên đăng nhập trong bảng và mật khẩu được người quản lý bản demo cung cấp. Khi tự chạy, kiểm tra đã đặt `FROSTFLOW_DEMO_PASSWORD` trước khi khởi động. Nếu đã đổi mật khẩu trong phiên hiện tại, mật khẩu mới chỉ có hiệu lực đến khi server được khởi động lại.

### Trang không tải được hoặc thiếu giao diện

Nếu dùng link Render, đợi một chút khi trang khởi động lại sau thời gian không truy cập, rồi mở lại link demo. Nếu tự chạy trên máy, khởi chạy từ thư mục dự án chứa `app.py`, `templates/` và `static/`, rồi mở đúng cổng server thông báo. Tải lại trang nếu vừa đổi ngôn ngữ hoặc thấy mã giao diện cũ.

---

## 15. Tài liệu đi kèm

| Tài liệu | Dùng để xem |
|---|---|
| [DFD và luồng dữ liệu](docs/DFD.md) | Sơ đồ và diễn giải theo chương trình đang chạy. |
| [ERD và đối chiếu lược đồ](docs/ERD.md) | Quan hệ dữ liệu thực tế, đối chiếu bản thiết kế quan hệ của nhóm. |
| [DFD PowerPoint của nhóm](DFD_WMS.pptx) | Bản thiết kế gốc, nội dung tệp trùng với PowerPoint trong thư mục Drive. |
| [Dữ liệu nghiên cứu](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/ops-handoff/DATA%20use.zip) và [gói thử nghiệm thuật toán](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/ops-handoff/data%20test.zip) | Hai gói lưu ở nhánh `ops-handoff` để tham khảo và tái lập nghiên cứu. |
| [Thư mục thiết kế của nhóm trên Drive](https://drive.google.com/drive/folders/1kru3-LgZ69TGuP2mqDiFXmbdp_4PetXN) và [bộ ERD + Relational Schema](https://drive.google.com/drive/folders/1KT-gTHOklQvLQSlx2wcpBnBdX2Gca8Nt) | Các tài liệu gốc để xem thêm theo phân hệ. |

PDF, PowerPoint và sơ đồ thiết kế không phải thư viện cần để chạy ứng dụng.

---

**FrostFlow WMS — mô phỏng quản lý kho lạnh, dùng thử trên Render hoặc chạy riêng để thực hành.**
