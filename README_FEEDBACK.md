# Kiểm thử nghiệm thu FrostFlow WMS

## Lượt 12:00 ngày 13/12/2026 (giờ Việt Nam)

- FR-IN-01, NFR-IN-04, bản nền `6726774`: chọn thêm SKU mới trong form ASN, nhập 0 kg hoặc hạn đã qua; phiếu bị từ chối nhưng SKU và nhật ký danh mục đã được tạo, ô tên/mã bị xóa.
- Kiểm trước hai điều kiện đó ngay trên form (ngày kho theo giờ Việt Nam), giữ nội dung để sửa và không gửi yêu cầu lưu phiếu hay danh mục nếu sai. Đầu vào 0,5 kg với hạn bằng đúng ngày hiện tại tạo một SKU và một phiếu có QR. Không đổi quyền, logic CSV/XLSX hoặc kiểm tra phía máy chủ. Đây là kiểm trước khi ghi, không phải giao dịch gộp hai yêu cầu.


## Lượt 08:00 ngày 13/12/2026 (giờ Việt Nam)

- FR-MIS-07/08, NFR-MIS-06, bản nền `62b9b55`: chọn Khu B mà ô dải chuẩn vẫn hiện −25 đến −18°C của Khu A. Form sức chứa dùng giá trị mặc định, kể cả khi chọn bản ghi đã chỉnh; nhãn chọn khu tại phần giả lập vẫn dùng dải mặc định.
- Từ dữ liệu của ô/khu được chọn, hiện đúng giá trị đã ghi nhận, giữ bản nháp trong lúc trang tự làm mới, cập nhật nhãn phần giả lập. Dùng chung trên máy tính và mobile đầy đủ. Không đổi quy tắc nhiệt, quyền thao tác, dữ liệu kho hoặc giới hạn lưu trong bộ nhớ.
- Thử trên tải thử riêng: Khu B 0–4 thành 0–4,5°C; ô A1-T1-01 2.500 thành 2.600 kg, tồn giữ 1.900 kg. Dải có hai đầu bằng nhau và giới hạn thấp hơn tải thực đều bị từ chối, hai thay đổi hợp lệ có nhật ký U01. Quản lý kho không thấy thẻ cấu hình cốt lõi. Không ghi dữ liệu Render.


## Lượt 12:00 ngày 12/12/2026 (giờ Việt Nam)

- FR-IN-10, bản nền `9e48cfa`: định kỳ làm mới dashboard có thể ghi đè những ô trọng số đang sửa. Mẫu `60/20/10/9` bị đưa về `40/25/20/15`. Bản nền cũng nhận `101/-1/0/0` vì chỉ kiểm tổng.
- Bản sửa giữ số đang nhập khi chỉ làm mới dashboard, báo trực tiếp trong form nếu tổng chưa đủ 100 hoặc bất cứ ô nào không phải số nguyên 0–100, không ghi cấu hình hay nhật ký khi sai. Lưu `60/20/10/10` đúng và tải lại thấy đúng bộ đã lưu. Trong mô hình cô lập, `0/100/0/0` cho điểm bằng tiêu chí gần cửa ở từng ô, vẫn chỉ chọn đúng vùng nhiệt. NV cất không được sửa. Không thay thuật toán lọc hoặc giữ chỗ và không ghi dữ liệu Render.



## Lượt 08:00 ngày 12/12/2026 (giờ Việt Nam)

- Bản nền `820279c`, FR-IN-13 và NFR-IN-05: màn gợi ý ở ngưỡng 80% chỉ có cảnh báo, không có nút xử lý cho Quản lý kho. Khi hết chỗ NV cất vẫn thấy nút dành cho quản lý; lệnh giữ chờ không nhả ô. Xử lý từ cửa sổ cũ có thể đổi trạng thái một ASN đã cất.
- Trên máy tính và mobile đầy đủ, chỉ Quản lý kho thấy **Giữ ở khu chờ** và **Từ chối nhận** trong hai tình huống. Giữ chờ hoặc từ chối nhả đúng chỗ giữ của lô, không cộng tồn. Khi mở lại lô chờ cần gợi ý mới; ASN đã cất và quyết định không hợp lệ bị từ chối mà không đổi trạng thái. Chưa bổ sung giao diện chọn khu nhiệt thay thế hoặc quy trình gửi duyệt mới. Không ghi dữ liệu demo công khai.


## Lượt 04:00 ngày 12/12/2026 (giờ Việt Nam)

- Bản nền `0097e53`. FR-MIS-11: lần đầu khu đạt 80%, Quản lý kho xác nhận cảnh báo. Sau khi khu giảm dưới 80% rồi đạt ngưỡng lại, bản cũ giữ nhãn “Đã xử lý” từ lần trước. Bản sửa chỉ giữ xác nhận khi khu còn trong cùng đợt quá tải; giảm dưới ngưỡng thì lần sau cảnh báo mới. Không đổi ngưỡng, không reset cảnh báo nhiệt độ hoặc tồn, và không mở lại cảnh báo nếu giao dịch bị hoàn tác.
- Cô lập: một ô đầy 90% nhưng khu 79,9% không tạo cảnh báo khu; nhập 0,2 kg đúng ô nâng khu lên 80%; chốt xuất 0,2 kg về 79,9%; cất thêm 0,2 kg có cảnh báo mới. Quét ô sai báo “Sai vị trí gợi ý!”, không đổi kg hoặc mức đầy. NFR-MIS-02/07 đo trên trình duyệt nối server thử, không suy ra mức dịch vụ Render.


## Lượt 00:00 ngày 12/12/2026 (giờ Việt Nam)

- Bản nền `13709a0`. FR-INV-04, FR-OUT-02/09: sau khi chốt xuất 1.099,9 kg của lô 1.100 kg, bản cũ gắn lô còn 0,1 kg là không hoạt động, khiến số trên kệ và khả dụng mất 0,1 kg. Điều chỉnh kiểm kê về 0,1 kg cũng gặp lỗi.
- Tại bản thử sạch, xuất lần một giữ đúng 0,1 kg trên ô và đưa tổng khả dụng về 1.250,1 kg (gồm 1.250 kg lô còn lại). Đơn tiếp theo 0,1 kg lấy đúng lô cũ theo FEFO. Khi xuất hết, lô về 0 kg và không còn xuất; tổng khả dụng 1.250 kg. Thử chốt lại không cộng thông báo hay trừ tồn lần hai. Hồi quy trên desktop và mobile đầy đủ; không thử ghi dữ liệu thật.


## Lượt 22:30 ngày 11/12/2026 (giờ Việt Nam)

- Bản nền: `677cba7`. FR-IN-11/12: mở lại gợi ý cùng ASN trong thời hạn từng chuyển ô và khởi động lại thời gian giữ (mẫu 50 kg táo từ C1-T2-02 sang C2-T1-02). Nay giữ ô đã cấp nếu vẫn hợp lệ và giữ nguyên mốc hết hạn; không tạo giữ chỗ trùng cho lô khác, không cộng tồn khi gợi ý.
- Đồng hồ thử cố định: phút 19 lặp vẫn cùng ô/giờ; đúng phút 20 xác nhận cũ bị chặn, gợi ý lại mới mở một mốc mới. Ô sai báo “Sai vị trí gợi ý!”, không đổi tồn; ô đúng cộng đúng 50 kg một lần. Các thao tác ghi trên máy thử riêng. Chromium kiểm mở lại, quét sai rồi đúng ở desktop, mobile đầy đủ và thao tác nhanh.


## Sửa theo phản hồi người dùng, 07/12/2026 (giờ Việt Nam)

- Bản đối chiếu: main và Render live `7cd4766`. Các ca ghi chỉ chạy trên bản thử cô lập.

| Hạng mục | Trước | Sau và kiểm thử |
|---|---|---|
| FR-OUT-07: cân bàn giao | Đơn 10 kg nhập 11 kg vẫn đi tới hỏi chữ ký, đến lúc gửi mới báo sai. | Báo tại ô cân trước chữ ký; nhập lại sai vẫn ở bước cân. 11/10,1/0/trống không gọi API, 10,0 mới mở chữ ký; chữ ký trống không lưu; gửi đúng lưu một lần. Máy chủ cũng yêu cầu cân thực giao khớp đơn. |
| FR-IN-03/04/05/12, FR-OUT-05: nhập và quét | Có ca chỉ báo thoáng qua hoặc phải mở lại thao tác để nhập. | Giữ form và lỗi để chỉnh mã nhận, nhiệt độ QC, ô cất, lô FEFO; mobile hỏi lại ở bước quét. Chromium kiểm mã lô nhận sai rồi đúng, 60°C rồi nhiệt hợp lệ, ô cất sai rồi đúng, quét FEFO sai rồi đúng trên hai giao diện. Số đo có thật ngoài ngưỡng sản phẩm vẫn xử lý QC đúng nghiệp vụ. |
| FR-INV-10: kiểm kê | Lệch trên 10% không lý do có thể để lại số đếm trên phiếu chờ dù gửi bị từ chối; tải nền có thể thay ô nhập. | Kiểm lý do trước khi thay phiếu, giữ ô nhập khi tải nền; mobile hỏi lại từng mục, chấp nhận đếm 0 nếu hợp lệ và có lý do khi bắt buộc. |

- 19 unit test đạt, kiểm Chromium desktop/mobile và API đăng nhập/tổng quan/hồ sơ đủ 11 vai trò. Chưa nghiệm thu mọi biểu mẫu, ngôn ngữ giao diện, lỗi ngoại tuyến hoặc máy quét thật.

## Lượt 15:00 ngày 07/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `8490e8d`; trang chính và mobile HTTP 200. Các ca xuất tệp dưới đây chỉ chạy trên bản cô lập.

| Hạng mục | Trước | Sau | Bằng chứng cô lập |
|---|---|---|---|
| Khổ PDF FR-OUT-06/07, FR-MIS-13 | Xuất 1240 × 1754 pt, không phải A4 | Khai báo đúng 150 DPI; mọi trang là 595,2 × 841,92 pt (~A4) | Đo biên bản, tem và ba trang PDF tồn kho qua API; giải mã QR kỹ thuật số từ ảnh tem 150 DPI. |
| Tên và chữ ký dài | Cắt ở 34 ký tự và có thể lấn cột | Tự xuống dòng theo chiều rộng thật, tăng chiều cao dòng và chia trang | Biên bản 10 kg hiển thị đầy đủ hai tên dài có dấu, không lấn cột. Xem trang thứ hai báo cáo tồn, kiểm thêm từ dài không có dấu cách. |

- Đủ 17 unit test; 11/11 vai trò qua API đăng nhập, tổng quan và hồ sơ. Excel tồn vẫn đọc được đủ mã mẫu; trình tự ký → xác nhận in → chốt xuất vẫn hoạt động. Chưa thử máy in, quét QR trên giấy hay mọi mẫu báo cáo.

## Lượt 10:00 ngày 07/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `1dc25a4`; trang chính và mobile HTTP 200 sau một lần retry. Không ghi dữ liệu trên Render.

| Hạng mục | Trước | Sau | Bằng chứng cô lập |
|---|---|---|---|
| Chốt xuất FR-OUT-08/09 | Đã ký là chốt được, chưa xác nhận in vẫn trừ tồn | Tải PDF không tự tính đã in; NV xuất/Quản lý xác nhận đã in trước khi thấy nút chốt. API chặn chốt sớm, không trừ tồn hoặc gửi thông báo. | Đơn 10 kg: hủy xác nhận thì không hiện nút chốt, xác nhận xong mới chốt được; trừ đúng 10 kg và ghi một thông báo giả lập kể cả chốt lặp. |
| Biên bản FR-OUT-07/FR-MIS-13 | PDF trên Linux lỗi dấu do thiếu phông chữ | Gói phông Việt vào ứng dụng; tải PDF thấy dự kiến/thực giao 10 kg, tên tài xế và chữ ký có dấu. | Chromium tải một trang PDF, xem ảnh trang PDF; nhập 11 kg cho đơn 10 kg bị từ chối, 10 kg mới ký được. |

- 15 unit test đạt; Chromium 158 chạy luồng Xuất hàng, 11/11 vai trò qua API đăng nhập/tổng quan/hồ sơ, trang mobile mở. Chưa xác minh máy in thật; nút ghi xác nhận của nhân viên, không phải tín hiệu máy in. Thông báo là giả lập.

## Lượt 06:00 ngày 07/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `fa5dda3`; trang chính và mobile HTTP 200. Không ghi dữ liệu kiểm thử trên web công khai.
- FR-INV-03: Quét HSD trước đây đánh dấu lô có HSD bằng ngày hiện hành là Hết hạn. Nay lô đó hiển thị Cận Date và “Hạn dùng hôm nay”; chỉ lô qua ngày HSD là Hết hạn. Kiểm cả biên 7/8 ngày và lô cách ly/đã hủy. Chưa triển khai lịch quét 00:00 hay chuẩn hóa múi giờ.
- FR-INV-06/12: Trên bản cô lập, cảnh báo tồn an toàn ở 49 và 50 kg nhưng không ở 51 kg với ngưỡng 50 kg. Báo cáo Aging mặc định lấy lô 91 ngày, loại lô 89/90 ngày và lô đã hủy. 12 unit test và kiểm nhanh API đăng nhập/tổng quan/hồ sơ 11/11 vai trò đạt.

## Lượt 00:00 ngày 07/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `66870a6`, trang chính và mobile HTTP 200. Tất cả ca ghi dữ liệu bên dưới chỉ chạy trên bản cô lập.
- FR-IN-04/12, FR-INV-04: Đối chiếu lại lô đã cất từng đưa ASN về chờ QC; cất thêm lần nữa làm phát sinh hai bản ghi và tổng tồn tăng từ 20 lên 40 kg. Nay từ chối đối chiếu nhận lại (HTTP 400), hướng dẫn xem Tồn kho, và giữ nguyên một bản ghi 20 kg. Kiểm lại bằng mã lô, mã ASN và ID ASN.
- FR-IN-05/06/08: Hai đầu dải nhiệt được chấp nhận; cao hơn đầu trên 0,1°C bị cách ly và không gợi ý cất. 11 unit test đạt; 11/11 vai trò qua API đăng nhập, tổng quan và hồ sơ. Chưa xác minh thiết bị quét thật hoặc tải trên Render.

## Lượt 18:00 ngày 06/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `156da44`; trang chính và mobile HTTP 200. Không ghi dữ liệu trên web công khai.
- FR-MIS-01/11: Heatmap chọn đúng tỷ lệ cao hơn giữa tải trọng và thể tích. Khu thử không cảnh báo ở 79,9%, cảnh báo ở 80%. Trước sửa, thêm ô chưa khai báo thể tích làm mức đầy tụt từ 80% xuống 53,3% và ẩn cảnh báo; sau sửa, ô thiếu một định mức không tính là sức chứa khả dụng, mức đầy và cảnh báo được giữ đúng. Kiểm thêm khu chỉ có ô chưa cấu hình.
- NFR-MIS-07: hai phiên Chromium cô lập; xác nhận xuất 50 kg ở phiên NV xuất kho, phiên Quản lý tự hiện 1.100 → 1.050 kg trong 3,87 giây (28 ô, 16 lô; một lần đo, không phải kiểm tải/vận hành thực). 11/11 tài khoản thử đăng nhập và xem tổng quan/hồ sơ; 10 unit test đạt.

## Lượt 12:00 ngày 06/12/2026 (giờ Việt Nam)

- Đầu lượt: GitHub main và Render live `330deba`; trang chính và mobile HTTP 200. Không ghi dữ liệu trên web công khai.
- FR-OUT-03: Chọn một đơn đã thuộc Wave cùng một đơn mới từng trả HTTP 200, đổi mã Wave của đơn cũ nhưng vẫn để đơn đó trong danh sách Wave trước. Nay từ chối cả yêu cầu (HTTP 400), giữ nguyên Wave cũ; giao diện bỏ ô chọn cho đơn đã gom hoặc không còn đủ điều kiện. Không ghi một phần phân bổ FEFO nếu gom đơn chờ gặp lỗi. Kiểm lại bằng API, unit test và Chromium trên desktop.
- Hồi quy cô lập: 8 unit test đạt; 11/11 vai trò đăng nhập và xem tổng quan/hồ sơ. Đã thử tạo đơn/FEFO, chặn sai lô, đóng gói, xuất tem và biên bản PDF, chặn bàn giao lệch kg và chốt trước ký; chốt hai lần không trừ tồn hay tạo thông báo giả lập lần hai. Chưa xác minh gom theo khu, in thực tế, quét thật hay thời gian phản hồi tại hiện trường.

## Lượt 06:00 ngày 06/12/2026 (giờ Việt Nam)

- Bản đối chiếu đầu lượt: GitHub main và Render live `1575ca6`. Trang chính và mobile trả HTTP 200 sau kiểm tra lại.
- FR-INV-09/10, NFR-INV-02: Tái hiện trên bản cô lập: kiểm kê lệch ở ô nguồn, sau đó điều chuyển lô sang ô khác; duyệt phiếu cũ trả 200 và thay tồn từ 1.250 thành 1.251 kg. Bản sửa kiểm lại vị trí và tồn dưới khóa trước khi duyệt. Cùng ca trả 400, giữ 1.250 kg và phiếu vẫn chờ để Quản lý từ chối/kiểm lại. Thử thêm tồn bị ghi giảm sau khi đếm, duyệt phiếu còn hợp lệ, và gửi duyệt lại.
- Hồi quy: 5 unit test đạt; điều chuyển bằng mã nguồn/đích đúng và chặn sai mã đích; tra theo mã lô trả vị trí, SKU, lượng và HSD; 11/11 tài khoản demo qua đăng nhập/tổng quan/hồ sơ trong môi trường cô lập. Chưa xác nhận UI mọi vai trò, thời gian hiển thị, tranh chấp nhiều tiến trình hay máy quét thật.

## Lượt 00:00 ngày 06/12/2026 (giờ Việt Nam)

- Bản đối chiếu GitHub/Render trước khi sửa: `129d835`. Trang chính và mobile trả HTTP 200; không ghi dữ liệu trên Render.
- FR-IN-01: Tệp CSV thử có dòng hợp lệ rồi dòng khối lượng 0 trước đây báo HTTP 400 nhưng vẫn tạo một ASN, làm lần tải lại có nguy cơ tạo trùng. Nay kiểm tra tất cả bản ghi trước khi lưu; HTTP 400 chỉ rõ bản ghi số 2 và số ASN/audit lưu thêm bằng 0. CSV và XLSX hợp lệ vẫn nhập được; ASN nhập thành công vẫn in lại tem.
- Hồi quy trên bản chạy cô lập: đăng nhập và gọi tổng quan/hồ sơ với đủ 11 vai trò; tạo ASN/QR, chênh lệch khối lượng, sai SKU, chặn QC trước đối chiếu, QC đạt và cách ly, HSD cũ/khối lượng 0, giữ ô riêng, nhập tay mã ô sai/đúng và nhả giữ chỗ. Chưa nghiệm thu UI theo từng vai trò, hiệu năng hoặc máy quét thật. Tình trạng triển khai của bản sửa được xác minh riêng trên Render.

## Tiến độ sửa trong workspace

Bảng nghiệm thu bên dưới giữ kết quả trên Render tại thời điểm rà soát. Các thay đổi dưới đây nằm trong workspace, chưa triển khai lên Render.

| Hạng mục | Kiểm tra trước khi sửa và kết quả cập nhật |
|---|---|
| Quyền truy vết, tem và snapshot | Commit `5540c92` đã giới hạn truy vết, tách quyền xuất tem NV đóng gói, lọc ASN/tồn/kiểm kê và sửa Excel số đếm 0. Kiểm lại với 11 tài khoản mới. |
| Quyền thao tác | Đã bổ sung hồ sơ quyền đủ 11 vai trò, ẩn các nhóm nút ngoài quyền ở các luồng chính và lọc tab mobile. API hạn chế xác nhận cảnh báo, bảo vệ tài khoản Admin khỏi Quản lý đổi vai trò và chỉ trả tài khoản mẫu ở danh sách demo. Chốt theo PDF: QC ghi kết quả, Quản lý xử lý ngoại lệ, Quản lý/NV xuất chốt xuất. |
| Điều chuyển và kiểm kê | Quản lý lập lệnh chờ, mobile yêu cầu mã ô nhập/quét độc lập. Kiểm lại đích khi hoàn tất điều chuyển và chặn gửi lại nhiệm vụ kiểm kê đã xử lý. Còn cần thử thiết bị quét thật. |
| FEFO và chốt xuất | Commit trước đã hoàn tác kg/trạng thái một phần. Đã khóa phân bổ/chốt xuất trong một tiến trình và hoàn tác thêm thể tích, pallet, trạng thái ô và audit khi lỗi ở dòng sau. Ca hai luồng và lỗi giả lập đã qua. |
| Biên bản bàn giao | Bổ sung nhập khối lượng thực giao riêng và xuất biên bản có chữ ký, tách khỏi tem. Kiểm giá trị trong Excel và tạo PDF thành công. Xác nhận biên bản đã in vẫn cần hoàn thiện. |

Các mục vẫn mở gồm lưu bền dữ liệu/audit, giao dịch qua nhiều tiến trình, lịch HSD/kiểm kê, điểm nghẽn từ giao dịch thật và các bài nghiệm thu hiệu năng/thiết bị ở cuối tài liệu.

**04/12/2026 · Mã cục bộ `fdb523c`** · Có luồng chính cho cả bốn phân hệ, chưa đủ điều kiện nghiệm thu toàn bộ. Hai lỗi cũ đã qua kiểm thử lại cục bộ là QC trước đối chiếu và phân bổ tuần tự hai đơn vào cùng lượng tồn. Trên Render, danh sách tài khoản trong Dashboard đã giới hạn cho Admin và Quản lý. Các điểm cần sửa trước gồm quyền đọc/ghi theo chức vụ, ghi tồn nguyên tử, ngày giờ và tác vụ định kỳ, quét thực tế và chứng từ bàn giao.

## Phạm vi

- Đối chiếu 53 FR và 21 NFR theo đúng mã trong [PDF đặc tả](./B%E1%BA%A3ng%20ph%C3%A2n%20c%C3%B4ng%20Task%20-%20FR_NFR.pdf). [README dự án](./README.md) dùng làm tài liệu bổ sung để hiểu vai trò và giới hạn của bản demo.
- **Render** · Chrome desktop 1440 px và mobile 390 px. Thử đủ 11 lựa chọn vai trò, mở các tab hiện hữu, đọc số lượng nhóm dữ liệu Dashboard, đăng xuất và kiểm lại phiên. Hai HTML, hai JavaScript và CSS trả 200 và khớp workspace sau chuẩn hóa xuống dòng. Chưa xác định SHA backend. Không ghi giao dịch kho lên bản công khai.
- **Cục bộ** · Tạo 11 tài khoản riêng bằng mật khẩu ngẫu nhiên, đăng nhập bằng tên/mật khẩu. Thử API qua Starlette TestClient trên dữ liệu tách biệt. Phép thử thời gian cục bộ không gồm mạng và render. Các mục chưa thử thiết bị, tải, dữ liệu đại diện hoặc luồng thực địa được ghi rõ. [Render](https://cold-storage-app-rnop.onrender.com/)

## Quyền của từng chức vụ

Tất cả 11 vai trò đăng nhập đúng tên trên desktop và mobile. Đăng xuất trả 200, kiểm lại hồ sơ bằng phiên cũ trả 401, không thấy lỗi JavaScript chưa xử lý trong lượt desktop. Mobile hiện chung **Tổng quan / Nhận & QC / Cất hàng / Lấy FEFO / Kiểm kê** cho cả 11 vai trò, các nút điều hướng cao 48 px. Một nút hiện trên màn hình chỉ chứng minh UI hiển thị nó.

| Chức vụ | Tab desktop trên Render | Kết quả theo vai trò và điểm cần chỉnh |
|---|---|---|
| Quản trị viên | Tổng quan, Nhập, Tồn, Xuất, Cảnh báo, Báo cáo | Thấy cấu hình kho. Cục bộ qua kiểm quyền cấu hình, QC, gợi ý, duyệt kiểm kê và chốt xuất. Quyền QC/chốt xuất vượt cách hiểu chặt theo NFR-IN-05/NFR-OUT-03. Chốt với đặc tả và áp cùng chính sách vào UI/API. |
| Quản lý kho | Tổng quan, Nhập, Tồn, Xuất, Cảnh báo, Báo cáo | Tab cấu hình Admin đã ẩn, API cấu hình và ghi QC trả 403. Nút QC vẫn hiện. Duyệt lệch được. Cần khối quản lý tài khoản riêng nếu vẫn cho Quản lý gán vai trò, đồng thời bảo vệ tài khoản cấp cao khỏi bị đổi vai trò ngoài phạm vi. |
| NV nhận hàng | Nhập, Tồn | Tạo/import ASN và đối chiếu được. Vẫn thấy nút QC và cất, API tương ứng trả 403. Giữ đúng thao tác nhận hàng trên cả desktop/mobile. |
| NV QC | Nhập | Ghi QC sau đối chiếu được; gợi ý và chốt xuất trả 403. Vẫn thấy form lưu ASN và nút cất. Snapshot Render trả 0 tài khoản, 0 đơn xuất, 0 audit, nhưng có 4 nhiệm vụ kiểm kê và 16 mục tồn. |
| NV cất hàng | Tổng quan, Nhập, Tồn | Giữ chỗ và xác nhận cất được. Vẫn thấy nút tạo ASN và QC. Backend còn cho tạo lệnh điều chuyển; đối chiếu lại yêu cầu Quản lý lập lệnh và NV chỉ hoàn tất. |
| NV lấy hàng | Tồn, Xuất | Xác nhận đúng lô FEFO được, chốt xuất bị 403. Vẫn thấy nút tạo đơn và gom Wave. Cần ưu tiên danh sách lô được giao và nút xác nhận quét. |
| NV đóng gói | Xuất | Đóng gói được, chốt xuất bị 403. Vẫn thấy nút tạo đơn/gom Wave. Endpoint báo cáo tồn cũng trả 200 cục bộ; nếu nhiệm vụ chỉ là in tem, giới hạn loại báo cáo được xuất. |
| NV xuất kho | Tồn, Xuất | Tạo đơn, bàn giao, chốt xuất và xuất Excel được. Backend còn cho picking/đóng gói; phù hợp README mô tả điều phối, cần xác nhận nếu nhóm muốn tách nhiệm vụ theo đặc tả. |
| NV kiểm kê | Tồn | Thấy tạo danh sách và gửi đếm. Gửi lệch được, tự duyệt bị 403. Cần yêu cầu quét đúng mã ô thực thay vì dùng mã đã có trong nhiệm vụ mobile. |
| Kế toán kho | Tồn, Báo cáo | Xuất được Excel tồn, Aging và kiểm kê. Mobile vẫn hiện cất/lấy hàng. API kiểm kê duyệt, QC, chốt xuất đều 403. |
| Ban Giám đốc | Tổng quan, Cảnh báo, Báo cáo | Xuất báo cáo được, API cấu hình/QC/chốt xuất trả 403. Mobile vẫn hiện đủ tab thao tác kho; Dashboard còn trả chi tiết ASN/kiểm kê như các vai trò khác. |

**Phép thử API tại chỗ.** Dùng đối tượng kiểm thử không tồn tại để phân biệt `403` do không có quyền với `400` sau khi qua cổng quyền. QC qua cổng cho Admin/NV QC; gợi ý cho Admin/Quản lý/NV cất; chốt xuất cho Admin/Quản lý/NV xuất; cấu hình nhiệt cho Admin; duyệt kiểm kê cho Admin/Quản lý. Excel tồn trả 200 với Admin, Quản lý, NV đóng gói, NV xuất kho, Kế toán, Ban Giám đốc; năm vai trò còn lại trả 403. **API truy vết trả 200 cho cả 11**. Nếu NV kho cần truy đúng lô theo FR-MIS-05, giới hạn theo lô/phạm vi công việc, phân trang, và dành truy vấn toàn kho cho các vai trò đã duyệt. [app.py](./app.py#L239) · [app.py](./app.py#L707)

**Rà soát thêm từ mã.** API xác nhận cảnh báo chỉ yêu cầu đăng nhập. API lựa chọn tài khoản demo hiện lấy toàn bộ danh sách người dùng, nên cần giới hạn trong môi trường demo và chỉ trả tài khoản mẫu được chỉ định. Dashboard vẫn trả ASN, tồn và kiểm kê cho các vai trò không có màn hình tương ứng. Chuẩn hóa ma trận quyền giữa PDF, README, hồ sơ, menu, nút, truy vấn đọc và API ghi. [app.py](./app.py#L207) · [app.py](./app.py#L692) · [app.py](./app.py#L837) · [models.py](./models.py#L2045)

## Các bài đã chạy

| Bài kiểm thử | Bằng chứng |
|---|---|
| Nhập hàng phân vai | NV nhận import thành công 1 dòng CSV. ASN có HSD hôm qua bị 400; QC trước đối chiếu bị 400; đối chiếu → QC → gợi ý → cất đúng ô thành công. Mã ô sai bị 400, ngày nhập là ngày chạy. |
| Kiểm kê lệch | NV kiểm kê gửi lệch +1 kg; tồn giữ nguyên trước khi Quản lý duyệt, sau duyệt tăng đúng 1 kg. |
| FEFO và bàn giao | Đơn đầu nhận toàn bộ **1.454 kg** tồn khả dụng của SKU thử. Đơn hai cùng lượng bị 400 và không để lại đơn thừa. Picking sai bị chặn, picking đúng → đóng gói → bàn giao → chốt xuất thành công. Hai yêu cầu chốt tuần tự cùng đơn đều được xử lý. Chưa thử tranh chấp giữa worker hoặc rollback khi lỗi giữa nhiều dòng. |
| Excel và PDF | Tồn, Aging và kiểm kê xuất XLSX 200 bằng tài khoản Kế toán, có timestamp. PDF tồn trả 200 và không có cấu hình quyền hạn chế sửa. |
| Tốc độ và phiên | Tra cứu TestClient trả đủ 1.000 lô trong 54 ms. Render từ bấm đăng nhập tới tên vai trò đã hiện khoảng 0,86–1,60 giây, chỉ là số đo mẫu của đăng nhập. Cục bộ polling nền ở phút 14 không gia hạn phiên, ở phút 16 trả 401 với Quản lý, QC và Ban Giám đốc. |

## Đối chiếu đầy đủ 74 mã

**Có** = có chức năng chính bằng thử nghiệm hoặc mã nguồn, ghi rõ phần cần xác nhận nếu còn. **Một phần** = có luồng nhưng thiếu điều kiện của PDF. **Chưa đạt** = sai lệch cụ thể. **Chưa đo** = chưa có phép đo nghiệm thu đúng điều kiện.

### Nhập hàng · 13 FR, 6 NFR

| Mã | Tiêu chí | Kết quả và việc còn lại |
|---|---|---|
| FR-IN-01 | Tạo/import ASN | **Một phần.** CSV chạy; có nhánh XLSX, cần thử file nhóm dùng và lỗi giữa tệp. ASN có kg/pallet/m³, thiếu kích thước riêng và dải nhiệt hiện lấy từ SKU. |
| FR-IN-02 | Mã lô/pallet và tem QR | **Có.** Tạo ASN có QR; nghiệm thu tem thực in bằng thiết bị quét. |
| FR-IN-03 | Nhận diện mã và nhập tay | **Một phần.** Có ô mã trên web/mobile; chưa xác nhận camera hoặc máy quét bàn phím. |
| FR-IN-04 | Đối chiếu số lượng/mã hàng | **Một phần.** Desktop có SKU thực nhận, mobile chỉ gửi mã lô/kg. Kiểm thêm ca SKU sai, lượng lệch. |
| FR-IN-05 | Ghi nhiệt độ lõi | **Có.** Tài khoản QC ghi được sau đối chiếu. |
| FR-IN-06 | Kết quả QC theo ngưỡng | **Có.** Chặn trước đối chiếu, nhiệt trong dải cho qua; thử thêm hai điểm biên và nhiệt vượt dải. |
| FR-IN-07 | Ghi loại lỗi, lượng lỗi, ghi chú | **Một phần.** Có trường nghiệp vụ phía desktop/backend; mobile nhập nhiệt và mặc định bao bì đạt. |
| FR-IN-08 | Cách ly hàng không đạt | **Một phần.** Có nhánh cách ly toàn phần. Thiếu định danh phần lỗi riêng để theo dõi lô có lỗi cục bộ. |
| FR-IN-09 | Lọc vị trí hợp lệ | **Một phần.** Lọc sức chứa/cách ly/nhóm kỵ. Có dung sai nhiệt ±2,5°C và ô thêm mới thiếu liên kết liền kề. |
| FR-IN-10 | Xếp hạng theo bốn trọng số | **Có.** Có cấu hình và gợi ý. Kiểm fixture thay đổi từng trọng số để xác nhận thứ tự. |
| FR-IN-11 | Giữ chỗ 20 phút, hủy và nhả | **Một phần.** Có giữ chỗ và kiểm hết hạn trong store. Hủy hộp thoại mobile chưa nhả ngay; cần thử nhiều phiên. |
| FR-IN-12 | Xác nhận đúng ô và vùng nhiệt | **Một phần.** Cục bộ chặn mã ô sai và kiểm giữ chỗ/ô khi cất. Thiếu bằng chứng quét thật và xử lý xác nhận đồng thời. |
| FR-IN-13 | Hết vị trí, khu ≥80%, quản lý xử lý | **Một phần.** Có cảnh báo và các phương án. Cần trạng thái chờ riêng và danh sách ngoại lệ. |
| NFR-IN-01 | Gợi ý ≤3 giây | **Chưa đo.** Đo từ thao tác đến khi hiện kết quả với bộ vị trí đại diện. |
| NFR-IN-02 | Phản hồi quét nhận ≤2 giây | **Chưa đo.** Đo với máy quét thật, từ lúc đọc mã đến khi thấy kết quả. |
| NFR-IN-03 | ≥10 nhân viên, không giữ trùng | **Chưa đo.** Có khóa một tiến trình. Chạy 10 phiên riêng cùng lúc trên staging, có đủ ô hợp lệ. |
| NFR-IN-04 | HSD, số lượng, nhiệt hợp lý | **Có.** HSD hôm qua bị chặn; mã kiểm lượng dương và giới hạn nhiệt. Kiểm múi giờ và biên ngày. |
| NFR-IN-05 | Chỉ QC ghi, chỉ Quản lý duyệt ngoại lệ | **Chưa đạt theo PDF.** Admin vẫn có cả hai quyền; Quản lý và NV nhận bị chặn ghi QC. |
| NFR-IN-06 | 100% ràng buộc vị trí | **Một phần.** Kiểm fixture vùng nhiệt, tải, thể tích, cách ly và ô kề sau khi sửa liên kết và chốt dung sai. |

### Tồn kho · 14 FR, 3 NFR

| Mã | Tiêu chí | Kết quả và việc còn lại |
|---|---|---|
| FR-INV-01 | Thêm/sửa/vô hiệu SKU và Lot/Batch | **Một phần.** Có SKU, thiếu quản trị Lot/Batch tương đương. |
| FR-INV-02 | Safety Stock theo SKU | **Có.** Trường cấu hình theo SKU; cần lưu bền. |
| FR-INV-03 | HSD/cận date theo ngưỡng, chạy định kỳ | **Một phần.** Có chạy ngay và ngày thực; chưa có lịch 00:00. |
| FR-INV-04 | Cập nhật tồn và trạng thái ô sau giao dịch | **Một phần.** Luồng chính chạy, cần giao dịch nguyên tử khi có nhiều dòng và khi điều chuyển. |
| FR-INV-05 | Danh sách kiểm kê ABC theo ca | **Một phần.** Có tạo ngay theo nhóm ABC gán sẵn; thiếu lịch đầu ca và phân nhóm từ tần suất xuất. |
| FR-INV-06 | Cảnh báo Safety Stock ≤ ngưỡng | **Có.** Có cảnh báo mức nghiêm trọng; thử đúng ngưỡng và khi cảnh báo phát sinh lại. |
| FR-INV-07 | Báo và chặn lấy sai lô | **Có.** Picking sai bị 400; kiểm thêm phản hồi/âm báo trên điện thoại thật. |
| FR-INV-08 | Cách ly ô, chặn cất/lấy | **Một phần.** Có bộ lọc và kiểm lúc cất. Kiểm thêm lô đã phân bổ rồi mới cách ly, luồng điều chuyển có phê duyệt. |
| FR-INV-09 | Điều chuyển nội bộ đúng luồng và mã ô | **Một phần.** NV cất còn tạo lệnh, mobile gửi mã nguồn/đích sẵn có, cần kiểm lại sức chứa và điều kiện đích khi hoàn tất. |
| FR-INV-10 | Quét ô, gửi đếm và Quản lý duyệt lệch | **Một phần.** Duyệt +1 kg thử thành công; mobile chưa bắt quét mã ô độc lập. |
| FR-INV-11 | Danh sách ô/dãy dưới 30% | **Một phần.** Có gợi ý ghép/dồn, chưa liệt kê đầy đủ mọi ô theo ngưỡng. |
| FR-INV-12 | Excel Aging, mặc định 90 ngày | **Có.** Xuất thử thành công; kiểm biên đúng 90 ngày theo ngày nhập và múi giờ. |
| FR-INV-13 | Tra cứu SKU/lô, vị trí, lượng, HSD | **Có.** Có giao diện và API; trả đủ 1.000 dòng trong thử cục bộ. |
| FR-INV-14 | Tự lập/kết xuất phiếu hủy sau xác nhận | **Một phần.** Có tạo tay, duyệt và tải file; thiếu tự lập đủ điều kiện. |
| NFR-INV-01 | Hiển thị đủ kết quả ≤2 giây | **Chưa đo.** API cục bộ 54 ms/1.000 kết quả; chạy staging đo tới lúc trình duyệt hiển thị đủ. |
| NFR-INV-02 | Khóa dòng chống cập nhật đụng nhau | **Một phần.** Khóa theo lô trong RAM; điều chuyển và chốt nhiều lô chưa nằm chung giao dịch. |
| NFR-INV-03 | Audit bất biến, đủ ID/thời gian | **Chưa đạt.** Có audit trong RAM, cần lưu bền, bất biến và gắn ghi audit cùng giao dịch. |

### Xuất hàng · 9 FR, 3 NFR

| Mã | Tiêu chí | Kết quả và việc còn lại |
|---|---|---|
| FR-OUT-01 | Lập phiếu xuất | **Có.** Đơn hợp lệ tạo được; thiếu tồn không để lại đơn thừa. |
| FR-OUT-02 | Tự gán FEFO | **Có ca tuần tự.** Đơn thứ hai tranh 1.454 kg bị chặn. Khóa giao dịch phân bổ và thiết kế nhả giữ lượng khi hủy/hết hạn. |
| FR-OUT-03 | Gom Wave theo SKU/khu | **Một phần.** Có nhóm theo SKU và kiểm SKU; thiếu chọn khu và danh sách tuyến lấy chung. |
| FR-OUT-04 | Danh sách lấy hàng theo lô/vị trí | **Có.** Gán lô kèm ô, tầng và kg; cần in/đọc tại hiện trường. |
| FR-OUT-05 | Quét xác nhận picking | **Một phần.** Có hộp nhập mã và kiểm server; thử thiết bị quét thật. |
| FR-OUT-06 | Đóng gói và tem QR/PDF | **Có.** Đóng gói thử thành công và có luồng in tem; kiểm chất lượng in/quét lại QR. |
| FR-OUT-07 | Đối chiếu thực giao và ký biên bản | **Một phần.** Backend nhận chữ ký và kg. UI gửi kg dự kiến; PDF thiếu chữ ký và kg thực nhập. |
| FR-OUT-08 | Thông báo giả lập sau bàn giao | **Một phần.** Có nhật ký giả lập khi chốt xuất; cần thống nhất mốc đã bàn giao/in theo PDF. |
| FR-OUT-09 | Chốt xuất sau bàn giao/in và cập nhật tồn | **Một phần.** Chốt tuần tự được, có kiểm bước bàn giao. Thiếu xác nhận in và giao dịch nhiều lô có rollback. |
| NFR-OUT-01 | Phản hồi quét picking <2 giây | **Chưa đo.** Cần máy quét và dữ liệu đại diện. |
| NFR-OUT-02 | Nút ≥48 px, tối đa 3 lần chạm | **Một phần.** Thanh điều hướng đo 48 px; cần đo nút từng dòng và đếm chạm với quét thật. |
| NFR-OUT-03 | Chỉ NV xuất kho hoặc Quản lý chốt xuất | **Chưa đạt theo PDF.** Admin cũng qua cổng quyền. NV lấy và NV đóng gói bị chặn. |

### Quản trị và phân tích · 17 FR, 9 NFR

| Mã | Tiêu chí | Kết quả và việc còn lại |
|---|---|---|
| FR-MIS-01 | Heatmap theo max(tỷ lệ tải, tỷ lệ thể tích) | **Có.** Có tính hai tỷ lệ và hiển thị Heatmap; đối chiếu một ô có thể tích chi phối và một ô có tải chi phối. |
| FR-MIS-02 | Dashboard tổng quan | **Có.** Render mở Tổng quan theo vai trò; chỉ số điểm nghẽn còn hạn chế ở FR-MIS-14. |
| FR-MIS-03 | Thuộc tính SKU/nhóm kỵ | **Có.** Có dải nhiệt, shelf life, ngưỡng và ma trận nhóm; kiểm khi chỉnh một nhóm ảnh hưởng nhiều SKU. |
| FR-MIS-04 | Quản lý tài khoản và phân quyền | **Một phần.** Có 11 vai trò và RBAC; còn lệch quyền đọc, nút, mobile và khối quản lý của Quản lý. |
| FR-MIS-05 | Truy vết trọn chuỗi theo lô/pallet | **Một phần.** Có tìm audit, API giới hạn 100 dòng và cho tất cả vai trò. Cần lưu bền/phân trang và phạm vi truy vết. |
| FR-MIS-06 | Admin khóa và thu hồi mọi phiên | **Có trong mã.** Nghiệm thu bằng hai phiên cùng tài khoản trên staging. |
| FR-MIS-07 | Cấu hình sức chứa từng ô | **Có.** Admin có thao tác riêng; cần lưu bền. |
| FR-MIS-08 | Cấu hình dải nhiệt chuẩn theo khu | **Có.** Cục bộ cổng quyền chỉ Admin. |
| FR-MIS-09 | Nhiệt độ demo, tự mô phỏng và ghi lệch | **Có.** Có vòng 5 phút và chỉnh tay. Chưa theo dõi dài hạn/qua lần restart. |
| FR-MIS-10 | Báo cáo kiểm kê và chênh lệch | **Có.** XLSX xuất thành công; sửa cách hiển thị số thực đếm 0 nếu đang thành dấu gạch. |
| FR-MIS-11 | Cảnh báo khu từ 80% | **Có.** Có tính cảnh báo; thử chuyển từ dưới 80% lên đúng 80% và tình huống tái phát. |
| FR-MIS-12 | Biểu đồ lô hủy theo tháng | **Một phần.** Có biểu đồ và số mẫu; cần tổng hợp theo tháng từ phiếu thật. |
| FR-MIS-13 | Báo cáo Excel/PDF | **Có.** Tải thử 200; rà đúng dữ liệu từng tên báo cáo và tiếng Việt trên PDF deploy. |
| FR-MIS-14 | Điểm nghẽn từ dữ liệu vận hành | **Chưa đạt.** Thời lượng nhận/cất/lấy còn dùng giá trị mặc định. Tính bằng các mốc giao dịch thật, có kỳ thống kê. |
| FR-MIS-15 | Ba loại điểm nghẽn | **Một phần.** Có phân loại; thời lượng chưa đo từ giao dịch và thiếu tổng hợp bất thường QC. |
| FR-MIS-16 | Cấu trúc kho, ô kề và QR | **Một phần.** Thêm ô và QR; cần bổ sung cấu hình khu và dựng lại liên kết liền kề hai chiều. |
| FR-MIS-17 | Đăng nhập và quyền theo vai trò | **Có đăng nhập.** 11/11 trên Render và 11 tài khoản mới cục bộ; quyền nghiệp vụ còn các điểm ở bảng vai trò. |
| NFR-MIS-01 | Timestamp, audit xuất file và khóa PDF | **Một phần.** XLSX có thời gian/người xuất, có audit. PDF raster chưa có quyền hạn chế chỉnh sửa; audit ghi trước khi hoàn tất file. |
| NFR-MIS-02 | Dashboard và Heatmap <3 giây | **Chưa đo đúng SLA.** Đã mở UI các vai trò và đo thời điểm tên vai trò hiện; cần đo KPI/Heatmap vẽ xong với tải đại diện. |
| NFR-MIS-03 | Excel tồn của một tháng ≤10 giây | **Chưa đo.** File mẫu tải được; cần dữ liệu đại diện theo kỳ và thông số lọc kỳ. |
| NFR-MIS-04 | Phiên không thao tác 15 phút, cấu hình được | **Một phần.** Cục bộ ba vai trò đạt polling và hết hạn; kiểm nhiều tab, mobile và khả năng chỉnh ngưỡng theo cấu hình. |
| NFR-MIS-05 | ≥50 yêu cầu quét và cập nhật đồng thời | **Chưa đo.** Đo trên staging đồng thời với kiểm số lượng cuối, lỗi và deadlock. |
| NFR-MIS-06 | Chỉ Admin sửa cấu hình cốt lõi và ghi audit | **Có trong mã.** Đã thử cổng dải nhiệt. Cần áp tương tự khi bổ sung quyền sửa sơ đồ khu. |
| NFR-MIS-07 | Heatmap đổi trong ≤5 giây từ giao dịch | **Một phần.** Có polling khoảng 4 giây. Cần đo hai thiết bị, tính cả thời gian mạng và render. |
| NFR-MIS-08 | Băm mật khẩu | **Có.** Mã băm có salt; giữ tài khoản demo tách khỏi môi trường vận hành. |
| NFR-MIS-09 | Quét nhận offline, tự đồng bộ; putaway online | **Một phần.** Có lắng nghe sự kiện online/offline và hàng chờ giữ mục lỗi. Chưa kiểm lại gián đoạn giữa giao dịch, reload khi offline và chống cập nhật trùng trên staging. |

## Thứ tự sửa và kiểm lại

1. **Quyền và dữ liệu.** Chốt role/capability cho từng thao tác đọc và ghi. Lọc payload theo nhiệm vụ, áp quyền tới từng nút/tab, tách xuất tem khỏi xuất báo cáo và giữ danh sách tài khoản demo riêng. Chạy lại bảng 11 vai trò, thử cả thao tác được phép và bị chặn.
2. **Tồn và audit.** Lưu bền các giao dịch, đặt giữ lượng và chốt xuất trong giao dịch hỗ trợ cạnh tranh. Dùng hai yêu cầu song song cho cùng một lượng tồn, rồi thử xuất nhiều lô có một dòng lỗi. Kỳ vọng chỉ phân bổ hợp lệ, không trừ dở dang, và audit còn sau khởi động lại. [models.py](./models.py#L1175) · [models.py](./models.py#L1514)
3. **Quét và bàn giao.** Tạo lô có tem in, quét bằng thiết bị thật, thử mã sai ở nhận/cất/lấy/di chuyển/kiểm kê. Bàn giao dùng kg thực nhập riêng, kèm chữ ký trong biên bản in và lưu mốc đã in. [static/mobile.js](./static/mobile.js) · [static/dashboard.js](./static/dashboard.js#L1262)
4. **Lịch và phân tích.** Chốt múi giờ kho, tác vụ HSD lúc 00:00, tạo kiểm kê đầu ca, tổng hợp hủy và thời gian xử lý từ giao dịch thật. Kiểm các giá trị tại biên 30%, 80%, ngưỡng Safety Stock và HSD.
5. **Chốt NFR trên staging.** Ghi phiên bản deploy, thiết bị, lượng dữ liệu và thời điểm đo. Chạy 10 người giữ chỗ, 50 yêu cầu quét/cập nhật, tìm kiếm nhiều lô, Excel một tháng, Heatmap hai màn hình và mất mạng giữa giao dịch. Ghi tối thiểu thời gian lớn nhất, số lỗi, số thao tác trùng và tồn sau đối soát.

### Hồi quy 07/12/2026, 20:00 ICT: xác nhận luân chuyển trên mobile
- FR-INV-09, baseline `f77c232`, Chromium cô lập 390×844 với vai trò NV cất hàng: mã ô nguồn sai vẫn hỏi mã ô đích, rồi gửi yêu cầu để máy chủ từ chối. Sau sửa, ô nguồn và ô đích được kiểm tra lần lượt; trống/sai thì báo cụ thể và hỏi lại đúng ô, hủy ở bất kỳ bước nào không gửi yêu cầu. Máy chủ vẫn kiểm tra trạng thái lệnh, vị trí hiện tại và điều kiện ô đích.
- Lô mẫu `LOT-2612-01`: `A1-T1-01` → `A1-T2-01`, 1.250 kg. Sau khi sửa mã sai ở cả hai bước, chỉ một yêu cầu hoàn tất. Hồi quy xác nhận lấy đúng lượng ở ô cũ, cộng vào ô mới và không cập nhật lại khi lặp xác nhận. Chạy 20 unit test; 11/11 vai trò truy cập API đăng nhập, dashboard, hồ sơ. Không ghi dữ liệu trên Render; chưa xác minh quét bằng thiết bị thật.

### Hồi quy 08/12/2026, 00:00 ICT: ngôn ngữ trong hộp thoại nhập hàng
- FR-IN-05/06/07/08: trên baseline `15e0e6c`, chọn tiếng Hàn rồi mở hộp kiểm tra QC của lô `SKU-SUA-05`, tiêu đề và các trường vẫn là tiếng Việt. Bản sửa dịch nội dung hộp, kết quả và lỗi nhập nhiệt độ. Chromium cô lập trên desktop và mobile 390×844: 5 ngôn ngữ, nhập 51°C bị chặn ngay tại trường nhiệt độ, không gửi yêu cầu. Bản thao tác nhanh cũng thử ca 51°C rồi hủy, không gửi yêu cầu.
- FR-IN-09/11/12: bản dashboard dịch gợi ý vị trí, giữ chỗ, điểm và nhãn quét. Chromium cô lập trên desktop và mobile 390×844: 5 ngôn ngữ, mã ô giữ nguyên; nhập `BIN-QA-NOT-FOUND` nhận 400, lỗi dịch đúng nhưng giữ nguyên mã đã nhập và đưa con trỏ về ô đó. Không ghi thử trên Render. Chưa nghiệm thu thiết bị quét thật, toàn bộ thông báo API hay bản dịch PDF/Excel.

### Hồi quy 08/12/2026, 05:00 ICT: hồ sơ và phân quyền
- FR-MIS-04/17: baseline `7eb5f77` còn trạng thái hồ sơ tiếng Việt khi chọn KO, danh sách phân quyền có mã cũ không hợp lệ và thiếu các vai trò như QC. Hộp hồ sơ nay dùng mô tả quyền của máy chủ và danh sách vai trò hợp lệ; Quản lý kho không thấy vai trò hoặc tài khoản Quản trị viên trong hộp gán quyền. Không đổi quyền máy chủ. Chromium cô lập trên desktop và mobile 390×844 kiểm 5 ngôn ngữ, giữ nguyên tên/email; xác nhận mật khẩu không khớp không gửi yêu cầu. 11/11 vai trò qua API đăng nhập, hồ sơ và tổng quan; không phải nghiệm thu mọi quyền.
- FR-MIS-06: Chromium cô lập với Admin đổi nhân viên nhận hàng sang QC, sau đó khóa và mở khóa; hai phiên trước khi khóa đều không dùng được sau khi mở khóa, và mỗi thao tác có thông báo riêng đúng nghĩa. Không dùng thao tác gán quyền, khóa hay sửa hồ sơ trên Render công khai. Màn thao tác nhanh không có phần quản trị hồ sơ; kiểm hồi quy chức năng hiện có riêng.

### Hồi quy 08/12/2026, 10:00 ICT: hai phiên cùng mở bàn giao
- FR-OUT-07: trên baseline `37a2e65`, hai phiên mở cùng đơn đã đóng gói 10 kg. Phiên đầu ký; phiên sau nhập đúng 10 kg vẫn bị báo “chưa hoàn tất đóng gói”. Bản sửa phân biệt chưa đóng gói, đã ký, đã xuất và không còn tìm thấy đơn. Nếu đơn đã ký, trang báo đúng trạng thái bằng ngôn ngữ đã chọn, khóa bản nháp cũ và tải lại danh sách; không ghi đè chữ ký gốc.
- Chromium cô lập 5 ngôn ngữ trên desktop và mobile 390×844: 6 kg và 11 kg đều dừng trước chữ ký, đúng 10 kg mới đi tiếp; phiên cũ bị từ chối và có nút về danh sách. Unit test hai thao tác ký giữ một chữ ký; chưa ký hoặc chưa xác nhận in vẫn không chốt xuất; kiểm thử tránh ghi dữ liệu trên Render. Màn thao tác nhanh chỉ hỗ trợ lấy hàng trong phân hệ Xuất; hồi quy màn đó riêng.

### Hồi quy 08/12/2026, 15:00 ICT: ngôn ngữ và kiểu số trong tệp Excel
- FR-INV-12, FR-MIS-10/13, NFR-MIS-01 (một phần): baseline `1e8abb9` xuất tồn kho vẫn tiếng Việt dù chọn KO; 16/16 ô khối lượng là chuỗi, không cộng trực tiếp được. Bản sửa đưa ngôn ngữ từ nút tải đến tệp XLSX; có tiêu đề, tab, cột, trạng thái và metadata ở 5 ngôn ngữ trên 6 loại XLSX. Giữ nguyên tên, mã, lý do, chữ ký và tất cả giá trị đo. Tiêu đề tồn kho nêu đúng nội dung tồn kho và vị trí.
- Kiểm mở 30 tệp XLSX từ API cô lập và 10 lượt bấm tải tồn kho trên desktop/mobile 390×844. Tồn kho demo nguyên gốc cộng được 21.530 kg; `LOT-2612-01` có 1.250 kg, 6,2 m³, mã là chữ. Ô đã đếm 0 kg là số, khác ô chưa đếm để trống. Lượt xuất vẫn ghi nhật ký, vì vậy không thử tải trên Render công khai. Không thay dịch PDF hay font CJK; chưa đo SLA với dữ liệu đại diện.

### Hồi quy 08/12/2026, 20:00 ICT: bao bì QC trên màn thao tác nhanh
- FR-IN-05/06/07/08: ở baseline `cea00fa`, trên Chromium 390×844 với NV QC, chỉ nhập 2°C cho lô sữa `LOT-2612-902` (`ASN02`, 450 kg) đã gửi bao bì đạt, dù nhân viên chưa xác nhận. Máy chủ trả `qc_passed`. Luồng thao tác nhanh nay yêu cầu nhiệt độ đo thực tế và xác nhận bao bì; chọn Không đạt cách ly cả lô. Nếu lỗi chỉ xảy ra ở một phần lô, hủy và ghi chi tiết trên dashboard đầy đủ như trước.
- Chromium cô lập ở 5 ngôn ngữ: hủy không gửi POST; 2°C với bao bì hỏng trả `quarantined`, ghi 450 kg lỗi bao bì và không thêm hàng tồn; tải lại vẫn giữ cách ly. Bao bì nguyên vẹn tại 4,1°C vẫn cách ly; tại 2°C được chuyển sang chờ cất, chưa tăng tồn. Dashboard desktop và mobile đầy đủ giữ biểu mẫu hiện hành. Không thay quyền, mã máy chủ hoặc dữ liệu trên Render.

### Hồi quy 09/12/2026: nhãn tiếng Việt ở nhật ký và các màn chính
- FR-MIS-05, FR-MIS-17: nền `79c4176` trên web và mobile để nguyên nhãn Auth, Inbound, Inventory, MIS khi chọn tiếng Việt. Bản sửa dịch tên các phân hệ và vai trò ngay trên giao diện; không đổi nhật ký gốc, tên đăng nhập, tên nhà cung cấp, mã lô hoặc dữ liệu người dùng nhập. Bảng nhật ký và truy vết dùng cùng nhãn theo ngôn ngữ.
- Rà thêm nhãn hiển thị ở Tổng quan, Nhập, Tồn, Xuất, Cảnh báo và thao tác nhanh: sơ đồ nhiệt, lấy hàng, tồn kho an toàn, trực tuyến/ngoại tuyến, nền sáng/tối. Thuật ngữ viết tắt nghiệp vụ, tên riêng, mã và định dạng tệp giữ nguyên.

### Hồi quy 09/12/2026: khắc phục phản hồi sau bản điểm nghẽn
- FR-MIS-15: trên `bebc342`, khu C 20→10°C vẫn có nhãn nhiệt sau một mẫu lệch. Bản sửa vẫn giữ số mẫu lịch sử nhưng chỉ gắn nhãn khi đang ngoài dải hoặc có từ 3 mẫu lệch trong 24 giờ. Có ca khu B đang lệch, khu C đã hồi, 3 mẫu lệch và mẫu hết cửa sổ.
- FR-MIS-14, FR-OUT-05: đồng hồ cô lập tái hiện đơn chờ 610 giây bị tính là thao tác. Bản sửa đo riêng từ lúc mở bước quét đến lần quét FEFO đúng của từng dòng. Kiểm đơn hai dòng: chờ 10/12 phút trước khi bắt đầu không tính, kết quả 5/8 giây; quét sai không tạo mẫu. Ca trình duyệt trên cả ba màn.
- FR-MIS-05/13, FR-INV-03: nhật ký/chứng từ/XLSX/PDF dùng giờ Việt Nam dù máy chủ chạy UTC. Vòng 00 giờ ghi lỗi của một lượt và tiếp tục lịch ngày sau. Thử mốc qua nửa đêm và lỗi giả lập, không đổi môi trường hoặc ghi nghiệp vụ trên Render.
- FR-IN-03/04: bỏ mã tháng 11 cố định ở ô nhận hàng; kiểm 5 ngôn ngữ trên cả 3 giao diện. Bài kiểm tra truy vết đã đọc tháng động từ bản trước.

### 09/12/2026: màn đăng nhập demo
- FR-MIS-17/NFR-MIS-08: bỏ dòng mật khẩu hiển thị và giá trị điền sẵn ở cả ba giao diện. Đăng nhập nhập tay dùng mật khẩu cấu hình trên máy chủ, lưu băm như trước; không nhúng mật khẩu vào HTML/JS. Bản Render demo vẫn cho phép một chạm với tài khoản mẫu đã được bật, kể cả Quản trị viên; không áp dụng cho tài khoản mới tạo, tài khoản khóa hoặc tài khoản mẫu đã đổi khỏi mật khẩu mặc định.

### Hồi quy 09/12/2026, 05:00 ICT: mã phiếu xuất tự động
- FR-OUT-01, trên nền `1bb0dfd`: cố định ứng viên sinh mã để tái hiện đơn thứ hai bị từ chối vì đụng `SO-2612-8D4`. Một ca riêng cho thấy ID nội bộ trùng có thể ghi đè đơn cũ dù mã phiếu khác nhau. Máy chủ nay chọn mã phiếu và ID còn trống trong cùng khóa tạo đơn. Mã tự cấp mới có dạng `SO-YYMM-XXXXXX`; mã cũ không đổi và mã nhập tay đã tồn tại vẫn bị từ chối.
- FR-OUT-02: trên bản cô lập, hai đơn 10 kg dùng lần lượt 10 kg và 5 kg của lô gần hạn (ban đầu còn 15 kg), đơn sau lấy thêm 5 kg từ lô kế tiếp. Không trừ tồn khi mới tạo đơn; thiếu tồn không để lại đơn hay nhật ký dở. Chromium desktop và mobile 390×844 tạo và tải lại được hai đơn khác mã, mỗi đơn đã gán đủ 10 kg. Màn thao tác nhanh không có chức năng tạo đơn. Không ghi dữ liệu thử trên Render.

### Hồi quy 09/12/2026: nhãn Sáng/Tối và đăng nhập quản trị demo
- FR-MIS-17/NFR-MIS-08: trên dashboard, mobile đầy đủ và màn thao tác nhanh, nút đổi giao diện tiếng Việt chỉ ghi Sáng hoặc Tối. Khi bật đăng nhập demo một chạm, tài khoản mẫu `admin` để trống mật khẩu có thể bấm nút đăng nhập thường; yêu cầu demo chỉ chứa tên tài khoản. Không điền hay tải mật khẩu mẫu về trình duyệt.
- Chromium cô lập: đã kiểm nút vai trò, gửi trống đối với `admin`, nhập mật khẩu sai vẫn dùng luồng thường, tài khoản khác vẫn yêu cầu mật khẩu khi dùng biểu mẫu và giao diện giữ ô bắt buộc nếu tắt demo.

### Hồi quy 09/12/2026: dấu chấm đăng nhập cho tất cả vai trò demo
- FR-MIS-17/NFR-MIS-08: chức năng đã mở rộng từ riêng `admin` sang 11 tài khoản mẫu trên dashboard, mobile đầy đủ và màn thao tác nhanh. Ô mật khẩu hiển thị dấu chấm báo sẵn sàng; không chứa mật khẩu thật. Bấm đăng nhập chỉ gửi tên tài khoản demo nếu chưa tự nhập mật khẩu. Chế độ tắt demo hoặc tên ngoài danh sách vẫn bắt buộc nhập mật khẩu.
- Kiểm hồi quy ba màn × 11 vai trò trên bản cô lập, cả biểu mẫu và nút một chạm đại diện; nhập tay vẫn dùng luồng thường, không đổi xử lý mật khẩu trên máy chủ.

### Hồi quy 09/12/2026: tự mở giao diện theo thiết bị
- Dashboard web: trên bản nền `30bf51e`, nút 📱 mở tab mới tới đường dẫn mobile nhưng vẫn hiển thị cột bên kiểu desktop trên PC; iPhone mở link gốc không đi tới /mobile. Bản sửa mở bố cục mobile trong cùng tab; nút 🖥️ quay lại bố cục máy tính. Phiên đăng nhập được dùng lại khi chuyển.
- Link gốc tự chọn mobile cho thiết bị nhận diện được; đường dẫn /desktop, /mobile và /mobile/staff không bị đổi ngoài ý muốn. Kiểm Chromium mô phỏng iPhone, Android, iPad nhận dạng như Mac, máy tính cảm ứng và nút chuyển hai chiều. Không đổi phân quyền hoặc giao dịch; chưa kiểm trên thiết bị vật lý.

### Hồi quy 09/12/2026: căn hàng Khu A và Khu C trên Heatmap
- FR-MIS-01 (giao diện): trên nền `0656278`, mô tả xuống dòng khiến đầu dãy của hai khu chênh 24 px tại cửa sổ 1.160 và 1.280 px. Bản sửa cho hai vùng đặt cạnh nhau dùng chung hàng tiêu đề; không cắt mô tả, đổi chỉ số, màu, vai trò hay quyền thao tác.
- Chromium cô lập so sánh mép và vị trí từng dãy/ô của A–C ở 5 ngôn ngữ và 4 kích thước cửa sổ máy tính. Khu B vẫn ở dưới, bộ lọc còn hoạt động và mobile 390 px giữ một cột.

### Hồi quy 09/12/2026, 10:00 ICT: kết quả tra cứu tồn kho theo từ khóa mới nhất
- FR-INV-13: nền `5ed0237` trả đúng lô từ API nhưng màn hình có thể trống nếu dán mã kèm khoảng trắng hoặc một kết quả cũ trả về sau kết quả mới. Sửa bỏ khoảng trắng đầu/cuối và chỉ cập nhật bảng theo truy vấn mới nhất của phiên hiện tại. Bộ lọc khu và chi tiết vị trí, kg, hạn sử dụng, trạng thái giữ nguyên.
- Chromium cô lập xác minh cả dashboard máy tính và mobile đầy đủ (390×844) với NV quản lý kho, lô mẫu 1.250 kg tại A1-T1-01. Màn thao tác nhanh không có trang tra cứu tồn tổng. Hồi quy FR-INV-03 mô phỏng đồng hồ UTC qua 00:00 giờ Việt Nam, không suy diễn lịch chạy khi Render Free ngủ.

### Hồi quy 09/12/2026, 15:00 ICT: cập nhật ca kiểm theo dữ liệu nhiệt mẫu
- Nền `bb00728` của nhóm đặt Khu B từ 4,8°C về 2,0°C khi khởi động và dùng ngày/giờ kho trên dashboard. Hai ca hồi quy cũ còn dựa vào Khu B bất thường ngay từ đầu; nay chương trình kiểm chủ động tạo mẫu 4,8°C trên máy chủ cô lập để kiểm cảnh báo và bản dịch, không đổi dải nhiệt hoặc mã ứng dụng.
- Chromium desktop và mobile ở hai múi giờ thiết bị khác nhau, khi đến 00:00 ICT ngày 09/12, cùng hiển thị đúng giờ kho và ASN mặc định 09/03/2027. Kiểm ba giao dịch nhập 450 kg và ba giao dịch xuất 10 kg trên ba bộ dữ liệu 16 lô, hai giao diện mỗi bộ; đây là mẫu đo cục bộ, không phải nghiệm thu thời gian đáp ứng trên mạng công khai.

### Hồi quy 09/12/2026, 20:00 ICT: ô kệ mới phải có quan hệ liền kề
- FR-MIS-16/FR-IN-09/12: trên nền `361e7d4`, thêm ô C1-T1-03 để trống danh sách ô liền kề ở cả hai phía. Vì vậy bộ lọc có thể tính ô mới là phù hợp cho SKU-MAM-11 dù ô C1-T1-02 đang có táo. Sau sửa, nối hai chiều khi thêm ô, dùng cùng quy tắc một bước theo dãy, tầng hoặc cột trong cùng khu như ô mẫu. Ô mới vẫn hiển thị và phù hợp với táo, nhưng bị loại với gia vị có mùi; khi kiểm tra lại ở bước quét, lô tương kỵ bị chặn trước khi cộng tồn.
- NFR-MIS-06 và FR-MIS-07/08: trên bản cô lập, 10 vai trò không phải quản trị đều bị từ chối khi thêm ô, sửa sức chứa hoặc sửa dải nhiệt; ba thao tác hợp lệ của quản trị có bản ghi nhật ký tương ứng. Dùng thư viện QR thật, giải mã số thành công một tem lô mới và một tem vị trí mới, mở đúng thẻ thông tin; chưa kiểm máy quét hay máy in vật lý.

### Hồi quy 10/12/2026, 00:00 ICT: QC ngoài dải không cho tách phần đạt
- FR-IN-05/06/08: nền `aacb409` nhận lô sữa 450 kg chuẩn 0–4°C; nhập -0,1°C, 4,1°C hoặc 5°C và đánh dấu 50 kg lỗi cục bộ thì vẫn gắn 400 kg còn lại là đạt. Sau sửa, một phép đo lõi ngoài dải cách ly toàn bộ 450 kg, giữ nguyên khối lượng thực nhận và ghi nhật ký; gợi ý cất bị chặn, tồn không tăng. Nếu Quản lý cho tái kiểm và NV QC đo 2°C đạt, lô đủ 450 kg mới được tiếp tục.
- FR-IN-07: ở đúng 0°C hoặc 4°C, bao bì lỗi cục bộ 50 kg vẫn giữ phần đạt 400 kg theo quy trình cũ. Ca thất bại và ca đúng dùng dữ liệu thử cô lập; không ghi kho công khai.

### Hồi quy 10/12/2026, 05:00 ICT: nhận hàng theo khối lượng lẻ
- FR-IN-03/04 và NFR-IN-04: nền `874563a` chặn nút đối chiếu ở phía trình duyệt khi nhập khối lượng hợp lệ 0,5 kg, mặc dù ASN đã ghi đúng khối lượng dự kiến. Biểu mẫu đối chiếu trên desktop, mobile đầy đủ và mobile thao tác nhanh dùng cùng cách đọc số thập phân sau sửa; 0, số âm và bỏ trống đều hiện lỗi tại ô khối lượng, không gửi kết quả.
- Chromium trên dữ liệu cô lập: 0,5/0,5 kg và 20/20 kg chuyển đúng sang chờ QC; 19,5/20 kg được ghi chênh lệch. Tải lại giữ kết quả. Ba lô 0,5 kg qua QC 2°C và cất hàng, mỗi lô ghi đúng 0,5 kg vào tồn. Màn thao tác nhanh dùng dấu phẩy trong phép thử. Chưa kiểm bàn phím/thiết bị quét vật lý; không ghi dữ liệu kho công khai.

### Hồi quy 10/12/2026, 10:00 ICT: máy quét không tự xác nhận hàng nhận
- FR-IN-03/04, NFR-IN-04: trên `313170e`, trình duyệt gửi phiếu khi máy quét kiểu bàn phím gõ mã lô/QR rồi thêm Enter trong ô mã. Lô dự kiến 0,5 kg bị ghi thực nhận 600 kg trên desktop, mobile đầy đủ và mobile thao tác nhanh. Sau sửa, Enter ở ô mã không gửi phiếu; không còn điền 600 kg hoặc lấy khối lượng dự kiến làm khối lượng thực nhận khi chọn lô. Ô số vẫn nhận 0,5/0.5; bấm nút khi ô trống vẫn báo lỗi và chưa gửi.
- Chromium desktop, iPhone 13 và Pixel 7 giả lập: mã lô/URL QR không gửi khi có Enter, kể cả khi đã nhập số cân; chỉ sau khi bấm xác nhận, trạng thái sang chờ QC, lưu đúng 0,5 kg và không thay đổi khi tải lại. NFR-MIS-09: màn nhanh ngoại tuyến chỉ thêm một lượt sau khi bấm nút và đồng bộ một lần khi bật lại Online. Không thử máy quét, điện thoại hoặc mất mạng vật lý; không ghi dữ liệu kho công khai.

### Hồi quy 10/12/2026, 15:00 ICT: bảo vệ FEFO khi lô qua hạn qua đêm
- FR-INV-03/07, FR-OUT-02/05/09: trên nền `bd84355` và đồng hồ kho giả lập qua 00:00 ngày 13/12, nếu lượt quét HSD chưa chạy thì lô bò L04 đã quá hạn vẫn được gán cho đơn mới, vẫn quét lấy được cho đơn cũ, và một đơn đã ký/in vẫn có thể chốt xuất. Nếu quét hạn đã chạy thì các bước lấy và chốt đã bị chặn trước sửa. Không thử ghi trên Render.
- Bản sửa đối chiếu trực tiếp HSD theo ngày kho Việt Nam ở ba bước. Đơn mới chọn L01 trong bộ mẫu; đơn cũ gán L04 bị chặn, không đổi số cân, trạng thái lưu, chữ ký hoặc số thông báo. L04 vẫn xuất được lúc 23:59:59 của chính ngày HSD, đúng 10 kg và một thông báo; không tự đổi lô cho đơn đã tạo. Lỗi quá hạn hiển thị mã lô theo ngôn ngữ đã chọn. Việc tự quét thật lúc nửa đêm và thiết bị quét vật lý không thuộc bằng chứng này.

### Hồi quy 11/12/2026, 00:00 ICT: tạo phiếu xuất với khối lượng lẻ

- FR-OUT-01/02: trên bản nền `28665d2`, tạo đơn 0,5 hoặc 10,5 kg không gửi yêu cầu từ hai màn đầy đủ dù nghiệp vụ nhận 0,5 kg và gán FEFO qua API. Đã thống nhất ô nhập với quy tắc sẵn có: số dương, đến 0,1 kg, dấu phẩy hoặc chấm. Dữ liệu trống, 0, âm, sai định dạng hoặc 0,55 kg báo tại ô và không tạo đơn.
- Kiểm cô lập 5 ngôn ngữ × desktop/mobile: gán đúng lượng, chưa trừ tồn lúc tạo, tải lại còn đúng phiếu. Hai ca giao tiếng Việt 0,5/10,5 kg đi qua NV lấy, NV đóng gói, NV xuất: sai kg không mở ký, tải PDF được, chưa xác nhận in không chốt; chốt sau xác nhận in trừ đúng lượng, một thông báo giả lập, xác nhận lặp không trừ thêm. Chưa kiểm thiết bị hay in thật.

### 11/12/2026 10h ICT — FR-MIS-05: bộ lọc nhật ký bị mất sau tự làm mới

- Trước: lọc một mã lô cho kết quả đúng ban đầu, nhưng lần đồng bộ tổng quan tiếp theo (~4 giây) thay chúng bằng nhật ký toàn kho trong khi ô lọc còn nguyên. Tái hiện trên desktop tiếng Việt và iPhone 13 giả lập tiếng Hàn.
- Sau: giữ nguyên kết quả và dòng đang xem trong lần làm mới nền; có thể bấm nút hoặc Enter để tra lại. Kết quả rỗng được ghi rõ; xóa hai ô để về nhật ký mới nhất; phản hồi cũ và phiên đăng nhập cũ không ghi đè kết quả mới. Không đổi lưu trữ, bản ghi gốc hoặc quyền truy vết.

### 11/12/2026 15h ICT — đối chiếu nhiệt độ QC của lô mẫu (FR-IN-05/06, FR-MIS-05)

- Trước: phiếu mẫu ASN có mã kết thúc 103 lưu nhiệt độ lõi -20,4°C, trong khi dòng nhật ký D7 của cùng lô (mã kết thúc 903) ghi -21,2°C. Cả hai trong dải -25°C đến -18°C, nên không sai trạng thái Đạt QC.
- Sau: nhật ký khởi tạo lấy mã lô và nhiệt độ trực tiếp từ hồ sơ ASN; hai nơi cùng -20,4°C. Không đổi dải nhiệt, quy tắc QC, dữ liệu tồn hoặc nhật ký của ca QC mới. Ca QC mới 2,3°C đối chứng vẫn lưu và ghi nhật ký cùng giá trị.

- Hồi quy liên quan: vừa vào web và mở Hồ sơ khi tổng quan còn tải, danh sách vai trò của Quản lý kho có thể rỗng. Trước sửa tái hiện trên cả baseline và bản QC với độ trễ 650 ms. Sau sửa Hồ sơ chờ dữ liệu đúng phiên trước khi bật phần Quản lý quyền; không đổi vai trò hoặc quyền.

### 11/12/2026 — Đối chiếu FEEDBACK C/B/E (FR-MIS-14/15/16)

- FR-MIS-14: dữ liệu cô lập trước sửa, ASN đợi 5 giờ rồi thao tác tại cửa 3 phút bị tính thành 18.180 giây. Sau sửa chỉ lấy 180 giây từ mốc đọc mã đầu; quét không tự xác nhận, không cộng tồn. Nhắc lại mã không đổi mốc, xác nhận lại không thêm mẫu, lượt đồng bộ ngoại tuyến không bị tính như thời gian thao tác.
- FR-MIS-15: trước sửa QC quá nhiệt không nằm trong số liệu điểm nghẽn. Sau sửa tách tín hiệu cảm biến khỏi số lần QC tại cửa của nhóm hàng phù hợp với đúng một khu; nếu không có một khu duy nhất, ghi riêng tại cửa, không làm tăng số của nhiều khu. Kiểm 2 QC lệch + 1 cảm biến lệch, QC chỉ lỗi bao bì, hết cửa sổ 24 giờ.
- FR-MIS-16: cột 10 trước sinh C5-T1-010, sau C5-T1-10 (QR-BIN-C5-T1-10); cột 1 vẫn -01, giữ mã cũ và quan hệ liền kề.

### 11/12/2026 — FEEDBACK A/D theo quy tắc đã chốt (FR-INV-01/05, NFR-INV-03)

- Lô đang tồn: trước chỉ SKU có lệnh sửa/vô hiệu hóa; sau có sửa HSD/NCC và ngừng/mở cấp phát riêng với trạng thái vật lý. Lô ngừng cấp phát vẫn tra cứu/chiếm kệ và không được FEFO chọn; đơn/điều chuyển đang giữ bị chặn, sửa sai không làm đổi dữ liệu. Truy vết có người thao tác, thời gian, mã lô và nội dung.
- Kiểm kê ABC: trước chỉ tạo bước đầu khi khởi động và nút thủ công; sau có thêm lịch 06/14/22 giờ Việt Nam khi tiến trình hoạt động. Thử đồng hồ 05:59:30 → 06:00, đúng đầu ca và qua nửa đêm; tạo tự động không trùng nhiệm vụ mở, nút Tạo ngay giữ nguyên. Chưa suy ra tính đúng giờ khi Render Free ngủ.

### 11/12/2026 20h ICT — số Khả dụng khớp FEFO (FR-OUT-01/02, FR-INV-06)

- Trước: ngừng cấp lô 1.100 kg nhưng dropdown tạo đơn vẫn báo 2.350 kg, trong khi FEFO chỉ cấp được 1.250 kg.
- Sau: cùng bộ lọc ngày hạn, trạng thái lô và ô; dropdown báo 1.250 kg. Nếu giữ thêm 10 kg cho một đơn, khả dụng cho đơn mới còn 1.240 kg; chỉ số an toàn chưa trừ phần giữ (chưa xuất), tồn vật lý và tải kệ không đổi. Lô hết hạn đã bị loại khỏi số khả dụng dù chưa quét lại.

### 12/12/2026 16h ICT — FR-IN-10: kiểm thử trọng số độc lập với máy chạy
- Tái hiện tại `b90ac2f`: không đặt hai biến demo thì ca hồi quy dừng ở bước đăng nhập thử (403), trước khi kiểm tra trọng số.
- Ca Python tự đặt cấu hình demo cho store cô lập và khôi phục môi trường khi kết thúc. Không đổi đăng nhập, thuật toán, giao diện hay cấu hình Render. Ca Chromium vẫn dùng máy chủ thử riêng có cấu hình demo.

### 13/12/2026 00h ICT — FR-MIS-05 / NFR-INV-03: hiển thị và tìm mã nhân viên
- Trước: lọc `U04` với mã lô mẫu QC không ra dòng nào dù nhật ký đã lưu mã này. Sau: ô nhân viên lọc thêm theo mã đầy đủ, giữ cách tìm theo tên cũ. Cả bảng gần nhất và kết quả truy vết hiển thị mã đã lưu, tên và vai trò.
- Ca thử kiểm tra bản ghi QC mẫu và thời gian gốc, mã sai không thấy dòng, NV cất hàng không có quyền truy vết toàn kho. Truy vết không sửa nhật ký hay tồn kho.


### Nghiệm thu bổ sung 13/12 — FR-IN-01, FR-IN-13, FR-MIS-16

- FR-IN-01: bổ sung dài/rộng/cao trên dashboard và khi import; đã khai kích thước thì tính tổng m³ từ kích thước một pallet và số pallet. Bộ tệp cũ dùng m³ vẫn dùng được. Thiếu một chiều hoặc giá trị không hữu hạn không được lưu.
- FR-IN-13: bổ sung chọn khu thay thế cho Quản lý kho. Không nhả chỗ cũ cho tới khi giữ được ô mới; ô sai hoặc khu mất điều kiện không làm tăng tồn. Hai lựa chọn chờ/từ chối vẫn giữ nguyên.
- FR-MIS-16: Quản trị viên có thể thêm khu bằng mã, tên, dải nhiệt, sau đó khai báo ô có QR. Bộ lọc vùng và cấu hình đọc danh sách khu thực tế. Dữ liệu vẫn là demo trong bộ nhớ.
