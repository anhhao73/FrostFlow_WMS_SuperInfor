# FrostFlow WMS · Tài liệu và dữ liệu nghiên cứu

> Bạn đang ở nhánh **`ops-handoff`**. Nhánh này dùng để **đọc tài liệu bàn giao, lấy số liệu nghiên cứu và chạy thử riêng thuật toán xếp chỗ**. Muốn chạy hoặc sửa ứng dụng quản lý kho, hãy sang [nhánh `main`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/tree/main). Muốn xem web, mở [FrostFlow trên Render](https://cold-storage-app-rnop.onrender.com/).

## Bắt đầu theo việc cần làm

| Bạn muốn… | Mở ở đâu | Làm gì tiếp |
|---|---|---|
| Viết phần phương pháp và kết quả nghiên cứu | [DATA use.zip](DATA%20use.zip) | Tải, giải nén, mở `Share_data/PAPER_EN/FrostFlow_results_EN.xlsx` và `Share_data/figures/`. |
| Chạy thuật toán xếp chỗ với dữ liệu giả lập | [data test.zip](data%20test.zip) | Tải, giải nén, đọc `SOFTWARE_SYNC/README.md`, rồi chạy bộ kiểm trong thư mục đó. |
| Tiếp quản dự án hoặc bàn giao cho người khác | [README_BACKUP.md](README_BACKUP.md) | Đọc quy trình làm việc và mốc cũ; kiểm tra lại `main` và bản live trước khi dựa vào thông tin phiên bản. |
| Cài ứng dụng, đọc mã hoặc tìm sơ đồ hệ thống | [README của main](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/README.md) | Xem phần cài đặt, kiến trúc, quyền; mở [DFD](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/docs/DFD.md) và [ERD](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/blob/main/docs/ERD.md). |
| Xem giao diện hoặc prototype | [Web Render](https://cold-storage-app-rnop.onrender.com/) / Figma của nhóm | Render là ứng dụng đang chạy; Figma là tài liệu thiết kế độc lập, mở qua link do nhóm cấp. |

## 1. Hai nhánh và Figma liên quan với nhau thế nào?

```text
main ── mã ứng dụng + kiểm thử web + tài liệu kiến trúc
  └── Render theo dõi commit main → build FastAPI → web desktop/mobile

ops-handoff ── README + bàn giao + hai ZIP
  ├── DATA use.zip  → số liệu và hình cho báo cáo nghiên cứu
  └── data test.zip → thuật toán tham chiếu + dữ liệu demo + đáp án thử
               (chạy riêng trên máy, không đi qua Render)

Figma ── thiết kế/prototype riêng → chỉ đổi khi chỉnh sửa trên Figma
```

| Nội dung | `main` | `ops-handoff` |
|---|---|---|
| Mã thực thi | `app.py` chạy API; `models.py` quản lý trạng thái và quy tắc kho; `templates/`, `static/` dựng web; `tests/` kiểm ứng dụng. | Không có các tệp ứng dụng đó ở cây hiện tại. Python bên trong ZIP là mã nghiên cứu hoặc thuật toán tham chiếu, không khởi chạy web. |
| Kiến trúc và yêu cầu | README chính, đặc tả FR/NFR, DFD, ERD, nhật ký QA `README_FEEDBACK.md`. | README này hướng dẫn đọc nhánh; README_BACKUP là tài liệu tiếp quản. |
| Dữ liệu | Ứng dụng demo có dữ liệu khởi tạo và trạng thái nghiệp vụ riêng. | Bảng tổng hợp, dữ liệu giả lập và đáp án mô phỏng. Không phải dữ liệu từ các giao dịch nhập/xuất trên Render. |
| Triển khai | Render được cấu hình theo **`main`**, tự triển khai theo commit. Cần kiểm trạng thái deploy để biết đang chạy SHA nào. | Chỉ thêm/sửa README hoặc ZIP ở đây không đổi mã `main`, không chuyển nhánh Render và không cập nhật Figma. |
| Quan hệ lịch sử | Mốc chung hai nhánh trong lần đối chiếu là `677cba7`; từ đó chúng đã đi theo hai mục đích khác nhau. | Lịch sử Git vẫn cho xem các ảnh chụp cũ có mã. Cây hiện tại đã bỏ mã ứng dụng khỏi nhánh phụ. Đừng dùng nút **Compare & pull request** để gộp toàn nhánh tài liệu vào `main`. |

**Mốc đối chiếu 14/12/2026:** cây trước khi thêm README này là [`ops-handoff@9da6cd1`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/tree/9da6cd10ab697764f641ef7c23c3b36336c3e81e), gồm đúng ba tệp: README_BACKUP và hai ZIP. [`main@4b11e1d`](https://github.com/anhhao73/FrostFlow_WMS_SuperInfor/tree/4b11e1ddff1575fb84e8c731f41e54a6aca7cd91) có 104 tệp; Render báo bản đó ở trạng thái **live** tại lần kiểm tra. Commit main này bỏ hai ZIP khỏi cây ứng dụng và để lại liên kết sang nhánh phụ. Đây là mốc đối chiếu của tài liệu, không phải thông báo phiên bản trực tiếp.

## 2. Bản đồ tệp cấp ngoài cùng

| Tệp | Dùng để làm gì | Có ảnh hưởng gì đến sản phẩm? |
|---|---|---|
| [README.md](README.md) | Trang đầu của nhánh này: mục đích, danh mục, cách đọc và so với main. | Chỉ đổi tài liệu hiển thị khi mở nhánh. |
| [README_BACKUP.md](README_BACKUP.md) | Hướng dẫn dự phòng: vai trò, môi trường thử, kiểm hồi quy, GitHub/Render, Figma và dữ kiện bàn giao. | Không cấp quyền, không chứa bản sao dữ liệu, không tự chạy công việc. Mốc `ce117ee` và phạm vi trong file là ghi chép tại thời điểm bàn giao 13/12, không lấy làm SHA live hay danh sách phạm vi mới nhất. |
| [DATA use.zip](DATA%20use.zip) | 50 tệp trong `Share_data/`: mã dựng nghiên cứu, dữ liệu tham chiếu, kết quả, hình và bộ xuất tiếng Anh. | Dùng để hiểu phương pháp, trích bảng/hình. Không làm thay đổi thuật toán, kho hay giao diện của bản web. |
| [data test.zip](data%20test.zip) | 21 tệp trong `SOFTWARE_SYNC/`: thuật toán độc lập, cấu hình, luồng giả lập và bộ test có đáp án. | Dùng để tái hiện thuật toán tham chiếu. Kết quả test ZIP không phải kết quả kiểm thử toàn bộ web. |

## 3. DATA use.zip · Từ phương pháp đến bảng và hình

**Mở nhanh:** GitHub → bấm tệp ZIP → **Download raw file** → trên Windows bấm chuột phải tệp đã tải → **Extract All…**. Mở CSV/XLSX trong Excel, mở PNG để xem hình. Đường dẫn ở các bảng dưới đây tính từ `Share_data/` trong tệp ZIP, không phải các tệp GitHub mở riêng được ngay.

### 3.1. Mã tạo nghiên cứu và nguồn tham số

| Tệp | Đọc hoặc dùng khi nào |
|---|---|
| `requirements.txt` | Khai báo pandas, numpy, matplotlib, openpyxl cho quy trình nghiên cứu; khác thư viện khởi chạy web trong main. |
| `run_all.py` | Bản đồ quy trình 11 bước: nêu từng script, đầu vào bắt buộc, đầu ra và kiểm mốc kết quả. Đây là chỗ tốt nhất để đọc cách nghiên cứu được tổ chức. |
| `field.py` | Lọc dữ liệu đầu vào Favorita theo phạm vi hàng lạnh tại Quito, tổng hợp nhu cầu theo ngày. Đọc `train.csv`, `items.csv`, `stores.csv`; ba tệp này và `cold_demand_daily.csv` không nằm trong ZIP. |
| `sku_profile.py` | Từ nhu cầu ngày, lập hồ sơ biến động và ABC, lấy mẫu 152 SKU và tổng hợp theo nhóm. |
| `sku_attributes.py` | Gán vùng nhiệt và nhóm hàng cho các SKU được chọn. |
| `sku_physical.py` | Bổ sung hạn dùng và thông số vật lý, như khối lượng/thể tích pallet; dùng FoodKeeper và giả định của mô hình. |
| `FoodKeeper Data.json` | Dữ liệu nguồn FoodKeeper dùng khi đối chiếu hạn dùng trong nghiên cứu; không phải danh mục SKU hay nhật ký kho đang chạy. |
| `bang_nguon_tham_so.xlsx` | Ba sheet hướng dẫn, bảng nguồn, danh mục nguồn. Dùng để truy giá trị/căn cứ của tham số trước khi trích vào phương pháp. |
| `compatibility.py` | Sinh ma trận tương thích nhóm hàng và bảng diễn giải căn cứ. |
| `compatibility.json` | Tám nhóm và quy tắc liền kề dạng máy đọc. |
| `compatibility_matrix.csv` | Ma trận nhóm dạng bảng; dễ trích để giải thích cặp được/không được để cạnh. |
| `compatibility_basis.csv` | Diễn giải căn cứ cho từng cặp nhóm; tách quy tắc nghiên cứu với điều kiện thực tế của kho. |
| `gen_flows.py` | Sinh luồng nhập/rời kho từng pallet và tổng hợp tồn theo ngày; cần danh mục SKU và dữ liệu nhu cầu trung gian. |
| `warehouse_layout.py` | Dựng sơ đồ kho từ danh mục và luồng pallet. |
| `warehouse_layout.json` | Sơ đồ mô phỏng 672 ô: khu, dãy, tầng, mã ô, tọa độ, kg và m³ tối đa. Không phải danh sách ô hiện tại trên Render. |
| `simulate_putaway.py` | So sánh RANDOM, NEAREST, SAW_EQUAL và PROPOSED trên luồng pallet; xuất KPI, mức đầy theo dãy và thống kê trọng số. |
| `sensitivity.py` | Thử đổi tham số hoặc bỏ thành phần để xem KPI nhạy ra sao, thay vì chỉ báo một cấu hình. |
| `make_figures.py` | Chuyển kết quả sang hình/bảng tiếng Việt và tiếng Anh. |
| `export_english.py` | Gom bảng, hình và sơ đồ tiếng Anh vào `PAPER_EN/` để đưa vào bài viết. |

**Giới hạn tái lập:** ZIP có kết quả tổng hợp và mã phương pháp nhưng không có đủ dữ liệu thô và tệp trung gian, như `sku_master.csv` và `pallet_flows.csv`. Không nên kỳ vọng chạy `run_all.py` từ đầu chỉ với ZIP này. Muốn tái lập toàn bộ nghiên cứu, cần xin bộ đầu vào hợp lệ từ nhóm; muốn chạy thử ngay, dùng gói `data test.zip`.

### 3.2. Kết quả số liệu và hình

| Tệp | Nội dung và cách diễn giải |
|---|---|
| `results_summary.csv` | KPI của bốn chính sách: quãng đường, chênh lệch mức đầy giữa dãy, số pallet không gán được ô, chỉ báo tải theo độ cao và thời gian quyết định phụ thuộc máy. |
| `sensitivity_results.csv` | Số liệu theo kịch bản thay tham số/bỏ thành phần và mức thay đổi so với mốc. |
| `critic_weights_summary.csv` | Thống kê trọng số của năm tiêu chí trong các lần quyết định. **Không** dùng các giá trị tổng hợp này làm trọng số cố định. |
| `summary_by_family.csv` | Tóm tắt nhóm hàng: số SKU, tỷ trọng nhu cầu và độ biến thiên trung vị. |
| `occupancy_daily.csv` | Tổng số pallet theo ngày ở các khu A/B/C trong mô phỏng. Không đồng nhất với % đầy từng dãy. |
| `aisle_fill_NEAREST.csv` | Mức đầy từng dãy theo ngày theo cách chọn ô gần. |
| `aisle_fill_PROPOSED.csv` | Cùng loại ma trận cho chính sách đề xuất. |
| `aisle_fill_RANDOM.csv` | Cùng loại ma trận cho chính sách chọn ngẫu nhiên. |
| `aisle_fill_SAW_EQUAL.csv` | Cùng loại ma trận cho cách cộng năm điểm với trọng số bằng nhau. |
| `figures/fig1_heatmap_nearest_vs_proposed.png` | Hình tiếng Việt so vùng mức đầy theo dãy/ngày giữa NEAREST và PROPOSED. |
| `figures/fig2_policy_comparison.png` | Hình tiếng Việt so KPI giữa bốn chính sách. |
| `figures/fig3_ablation.png` | Hình tiếng Việt cho các thử nghiệm độ nhạy/loại bỏ thành phần. |
| `figures/table_policy_comparison.csv` | Bảng số liệu để đối chiếu với hình so chính sách, tránh ước lượng từ chiều cao cột. |
| `figures_en/fig1_heatmap_nearest_vs_proposed.png` | Bản tiếng Anh của hình mức đầy dãy/ngày. |
| `figures_en/fig2_policy_comparison.png` | Bản tiếng Anh của hình so bốn chính sách. |
| `figures_en/fig3_ablation.png` | Bản tiếng Anh của hình độ nhạy/loại bỏ. |
| `figures_en/table_policy_comparison.csv` | Bảng so KPI với nhãn/cột tiếng Anh. |

**Ví dụ ghi vào báo cáo:** Trong `results_summary.csv` của nghiên cứu, NEAREST đạt **15,94 m/lượt** và **26,25% dãy-ngày ở mức đỏ**, còn PROPOSED đạt **17,97 m/lượt** và **0,00% dãy-ngày ở mức đỏ**, nhưng số pallet chưa gán ô là **147** so với **88** của NEAREST. Đây là đánh đổi trên bộ mô phỏng, không phải khẳng định phương pháp đề xuất tốt hơn trên mọi chỉ số hay số đo từ web.

### 3.3. Bộ xuất tiếng Anh `PAPER_EN/`

| Tệp | Nội dung |
|---|---|
| `PAPER_EN/FrostFlow_results_EN.xlsx` | Điểm vào tiện nhất cho báo cáo tiếng Anh. Có 8 sheet: hướng dẫn, so chính sách, độ nhạy, trọng số, ma trận, căn cứ, nhóm hàng và tồn theo ngày. |
| `PAPER_EN/parameter_sources_EN.xlsx` | Bảng nguồn tham số tiếng Anh, kèm hướng dẫn và danh mục nguồn. |
| `PAPER_EN/compatibility_basis_EN.csv` | Căn cứ từng cặp nhóm, nhãn tiếng Anh. |
| `PAPER_EN/compatibility_matrix_EN.csv` | Bảng tương thích nhóm tiếng Anh. |
| `PAPER_EN/critic_weights_summary_EN.csv` | Thống kê trọng số CRITIC tiếng Anh. |
| `PAPER_EN/occupancy_daily_EN.csv` | Tồn pallet theo ngày và khu với tên tiếng Anh. |
| `PAPER_EN/results_summary_EN.csv` | Bảng KPI tổng hợp tiếng Anh. |
| `PAPER_EN/sensitivity_results_EN.csv` | Kết quả độ nhạy/loại bỏ tiếng Anh. |
| `PAPER_EN/summary_by_family_EN.csv` | Thống kê nhu cầu theo nhóm hàng tiếng Anh. |
| `PAPER_EN/warehouse_layout_EN.json` | Sơ đồ kho nghiên cứu với nhãn tiếng Anh, không phải cấu hình deploy. |
| `PAPER_EN/figures/fig1_heatmap_nearest_vs_proposed.png` | Bản hình Heatmap tiếng Anh được gom cho bài viết. |
| `PAPER_EN/figures/fig2_policy_comparison.png` | Bản hình so chính sách tiếng Anh được gom cho bài viết. |
| `PAPER_EN/figures/fig3_ablation.png` | Bản hình độ nhạy tiếng Anh được gom cho bài viết. |
| `PAPER_EN/figures/table_policy_comparison.csv` | Bản bảng KPI tiếng Anh được gom cạnh các hình. |

## 4. data test.zip · Chạy thuật toán xếp chỗ riêng

Đường dẫn dưới đây tính từ `SOFTWARE_SYNC/` sau khi giải nén. Gói dùng kho nghiên cứu **3 khu, 21 dãy, 4 tầng, 672 ô**, cùng danh mục **152 SKU giả lập** và luồng **12.355 pallet** trong 120 ngày. Gói dùng chung cấu trúc thuật toán tham chiếu với nghiên cứu, nhưng **bộ dữ liệu demo khác**, nên không lấy KPI demo thay số của bài nghiên cứu.

| Tệp | Mục đích và tác dụng |
|---|---|
| `README.md` | Tài liệu nằm **trong ZIP**: định dạng dữ liệu, công thức, hòa điểm, ví dụ gọi engine, quy tắc so đáp án. Khác README ở cấp nhánh. |
| `requirements.txt` | numpy và pandas để chạy engine/bộ test riêng. |
| `config/algorithm_params.json` | Tham số mức đầy và tính điểm của mô phỏng: hệ số khoảng cách đứng, ngưỡng dãy 80/90%, hệ số phạt, mốc hạn và trọng số cấp bách FEFO. |
| `config/blocked_locations.json` | Danh sách ô khóa/bảo trì của kịch bản nghiên cứu; không đổi trạng thái ô thật trên web. |
| `config/compatibility.json` | Quy tắc và ma trận tương thích dạng máy đọc để engine lọc ô. |
| `config/compatibility_basis.csv` | Căn cứ cho các cặp nhóm dạng bảng, để tra cứu. |
| `config/compatibility_matrix.csv` | Bản CSV xem nhanh ma trận; không thay thế JSON được engine đọc. |
| `config/warehouse_layout.json` | Vị trí 672 ô, khu nhiệt, tọa độ và giới hạn tải/thể tích mẫu. |
| `data_demo/sku_catalog_demo.csv` | Danh mục SKU giả lập: nhóm, nhiệt độ, hạn, pallet, nhu cầu và ABC. |
| `data_demo/inbound_pallets_demo.csv` | Dòng sự kiện pallet: SKU, kg/m³, ngày đến/hạn/rời và lý do rời kho. Đầu vào phát lại demo. |
| `data_demo/generate_demo_data.py` | Sinh lại luồng pallet giả lập từ danh mục SKU có sẵn; không đọc đơn hàng Render. |
| `engine/putaway_engine.py` | Lõi tham chiếu: nhận trạng thái kho + pallet, lọc điều kiện cứng, chấm điểm và trả mã ô hoặc không có ô. |
| `engine/run_demo.py` | Phát lại dữ liệu demo qua cả bốn chính sách và ghi CSV mới vào `output/` trên máy đang chạy. |
| `reference/critic_weights_summary_EN.csv` | Trọng số tổng hợp **từ nghiên cứu** để đọc đối chiếu, không phải trọng số chạy engine. |
| `reference/parameter_sources_EN.xlsx` | Nguồn và lý do chọn tham số. |
| `reference/results_summary_EN.csv` | KPI **của nghiên cứu** để đối chiếu, không phải đáp án của dữ liệu demo. |
| `tests/test_cases.json` | 35 ca tự chứa đầu vào và đáp án: 15 ca quy tắc, 20 trạng thái chụp từ mô phỏng. |
| `tests/expected_assignments_demo.csv` | Đáp án chọn ô theo từng pallet và chính sách, để so phát lại. |
| `tests/expected_results_demo.csv` | KPI kỳ vọng trên **luồng demo**; thời gian đo có thể khác máy. |
| `tests/check_tests.py` | Chạy 35 ca và đối chiếu kết quả chọn ô khi phát lại NEAREST, SAW_EQUAL, PROPOSED. |
| `tests/build_test_cases.py` | Tạo lại ca/đáp án từ engine tham chiếu. Không tái sinh đáp án sau khi sửa engine rồi dùng chính đáp án mới làm bằng chứng kiểm độc lập. |

### Chạy thử trên Windows

Mở PowerShell trong thư mục đã giải nén **`SOFTWARE_SYNC`**. Giữ riêng thư mục này với bản checkout web. Ví dụ với Python 3.10 trở lên:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe tests/check_tests.py
# Tùy chọn: tạo CSV để phân tích thêm
.\.venv\Scripts\python.exe engine/run_demo.py
```

Dòng cuối của bước kiểm phải là **`ALL TESTS PASSED`**. Khi rà tài liệu này, kết quả đó đã được xác nhận cục bộ: **35 ca chi tiết và phát lại cả ba chính sách có đối chiếu đáp án**. RANDOM dùng như đường cơ sở so sánh, không nằm trong phép đối chiếu đó. Bước tùy chọn tạo `output/results_demo.csv`, `output/assignments_demo.csv` và `output/aisle_fill_<POLICY>.csv`. Các lệnh trên không triển khai Render và không đổi thiết kế.

## 5. Đừng nhầm kết quả nghiên cứu với tính năng web

| Câu hỏi | Trả lời |
|---|---|
| **Năm tiêu chí CRITIC trong ZIP có giống bốn trọng số trên web không?** | Không. PROPOSED trong nghiên cứu chấm năm tiêu chí (ưu tiên lấy, gom nhóm, cân bằng tải, an toàn tầng, quãng đường) và tính trọng số CRITIC theo tập ô ứng viên. FR-IN-10 trên web dùng bốn trọng số cấu hình (cân bằng tải, gần cửa, tầng, cùng nhóm). Bộ ZIP là tư liệu đối chiếu, không tự thay trọng số web. |
| **Hai Heatmap có chung cách đọc không?** | Nghiên cứu theo dãy/ngày, vàng từ 80% và đỏ từ 90% theo cấu hình gói; ảnh PNG là kết quả đã xuất. Web có Heatmap theo ô/khu, ô đỏ và cảnh báo khu từ 80% theo quy tắc web. Không dùng ảnh nghiên cứu để suy ra trạng thái kho trên Render. |
| **Có thể nạp thẳng CSV hoặc JSON trong ZIP vào web không?** | Không coi các tệp này là mẫu nhập ASN hay cơ sở dữ liệu của web. Cấu trúc, mã SKU, đơn vị và quy tắc phải được ánh xạ và kiểm thử nếu nhóm quyết định tích hợp. Mã chạy `main` không tham chiếu trực tiếp các tệp ZIP trong ứng dụng đã rà. |
| **Sửa ZIP có làm PDF, dashboard, Figma hoặc Render đổi theo không?** | Không. Tệp nghiên cứu chỉ đổi khi đăng bản ZIP mới tại đây; dashboard/PDF của web do mã và dữ liệu web quyết định; Figma sửa riêng bằng file và quyền thiết kế. |
| **Vì sao GitHub báo nhánh đi trước/đi sau hoặc hiện nút tạo pull request?** | Hai nhánh có lịch sử riêng. Số commit không phải số lỗi hay số tính năng. Nếu chỉ đọc tài liệu, không cần mở pull request. Gộp cả nhánh có thể kéo theo thay đổi ngoài ý muốn; nếu cần chuyển một tài liệu, chọn đúng tệp và xem diff trước. |

**Cách trích dẫn nội bộ:** ghi tên gói, tên tệp, phiên bản nhánh và bộ dữ liệu. Ví dụ: *DATA use.zip → Share_data/results_summary.csv, kết quả mô phỏng nghiên cứu; không phải kiểm thử web.* Với bài báo cáo về 42 FR/NFR, dùng minh chứng kiểm thử của ứng dụng ở phiên bản main tương ứng. Các kho lưu trữ trên nhánh này phù hợp làm phụ lục phương pháp hoặc bài thử độc lập, không thay thế bằng chứng nghiệm thu.
