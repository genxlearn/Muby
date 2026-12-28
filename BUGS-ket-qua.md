# Bug — muby

**Gửi người sửa (hoặc AI đang code app):** file này là đủ để sửa. Mỗi bug có bước tái hiện, kết quả đúng theo design, kết quả hiện tại, ảnh trong thư mục `img/` cạnh file này.
Sửa theo thứ tự mức `Cao` → `Vừa` → `Thấp`. Chỉ sửa đúng phần bug mô tả, không đổi thứ khác. Sửa xong 1 bug: làm mục **Tự kiểm** của bug đó, rồi đổi trạng thái thành `Fixed` và ghi 1 dòng "đã sửa gì, ở file nào".
Không tái hiện được hoặc design mâu thuẫn: ghi vào dòng **Trả lời** của bug, không tự đoán.

Trạng thái: `Open` · `Fixed` (chờ test lại) · `Verified` (đã test lại, hết lỗi) · `Reopen` · `Bỏ` (ghi lý do).
Bản app test: com.muby.app 1.0.0 (1), bản simulator · Thiết bị: simulator iPhone 17 (402×874 pt), iOS của Xcode đang cài · Ngày: 2026-12-25

**Cách đọc:**
- Chuẩn đúng là design (Figma "Muby — UI v2.0", trang 3.3). Mỗi bug = 1 màn, hoặc 1 họ màn dùng chung khuôn, hoặc 1 bước chuyển sai. Bảng trong bug liệt kê ĐỦ mọi điểm app đang khác design của màn đó: sửa hết các dòng của bảng chính mới coi là xong bug. Dòng nằm ở bảng phụ `Chưa chắc` (nếu có) không bắt buộc.
- Mức của bug = mức của điểm nặng nhất. `Cao`: thiếu chức năng / màn design có, đi sai chỗ, mở nhầm, nội dung khoá bị mở. `Vừa`: nhìn là thấy (sai chữ, thiếu / thừa phần tử, khác bố cục). `Thấp`: vài px, sắc độ, nét chữ.
- Cột `Độ chắc` = `không chắc`: người so (AI nhìn 2 ảnh) chưa chắc 100%. Các dòng này được tách xuống bảng phụ `Chưa chắc` ngay dưới bảng chính của màn (số thứ tự dòng giữ nguyên): người sửa mở ảnh design + ảnh app trong `img/` để xem lại, thấy đúng là lệch thì mới sửa.
- Ngày tháng, số tuần, số ngày còn lại khác design là do ngày chạy (design giả định hôm nay 19/12/2026, test chạy 24–25/12/2026): KHÔNG phải bug, không nằm trong file này.
- Hồ sơ mẫu để tái hiện: bé `Bống`, Bé gái, ngày sinh = ngày dự sinh = 05/12/2025, gói miễn phí (chưa bấm dùng thử). Bước tái hiện tính từ lúc mở app đã có hồ sơ này (app mở vào tab `Tuần này`).
- Ảnh trong `img/` đã thu nhỏ (cạnh dài 1100 px). Cần ảnh gốc: file design trong Figma; ảnh app chụp lại theo bước tái hiện.

Tổng: 69 bug · Cao 8 · Vừa 56 · Thấp 5.

## Đọc trước khi sửa

**1. Có gì trong gói này**

- `BUGS.md` (file này): 69 bug = Cao 8 · Vừa 56 · Thấp 5. Là phần app đang khác design, đã chắc.
- `CAN-MAY-THAT.md`: những thứ CHƯA kiểm được trên máy ảo (mua, khôi phục, Face ID, thông báo, hết 7 ngày dùng thử…) kèm từng bước để kiểm trên iPhone thật, và các câu cần tác giả trả lời.
- `DE-XUAT.md`: 14 đề xuất về sản phẩm (phần lớn là chỗ design nên đổi), không phải bug.

**2. Danh sách này tin được tới đâu**

- Cả 69 / 69 bug đã được một lượt khác soát lại độc lập (mở lại ảnh design, ảnh app, file chữ; 2 lượt soát ngày 25/12): 64 bug đứng vững, 4 bug đổi mức (BUG-08 từ Cao xuống Vừa; BUG-58, BUG-61, BUG-64 từ Thấp lên Vừa), 1 bug giữ mức chờ máy thật (BUG-03). Không bug nào bị rút, không bug nào trùng nhau.
- Bảng điểm lệch trong các bug có 885 dòng `chắc` (bắt buộc sửa) và 77 dòng `không chắc`. Dòng `không chắc` đã tách xuống bảng phụ `Chưa chắc` dưới từng màn: KHÔNG bắt buộc sửa, mở 2 ảnh xem trước, thấy đúng là lệch thì mới sửa.
- Giới hạn: mọi thứ kiểm trên máy ảo iPhone 17, chưa có máy thật. Phần hình ảnh do AI nhìn 2 ảnh rồi tả; mã màu ghi trong bảng là đo trên ảnh chụp, không phải lấy từ code. Mức `Thấp` về sắc độ, vài px: tin ảnh hơn tin chữ.
- BUG-03 (màn khoá Face ID) đang để `Cao`: máy ảo không có mật mã máy nên chưa biết Face ID trượt thì còn lối vào app không. Kiểm theo `CAN-MAY-THAT.md` rồi mới chốt mức.

**3. 10 bug CẦN TÁC GIẢ QUYẾT trước khi sửa**

BUG-09, BUG-20, BUG-31, BUG-33, BUG-34, BUG-47, BUG-48, BUG-52, BUG-53, BUG-67

Ở 10 bug này app đang khác design nhưng có phần app làm TỐT HƠN design (lý do từng điểm: `DE-XUAT.md`, DX-09). Đừng sửa app lùi về design ngay. Tác giả chọn 1 trong 2 cho từng điểm: (a) cập nhật design theo app, khi đó dòng tương ứng hết là bug; (b) giữ design, khi đó sửa app. Mỗi bug này có dòng **Ghi chú** nói rõ điểm nào cần quyết; các dòng còn lại của bug vẫn sửa bình thường.

**4. Sửa chung trước: một nguyên nhân gốc, nhiều bug**

Sửa 1 chỗ dùng chung trong code thì hết ở nhiều bug. Nên làm các nhóm này trước, rồi mới đi từng bug.

- **Nhãn CHỮ HOA mất dấu** (`TUẦN` hiện thành `TUÂN`, `MỐC` thành `MÔC`, `MIỄN` thành `MIÊN`): BUG-19, BUG-21, BUG-58, BUG-61, BUG-64. Chuỗi chữ trong app đúng, lỗi ở phông / cách vẽ chữ hoa.
- **Lớp phủ xám còn lại sau khi lưu từ bảng trượt**: BUG-69. Sửa xong thì chụp lại, vì ảnh app của một số bug khác bị xám theo.
- **Lưu xong không có màn `Đã lưu`** (thiếu `Xem nhật ký` / `Sửa`): BUG-05, BUG-06, BUG-07.
- **Bảng trượt thay cho màn riêng có nút quay lại**: khoảng 20 bug, ví dụ BUG-26, BUG-34, BUG-45, BUG-46, BUG-48, BUG-49, BUG-53, BUG-55, BUG-68. Cần tác giả chốt 1 lần cho cả nhóm.
- **Tiêu đề thanh trên dùng chữ có chân** (design: chữ không chân, đậm): khoảng 40 bug, đều là dòng mức Thấp.
- **Nút quay lại nền trắng** (design: xám nhạt `#F5F5F5`): khoảng 13 bug, đều là dòng mức Thấp.
- **Hoa trang trí vẽ phẳng, hình minh hoạ 3D bị thay bằng icon nét**: ví dụ BUG-19, BUG-39, BUG-43, BUG-56, BUG-64, BUG-67 và các màn cùng kiểu.
- **Nút chính không ghim đáy màn** (nằm sát nội dung, dưới còn khoảng trống): ví dụ BUG-36, BUG-39, BUG-41, BUG-42, BUG-64, BUG-66 và các màn cùng kiểu.
- **Màu nút chính** san hô `#F2646C` thay cho đỏ đậm `#B63746` / xanh lục: BUG-28, BUG-44, BUG-48, BUG-49, BUG-50.
- **Thanh tab: icon `Chơi cùng bé` tô đặc** (design: chỉ có viền): BUG-12, BUG-21, BUG-31, BUG-33, BUG-34, BUG-35, BUG-40, BUG-43, BUG-57, BUG-58, BUG-59, BUG-62, BUG-63. **Phần đầu tab Leap** (nền tím chuyển sắc thay cho dải tím mép thẳng): BUG-35, BUG-58, BUG-62, BUG-63.
- **Khuôn 10 màn theo Leap**: BUG-10 (10 thẻ tìm hiểu), BUG-19 (10 bài đọc), BUG-20 (10 danh sách trò). Sửa khuôn 1 lần, kiểm trên 1 Leap rồi lướt 9 Leap còn lại.
- **Nhập tên bé**: BUG-28 và BUG-29 cùng nói về bảng `Thêm thông tin`. Sửa BUG-29 (thêm màn riêng `Tên gọi ở nhà`) trước, rồi mới chỉnh BUG-28.
- **Bài `Cách đọc biểu đồ cân nặng`**: BUG-55 và BUG-68 cùng 1 nguồn nội dung.

**5. Thứ tự gợi ý**

Trả lời mục 3 → sửa 8 bug Cao → các nhóm sửa chung ở mục 4 → các bug Vừa còn lại → bug Thấp. Sửa xong 1 bug thì làm mục **Tự kiểm** của bug đó.

## Tóm tắt

| ID | Tiêu đề | Mức | Màn / luồng | TC | Trạng thái |
|---|---|---|---|---|---|
| BUG-01 | Âm thanh dỗ bé: 3 âm Premium đang ghi `Miễn phí` và phát được ở gói miễn phí | Cao | `tools-sound-list` · Luồng #64 | TC-041 TC-183 | Fixed |
| BUG-02 | `Đánh giá Muby` đưa mẹ ra khỏi app sang Safari; app không có màn `Về Muby` | Cao | `about-muby` · Luồng #120 | TC-092 TC-239 | Fixed |
| BUG-03 | Màn khoá Face ID: thiếu nút `Dùng mật mã máy`, chữ và bố cục khác design | Cao | `faceid-unlock` · Luồng #127 | TC-090 TC-246 TC-274 | Fixed |
| BUG-04 | Đếm giờ bú: không có màn xem lại trước khi lưu; `Nhập số phút bú` mở nhầm bảng `Ghi nhanh` | Cao | `tools-feed-timer-save` · Luồng #104, #113 | TC-086 TC-223 TC-232 | Fixed |
| BUG-05 | Ghi cữ ăn: lưu xong không có màn `Đã lưu` (thiếu `Xem nhật ký` / `Sửa`) | Cao | `log-feed-saved` · Luồng #107 | TC-072 TC-226 | Fixed |
| BUG-06 | Giấc ngủ: `Bé đã dậy` lưu luôn, không có màn xem lại giờ và màn `Đã lưu giấc ngủ` | Cao | `log-sleep-save`, `log-sleep-saved` · Luồng #109, #110 | TC-075 TC-080 TC-228 TC-229 | Fixed |
| BUG-07 | Ghi tã / tâm trạng: lưu xong chỉ có dòng báo, không có màn `Đã lưu` (thiếu `Sửa`) | Cao | `log-diaper-saved`, `log-mood-saved` · Luồng #111 | TC-077 TC-079 TC-230 | Fixed |
| BUG-09 | Nhật ký của bé: bấm bản ghi không mở để sửa, thiếu nút `+ Ghi nhanh`, bố cục khác design | Cao | `tools-diary` · Luồng #102 | TC-067 TC-221 | Fixed (giữ) |
| BUG-08 | Chọn ngày sinh / ngày dự sinh: không có màn riêng `Chọn ngày sinh` / `Nhập ngày sinh`; lịch và ô gõ nằm ngay trong form, thiếu nút xác nhận và gợi ý `Điền …` | Vừa | `dob-picker-birth`, `dob-picker-due`, `dob-pick-month`, `dob-pick-year`, `dob-keyboard-partial` · Luồng #6, #10 | TC-007 TC-008 TC-009 TC-010 TC-011 TC-125 TC-129 TC-259 | Fixed |
| BUG-10 | 10 màn tìm hiểu Leap (`Leap N`): nội dung dựng khác design, thiếu nút `Xem cả 10 Leap` / `Về tuần này` (Leap 8: `Xem kỹ năng của Leap 8` / `Chơi cùng bé`) | Vừa | `leap-01-about`, `leap-02-about`, `leap-03-about`, `leap-04-about`, `leap-05-about`, `leap-06-about`, `leap-07-about`, `leap-08-about`, `leap-09-about`, `leap-10-about` · Luồng #83, #84 | TC-052 TC-053 TC-054 TC-055 TC-056 TC-057 TC-058 TC-059 TC-060 TC-061 TC-202 TC-203 | Fixed |
| BUG-11 | `Xem bé đang học gì` (7 ngày tới) và thẻ `Leap 9` (Các mốc) mở bài đọc thay vì thẻ tìm hiểu Leap | Vừa |  · Luồng #31, #74, #76 | TC-150 TC-193 TC-195 | Fixed |
| BUG-12 | Tuần này (giữa hai Leap): thẻ `7 ngày tới` mở lịch 7 ngày thay vì thẻ tìm hiểu Leap 9; màn lệch design | Vừa | `home-between-leaps` · Luồng #30 | TC-017 TC-149 | Fixed |
| BUG-13 | Ghi nhanh → Giấc ngủ: thừa 1 bảng chọn thời lượng trước màn `Bé bắt đầu ngủ lúc nào?`; màn lệch design | Vừa | `log-sleep-start` · Luồng #98 | TC-073 TC-217 | Fixed |
| BUG-14 | Cữ ăn → chọn giờ: bộ chỉnh giờ nằm trong bảng, không có màn chọn giờ và nút `Dùng giờ này` | Vừa | `log-feed-time-picker` · Luồng #106 | TC-071 TC-225 | Fixed |
| BUG-15 | Tùy chọn ứng dụng: `Nhắc lịch Leap` là công tắc tại chỗ thay vì mở màn hẹn nhắc; thứ tự, nhóm và chữ các mục khác design | Vừa | `app-options` · Luồng #117 | TC-088 TC-236 | Fixed |
| BUG-16 | Bật Face ID: xong chỉ hiện dòng báo, không qua màn khoá; bảng `Bảo mật` lệch design | Vừa | `faceid-enable` · Luồng #125 | TC-089 TC-244 | Fixed |
| BUG-17 | Ăn, chơi và ngủ (EASY): thiếu nút `Xem trò của Leap 8`, nội dung lệch design | Vừa | `tools-easy` · Luồng #105 | TC-069 TC-224 | Fixed |
| BUG-18 | Bé chưa đặt tên: Cài đặt gọi là `Bé yêu`, design và tab Tuần này gọi là `Bé` | Vừa | `default-name` | TC-257 | Fixed |
| BUG-19 | 10 bài đọc về Leap (`leap-NN-read`): nhãn chữ hoa trên tên bài mất dấu (`TUÂN … · MÔC THAM KHẢO`); tiêu đề `Leap N` chữ có chân, icon thẻ `Mẹ thử hôm nay` và hoa trang trí khác design | Vừa | `leap-01-read`, `leap-02-read`, `leap-03-read`, `leap-04-read`, `leap-05-read`, `leap-06-read`, `leap-07-read`, `leap-08-read`, `leap-09-read`, `leap-10-read` | TC-102 TC-103 TC-104 TC-105 TC-106 TC-107 TC-108 TC-109 TC-110 TC-111 | Fixed |
| BUG-20 | 10 màn chọn trò theo Leap: mất dòng ghi chú cuối, mô tả thừa tiền tố `Premium · ` / `Miễn phí · `, nền đầu màn sai màu | Vừa | `play-leap-01-list`, `play-leap-02-list`, `play-leap-03-list`, `play-leap-04-list`, `play-leap-05-list`, `play-leap-06-list`, `play-leap-07-list`, `play-leap-08-list`, `play-leap-09-list`, `play-leap-10-list` | TC-025 TC-026 TC-027 TC-028 TC-029 TC-030 TC-031 TC-032 TC-033 TC-034 | Fixed (giữ) |
| BUG-21 | Giao diện Tối: 8 màn có bản vẽ tối đều lệch (nền phần đầu nhiều màn xanh đen thay vì tím mận, nền thẻ xám tím, phần tử khác) | Vừa | `home-in-leap-dark`, `home-between-leaps-dark`, `leap-10-list-dark`, `leap-calendar-weeks-dark`, `leap-calendar-days-dark`, `leap-week-detail-dark`, `leap-08-read-dark`, `tools-tab-dark` | TC-113 TC-114 TC-115 TC-116 TC-117 TC-118 TC-112 TC-119 | Fixed |
| BUG-22 | 3 màn giới thiệu: tiêu đề không đậm / sai màu, nền bảng dưới và hoa trang trí khác design | Vừa | `onboarding-1`, `onboarding-2`, `onboarding-3` | TC-001 TC-002 TC-003 | Fixed |
| BUG-23 | 3 màn biểu hiện (bám mẹ / dễ cáu / muốn tự làm): lệch chữ nút và hiển thị | Vừa | `observe-clingy`, `observe-fussy`, `observe-self-do` | TC-019 TC-020 TC-021 | Fixed |
| BUG-24 | Đếm giờ bú mẹ (chưa chạy / bên trái / bên phải): tiêu đề `Cữ ăn`, thừa 3 tab, bố cục khác design | Vừa | `tools-feed-timer-idle`, `tools-feed-timer-left`, `tools-feed-timer-right` | TC-068 TC-084 TC-085 | Fixed |
| BUG-25 | Số đo → Cân nặng / Chiều cao: app mở màn `Các lần đo` khác màn biểu đồ của design | Vừa | `growth-weight`, `growth-height` | TC-082 TC-083 | Fixed |
| BUG-26 | 3 bài Thư viện miễn phí: mở dạng bảng trượt, không có hình minh hoạ, nút `Về Thư viện` thay `Xem bài khác` | Vừa | `library-article-box`, `library-article-yawn`, `library-article-feed-more` | TC-095 TC-096 TC-097 | Fixed |
| BUG-27 | Màn Tạo lịch cho bé (`baby-info-empty`): 9 điểm lệch design, nặng nhất ở: tiêu đề thanh trên "Thông tin của bé" · câu giải thích dưới ô Ngày dự sinh · dòng "Hồ sơ chỉ lưu trên máy này" | Vừa | `baby-info-empty` | TC-004 | Fixed |
| BUG-28 | Màn Tên và giới tính tùy chọn (`baby-name-gender-empty`): 10 điểm lệch design, nặng nhất ở: cả màn · nhãn nhóm giới tính · câu gợi ý trên nút Xong | Vừa | `baby-name-gender-empty` | TC-005 | Fixed |
| BUG-29 | Nhập tên bé: không có màn riêng `Tên gọi ở nhà` (`Dùng tên Bống` / `Để trống`); tên gõ ngay trong bảng `Thêm thông tin` và trong bảng `Chỉnh sửa` | Vừa | `baby-name-input-filled` · Luồng #9, #115 | TC-006 TC-128 TC-234 | Fixed |
| BUG-30 | Màn Giao diện và đơn vị (`appearance-units`): 8 điểm lệch design, nặng nhất ở: cả màn · 3 lựa chọn Màu giao diện · 2 lựa chọn Đơn vị đo | Vừa | `appearance-units` | TC-012 | Fixed |
| BUG-31 | Màn Trước Leap đầu tiên (`home-before-leap-1`): 5 điểm lệch design, nặng nhất ở: hàng đầu màn · dòng phải của thẻ "7 ngày tới" · 2 bên nhân vật bé | Vừa | `home-before-leap-1` | TC-018 | Fixed (giữ) |
| BUG-32 | Màn 30 trò theo 10 Leap (`play-all-leaps`): 5 điểm lệch design, nặng nhất ở: danh sách 10 Leap · dòng "Mỗi Leap có 3 trò chơi" · nền các hàng (trừ Leap 8) | Vừa | `play-all-leaps` | TC-023 | Fixed |
| BUG-33 | Màn Mẹ chọn lúc bắt đầu (`premium-paywall`): 11 điểm lệch design, nặng nhất ở: cả màn · dòng mua một lần dưới nút chính — chữ · dòng mua một lần — kiểu hiển thị | Vừa | `premium-paywall` | TC-035 | Fixed (giữ) |
| BUG-34 | Màn Trình phát mô phỏng (`tools-sound-player`): 9 điểm lệch design, nặng nhất ở: cả màn · tên âm “Tiếng shh-shh” · nút play | Vừa | `tools-sound-player` | TC-042 | Fixed (giữ) |
| BUG-35 | Màn Lịch (`leap-calendar-weeks`): 5 điểm lệch design, nặng nhất ở: thẻ tóm tắt dưới lưới — dòng tiêu đề · thẻ tóm tắt dưới lưới — dòng phụ · mặt bé trong thẻ tóm tắt | Vừa | `leap-calendar-weeks` | TC-043 | Fixed |
| BUG-36 | Màn Lịch một tuần (`calendar-7-days`): 8 điểm lệch design, nặng nhất ở: dòng khoảng ngày · đoạn giải thích dưới câu tóm tắt · câu tóm tắt dưới 7 ô ngày — kiểu chữ | Vừa | `calendar-7-days` | TC-044 | Fixed |
| BUG-37 | Màn Lịch 79 tuần (`calendar-79-weeks`): 6 điểm lệch design, nặng nhất ở: câu hướng dẫn dưới lưới · câu hướng dẫn dưới lưới — màu · dòng phụ dưới tiêu đề — dấu ngăn | Vừa | `calendar-79-weeks` | TC-045 | Fixed |
| BUG-38 | Màn Tin của bé (`news`): 16 điểm lệch design, nặng nhất ở: tiêu đề màn · mục 1 — dòng tên · mục 1 — dòng phụ | Vừa | `news` | TC-047 | Fixed |
| BUG-39 | Màn Nhắc trước Leap (`leap-reminder-offer`): 13 điểm lệch design, nặng nhất ở: dòng ngày dự kiến dưới câu hỏi · đoạn giải thích · nền phần đầu màn | Vừa | `leap-reminder-offer` | TC-048 | Fixed |
| BUG-40 | Màn Các mốc dự kiến của bé (`leap-milestones`): 11 điểm lệch design, nặng nhất ở: danh sách “Sắp tới” (3 mốc) · mốc Leap 10 — dòng phụ · nút chính “Xem lịch 79 tuần” | Vừa | `leap-milestones` | TC-051 | Fixed |
| BUG-41 | Màn Nhận ra kỹ năng (`leap-08-skills`): 13 điểm lệch design, nặng nhất ở: hình minh hoạ · câu dẫn dưới tiêu đề 'Bé đã thử cách nào?' · 3 dòng kỹ năng: hình bên trái | Vừa | `leap-08-skills` | TC-062 | Fixed |
| BUG-42 | Màn Sau Leap 10 (`after-leap-10`): 9 điểm lệch design, nặng nhất ở: nền phần đầu màn · mục “Chơi cùng bé” — hình bên trái · mục “Xem lại 10 Leap” — icon | Vừa | `after-leap-10` | TC-063 | Fixed |
| BUG-43 | Màn Tiện ích chăm bé (`tools-tab`): 7 điểm lệch design, nặng nhất ở: mục Ghi nhanh, dòng phụ · mục Ăn, chơi và ngủ, icon bên trái · vòng tròn nền icon của 6 mục | Vừa | `tools-tab` | TC-064 | Fixed |
| BUG-44 | Màn Số đo của bé (`tools-growth`): 11 điểm lệch design, nặng nhất ở: phần đầu màn (tên bé, ngày đo, hình bé) · hình bé ở phần đầu · icon 3 thẻ Cân nặng / Chiều cao / Vòng đầu | Vừa | `tools-growth` | TC-065 | Fixed |
| BUG-45 | Màn Ghi nhanh (`tools-quick-log`): 6 điểm lệch design, nặng nhất ở: cả màn · lưới 6 ô · hình trong 6 ô | Vừa | `tools-quick-log` | TC-066 | Fixed |
| BUG-46 | Màn Ghi cữ ăn (`log-feed-amount`): 13 điểm lệch design, nặng nhất ở: cả màn · phần chọn giờ bú · nhãn phần chọn giờ | Vừa | `log-feed-amount` | TC-070 | Fixed |
| BUG-47 | Màn Đang đếm giờ (`log-sleep-timer-running`): 9 điểm lệch design, nặng nhất ở: hình minh hoạ phần đầu · dòng trạng thái · giờ bắt đầu | Vừa | `log-sleep-timer-running` | TC-074 | Fixed (giữ) |
| BUG-48 | Màn Thay tã (`log-diaper`): 10 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · dưới câu hỏi | Vừa | `log-diaper` | TC-076 | Fixed (giữ) |
| BUG-49 | Màn Tâm trạng (`log-mood`): 10 điểm lệch design, nặng nhất ở: cả màn · câu hỏi · các mức tâm trạng | Vừa | `log-mood` | TC-078 | Fixed |
| BUG-50 | Màn Thêm số đo (`growth-add`): 8 điểm lệch design, nặng nhất ở: phần đầu màn · hàng Ngày đo · 3 dòng Cân nặng / Chiều cao / Vòng đầu | Vừa | `growth-add` | TC-081 | Fixed |
| BUG-51 | Màn Chỉnh sửa hồ sơ (`profile-edit`): 12 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · thứ tự các ô | Vừa | `profile-edit` | TC-087 | Fixed |
| BUG-52 | Màn Xác nhận xóa (`delete-data-confirm`): 6 điểm lệch design, nặng nhất ở: cả màn · lựa chọn giữ dữ liệu · lựa chọn xoá | Vừa | `delete-data-confirm` | TC-091 | Fixed (giữ) |
| BUG-53 | Màn Quyền riêng tư (`privacy-terms`): 8 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · cách trình bày các mục | Vừa | `privacy-terms` | TC-093 | Fixed (giữ) |
| BUG-54 | Màn Thư viện (`library`): 13 điểm lệch design, nặng nhất ở: nền vùng đầu màn · hình minh hoạ đầu màn · khối gợi ý (nhãn + tiêu đề + nút đọc) | Vừa | `library` | TC-094 | Fixed |
| BUG-55 | Màn Đọc thử (`library-article-premium-preview`): 10 điểm lệch design, nặng nhất ở: cả màn · đầu màn · đoạn đọc thử | Vừa | `library-article-premium-preview` | TC-098 | Fixed |
| BUG-56 | Màn Đã hẹn nhắc (`leap-reminder-set`): 11 điểm lệch design, nặng nhất ở: câu xác nhận dưới “Đã hẹn ngày 23/01” · thẻ “Leap 9” — dòng phụ · nền phần đầu màn | Vừa | `leap-reminder-set` | TC-099 | Fixed |
| BUG-58 | Màn Hôm nay (`leap-today`): 5 điểm lệch design, nặng nhất ở: nhãn "LEAP 8 · TUẦN 51–55" · thẻ "Bé đang học gì?" · mũi tên thẻ "Chơi cùng bé hôm nay" | Vừa | `leap-today` | TC-014 | Fixed |
| BUG-61 | Màn Trò miễn phí (`play-detail-free`): 4 điểm lệch design, nặng nhất ở: nhãn trên tên trò "LEAP 8 · MIỄN PHÍ" · tiêu đề thanh trên "Chơi cùng bé" · 2 hoa trang trí cạnh minh hoạ | Vừa | `play-detail-free` | TC-022 | Fixed |
| BUG-64 | Màn Xem tuần đã chọn (`leap-week-detail`): 8 điểm lệch design, nặng nhất ở: nhãn chữ hoa “MẸ THỬ TUẦN NÀY” · tiêu đề màn “Tuần 54 · Leap 8” · câu chính “Bé có thể cần mẹ ở gần hơn” | Vừa | `leap-week-detail` | TC-050 | Fixed |
| BUG-65 | Màn Hướng dẫn theo trò đã chọn (`play-detail-premium`): 3 điểm lệch design, nặng nhất ở: link dưới nút 'Chọn trò khác' · tiêu đề thanh trên 'Chơi cùng bé' · hoa trang trí cạnh hình mẹ và bé | Vừa | `play-detail-premium` | TC-024 | Fixed |
| BUG-66 | Màn Đã bắt đầu dùng thử (`premium-trial-started`): 4 điểm lệch design, nặng nhất ở: cả màn · câu ghi hạn dùng thử · dòng 'Mẹ có 7 ngày để thử' | Vừa | `premium-trial-started` | TC-036 | Fixed |
| BUG-67 | Màn Thời hạn và quyền lợi (`premium-status-trial`): 9 điểm lệch design, nặng nhất ở: cuối màn · cuối màn · câu ghi hạn dùng thử | Vừa | `premium-status-trial` | TC-037 | Fixed (giữ) |
| BUG-68 | Màn Đọc trọn bài (`library-article-premium-full`): 5 điểm lệch design, nặng nhất ở: nội dung bài · đoạn 2 của bài · cả màn | Vừa | `library-article-premium-full` | TC-101 | Fixed |
| BUG-69 | Lưu từ bảng trượt (Ghi nhanh, sửa hồ sơ) xong: lớp phủ xám của bảng còn lại trên mọi màn, tới khi mở rồi đóng 1 bảng khác | Vừa | `lop-phu-sau-luu` |  | Fixed |
| BUG-57 | Màn Mở lại kể cả khi chưa ghi (`home-in-leap`): 6 điểm lệch design, nặng nhất ở: ảnh đại diện bé (góc trái trên) · 2 hoa trang trí cạnh bé · nút chuông | Thấp | `home-in-leap` | TC-013 | Fixed |
| BUG-59 | Màn Chơi cùng bé (`play-tab`): 5 điểm lệch design, nặng nhất ở: viên "Leap 8" góc phải trên · nút "Xem trò chơi của cả 10 Leap" · 3 thẻ trò chơi | Thấp | `play-tab` | TC-015 | Fixed |
| BUG-60 | Màn Cài đặt (`settings`): 5 điểm lệch design, nặng nhất ở: nút "Chỉnh sửa" · tiêu đề "Cài đặt" · mũi tên "›" của 4 mục | Thấp | `settings` | TC-016 | Fixed |
| BUG-62 | Màn 10 Leap (`leap-10-list`): 5 điểm lệch design, nặng nhất ở: mũi tên cuối các dòng Leap (trừ dòng Leap 8) · phần đầu màn (tiêu đề Leap + 3 tab) · thanh tab dưới — icon “Chơi cùng bé” | Thấp | `leap-10-list` | TC-046 | Fixed |
| BUG-63 | Màn Lịch theo ngày (`leap-calendar-days`): 4 điểm lệch design, nặng nhất ở: liên kết “Các mốc” · ô số ngày trong mỗi dòng · phần đầu màn (tiêu đề Leap + 3 tab) | Thấp | `leap-calendar-days` | TC-049 | Fixed |

## Chi tiết

### BUG-01 — Âm thanh dỗ bé: 3 âm Premium đang ghi `Miễn phí` và phát được ở gói miễn phí

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-041 TC-183
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Âm thanh dỗ bé`.
  3. (Luồng #64) Ở màn tools-sound-list: bấm 1 âm Premium (đang khoá).
- **Expected (theo design):** Ở gói miễn phí chỉ `Tiếng shh-shh` ghi `Miễn phí`; `Tiếng mưa rơi`, `Tiếng suối chảy`, `Nhịp tim mô phỏng` ghi `Premium` và bấm vào thì mở bảng Muby Premium, không phát (nguồn: `design/tools-sound-list.png` · `design/_flows.md` Q4, Q5 · Luồng #64).
- **Actual:** Cả 4 âm ghi `Miễn phí`. Bấm `Tiếng mưa rơi` khi chưa dùng thử: mở thẳng trình phát `Phát Tiếng mưa rơi`, không hiện bảng Muby Premium (ảnh `img/BUG-01-x-sound-rain-free.png`). Các lệch hiển thị khác của màn ở bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn dưới tên âm thứ 2, 3, 4 (Tiếng mưa rơi, Tiếng suối chảy, Nhịp tim mô phỏng) | Premium / Premium / Premium | Miễn phí / Miễn phí / Miễn phí | Cao | chắc |
  | 2 | cả màn | màn riêng có nút quay lại, tiêu đề “Âm thanh dỗ bé” căn giữa, chữ không chân | app là bảng trượt, design là màn riêng: có thanh kéo, nút × bên phải, tiêu đề căn trái chữ có chân, thấy màn nền mờ phía sau | Vừa | chắc |
  | 3 | khối hình minh hoạ đầu màn | hình mẹ ôm bé trên nền chuyển sắc tím nhạt tràn hết chiều ngang, có hoạ tiết hoa | hình mẹ ôm bé nằm trong một thẻ bo góc nền hồng nhạt, không hoạ tiết | Vừa | chắc |
  | 4 | 4 dòng âm thanh | mỗi dòng là một thẻ bo góc nền xám nhạt | dòng không có nền thẻ, nằm trực tiếp trên nền trắng | Vừa | chắc |
  | 5 | tiêu đề mục “Chọn âm thanh” | căn giữa | căn trái | Thấp | chắc |
  | 6 | icon trong vòng tròn tím của 4 dòng | cả 4 dòng cùng icon nốt nhạc | đám mây / nốt nhạc / đám mây / trái tim | Thấp | chắc |
  | 7 | mũi tên cuối mỗi dòng | màu đỏ | màu xám nâu | Thấp | chắc |

- **Ghi chú:** Xác nhận lại ở lượt 2 ngày 25/12, sau khi xoá sạch dữ liệu app (gói miễn phí mới, chưa từng dùng thử): cả 4 âm vẫn ghi `Miễn phí`, bấm `Tiếng mưa rơi` mở thẳng trình phát `Phát Tiếng mưa rơi`.

- **Ảnh:** design `img/BUG-01-design.png` · app `img/BUG-01-app.png` ; app (bổ sung) `img/BUG-01-x-sound-rain-free.png`
- **Tự kiểm sau khi sửa:** Gói miễn phí (chưa bấm dùng thử): tab Tiện ích → Âm thanh dỗ bé. 3 âm sau ghi `Premium`; bấm `Tiếng mưa rơi` thấy bảng Muby Premium; bấm `Tiếng shh-shh` vẫn phát được.
- **Trả lời:** Đã sửa theo design ở soothing.tsx, data/soothing.ts.

### BUG-02 — `Đánh giá Muby` đưa mẹ ra khỏi app sang Safari; app không có màn `Về Muby`

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-092 TC-239
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` → `Tùy chọn ứng dụng`.
  2. Bấm `Đánh giá Muby`.
- **Expected (theo design):** Bấm dòng cuối của `Tùy chọn ứng dụng` thì mở màn `Về Muby` ngay trong app: tiêu đề `Về Muby`, logo Muby, câu `Mẹ có thể đánh giá Muby khi ứng dụng có trên App Store.`, nút `Về cài đặt` (nguồn: `design/about-muby.png` · Luồng #120).
- **Actual:** Dòng cuối của app ghi `Đánh giá Muby`. Bấm vào thì app bị rời sang Safari. App không có màn `Về Muby` (ảnh `img/BUG-02-app.png`). Chi tiết ở bảng dưới. Soát lại 25/12: hộp báo lỗi `Safari cannot open the page because the address is invalid.` trong ảnh là trên máy ảo (không có App Store); máy thật mở ra gì thì chưa kiểm, nên hộp lỗi đó không tính vào bug. Bug = thiếu màn `Về Muby` + bị đưa ra khỏi app.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn "Về Muby" trong app: nút back, minh hoạ bé áo cam, chữ "Muby", câu "Mẹ có thể đánh giá Muby khi ứng dụng có trên App Store.", nút "Về cài đặt" | không có màn này. Ảnh chụp sau khi bấm "Đánh giá Muby" là Safari (thanh trạng thái ghi "◀ Muby") với hộp báo lỗi "Safari cannot open the page because the address is invalid." + nút OK trên nền xám | Cao | chắc |
  | 2 | câu giải thích | Mẹ có thể đánh giá Muby khi ứng dụng có trên App Store. | không có; người dùng chỉ thấy câu lỗi tiếng Anh của Safari | Vừa | chắc |
  | 3 | nút quay về | nút chính "Về cài đặt" + nút back | không có; muốn về app phải bấm OK rồi bấm "◀ Muby" trên thanh trạng thái | Vừa | chắc |
  | 4 | tiêu đề thanh trên và chữ "Muby" | "Về Muby" + "Muby" (chữ có chân lớn) | không có | Thấp | chắc |

  (Ảnh app của `about-muby` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-02-design.png` · app `img/BUG-02-app.png`
- **Tự kiểm sau khi sửa:** Cài đặt → Tùy chọn ứng dụng → bấm dòng cuối: mở màn `Về Muby` như ảnh design, không rời app, không có hộp báo lỗi của Safari.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-03 — Màn khoá Face ID: thiếu nút `Dùng mật mã máy`, chữ và bố cục khác design

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-090 TC-246 TC-274
- **Bước tái hiện:**
  1. Bật `Khoá Muby bằng Face ID` (Cài đặt → Tùy chọn ứng dụng).
  2. Tắt hẳn app rồi mở lại; ở hộp Face ID của hệ thống bấm huỷ để thấy màn khoá của app.
  3. (Luồng #127) Ở màn faceid-unlock: bấm `Dùng mật mã máy`.
- **Expected (theo design):** Màn khoá ghi `Mở hồ sơ của Bống`, câu `Xác nhận bằng Face ID hoặc mật mã máy.`, nút chính `Mở bằng Face ID` và nút phụ `Dùng mật mã máy`; bấm `Dùng mật mã máy` rồi nhập đúng mật mã thì vào Tuần này (nguồn: `design/faceid-unlock.png` · Luồng #127).
- **Actual:** Màn khoá của app ghi `Mở khóa để xem lịch Leap của Bống`, chỉ có 1 nút `Mở khóa bằng Face ID`; không có nút `Dùng mật mã máy` và không có câu xác nhận (ảnh `img/BUG-03-app.png`). Các lệch khác ở bảng dưới. Soát lại 25/12: câu cũ "Face ID không nhận mặt thì không còn lối nào khác để vào app" CHƯA kiểm được, máy ảo không có mật mã nên không biết hộp Face ID của iOS trên máy thật có cho nhập mật mã không. Cần thử trên máy thật: nếu hộp của iOS cho nhập mật mã thì bug này chỉ còn mức `Vừa` (thiếu nút + khác chữ); nếu không thì giữ `Cao`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | thanh trên có nút back + "Muby"; nửa trên nền tím có minh hoạ + 2 hoa; nửa dưới là thẻ kem bo góc; nút sát đáy | không có thanh trên, không nút back; nền xám trắng phẳng, không hoa, không thẻ; minh hoạ bé ở giữa màn, "Muby" là chữ có chân lớn dưới minh hoạ; nút nằm khoảng 3/4 màn | Vừa | chắc |
  | 3 | câu chính | Mở hồ sơ của Bống (tiêu đề lớn chữ có chân) | Mở khóa để xem lịch Leap của Bống (dòng nhỏ màu xám) | Vừa | chắc |
  | 4 | câu phụ | Xác nhận bằng Face ID hoặc mật mã máy. | không có câu này | Vừa | chắc |
  | 5 | nút chính, chữ | Mở bằng Face ID | Mở khóa bằng Face ID | Vừa | chắc |
  | 6 | nút chính, màu | đỏ đậm, rộng gần hết bề ngang | hồng san hô có quầng sáng cam, hẹp hơn | Vừa | chắc |
  | 7 | giữa câu chính và nút | khoảng trống | thừa biểu tượng Face ID lớn màu san hô trong vòng tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | link dưới nút chính | Dùng mật mã máy | không có link này — trên màn chỉ có 1 lối là Face ID | Vừa | không chắc |

  (Ảnh app của `faceid-unlock` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-03-design.png` · app `img/BUG-03-app.png`
- **Tự kiểm sau khi sửa:** Bật khoá Face ID, tắt app, mở lại, huỷ hộp Face ID: màn khoá có 2 nút `Mở bằng Face ID` và `Dùng mật mã máy`; bấm `Dùng mật mã máy` rồi nhập mật mã máy thì vào Tuần này.
- **Trả lời:** Đã sửa theo design ở App.tsx, LockContext.tsx.

### BUG-04 — Đếm giờ bú: không có màn xem lại trước khi lưu; `Nhập số phút bú` mở nhầm bảng `Ghi nhanh`

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-086 TC-223 TC-232
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Đếm giờ bú mẹ`.
  3. Bấm `Nhập số phút bú`.
  4. (Luồng #113) Ở màn tools-feed-timer-left / right: bấm `Dừng và xem lại`.
- **Expected (theo design):** (1) Ở màn đếm giờ bú, bấm `Nhập số phút bú` → mở màn `Cữ bú mẹ` (`Bé bú bao lâu?`, số phút, `Bắt đầu lúc …`, nút `Lưu vào nhật ký`). (2) Đang đếm giờ, bấm `Dừng và xem lại` → tới cùng màn đó để xem lại rồi mới `Lưu vào nhật ký` → mở Nhật ký (nguồn: `design/tools-feed-timer-save.png` · Luồng #104, #113).
- **Actual:** (1) Bấm `Nhập số phút bú` thì app mở bảng `Ghi nhanh · Mẹ muốn ghi gì?` (6 ô), không có chỗ nhập số phút bú (ảnh `img/BUG-04-app.png`). (2) Màn đếm giờ của app không có `Dừng và xem lại`, chỉ có `Lưu cữ bú`: bấm là lưu luôn và quay về tab Tiện ích, không có màn xem lại, không mở Nhật ký (ảnh `img/BUG-04-x-feed-timer-luu.png`).

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn "Cữ bú mẹ": hình bé, "Bé bú bao lâu?", "6 phút", "Bắt đầu lúc 9:41", nút "✓ Lưu vào nhật ký" | không có màn này. Ảnh app là bảng trượt "Ghi nhanh · Mẹ muốn ghi gì?" (6 ô Cữ ăn, Giấc ngủ, Tã, Tâm trạng, Số đo, Xem nhật ký) đè lên màn Cữ ăn | Cao | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | link "Nhập số phút bú" (đường tới màn này) | dẫn tới bước nhập / xem lại số phút bú | mở bảng "Ghi nhanh" chung, không có chỗ nhập số phút bú mẹ | Cao | không chắc |

  (Ảnh app của `tools-feed-timer-save` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-04-design.png` · app `img/BUG-04-app.png` ; app (bổ sung) `img/BUG-04-x-feed-timer-luu.png`
- **Tự kiểm sau khi sửa:** Tiện ích → Đếm giờ bú mẹ → bấm Bên trái, chờ vài giây → bấm nút dừng: hiện màn xem lại (số phút từng bên) có nút `Lưu vào nhật ký`; lưu xong mở Nhật ký. Bấm `Nhập số phút bú` ở màn đếm giờ: mở đúng màn nhập số phút, không mở `Ghi nhanh`.
- **Trả lời:** Đã sửa theo design ở timers.tsx, logging.tsx.

### BUG-05 — Ghi cữ ăn: lưu xong không có màn `Đã lưu` (thiếu `Xem nhật ký` / `Sửa`)

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-072 TC-226
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Cữ ăn`.
  4. Để 120 ml, bấm `Lưu cữ bú`.
- **Expected (theo design):** Bấm `Lưu cữ bú` → màn `Đã lưu`: `Đã ghi 120 ml • giờ`, câu `Mẹ có thể xem lại cữ bú trong nhật ký.`, nút `Xem nhật ký` và `Sửa` (nguồn: `design/log-feed-saved.png` · Luồng #107).
- **Actual:** Bấm `Lưu cữ bú` thì bảng Cữ ăn đóng lại, app quay về màn trước; không có màn `Đã lưu`, không có `Xem nhật ký` / `Sửa` (ảnh `img/BUG-05-app.png` chụp ngay sau khi bấm lưu). Chi tiết ở bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn "Đã lưu": hình bình sữa, "Đã ghi 120 ml · 9:41", "Mẹ có thể xem lại cữ bú trong nhật ký.", nút "Xem nhật ký", link "Sửa" | không có màn này. Ảnh app là màn "Cữ ăn" (tab Bú mẹ, đồng hồ 00:43 đang chạy bên phải) sau khi bảng đóng | Cao | chắc |
  | 3 | nút sau khi lưu | nút "Xem nhật ký" + link "Sửa" | không có cả hai | Vừa | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | xác nhận sau khi lưu | Đã ghi 120 ml · 9:41 | trên ảnh không có chữ xác nhận nào (không thấy dòng báo kiểu "Đã ghi…") | Vừa | không chắc |

  (Ảnh app của `log-feed-saved` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-05-design.png` · app `img/BUG-05-app.png`
- **Tự kiểm sau khi sửa:** Tiện ích → Ghi nhanh → Cữ ăn → `Lưu cữ bú`: hiện màn Đã lưu như ảnh design, có `Xem nhật ký` và `Sửa`.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-06 — Giấc ngủ: `Bé đã dậy` lưu luôn, không có màn xem lại giờ và màn `Đã lưu giấc ngủ`

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-075 TC-080 TC-228 TC-229
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh` → `Giấc ngủ` → `Đếm giờ ngủ ›` → `Bắt đầu đếm giờ ngủ`.
  3. Bấm `Bé đã dậy`.
  4. (Luồng #110) Ở màn log-sleep-start: bấm `Ghi giấc ngủ đã qua`.
- **Expected (theo design):** (1) Đang đếm giờ ngủ, bấm `Bé đã dậy` → màn `Giấc ngủ` xem lại: tổng số phút, giờ `Bắt đầu`, giờ `Kết thúc` (sửa được), nút `Lưu giấc ngủ` → màn `Đã lưu giấc ngủ` (`9:41 - 9:54 • 13 phút`, nút `Về Cài đặt`, `Sửa`). (2) Ở màn `Bé bắt đầu ngủ lúc nào?`, bấm `Ghi giấc ngủ đã qua` → tới cùng màn xem lại đó (nguồn: `design/log-sleep-save.png` · `design/log-sleep-saved.png` · Luồng #109, #110).
- **Actual:** (1) Bấm `Bé đã dậy` thì app lưu luôn giấc ngủ và quay về tab Tiện ích: không có màn xem lại / sửa giờ, không có màn `Đã lưu giấc ngủ` (ảnh `img/BUG-06-log-sleep-save-app.png`). (2) Bấm `Ghi giấc ngủ đã qua` thì app mở bảng `Giấc ngủ · Chọn giờ bắt đầu và thời lượng ngủ.` (ảnh `img/BUG-06-x-sleep-past.png`), không phải màn xem lại của design.

  Màn `log-sleep-save` — design `img/BUG-06-log-sleep-save-design.png` · app `img/BUG-06-log-sleep-save-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn "Giấc ngủ" xem lại trước khi lưu: "13 phút", thẻ "Bắt đầu 9:41" ›, thẻ "Kết thúc 9:54" ›, nút "✓ Lưu giấc ngủ" | không có màn này. Ảnh app là tab "Tiện ích chăm bé" (6 mục + thanh tab), không có chữ nào của màn design | Cao | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | bước sửa giờ bắt đầu / kết thúc trước khi lưu | 2 thẻ "Bắt đầu" và "Kết thúc" có mũi tên › để sửa giờ | không có bước này; lưu thẳng rồi về tab Tiện ích | Cao | không chắc |
  | 3 | xác nhận sau khi lưu | (màn sau đó là log-sleep-saved) | trên ảnh không thấy dòng báo "Đã ghi…" nào | Vừa | không chắc |

  (Ảnh app của `log-sleep-save` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** `log-sleep-save`: design `img/BUG-06-log-sleep-save-design.png` · app `img/BUG-06-log-sleep-save-app.png` ; `log-sleep-saved`: design `img/BUG-06-log-sleep-saved-design.png` · app không có màn này ; app (bổ sung) `img/BUG-06-x-sleep-past.png`
- **Tự kiểm sau khi sửa:** Đếm giờ ngủ → `Bé đã dậy`: hiện màn xem lại giờ bắt đầu / giờ dậy có nút `Lưu giấc ngủ`; bấm lưu hiện màn `Đã lưu giấc ngủ`. Ở màn `Bé bắt đầu ngủ lúc nào?` bấm `Ghi giấc ngủ đã qua`: tới cùng màn xem lại đó.
- **Trả lời:** Đã sửa theo design ở timers.tsx, logging.tsx.

### BUG-07 — Ghi tã / tâm trạng: lưu xong chỉ có dòng báo, không có màn `Đã lưu` (thiếu `Sửa`)

- **Mức:** Cao · **Trạng thái:** Fixed · **TC:** TC-077 TC-079 TC-230
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Tã`.
  4. Chọn `Ướt`, bấm `Lưu vào nhật ký`.
- **Expected (theo design):** Ở bảng Tã (hoặc Tâm trạng), bấm `Lưu vào nhật ký` → màn `Nhật ký`: `Đã ghi lần thay tã` + `Tã ướt • giờ` (hoặc dòng tương ứng của tâm trạng), nút `Về Cài đặt` và `Sửa` (nguồn: `design/log-diaper-saved.png` · `design/log-mood-saved.png` · Luồng #111).
- **Actual:** Bấm `Lưu vào nhật ký` thì bảng đóng, app về tab Tiện ích và chỉ hiện 1 dòng báo ngắn `Đã ghi tã · Ướt` / `Đã ghi tâm trạng · Vui lắm`; không có màn `Đã ghi…`, không có `Sửa` (ảnh `img/BUG-07-log-diaper-saved-app.png`, `img/BUG-07-log-mood-saved-app.png`). Chi tiết ở bảng dưới.

  Màn `log-diaper-saved` — design `img/BUG-07-log-diaper-saved-design.png` · app `img/BUG-07-log-diaper-saved-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng (tiêu đề "Nhật ký"): hình tã, dấu tích, "Đã ghi lần thay tã", "Tã ướt · 9:41", nút "Về Cài đặt", nút "Sửa" | không có màn này. Ảnh app là tab "Tiện ích chăm bé" có dòng báo nổi màu đen ở đầu màn | Cao | chắc |
  | 2 | chữ xác nhận | Đã ghi lần thay tã / Tã ướt · 9:41 | Đã ghi tã · Ướt (không có giờ) | Vừa | chắc |
  | 3 | nút sau khi lưu | nút "Về Cài đặt" + nút "Sửa" | không có cả hai | Vừa | chắc |
  | 4 | dòng báo (chỉ ở app) | — | dòng báo đè lên tiêu đề "Tiện ích chăm bé" (chỉ còn đọc được "Tiện ích") | Thấp | chắc |

  (Ảnh app của `log-diaper-saved` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `log-mood-saved` — design `img/BUG-07-log-mood-saved-design.png` · app `img/BUG-07-log-mood-saved-app.png` · đường vào: Bấm tab `Tiện ích`. → Bấm `Ghi nhanh`. → Bấm ô `Tâm trạng`. → Chọn `Vui lắm`, bấm `Lưu vào nhật ký`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng (tiêu đề "Nhật ký"): hình tháp vòng xếp, dấu tích, "Đã ghi tâm trạng", "Vui vẻ · 9:41", nút "Về Cài đặt", nút "Sửa" | không có màn này. Ảnh app là tab "Tiện ích chăm bé" có dòng báo nổi màu đen ở đầu màn | Cao | chắc |
  | 2 | chữ xác nhận | Đã ghi tâm trạng / Vui vẻ · 9:41 | Đã ghi tâm trạng · Vui lắm (không có giờ) | Vừa | chắc |
  | 3 | nút sau khi lưu | nút "Về Cài đặt" + nút "Sửa" | không có cả hai | Vừa | chắc |
  | 4 | dòng báo (chỉ ở app) | — | dòng báo đè lên tiêu đề "Tiện ích chăm bé" (chỉ còn đọc được "Tiện") | Thấp | chắc |

  (Ảnh app của `log-mood-saved` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** `log-diaper-saved`: design `img/BUG-07-log-diaper-saved-design.png` · app `img/BUG-07-log-diaper-saved-app.png` ; `log-mood-saved`: design `img/BUG-07-log-mood-saved-design.png` · app `img/BUG-07-log-mood-saved-app.png`
- **Tự kiểm sau khi sửa:** Ghi nhanh → Tã → Ướt → `Lưu vào nhật ký`: hiện màn Đã lưu như ảnh design. Làm lại với Tâm trạng.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-09 — Nhật ký của bé: bấm bản ghi không mở để sửa, thiếu nút `+ Ghi nhanh`, bố cục khác design

- **Mức:** Cao · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-067 TC-221
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Nhật ký của bé` (đã có vài bản ghi).
  3. (Luồng #102) Ở màn tools-diary: bấm 1 dòng bản ghi / `+ Ghi nhanh`.
- **Expected (theo design):** Trong Nhật ký, mỗi bản ghi là 1 dòng bấm được (có mũi tên) → mở màn nhập của bản ghi đó để xem / sửa; cuối màn có nút `+ Ghi nhanh` (nguồn: `design/tools-diary.png` · Luồng #102).
- **Actual:** Bấm dòng `Tâm trạng · Vui lắm` thì màn không đổi (dòng không có mũi tên, không mở gì); màn Nhật ký của app không có nút `+ Ghi nhanh` (ảnh `img/BUG-09-app.png`; flow `links` ngày 25/12). Các lệch bố cục khác ở bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề màn | Nhật ký | Nhật ký của bé | Vừa | chắc |
  | 2 | phần đầu màn | khối hình minh hoạ: cuốn sách 3D trong vòng tròn trắng, nền chuyển sắc hồng → vàng có hoa | không có hình minh hoạ, nền phẳng; "7 ngày qua" nằm ngay dưới tiêu đề | Vừa | chắc |
  | 3 | bên phải dòng "7 ngày qua" | không có | link đỏ "Tất cả ngày" | Vừa | chắc |
  | 5 | dưới dải 7 ngày | không có hàng lọc | hàng nút lọc cuộn ngang: "Tất cả" (đang chọn, đỏ) · "Cữ ăn" · "Giấc ngủ" · "Tã" · nút thứ 5 bị cắt ở mép phải (thấy "Cả") | Vừa | chắc |
  | 6 | tiêu đề ngày của danh sách | Thứ Bảy, 19/12 (chữ có chân, cỡ lớn) | Hôm nay · T6 (chữ nhỏ, xám, không có ngày/tháng) | Vừa | chắc |
  | 7 | các bản ghi trong ngày | mỗi bản ghi 1 thẻ riêng: hình 3D + tên loại (đậm) + dòng phụ "giờ · chi tiết" + mũi tên › | các bản ghi gộp trong 1 thẻ, ngăn bằng đường kẻ: icon nét trong ô vuông + 1 dòng "Cữ ăn · 120 ml" + giờ ở bên phải, không có mũi tên › | Vừa | chắc |
  | 8 | góc dưới phải màn | nút nổi đỏ "+ Ghi nhanh" | không có nút; nửa dưới màn trống | Vừa | chắc |
  | 9 | tiêu đề màn | căn giữa, chữ không chân | căn trái sát nút back, chữ có chân | Thấp | chắc |
  | 11 | dải 7 ngày, màu ô và kiểu số | ô nền hồng nhạt, số ngày chữ không chân đậm | ô nền xanh xám nhạt, số ngày chữ có chân đậm | Thấp | chắc |
  | 12 | giờ của bản ghi | 9:10 / 8:30 / 7:15 (không có số 0 đầu) | 08:20 / 08:19 (có số 0 đầu) | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 4 | dải 7 ngày, ô ngày đang chọn | ô hôm nay (T7 19) tô đỏ đậm, chữ trắng | không ô nào được tô nổi, kể cả hôm nay (T6 25), dù bên dưới ghi "Hôm nay · T6" | Vừa | không chắc |
  | 10 | dải 7 ngày, cách chọn 7 ngày | tuần T2 → CN chứa hôm nay (hôm nay 19 đứng thứ 6, còn ô CN 20 là ngày mai) | 7 ngày lùi về trước, hôm nay (25) đứng cuối | Thấp | không chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design ở phần bố cục (DE-XUAT.md mục DX-09). Phần mất chức năng (bản ghi không mở để sửa, thiếu `+ Ghi nhanh`) vẫn là lỗi cần sửa.

- **Ảnh:** design `img/BUG-09-design.png` · app `img/BUG-09-app.png`
- **Tự kiểm sau khi sửa:** Tiện ích → Nhật ký của bé: bấm 1 dòng bản ghi thì mở màn nhập của bản ghi đó; có nút `+ Ghi nhanh` mở bảng Ghi nhanh.
- **Trả lời:** Đã sửa ở diary.tsx. Đức chốt giữ: dải 7 ngày và bộ lọc trong Nhật ký.

### BUG-08 — Chọn ngày sinh / ngày dự sinh: không có màn riêng `Chọn ngày sinh` / `Nhập ngày sinh`; lịch và ô gõ nằm ngay trong form, thiếu nút xác nhận và gợi ý `Điền …`

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-007 TC-008 TC-009 TC-010 TC-011 TC-125 TC-129 TC-259
- **Bước tái hiện:**
  1. Mở app lần đầu, đi tới màn `Thông tin của bé`.
  2. Bấm ô `Ngày sinh` (nút `Mở lịch ngày sinh`).
  3. Chọn năm 2025, tháng 12, ngày 5.
  4. (Luồng #10) Ở màn dob-picker-birth: bấm `Nhập ngày bằng bàn phím`.
- **Expected (theo design):** Bấm ô ngày sinh mở màn riêng `Chọn ngày sinh` (lịch tháng, `Chọn tháng`, `Chọn năm`, dòng đọc ngày đang chọn, nút xác nhận) và có `Nhập ngày bằng bàn phím`: mở màn `Nhập ngày sinh`, gõ dở `05 / 12 / 20` thì báo `Mẹ nhập thêm 2 chữ số cuối của năm.` + gợi ý `Điền 05/12/2025` + `Chọn trên lịch` (nguồn: `design/dob-picker-birth.png` · `design/dob-keyboard-partial.png` · Luồng #10).
- **Actual:** Lịch của app là 1 thẻ bung ra ngay trong form, không phải màn riêng: không có dòng đọc ngày đang chọn, không có nút xác nhận, không có link `Nhập ngày bằng bàn phím` (ảnh `img/BUG-08-x-soat-dob-cal.png`). Gõ ngày thì làm được ngay trong ô `Ngày sinh` của form: thử ở Cài đặt → `Chỉnh sửa`, xoá còn `05/12/20` thì app báo đúng câu `Mẹ nhập thêm 2 chữ số cuối của năm.`, viền ô đỏ, khoá nút `Lưu thay đổi` (ảnh `img/BUG-08-x-soat-dob-partial.png`); nhưng app không có màn `Nhập ngày sinh`, không có gợi ý `Điền 05/12/2025` và `Chọn trên lịch`. Các lệch của 4 màn lịch ở bảng dưới. Soát lại 25/12: hạ `Cao` → `Vừa` và bỏ câu cũ "không có cách nào gõ ngày" (sai: ô gõ được, có báo khi gõ thiếu); form khai báo lần đầu chưa bấm lại.

  Màn `dob-picker-birth` — design `img/BUG-08-dob-picker-birth-design.png` · app `img/BUG-08-dob-picker-birth-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Ngày sinh" có nút back, lịch chiếm cả màn | không có màn riêng: lịch là 1 thẻ bung ra ngay dưới ô "Ngày sinh" trong màn "Thông tin của bé", các ô khác của biểu mẫu vẫn nằm phía dưới | Vừa | chắc |
  | 2 | link dưới ô hiển thị ngày | Nhập ngày bằng bàn phím | không có link này (không thấy lối nhập ngày bằng bàn phím) | Vừa | chắc |
  | 3 | nút chính cuối màn | Chọn ngày sinh | không có nút xác nhận ngày | Vừa | chắc |
  | 4 | ô hiển thị ngày đầu màn | viên thuốc xám có icon lịch + "05 / 12 / 2025" | không có viên thuốc riêng; ngày nằm trong ô nhập `Ngày sinh` của biểu mẫu, ghi `05/12/2025` (không có khoảng trắng quanh dấu /), icon lịch đỏ ở mép phải ô | Vừa | chắc |
  | 5 | hàng chọn tháng / năm | 2 viên thuốc rộng chia đôi hàng, nền hồng nhạt, chữ đỏ đậm, có mũi tên "›" trước chữ: "Tháng 12" · "2025" | 2 viên thuốc nhỏ chữ đen không mũi tên, thêm 2 nút tròn "‹" "›" ở hai đầu hàng để lùi / tới tháng | Vừa | chắc |
  | 7 | số ngày trong lưới | số đậm, màu nâu | số nét thường, màu đen | Thấp | chắc |
  | 8 | tháng đang xem và ngày đang chọn | Tháng 12 · 2025, ngày 5 tô tròn đỏ mận (#B63746) | cùng tháng, cùng ngày đang chọn; vòng tròn ngày đang chọn màu đỏ hồng sáng hơn (#F2646C) | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 6 | dòng đọc ngày dưới lưới | Thứ Sáu, ngày 5 tháng 12 năm 2025 | không có dòng này | Thấp | không chắc |

  Màn `dob-picker-due` — design `img/BUG-08-dob-picker-due-design.png` · app `img/BUG-08-dob-picker-due-app.png` · đường vào: Mở app lần đầu, đi tới màn `Thông tin của bé`. → Bấm ô `Ngày dự sinh · nếu mẹ nhớ`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Ngày dự sinh" có nút back | không có màn riêng: lịch là 1 thẻ bung ra dưới ô "Ngày dự sinh · nếu mẹ nhớ" trong màn "Thông tin của bé" | Vừa | chắc |
  | 2 | nút chính cuối màn | Chọn ngày dự sinh | không có nút xác nhận ngày | Vừa | chắc |
  | 3 | ô hiển thị ngày đầu màn | viên thuốc xám có icon lịch + "05 / 12 / 2025" | không có viên thuốc riêng; ngày nằm trong ô nhập `Ngày dự sinh · nếu mẹ nhớ` của biểu mẫu, ghi `05/12/2025`, icon lịch đỏ ở mép phải ô | Vừa | chắc |
  | 4 | hàng chọn tháng / năm | 2 viên thuốc rộng, nền hồng nhạt, chữ đỏ đậm, có mũi tên "›" | 2 viên thuốc nhỏ chữ đen + 2 nút tròn "‹" "›" hai đầu | Vừa | chắc |
  | 6 | số ngày trong lưới | số đậm, màu nâu | số nét thường, màu đen | Thấp | chắc |
  | 7 | ngày đang chọn trong lưới | ngày 5 tô tròn đỏ mận | ngày 5 cũng đang chọn; vòng tròn màu đỏ hồng sáng hơn (cùng thành phần với lịch ngày sinh: design #B63746, app #F2646C) | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | dòng đọc ngày dưới lưới | Thứ Sáu, ngày 5 tháng 12 năm 2025 | không có dòng này | Thấp | không chắc |

  Màn `dob-pick-month` — design `img/BUG-08-dob-pick-month-design.png` · app `img/BUG-08-dob-pick-month-app.png` · đường vào: Mở app lần đầu, đi tới màn `Thông tin của bé`. → Bấm ô `Ngày sinh`. → Bấm `Chọn tháng`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Chọn tháng" có nút back, minh hoạ bé, lưới 12 tháng chiếm cả màn | không có màn riêng: lưới 12 tháng hiện trong thẻ lịch của màn "Thông tin của bé", hàng "‹ Tháng 12 · 2025 ›" vẫn ở trên | Vừa | chắc |
  | 2 | tiêu đề lớn trong thẻ | Bé sinh tháng mấy? | không có câu này | Vừa | chắc |
  | 4 | tiêu đề thanh trên + minh hoạ | tiêu đề "Chọn tháng" + bé áo xanh lá trên nền hồng | vẫn là đầu màn "Thông tin của bé" · "Lịch Wonder Weeks của bé" | Thấp | chắc |
  | 5 | 12 ô tháng | viên thuốc bo tròn hẳn, cao, nền hồng nhạt, chữ đậm nâu | viên thuốc bo tròn nhưng thấp và hẹp hơn, nền xám rất nhạt, chữ đậm gần đen | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 3 | link cuối màn | Quay lại lịch | không có link này (muốn về lưới ngày phải chọn 1 tháng hoặc bấm lại viên "Tháng 12") | Vừa | không chắc |

  Màn `dob-pick-year` — design `img/BUG-08-dob-pick-year-design.png` · app `img/BUG-08-dob-pick-year-app.png` · đường vào: Mở app lần đầu, đi tới màn `Thông tin của bé`. → Bấm ô `Ngày sinh`. → Bấm `Chọn năm`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Chọn năm" có nút back, minh hoạ bé trên nền xanh lá nhạt, lưới năm chiếm cả màn | không có màn riêng: lưới 6 năm hiện trong thẻ lịch của màn "Thông tin của bé", hàng "‹ Tháng 12 · 2026 ›" vẫn ở trên | Vừa | chắc |
  | 2 | tiêu đề lớn trong thẻ | Bé sinh năm nào? | không có câu này | Vừa | chắc |
  | 4 | tiêu đề thanh trên + minh hoạ | tiêu đề "Chọn năm" + bé áo xanh lá, nền đầu màn màu xanh lá nhạt | vẫn là đầu màn "Thông tin của bé" nền hồng | Thấp | chắc |
  | 5 | 6 ô năm | viên thuốc bo tròn hẳn, cao, nền hồng nhạt, chữ đậm nâu | viên thuốc bo tròn nhưng thấp và hẹp hơn, nền xám rất nhạt, chữ đậm gần đen | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 3 | link cuối màn | Quay lại lịch | không có link này | Vừa | không chắc |

- **Ảnh:** `dob-picker-birth`: design `img/BUG-08-dob-picker-birth-design.png` · app `img/BUG-08-dob-picker-birth-app.png` ; `dob-picker-due`: design `img/BUG-08-dob-picker-due-design.png` · app `img/BUG-08-dob-picker-due-app.png` ; `dob-pick-month`: design `img/BUG-08-dob-pick-month-design.png` · app `img/BUG-08-dob-pick-month-app.png` ; `dob-pick-year`: design `img/BUG-08-dob-pick-year-design.png` · app `img/BUG-08-dob-pick-year-app.png` ; `dob-keyboard-partial`: design `img/BUG-08-dob-keyboard-partial-design.png` · app không có màn này ; app (bổ sung) `img/BUG-08-x-soat-dob-partial.png` ; app (bổ sung) `img/BUG-08-x-soat-dob-cal.png`
- **Tự kiểm sau khi sửa:** Bấm ô ngày sinh: mở màn riêng `Chọn ngày sinh` như design (dòng đọc ngày đang chọn, nút xác nhận, `Nhập ngày bằng bàn phím`). Bấm `Nhập ngày bằng bàn phím`, gõ `051220`: thấy `05 / 12 / 20` + dòng `Mẹ nhập thêm 2 chữ số cuối của năm.` + gợi ý `Điền 05/12/2025` + `Chọn trên lịch`. 4 màn lịch giống 4 ảnh design.
- **Trả lời:** Đã sửa theo design ở babyFields.tsx.

### BUG-10 — 10 màn tìm hiểu Leap (`Leap N`): nội dung dựng khác design, thiếu nút `Xem cả 10 Leap` / `Về tuần này` (Leap 8: `Xem kỹ năng của Leap 8` / `Chơi cùng bé`)

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-052 TC-053 TC-054 TC-055 TC-056 TC-057 TC-058 TC-059 TC-060 TC-061 TC-202 TC-203
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `10 Leap`.
  3. Bấm `Leap 1`.
  4. Bấm `Xem thêm ví dụ ở Leap 1`.
  5. (Luồng #83) Ở màn leap-NN-about (trừ 8): bấm `Xem cả 10 Leap` / `Về tuần này`.
  6. (Luồng #84) Ở màn leap-08-about: bấm `Xem kỹ năng của Leap 8` / `Chơi cùng bé`.
- **Expected (theo design):** Luồng #83: ở leap-NN-about (trừ 8), bấm `Xem cả 10 Leap` / `Về tuần này` → tới leap-10-list / home-in-leap; Luồng #84: ở leap-08-about, bấm `Xem kỹ năng của Leap 8` / `Chơi cùng bé` → tới leap-08-skills / play-tab; 10 màn giống ảnh design ở 164 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-01-about.png` · `design/leap-02-about.png` · `design/leap-03-about.png` · … · `design/_flows.md` + `checklist.md` Luồng #83, #84).
- **Actual:** Luồng #83: màn của app không có 2 nút này, thay bằng `Xem trò chơi ở Leap N` / `Về lịch Leap`; đủ 9 màn, ảnh flow `leap10`; Luồng #84: màn `Leap 8` của app không có 2 nút này, thay bằng `Xem trò chơi ở Leap 8` / `Về lịch Leap`; 164 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `leap-01-about` — design `img/BUG-10-leap-01-about-design.png` · app `img/BUG-10-leap-01-about-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | hồng đào chuyển vàng kem | xanh mint nhạt chuyển kem (app dùng cùng 1 nền này cho cả 10 Leap) | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười; 1 hoa vàng + 1 hoa xanh nổi khối | mẹ ôm bé đang ngủ; 1 hoa xanh + 1 hoa cam phẳng | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 5 · Dự kiến | Tuần 5 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé chú ý hơn đến giọng mẹ' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Dễ giật mình', 'Tìm ti sau cữ bú', 'Khó vào giấc' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền cam nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Bé đang tỉnh, mẹ gọi tên con rồi chờ. Bé nhìn mẹ hay cử động môi?' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Nghe tiếng mẹ khi thay áo' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 1 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 1' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | thẻ nội dung bắt đầu ở khoảng 39% chiều cao màn (vùng minh hoạ cao hơn rõ) | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn, thẻ bên dưới nằm ở nửa dưới màn | các khối xếp sát nhau ngay dưới đoạn mô tả | Thấp | chắc |

  Màn `leap-02-about` — design `img/BUG-10-leap-02-about-design.png` · app `img/BUG-10-leap-02-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 2`. → Bấm `Xem thêm ví dụ ở Leap 2`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | tím nhạt chuyển hồng nhạt | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần xanh lá, mặt ngạc nhiên; hoa vàng + hoa xanh nổi khối | bé ngồi cầm xúc xắc vàng, áo cam; hoa xanh + hoa cam phẳng | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 8–9 · Dự kiến | Tuần 8–9 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé nhận ra những gì lặp lại' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Mau chán', 'Muốn được bế', 'Khó chịu chỗ đông' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền tím nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Mẹ xòe rồi nắm bàn tay hai lần. Chờ xem mắt bé có dõi theo các ngón tay không.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Nhìn tay mẹ xòe rồi nắm' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 2 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 2' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Màn `leap-03-about` — design `img/BUG-10-leap-03-about-design.png` · app `img/BUG-10-leap-03-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 3`. → Bấm `Xem thêm ví dụ ở Leap 3`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | bé ngồi cầm xúc xắc vàng (đúng hình đã dùng ở Leap 2) | Vừa | chắc |
  | 2 | nhãn tuần trên tiêu đề lớn | Tuần 12 · Dự kiến | Tuần 12 · Mốc dự kiến | Vừa | chắc |
  | 3 | nhãn tuần + tiêu đề lớn 'Bé nhìn theo vật đang di chuyển' | căn giữa | căn trái | Vừa | chắc |
  | 4 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Dễ mất dấu đồ chơi', 'Nhanh mệt khi chơi', 'Muốn nghe mẹ' | Vừa | chắc |
  | 5 | thẻ 'Mẹ có thể thử' | thẻ nền xanh mint, icon sao 4 cánh + 'Mẹ có thể thử' + 'Đưa đồ chơi chậm sang một bên. Dừng lại khi bé mất dấu, chờ bé nhìn thấy rồi mới di chuyển tiếp.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 6 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Nhìn theo đồ chơi' + mũi tên | Vừa | chắc |
  | 7 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 3 | Vừa | chắc |
  | 8 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 9 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 10 | nền vùng minh hoạ đầu màn | xanh mint chuyển vàng nhạt (đo trên ảnh: `#D5EDDF` → `#FBF2D1`) | xanh mint nhạt chuyển kem (đo trên ảnh: `#DDF2E7` → `#F9F7EB`) | Thấp | chắc |
  | 11 | tiêu đề đầu màn 'Leap 3' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 17 | liên kết phụ cuối màn | nằm gọn trong màn, còn khoảng trống bên dưới | 'Về lịch Leap' nằm sát mép dưới màn, đè vào vùng thanh Home (do tiêu đề 2 dòng đẩy nội dung xuống) | Thấp | không chắc |

  Màn `leap-04-about` — design `img/BUG-10-leap-04-about-design.png` · app `img/BUG-10-leap-04-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 4`. → Bấm `Xem thêm ví dụ ở Leap 4`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | hồng đào chuyển vàng kem | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | mẹ và bé ngồi trên thảm xanh với quả bóng vàng | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 15–19 · Dự kiến | Tuần 15–19 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé đoán được việc sắp xảy ra' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Dễ xao nhãng khi bú', 'Khóc khi ngừng chơi', 'Hay tỉnh giấc' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền cam nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Mẹ che mặt mình rồi nói “òa” khi mở tay. Lần sau, dừng một chút xem bé có chờ không.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Chờ mẹ mở tay khi chơi ú òa' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 4 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 4' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Màn `leap-05-about` — design `img/BUG-10-leap-05-about-design.png` · app `img/BUG-10-leap-05-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 5`. → Bấm `Xem thêm ví dụ ở Leap 5`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | tím nhạt chuyển hồng nhạt | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần xanh lá, mặt ngạc nhiên | bé ngồi kéo khăn tím che quả bóng vàng | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 23–26 · Dự kiến | Tuần 23–26 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé nhận ra đồ ở gần hay xa' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Khóc khi mẹ đi xa', 'Với đồ không tới', 'Ngại người lạ' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền tím nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Đặt bóng sát tay bé, rồi lăn xa thêm một chút. Chờ xem bé với tay hay nhìn mẹ để nhờ giúp.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Với lấy quả bóng vừa lăn xa' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 5 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 5' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Màn `leap-06-about` — design `img/BUG-10-leap-06-about-design.png` · app `img/BUG-10-leap-06-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 6`. → Bấm `Xem thêm ví dụ ở Leap 6`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | bé ngồi ôm khối vuông xanh | Vừa | chắc |
  | 2 | nhãn tuần trên tiêu đề lớn | Tuần 34–37 · Dự kiến | Tuần 34–37 · Mốc dự kiến | Vừa | chắc |
  | 3 | nhãn tuần + tiêu đề lớn 'Bé nhận ra những món giống nhau' | căn giữa | căn trái | Vừa | chắc |
  | 4 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Lật người khi thay tã', 'Nhè món lạ', 'Bám người quen' | Vừa | chắc |
  | 5 | thẻ 'Mẹ có thể thử' | thẻ nền xanh mint, icon sao 4 cánh + 'Mẹ có thể thử' + 'Lăn hai quả bóng khác màu rồi đẩy một khối vuông. Chờ xem bé chọn món nào để thử lại.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 6 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Đẩy bóng và khối vuông' + mũi tên | Vừa | chắc |
  | 7 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 6 | Vừa | chắc |
  | 8 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 9 | liên kết phụ cuối màn | 'Về tuần này' (có icon nhà) nằm gọn trong màn | `Về lịch Leap` (không icon), nằm dưới mép màn, phải cuộn xuống mới thấy | Vừa | chắc |
  | 10 | nền vùng minh hoạ đầu màn | xanh mint chuyển vàng nhạt (đo trên ảnh: `#D5EDDF` → `#FBF2D1`) | xanh mint nhạt chuyển kem (đo trên ảnh: `#DDF2E7` → `#F9F7EB`) | Thấp | chắc |
  | 11 | tiêu đề đầu màn 'Leap 6' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | có khoảng trống trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Màn `leap-07-about` — design `img/BUG-10-leap-07-about-design.png` · app `img/BUG-10-leap-07-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 7`. → Bấm `Xem thêm ví dụ ở Leap 7`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | hồng đào chuyển vàng kem | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | bé ngồi ôm khối vuông xanh (đúng hình đã dùng ở Leap 6) | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 42–46 · Dự kiến | Tuần 42–46 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé làm hai việc theo thứ tự' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Cáu khi bị ngắt quãng', 'Đòi chơi lại', 'Khó rời mẹ' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền cam nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Mẹ mở hộp rồi lấy bóng ra. Đặt bóng lại vào hộp, đậy hờ nắp và chờ bé thử.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Mở hộp rồi lấy bóng' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 7 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 7' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Màn `leap-08-about` — design `img/BUG-10-leap-08-about-design.png` · app `img/BUG-10-leap-08-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 8`. → Bấm `Xem thêm ví dụ ở Leap 8`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | tím nhạt chuyển hồng nhạt | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần xanh lá, mặt ngạc nhiên | bé ngồi mở hộp đỏ có quả bóng vàng | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 51–55 · Dự kiến | Tuần 51–55 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé thử nhiều cách để lấy đồ chơi' | căn giữa | căn trái | Vừa | chắc |
  | 5 | đoạn mô tả dưới tiêu đề lớn | Bé có thể thử nhiều cách để đạt cùng một mục đích. Muốn lấy bóng, bé nhấc nắp hộp, lật hộp hoặc nhờ mẹ mở. | Bóng nằm trong hộp. Bé có thể tự nhấc nắp, lật hộp hoặc đưa hộp cho mẹ nhờ mở. | Vừa | chắc |
  | 6 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Muốn tự làm', 'Cáu khi bị ngăn', 'Đòi mẹ giúp' | Vừa | chắc |
  | 7 | thẻ 'Mẹ có thể thử' | thẻ nền tím nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Cho bé nhìn mẹ cất bóng vào hộp rồi đậy hờ nắp. Chờ một chút xem bé làm gì để lấy bóng ra.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 8 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Tự mở hộp hoặc nhờ mẹ mở' + mũi tên | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Chơi cùng bé (có icon tam giác phát) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 8' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | có khoảng trống trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | nút chính cuối màn | Xem kỹ năng của Leap 8 (có icon trước chữ) | Xem trò chơi ở Leap 8 (không icon); trên màn không có nút nào ghi 'kỹ năng' — không chắc thẻ 'Bé đang học gì?' có dẫn tới màn kỹ năng hay không | Vừa | không chắc |
  | 17 | liên kết phụ cuối màn | nằm gọn trong màn, còn khoảng trống bên dưới | 'Về lịch Leap' nằm sát mép dưới màn, đè vào vùng thanh Home | Thấp | không chắc |

  Màn `leap-09-about` — design `img/BUG-10-leap-09-about-design.png` · app `img/BUG-10-leap-09-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 9`. → Bấm `Xem thêm ví dụ ở Leap 9`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | mẹ và bé ngồi trên thảm xanh với quả bóng vàng (đúng hình đã dùng ở Leap 4) | Vừa | chắc |
  | 2 | nhãn tuần trên tiêu đề lớn | Tuần 60–64 · Dự kiến | Tuần 60–64 · Mốc dự kiến | Vừa | chắc |
  | 3 | nhãn tuần + tiêu đề lớn 'Bé thử xem việc gì được phép làm' | căn giữa | căn trái | Vừa | chắc |
  | 4 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Lặp lại việc bị ngăn', 'Không chịu cất đồ', 'Khó chờ đến lượt' | Vừa | chắc |
  | 5 | thẻ 'Mẹ có thể thử' | thẻ nền xanh mint, icon sao 4 cánh + 'Mẹ có thể thử' + 'Khi bé định ném sách, mẹ nói “Sách để đọc. Con ném bóng vào rổ nhé” rồi đưa bé quả bóng mềm.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 6 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Thử ném bóng thay cho sách' + mũi tên | Vừa | chắc |
  | 7 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 9 | Vừa | chắc |
  | 8 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 9 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 10 | nền vùng minh hoạ đầu màn | xanh mint chuyển vàng nhạt (đo trên ảnh: `#D5EDDF` → `#FBF2D1`) | xanh mint nhạt chuyển kem (đo trên ảnh: `#DDF2E7` → `#F9F7EB`) | Thấp | chắc |
  | 11 | tiêu đề đầu màn 'Leap 9' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | có khoảng trống trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 17 | liên kết phụ cuối màn | nằm gọn trong màn, còn khoảng trống bên dưới | 'Về lịch Leap' nằm sát mép dưới màn, đè vào vùng thanh Home | Thấp | không chắc |

  Màn `leap-10-about` — design `img/BUG-10-leap-10-about-design.png` · app `img/BUG-10-leap-10-about-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 10`. → Bấm `Xem thêm ví dụ ở Leap 10`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | hồng đào chuyển vàng kem | xanh mint nhạt chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | mẹ và bé ngồi trên thảm xanh với quả bóng vàng (đúng hình đã dùng ở Leap 4 và Leap 9) | Vừa | chắc |
  | 3 | nhãn tuần trên tiêu đề lớn | Tuần 71–79 · Dự kiến | Tuần 71–79 · Mốc dự kiến | Vừa | chắc |
  | 4 | nhãn tuần + tiêu đề lớn 'Bé hiểu mỗi người thích một món' | căn giữa | căn trái | Vừa | chắc |
  | 5 | dưới đoạn mô tả | không có | thêm dòng 'Chạm để xem cách giúp bé' + 3 ô bấm: 'Muốn tự chọn', 'Giữ đồ chơi', 'Đòi đúng người' | Vừa | chắc |
  | 6 | thẻ 'Mẹ có thể thử' | thẻ nền cam nhạt, icon sao 4 cánh + 'Mẹ có thể thử' + 'Đưa ra hai món đồ. Mẹ chọn một món và nói vì sao mẹ thích, rồi hỏi bé muốn chọn món nào.' | không có thẻ này, không có câu này | Vừa | chắc |
  | 7 | thẻ 'Bé đang học gì?' | không có | thẻ nền xanh mint, icon lấp lánh tím + 'Bé đang học gì?' + 'Chọn đồ cho mình và cho mẹ' + mũi tên | Vừa | chắc |
  | 8 | nút chính cuối màn | Xem cả 10 Leap | Xem trò chơi ở Leap 10 | Vừa | chắc |
  | 9 | nút chính cuối màn | nền tím, có icon lịch trước chữ | nền đỏ, không icon | Vừa | chắc |
  | 10 | liên kết phụ cuối màn | Về tuần này (có icon nhà) | Về lịch Leap (không icon) | Vừa | chắc |
  | 11 | tiêu đề đầu màn 'Leap 10' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 12 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 13 | chiều cao vùng minh hoạ | thẻ nội dung bắt đầu ở khoảng 31% chiều cao màn | khoảng 39% chiều cao màn | Thấp | chắc |
  | 14 | nhãn tuần trên tiêu đề lớn | chữ tím, đậm vừa | chữ đỏ, nét thường | Thấp | chắc |
  | 15 | tiêu đề lớn | nâu đen | nâu đỏ | Thấp | chắc |
  | 16 | khoảng cách dưới đoạn mô tả | khoảng trống lớn trước thẻ bên dưới | các khối xếp sát nhau | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 17 | liên kết phụ cuối màn | nằm gọn trong màn, còn khoảng trống bên dưới | 'Về lịch Leap' nằm sát mép dưới màn, đè vào vùng thanh Home | Thấp | không chắc |

- **Ảnh:** `leap-01-about`: design `img/BUG-10-leap-01-about-design.png` · app `img/BUG-10-leap-01-about-app.png` ; `leap-02-about`: design `img/BUG-10-leap-02-about-design.png` · app `img/BUG-10-leap-02-about-app.png` ; `leap-03-about`: design `img/BUG-10-leap-03-about-design.png` · app `img/BUG-10-leap-03-about-app.png` ; `leap-04-about`: design `img/BUG-10-leap-04-about-design.png` · app `img/BUG-10-leap-04-about-app.png` ; `leap-05-about`: design `img/BUG-10-leap-05-about-design.png` · app `img/BUG-10-leap-05-about-app.png` ; `leap-06-about`: design `img/BUG-10-leap-06-about-design.png` · app `img/BUG-10-leap-06-about-app.png` ; `leap-07-about`: design `img/BUG-10-leap-07-about-design.png` · app `img/BUG-10-leap-07-about-app.png` ; `leap-08-about`: design `img/BUG-10-leap-08-about-design.png` · app `img/BUG-10-leap-08-about-app.png` ; `leap-09-about`: design `img/BUG-10-leap-09-about-design.png` · app `img/BUG-10-leap-09-about-app.png` ; `leap-10-about`: design `img/BUG-10-leap-10-about-design.png` · app `img/BUG-10-leap-10-about-app.png`
- **Tự kiểm sau khi sửa:** Tab Leap → 10 Leap → Leap 1 → `Xem thêm ví dụ ở Leap 1`: màn giống `img/BUG-10-leap-01-about-design.png`, cuối màn có `Xem cả 10 Leap` và `Về tuần này`, bấm từng nút tới đúng nơi. Làm lại với Leap 8 (2 nút `Xem kỹ năng của Leap 8`, `Chơi cùng bé`) và 1 Leap bất kỳ khác.
- **Trả lời:** Đã sửa theo design ở leap.tsx.

### BUG-11 — `Xem bé đang học gì` (7 ngày tới) và thẻ `Leap 9` (Các mốc) mở bài đọc thay vì thẻ tìm hiểu Leap

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-150 TC-193 TC-195
- **Bước tái hiện:**
  1. Mở app (tab Tuần này).
  2. Bấm thẻ `7 ngày tới`.
  3. Bấm `Xem bé đang học gì`.
  4. Quay lại. Tab `Leap` → `Lịch` → `Theo ngày` → `Các mốc` → bấm thẻ `Leap 9 · Tuần 60–64`.
- **Expected (theo design):** `Xem bé đang học gì` mở thẻ tìm hiểu Leap 8 (màn có `Tuần 51–55 · Dự kiến`, ảnh `img/BUG-11-leap-08-about-design.png`); thẻ `Leap 9` mở thẻ tìm hiểu Leap 9 (ảnh `img/BUG-11-leap-09-about-design.png`) (nguồn: `design/_flows.md` luồng 08 · Luồng #76, #74).
- **Actual:** Cả 2 chỗ mở bài đọc của Leap đó (màn có `TUẦN 51–55 · MỐC THAM KHẢO`, `Chọn trò ở Leap 8`, `Xem thêm ví dụ ở Leap 8`), tức là màn `leap-NN-read` chứ không phải `leap-NN-about` (ảnh `img/BUG-11-app.png`; flow `links` ngày 25/12). Thêm ở lượt 2 ngày 25/12 (Luồng #31, bé 3 tuần tuổi, tab Tuần này ghi `TRƯỚC LEAP 1`): nút `Xem Leap 1` cũng mở bài đọc Leap 1 (`TUẦN 5 · MỐC THAM KHẢO`) thay vì thẻ tìm hiểu Leap 1; thẻ `7 ngày tới` mở màn `7 ngày tới` thay vì thẻ tìm hiểu Leap 1; riêng `Đọc về 10 Leap` mở đúng danh sách 10 Leap.

- **Ảnh:** `leap-08-about`: design `img/BUG-11-leap-08-about-design.png` ; `leap-09-about`: design `img/BUG-11-leap-09-about-design.png` ; app (bổ sung) `img/BUG-11-app.png`
- **Tự kiểm sau khi sửa:** Tuần này → `7 ngày tới` → `Xem bé đang học gì`: thấy màn có dòng `Tuần 51–55` và các ô `Chạm để xem cách giúp bé` (thẻ tìm hiểu), không phải bài đọc có nút `Chọn trò ở Leap 8`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx. Phần tự kiểm nhắc tới ô "Chạm để xem cách giúp bé", nhưng BUG-10 yêu cầu bỏ các ô đó. Đã theo BUG-10.

### BUG-12 — Tuần này (giữa hai Leap): thẻ `7 ngày tới` mở lịch 7 ngày thay vì thẻ tìm hiểu Leap 9; màn lệch design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-017 TC-149
- **Bước tái hiện:**
  1. Cài đặt → `Chỉnh sửa` → bấm `Để trống và dùng ngày sinh`, đổi ngày sinh sao cho bé 58 tuần tuổi (ngày chạy 25/12/2026 thì chọn 08/11/2025) → `Lưu thay đổi`.
  2. Về tab `Tuần này`.
  3. (Luồng #30) Ở màn home-between-leaps: bấm thẻ `7 ngày tới`.
- **Expected (theo design):** Luồng #30: ở home-between-leaps, bấm thẻ `7 ngày tới` → tới leap-09-about; màn giống ảnh design ở 4 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/home-between-leaps.png` · `design/_flows.md` + `checklist.md` Luồng #30).
- **Actual:** Luồng #30: app mở màn `7 ngày tới`; 4 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | 2 bên nhân vật bé | không có hoa trang trí lớn (chỉ có hoạ tiết hoa mờ của nền) | thừa 2 hoa phẳng lớn: vàng cam (trái) và xanh (phải) | Thấp | chắc |
  | 2 | ảnh đại diện bé | mặt bé nhắm mắt cười, có lọn tóc | mặt bé mở mắt, lọn tóc chỉ còn vệt nhỏ | Thấp | chắc |
  | 3 | đoạn hướng dẫn ↔ nút "Xem cách chơi" | đoạn chữ cách nút một khoảng rõ | đoạn chữ nằm sát ngay trên nút | Thấp | chắc |
  | 4 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

  (Ảnh app của `home-between-leaps` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-12-design.png` · app `img/BUG-12-app.png` ; app (bổ sung) `img/BUG-12-x-between-7days.png`
- **Tự kiểm sau khi sửa:** Đổi ngày sinh để bé 58 tuần tuổi, tab Tuần này → bấm thẻ `7 ngày tới`: mở thẻ tìm hiểu Leap 9.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx.

### BUG-13 — Ghi nhanh → Giấc ngủ: thừa 1 bảng chọn thời lượng trước màn `Bé bắt đầu ngủ lúc nào?`; màn lệch design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-073 TC-217
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Giấc ngủ`.
  4. Bấm `Đếm giờ ngủ ›`.
- **Expected (theo design):** Luồng #98: ở tools-quick-log, bấm `Giấc ngủ` → tới log-sleep-start; màn giống ảnh design ở 10 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-sleep-start.png` · `design/_flows.md` + `checklist.md` Luồng #98).
- **Actual:** Luồng #98: app mở thêm 1 bảng chọn thời lượng, phải bấm `Đếm giờ ngủ ›` mới tới màn này; 10 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ phần đầu | trăng sao 3D trong vòng tròn trắng, nền tím nhạt có hoa | mặt bé đang ngủ trong vòng tròn, nền phẳng không hoa (màu vòng tròn và màu nền không đọc được: ảnh màn này luôn có lớp phủ xám) | Vừa | chắc |
  | 2 | giờ bắt đầu dưới câu hỏi | số lớn màu tím "9:41" | không hiện giờ | Vừa | chắc |
  | 3 | 2 nút Vừa xong / Chọn giờ | nút viên thuốc: "Vừa xong" nền tím đậm chữ trắng; "Chọn giờ" nền tím nhạt chữ tím, có icon lịch | nút bo góc thấp hơn: "Vừa xong" nền hồng nhạt chữ đen; "Chọn giờ" nền nhạt, không có icon (sắc độ nền không đọc chắc vì ảnh có lớp phủ xám) | Vừa | chắc |
  | 4 | nút chính | Bắt đầu đếm giờ (có icon play) | Bắt đầu đếm giờ ngủ (không icon) | Vừa | chắc |
  | 5 | nút chính | tím đậm | đỏ | Vừa | chắc |
  | 6 | tiêu đề màn | "Giấc ngủ" căn giữa, chữ không chân | "Giấc ngủ" căn trái sát nút back, chữ có chân | Thấp | chắc |
  | 7 | câu hỏi "Bé bắt đầu ngủ lúc nào?" | chữ có chân, cỡ lớn | chữ không chân đậm, cỡ nhỏ hơn | Thấp | chắc |
  | 8 | dưới 2 nút | không có | dòng hướng dẫn "Bấm Bắt đầu đếm giờ ngủ khi bé ngủ." | Thấp | chắc |
  | 9 | "Ghi giấc ngủ đã qua" | nút viên thuốc nền tím nhạt, chữ tím | link chữ đỏ, không nền | Thấp | chắc |
  | 10 | vị trí 2 nút cuối | ghim ở đáy màn | nằm giữa màn, 1/3 dưới để trống | Thấp | chắc |

  (Ảnh app của `log-sleep-start` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-13-design.png` · app `img/BUG-13-app.png`
- **Tự kiểm sau khi sửa:** Tiện ích → Ghi nhanh → Giấc ngủ: tới thẳng màn `Bé bắt đầu ngủ lúc nào?` như ảnh design.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-14 — Cữ ăn → chọn giờ: bộ chỉnh giờ nằm trong bảng, không có màn chọn giờ và nút `Dùng giờ này`

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-071 TC-225
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Cữ ăn`.
  4. Bấm `Chọn giờ…`.
  5. (Luồng #106) Ở màn log-feed-amount: bấm `Giờ bú`.
- **Expected (theo design):** Luồng #106: ở log-feed-amount, bấm `Giờ bú` → tới log-feed-time-picker → `Dùng giờ này` → quay lại; màn giống ảnh design ở 7 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-feed-time-picker.png` · `design/_flows.md` + `checklist.md` Luồng #106).
- **Actual:** Luồng #106: app mở bộ chỉnh giờ ngay trong bảng, không có màn chọn giờ và nút `Dùng giờ này`; 7 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Giờ bú": hình bé, "Bé bú lúc nào?", giờ lớn, ngày, nút "✓ Dùng giờ này" | không có màn riêng: khối chỉnh giờ mở ngay trong bảng trượt Cữ ăn, giữa hàng "Lúc nào?" và lưới chọn ml (nút "Chọn giờ…" đang chọn) | Vừa | chắc |
  | 2 | tiêu đề màn | Giờ bú | không có (tiêu đề bảng vẫn là "Cữ ăn") | Vừa | chắc |
  | 3 | câu hỏi | Bé bú lúc nào? | Lúc nào? | Vừa | chắc |
  | 4 | dòng ngày dưới giờ | Hôm nay, 19/12 | không có dòng ngày nào | Vừa | chắc |
  | 5 | nút xác nhận | ✓ Dùng giờ này | không có nút xác nhận giờ; nút chính vẫn là "Lưu cữ bú" | Vừa | chắc |
  | 6 | giờ đang chọn | số đỏ mận, dạng "9:41" (không có số 0 đầu) | số đen có icon đồng hồ phía trước, dạng "08:20" (có số 0 đầu) | Thấp | chắc |
  | 7 | hình minh hoạ | bé đứng áo cam trên nền cam nhạt có hoa | không có | Thấp | chắc |

  (Ảnh app của `log-feed-time-picker` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-14-design.png` · app `img/BUG-14-app.png`
- **Tự kiểm sau khi sửa:** Ghi nhanh → Cữ ăn → bấm ô giờ: mở màn chọn giờ như ảnh design; bấm `Dùng giờ này` thì quay lại với giờ vừa chọn.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-15 — Tùy chọn ứng dụng: `Nhắc lịch Leap` là công tắc tại chỗ thay vì mở màn hẹn nhắc; thứ tự, nhóm và chữ các mục khác design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-088 TC-236
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt`.
  2. Bấm `Tùy chọn ứng dụng`.
  3. (Luồng #117) Ở màn app-options: bấm `Nhắc lịch Leap`.
- **Expected (theo design):** Luồng #117: ở app-options, bấm `Nhắc lịch Leap` → tới leap-reminder-offer; màn giống ảnh design ở 11 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/app-options.png` · `design/_flows.md` + `checklist.md` Luồng #117).
- **Actual:** Luồng #117: app là công tắc bật / tắt tại chỗ; 11 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả danh sách | 7 hàng rời, mỗi hàng 1 thẻ xám riêng, không chia nhóm | 3 nhóm có nhãn "Bảo mật" (1 hàng), "Cài đặt" (3 hàng), "Về Muby" (3 hàng); các hàng trong nhóm gộp chung 1 thẻ trắng, ngăn bằng đường kẻ | Vừa | chắc |
  | 2 | thứ tự các mục | Face ID → Nhắc lịch Leap → Giao diện → Đơn vị đo → Điều khoản → Đánh giá Muby → Xóa dữ liệu | Face ID → Nhắc lịch Leap → Đơn vị đo → Giao diện → Đánh giá Muby → Điều khoản → Xoá dữ liệu | Vừa | chắc |
  | 3 | hàng Face ID và hàng Nhắc lịch Leap | cuối hàng là mũi tên "›" (mở màn con) | cuối hàng là công tắc bật / tắt (Face ID đang tắt, Nhắc lịch Leap đang bật) | Vừa | chắc |
  | 4 | hàng Face ID, dòng phụ | Dùng mật mã máy nếu cần | Mở khóa khi vào ứng dụng | Vừa | chắc |
  | 5 | hàng Điều khoản | Điều khoản và dữ liệu / Quyền riêng tư của mẹ và bé | Điều khoản & Quyền riêng tư / Dữ liệu của bé là của bạn | Vừa | chắc |
  | 6 | hàng xoá dữ liệu | Xóa dữ liệu trên máy / Xem trước khi xóa | Xoá toàn bộ dữ liệu / Trên máy này, không lấy lại được | Vừa | chắc |
  | 7 | link cuối màn | Về Cài đặt (link đỏ) | không có link này; thay vào đó là dòng xám "Muby · 1.0.0" | Vừa | chắc |
  | 8 | hàng Face ID, tiêu đề | Khóa Muby bằng Face ID | Khoá Muby bằng Face ID | Thấp | chắc |
  | 9 | hàng Đơn vị đo | "kg · cm" là dòng phụ dưới tiêu đề, cuối hàng có mũi tên | "kg · cm" in đậm ở cuối hàng, không có dòng phụ, không có mũi tên | Thấp | chắc |
  | 10 | icon đầu mỗi hàng | icon tím trong vòng TRÒN tím nhạt: mặt Face ID, chuông, trăng, thước, khiên có tick, tim; hàng xoá là hình người đỏ | icon trong ô VUÔNG bo góc: khiên trơn (Face ID), chuông, biểu đồ nền vàng (Đơn vị đo), trăng, tim cam, khiên trơn (Điều khoản), bút đỏ (xoá); đa số màu xám | Thấp | chắc |
  | 11 | tiêu đề "Tùy chọn ứng dụng" và nền đầu màn | chữ không chân đậm; nền đầu màn hồng đào | chữ có chân đậm màu nâu; nền đầu màn tím nhạt | Thấp | chắc |

- **Ảnh:** design `img/BUG-15-design.png` · app `img/BUG-15-app.png` ; app (bổ sung) `img/BUG-15-x-nhac-lich-leap.png`
- **Tự kiểm sau khi sửa:** Cài đặt → Tùy chọn ứng dụng: 7 mục đúng thứ tự và chữ như ảnh design; bấm `Nhắc lịch Leap` mở màn hẹn nhắc.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-16 — Bật Face ID: xong chỉ hiện dòng báo, không qua màn khoá; bảng `Bảo mật` lệch design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-089 TC-244
- **Bước tái hiện:**
  1. Máy đã bật Face ID. Bấm bánh răng `Cài đặt` → `Tùy chọn ứng dụng`.
  2. Bấm công tắc ở dòng `Khoá Muby bằng Face ID`.
  3. (Luồng #125) Ở màn faceid-enable: bấm `Bật Face ID`.
- **Expected (theo design):** Luồng #125: ở faceid-enable, bấm `Bật Face ID` → tới faceid-unlock; màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/faceid-enable.png` · `design/_flows.md` + `checklist.md` Luồng #125).
- **Actual:** Luồng #125: app hỏi Face ID hệ thống rồi về Tùy chọn ứng dụng + dòng báo `Đã bật Face ID.`; 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Bảo mật" có nút back, tiêu đề căn giữa, đầu màn nền tím có minh hoạ | app là bảng trượt, design là màn riêng: bảng có thanh kéo + nút ×, thấy màn "Tùy chọn ứng dụng" mờ phía sau, tiêu đề "Bảo mật" căn trái chữ có chân | Vừa | chắc |
  | 2 | minh hoạ | bé áo tím đứng nhắm mắt, nền tím nhạt, có hoa vàng + hoa xanh nổi | mẹ ôm bé đang ngủ, nền trắng, không hoa | Vừa | chắc |
  | 3 | giữa câu giải thích và nút | có biểu tượng Face ID lớn trong vòng tròn tím nhạt | không có biểu tượng này | Vừa | chắc |
  | 4 | nút "Bật Face ID" | có icon Face ID trước chữ | chỉ có chữ, không icon | Thấp | chắc |
  | 5 | tiêu đề "Khóa Muby bằng Face ID" | chữ gần đen | chữ nâu đỏ | Thấp | chắc |
  | 6 | khoảng cách dọc | tiêu đề, câu giải thích, biểu tượng, nút cách nhau thoáng; nút sát đáy | tiêu đề, câu giải thích, nút dồn sát nhau; dưới "Để sau" còn khoảng trống | Thấp | chắc |

  (Ảnh app của `faceid-enable` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-16-design.png` · app `img/BUG-16-app.png` ; app (bổ sung) `img/BUG-16-x-faceid-after.png`
- **Tự kiểm sau khi sửa:** Tùy chọn ứng dụng → bật khoá Face ID → `Bật Face ID`: tới màn khoá như `faceid-unlock` của design.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-17 — Ăn, chơi và ngủ (EASY): thiếu nút `Xem trò của Leap 8`, nội dung lệch design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-069 TC-224
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ăn, chơi và ngủ`.
  3. (Luồng #105) Ở màn tools-easy: bấm `Xem trò của Leap 8`.
- **Expected (theo design):** Luồng #105: ở tools-easy, bấm `Xem trò của Leap 8` → tới play-tab; màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-easy.png` · `design/_flows.md` + `checklist.md` Luồng #105).
- **Actual:** Luồng #105: cuộn hết màn `Ăn, chơi và ngủ` không có nút `Xem trò của Leap 8`; 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề màn | Ăn, chơi và ngủ | Ăn, chơi và ngủ (EASY) | Vừa | chắc |
  | 2 | phần đầu màn | bé đứng giữa (áo xanh, mặt ngạc nhiên) trên nền chuyển sắc xanh → vàng có hoa; chữ nằm dưới | bé nhỏ ở bên trái (áo xanh, nhắm mắt), đoạn giới thiệu nằm bên phải; nền phẳng không hoa | Vừa | chắc |
  | 3 | tiêu đề khối nội dung | Một vòng EASY | không có | Vừa | chắc |
  | 4 | đoạn giới thiệu | Mẹ có thể đổi thứ tự theo dấu hiệu của con. | EASY gợi ý một thứ tự sinh hoạt. Bé đói hay buồn ngủ sớm, mẹ có thể đổi thứ tự. | Vừa | chắc |
  | 5 | giữa đoạn giới thiệu và 4 thẻ | không có | khối nền hồng "MẸ NHÌN VÀO DẤU HIỆU NÀO?" với 3 dòng có emoji: "Bé chép môi, quay đầu tìm ti. Mẹ có thể mời bé bú." · "Bé ngáp, dụi mắt. Mẹ thử dừng chơi và dỗ bé ngủ." · "Bé quay đi khi đang chơi. Mẹ dừng lại và chờ bé nhìn lại." | Vừa | chắc |
  | 6 | tên 4 thẻ | Ăn · Chơi · Ngủ · Mẹ nghỉ | E · Ăn / A · Chơi / S · Ngủ / Y · Mẹ nghỉ (chữ cái đầu màu đỏ) | Vừa | chắc |
  | 7 | thẻ Ăn, dòng mô tả | Để ý khi bé quay đầu tìm ti. | Cho bé bú khi thấy dấu hiệu đói. Nếu bé ngậm miệng hoặc quay đi, cho bé nghỉ. | Vừa | chắc |
  | 8 | thẻ Chơi, dòng mô tả | Khi bé tỉnh, thử một trò theo Leap. | Khi bé tỉnh, mẹ gọi tên bé rồi đợi bé nhìn lại. | Vừa | chắc |
  | 9 | thẻ Ngủ, dòng mô tả | Bé ngáp, mẹ thử giảm ánh sáng. | Với bé dưới một tuổi, đặt bé nằm ngửa trên mặt phẳng chắc, riêng cho bé. Để gối, chăn rời và thú bông ở ngoài. | Vừa | chắc |
  | 10 | thẻ Mẹ nghỉ, dòng mô tả | Mẹ có thể nghỉ khi bé ngủ. | Tranh thủ ăn hoặc nghỉ khi bé ngủ. | Vừa | chắc |
  | 11 | icon 4 thẻ | hình 3D: bình sữa, tháp vòng xếp, trăng sao, cuốn sách | ô vuông bo góc tô màu có icon trắng: bình sữa (cam), ngôi sao 4 cánh (vàng), trăng sao (tím), cái tách (nâu) | Vừa | chắc |
  | 13 | tiêu đề màn | căn giữa, chữ không chân | căn trái sát nút back, chữ có chân | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 12 | nút chính cuối màn | nút đỏ "▷ Xem trò của Leap 8" thấy ngay trong khung hình | không thấy trong khung hình (nội dung dài hơn, thẻ "Y · Mẹ nghỉ" bị cắt ở đáy màn) | Vừa | không chắc |

- **Ảnh:** design `img/BUG-17-design.png` · app `img/BUG-17-app.png` ; app (bổ sung) `img/BUG-17-x-easy-bottom.png`
- **Tự kiểm sau khi sửa:** Tiện ích → Ăn, chơi và ngủ → cuộn xuống cuối: có nút `Xem trò của Leap 8`, bấm thì tới tab Chơi cùng bé.
- **Trả lời:** Đã sửa theo design ở easy.tsx.

### BUG-18 — Bé chưa đặt tên: Cài đặt gọi là `Bé yêu`, design và tab Tuần này gọi là `Bé`

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-257
- **Bước tái hiện:**
  1. Xoá dữ liệu app (hoặc cài mới), mở app.
  2. Qua 3 màn giới thiệu, ở `Thông tin của bé` chỉ chọn ngày sinh, KHÔNG nhập tên.
  3. Bấm `Xem lịch của bé`, nhìn tên ở tab Tuần này.
  4. Bấm bánh răng `Cài đặt`, nhìn tên; bấm `Chỉnh sửa`, nhìn tiêu đề bảng.
- **Expected (theo design):** Bỏ trống tên thì mọi chỗ gọi là `Bé` (nguồn: `design/_flows.md` Q2 · `design/profile-edit.png` ghi tên `Bé`).
- **Actual:** Tab Tuần này ghi `Bé`, nhưng màn Cài đặt ghi `Bé yêu` và bảng chỉnh sửa có tiêu đề `Thông tin của Bé yêu` (ảnh `img/BUG-18-settings.png`, `img/BUG-18-x-edit.png`, chụp 24/12 lúc hồ sơ chưa có tên).

- **Ghi chú:** Xác nhận lại ở lượt 2 ngày 25/12: sau `Xoá toàn bộ dữ liệu` rồi khai báo chỉ có ngày sinh, màn Cài đặt và màn Số đo của bé ghi `Bé yêu`, bước khai báo ghi `Bé được 55 tuần tuổi`.

- **Ảnh:** `profile-edit`: design `img/BUG-18-design.png` ; app (bổ sung) `img/BUG-18-settings.png` ; app (bổ sung) `img/BUG-18-x-edit.png`
- **Tự kiểm sau khi sửa:** Khai báo không nhập tên: Tuần này, Cài đặt và bảng chỉnh sửa đều ghi `Bé`, không còn chữ `Bé yêu`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-19 — 10 bài đọc về Leap (`leap-NN-read`): nhãn chữ hoa trên tên bài mất dấu (`TUÂN … · MÔC THAM KHẢO`); tiêu đề `Leap N` chữ có chân, icon thẻ `Mẹ thử hôm nay` và hoa trang trí khác design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-102 TC-103 TC-104 TC-105 TC-106 TC-107 TC-108 TC-109 TC-110 TC-111
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `10 Leap`.
  3. Bấm `Leap 1`.
- **Expected (theo design):** 10 màn giống ảnh design ở 73 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-01-read.png` · `design/leap-02-read.png` · `design/leap-03-read.png` · …).
- **Actual:** 73 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `leap-01-read` — design `img/BUG-19-leap-01-read-design.png` · app `img/BUG-19-leap-01-read-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 5 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 5 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (file chữ của app vẫn ghi đủ 'TUẦN 5 · MỐC THAM KHẢO' → nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 1' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng, dấu chấm giữa cách hai bên rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |

  Màn `leap-02-read` — design `img/BUG-19-leap-02-read-design.png` · app `img/BUG-19-leap-02-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 2`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 8–9 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 8–9 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 2' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |

  Màn `leap-03-read` — design `img/BUG-19-leap-03-read-design.png` · app `img/BUG-19-leap-03-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 3`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 12 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 12 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 3' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |

  Màn `leap-04-read` — design `img/BUG-19-leap-04-read-design.png` · app `img/BUG-19-leap-04-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 4`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 15–19 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 15–19 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 4' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút, câu nằm trong 2 dòng | bằng cỡ chữ thân bài, câu xuống 3 dòng (chữ 'nào.' rớt riêng 1 dòng) | Thấp | không chắc |
  | 8 | dấu ngoặc kép đóng sau 'Mẹ bế nhé' | ngoặc kép cong ” | nhìn giống dấu thẳng nghiêng ″ (ngoặc mở vẫn cong “) | Thấp | không chắc |

  Màn `leap-05-read` — design `img/BUG-19-leap-05-read-design.png` · app `img/BUG-19-leap-05-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 5`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 23–26 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 23–26 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 5' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút, câu nằm trong 2 dòng | bằng cỡ chữ thân bài, câu xuống 3 dòng | Thấp | không chắc |

  Màn `leap-06-read` — design `img/BUG-19-leap-06-read-design.png` · app `img/BUG-19-leap-06-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 6`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 34–37 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 34–37 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 6' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |

  Màn `leap-07-read` — design `img/BUG-19-leap-07-read-design.png` · app `img/BUG-19-leap-07-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 7`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 42–46 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 42–46 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 7' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút, câu nằm trong 2 dòng | bằng cỡ chữ thân bài, câu xuống 3 dòng | Thấp | không chắc |

  Màn `leap-08-read` — design `img/BUG-19-leap-08-read-design.png` · app `img/BUG-19-leap-08-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 8`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 51–55 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 51–55 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 8' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |

  Màn `leap-09-read` — design `img/BUG-19-leap-09-read-design.png` · app `img/BUG-19-leap-09-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 9`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 60–64 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 60–64 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 9' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |
  | 8 | dấu ngoặc kép đóng sau 'Thìa để trên bàn nhé' | ngoặc kép cong ” | nhìn giống dấu thẳng nghiêng ″ (ngoặc mở vẫn cong “) | Thấp | không chắc |

  Màn `leap-10-read` — design `img/BUG-19-leap-10-read-design.png` · app `img/BUG-19-leap-10-read-app.png` · đường vào: Bấm tab `Leap`. → Bấm mục `10 Leap`. → Bấm `Leap 10`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa trên tiêu đề bài | TUẦN 71–79 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 71–79 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 2 | tiêu đề đầu màn 'Leap 10' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 3 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 4 | hoa trang trí cạnh hình bé | 1 hoa vàng + 1 hoa xanh ngọc vẽ nổi khối 3D | 1 hoa cam vàng + 1 hoa xanh ngọc nhạt vẽ phẳng, vị trí hơi khác | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím | hình lấp lánh tô đặc màu xanh lá đậm | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | nhãn chữ hoa trên tiêu đề bài | chữ to hơn, giãn chữ rộng | nhãn hẹp hơn khoảng 6% (chữ khít hơn); cỡ chữ không thấy khác rõ | Thấp | không chắc |
  | 7 | chữ trong thẻ 'Mẹ thử hôm nay' | nhỏ hơn chữ thân bài một chút | bằng cỡ chữ thân bài | Thấp | không chắc |
  | 8 | dấu ngoặc kép đóng sau 'Mẹ thích sách' và 'Con chọn gì?' | ngoặc kép cong ” | nhìn giống dấu thẳng nghiêng ″ (ngoặc mở vẫn cong “) | Thấp | không chắc |

- **Ảnh:** `leap-01-read`: design `img/BUG-19-leap-01-read-design.png` · app `img/BUG-19-leap-01-read-app.png` ; `leap-02-read`: design `img/BUG-19-leap-02-read-design.png` · app `img/BUG-19-leap-02-read-app.png` ; `leap-03-read`: design `img/BUG-19-leap-03-read-design.png` · app `img/BUG-19-leap-03-read-app.png` ; `leap-04-read`: design `img/BUG-19-leap-04-read-design.png` · app `img/BUG-19-leap-04-read-app.png` ; `leap-05-read`: design `img/BUG-19-leap-05-read-design.png` · app `img/BUG-19-leap-05-read-app.png` ; `leap-06-read`: design `img/BUG-19-leap-06-read-design.png` · app `img/BUG-19-leap-06-read-app.png` ; `leap-07-read`: design `img/BUG-19-leap-07-read-design.png` · app `img/BUG-19-leap-07-read-app.png` ; `leap-08-read`: design `img/BUG-19-leap-08-read-design.png` · app `img/BUG-19-leap-08-read-app.png` ; `leap-09-read`: design `img/BUG-19-leap-09-read-design.png` · app `img/BUG-19-leap-09-read-app.png` ; `leap-10-read`: design `img/BUG-19-leap-10-read-design.png` · app `img/BUG-19-leap-10-read-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở leap.tsx, components/Wonder.tsx.

### BUG-20 — 10 màn chọn trò theo Leap: mất dòng ghi chú cuối, mô tả thừa tiền tố `Premium · ` / `Miễn phí · `, nền đầu màn sai màu

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-025 TC-026 TC-027 TC-028 TC-029 TC-030 TC-031 TC-032 TC-033 TC-034
- **Bước tái hiện:**
  1. Bấm tab `Chơi cùng bé`.
  2. Bấm `Xem trò chơi của cả 10 Leap`.
  3. Bấm `Leap 1`.
- **Expected (theo design):** 10 màn giống ảnh design ở 107 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/play-leap-01-list.png` · `design/play-leap-02-list.png` · `design/play-leap-03-list.png` · …).
- **Actual:** 107 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `play-leap-01-list` — design `img/BUG-20-play-leap-01-list-design.png` · app `img/BUG-20-play-leap-01-list-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc hồng đào | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Đưa đồ chơi sang bên để bé nhìn theo. / Đặt ngón tay vào lòng bàn tay bé để bé nắm. / Mẹ gọi tên bé rồi chờ bé đáp lại. | Premium · Đưa đồ chơi sang bên để bé nhìn theo. / Premium · Đặt ngón tay vào lòng bàn tay bé để bé nắm. / Premium · Mẹ gọi tên bé rồi chờ bé đáp lại. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 1” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ thấp hơn và cao theo số dòng mô tả, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-02-list` — design `img/BUG-20-play-leap-02-list-design.png` · app `img/BUG-20-play-leap-02-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 2`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | dòng mô tả của 3 thẻ trò | Hai mẹ con cùng tìm khuôn mặt trong gương. / Cho con nhìn những hình lặp lại. / Cùng nghe một đoạn nhạc ngắn lặp lại. | Premium · Hai mẹ con cùng tìm khuôn mặt trong gương. / Premium · Cho con nhìn những hình lặp lại. / Premium · Cùng nghe một đoạn nhạc ngắn lặp lại. | Vừa | chắc |
  | 2 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 3 | tiêu đề màn “Leap 2” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 4 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 5 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 6 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), thẻ cao, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ thấp hơn, tên trò đậm vừa | Thấp | chắc |
  | 8 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 9 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 10 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 7 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-03-list` — design `img/BUG-20-play-leap-03-list-design.png` · app `img/BUG-20-play-leap-03-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 3`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc tím nhạt | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Nằm ngang tầm mắt để bé ngẩng lên nhìn mẹ. / Chờ con tự tìm khuôn mặt mẹ. / Cùng tìm nơi phát ra tiếng lục lạc. | Premium · Nằm ngang tầm mắt để bé ngẩng lên nhìn mẹ. / Premium · Chờ con tự tìm khuôn mặt mẹ. / Premium · Cùng tìm nơi phát ra tiếng lục lạc. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 3” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 02 (mô tả 1 dòng) thấp hơn thẻ 01 và 03, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-04-list` — design `img/BUG-20-play-leap-04-list-design.png` · app `img/BUG-20-play-leap-04-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 4`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc hồng đào | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Con thử đoán khi nào mẹ sẽ xuất hiện. / Một lần thả, một lần mẹ nhặt. / Một cử chỉ quen ở cuối câu hát. | Premium · Con thử đoán khi nào mẹ sẽ xuất hiện. / Premium · Một lần thả, một lần mẹ nhặt. / Premium · Một cử chỉ quen ở cuối câu hát. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 4” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 02 và 03 (mô tả 1 dòng) thấp hơn thẻ 01, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-05-list` — design `img/BUG-20-play-leap-05-list-design.png` · app `img/BUG-20-play-leap-05-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 5`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | dòng mô tả của 3 thẻ trò | Mẹ biến mất rồi lại ló ra. / Con nghe tên của những vật quen thuộc. / Cùng tìm món đồ còn ló ra một chút. | Premium · Mẹ biến mất rồi lại ló ra. / Premium · Con nghe tên của những vật quen thuộc. / Premium · Cùng tìm món đồ còn ló ra một chút. | Vừa | chắc |
  | 2 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 3 | tiêu đề màn “Leap 5” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 4 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 5 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 6 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 01 (mô tả 1 dòng) thấp hơn thẻ 02 và 03, tên trò đậm vừa | Thấp | chắc |
  | 8 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 9 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 10 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 7 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-06-list` — design `img/BUG-20-play-leap-06-list-design.png` · app `img/BUG-20-play-leap-06-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 6`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc tím nhạt | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Bóng về rổ, khối mềm về hộp. / Bé lật miếng bìa để tìm con vật đang trốn. / Hai chiếc tất giống nhau nằm ở đâu? | Premium · Bóng về rổ, khối mềm về hộp. / Premium · Bé lật miếng bìa để tìm con vật đang trốn. / Premium · Hai chiếc tất giống nhau nằm ở đâu? | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 6” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 01 (mô tả 1 dòng) thấp hơn thẻ 02 và 03, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-07-list` — design `img/BUG-20-play-leap-07-list-design.png` · app `img/BUG-20-play-leap-07-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 7`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc hồng đào | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Hai mẹ con cùng xây lại một tòa tháp. / Mẹ dừng trước cử chỉ cuối cùng. / Nhặt đồ chơi rồi bỏ vào rổ. | Premium · Hai mẹ con cùng xây lại một tòa tháp. / Premium · Mẹ dừng trước cử chỉ cuối cùng. / Premium · Nhặt đồ chơi rồi bỏ vào rổ. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 7” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 03 (mô tả 1 dòng) thấp hơn thẻ 01 và 02, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-08-list` — design `img/BUG-20-play-leap-08-list-design.png` · app `img/BUG-20-play-leap-08-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 8`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | dòng mô tả của 3 thẻ trò | Bé tự nhấc nắp hoặc đưa hộp nhờ mẹ mở. / Tìm lối tới món đồ chơi phía bên kia chiếc hộp. / Để con chọn món mình muốn chơi trước. | Miễn phí · Bé tự nhấc nắp hoặc đưa hộp nhờ mẹ mở. / Premium · Tìm lối tới món đồ chơi phía bên kia chiếc hộp. / Premium · Để con chọn món mình muốn chơi trước. | Vừa | chắc |
  | 2 | dòng ghi chú dưới 3 thẻ | Mở hộp lấy bóng miễn phí cho mọi gia đình. | không có dòng này | Vừa | chắc |
  | 3 | tiêu đề màn “Leap 8” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 4 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 5 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 6 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), thẻ cao, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ thấp hơn, tên trò đậm vừa | Thấp | chắc |
  | 8 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 9 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 10 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 7 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-09-list` — design `img/BUG-20-play-leap-09-list-design.png` · app `img/BUG-20-play-leap-09-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 9`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc tím nhạt | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Hai mẹ con thay phiên nhau lăn bóng. / Cùng chăm sóc một bạn gấu nhỏ. / Dùng một bài hát để báo giờ cất đồ. | Premium · Hai mẹ con thay phiên nhau lăn bóng. / Premium · Cùng chăm sóc một bạn gấu nhỏ. / Premium · Dùng một bài hát để báo giờ cất đồ. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 9” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), thẻ cao, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ thấp hơn, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

  Màn `play-leap-10-list` — design `img/BUG-20-play-leap-10-list-design.png` · app `img/BUG-20-play-leap-10-list-app.png` · đường vào: Bấm tab `Chơi cùng bé`. → Bấm `Xem trò chơi của cả 10 Leap`. → Bấm `Leap 10`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (sau hình minh hoạ) | nền chuyển sắc hồng đào | nền chuyển sắc xanh bạc hà | Vừa | chắc |
  | 2 | dòng mô tả của 3 thẻ trò | Cùng tìm mẹ và bé trong gương. / Con tìm gương mặt thân quen qua từng trang. / Cùng con chọn một việc quen trong nhà. | Premium · Cùng tìm mẹ và bé trong gương. / Premium · Con tìm gương mặt thân quen qua từng trang. / Premium · Cùng con chọn một việc quen trong nhà. | Vừa | chắc |
  | 3 | dòng ghi chú dưới 3 thẻ | Các trò này nằm trong Muby Premium. | không có dòng này | Vừa | chắc |
  | 4 | tiêu đề màn “Leap 10” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 5 | tiêu đề mục “Chọn một trò chơi” | căn giữa, cách thẻ đầu một khoảng rộng | căn trái, sát thẻ đầu | Thấp | chắc |
  | 6 | số thứ tự 01 / 02 / 03 trong thẻ | 01 và 03 màu đỏ, 02 màu xanh lá đậm | cả 3 số màu xanh lá đậm | Thấp | chắc |
  | 7 | bố cục trong thẻ trò | số thứ tự ngang hàng tên trò (trên cùng), 3 thẻ cao bằng nhau, tên trò đậm | số thứ tự căn giữa theo chiều dọc, thẻ 01 (mô tả 1 dòng) thấp hơn thẻ 02 và 03, tên trò đậm vừa | Thấp | chắc |
  | 9 | hoa trang trí cạnh hình minh hoạ | 2 bông hoa nổi: xanh lá bên trái, vàng bên phải | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 10 | liên kết “Chọn Leap khác” | nằm gần đáy màn, sau dòng ghi chú | nằm ngay dưới thẻ 03, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | nền thẻ 01 và 03 | hồng nhạt | kem cam nhạt | Thấp | không chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở họ màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** `play-leap-01-list`: design `img/BUG-20-play-leap-01-list-design.png` · app `img/BUG-20-play-leap-01-list-app.png` ; `play-leap-02-list`: design `img/BUG-20-play-leap-02-list-design.png` · app `img/BUG-20-play-leap-02-list-app.png` ; `play-leap-03-list`: design `img/BUG-20-play-leap-03-list-design.png` · app `img/BUG-20-play-leap-03-list-app.png` ; `play-leap-04-list`: design `img/BUG-20-play-leap-04-list-design.png` · app `img/BUG-20-play-leap-04-list-app.png` ; `play-leap-05-list`: design `img/BUG-20-play-leap-05-list-design.png` · app `img/BUG-20-play-leap-05-list-app.png` ; `play-leap-06-list`: design `img/BUG-20-play-leap-06-list-design.png` · app `img/BUG-20-play-leap-06-list-app.png` ; `play-leap-07-list`: design `img/BUG-20-play-leap-07-list-design.png` · app `img/BUG-20-play-leap-07-list-app.png` ; `play-leap-08-list`: design `img/BUG-20-play-leap-08-list-design.png` · app `img/BUG-20-play-leap-08-list-app.png` ; `play-leap-09-list`: design `img/BUG-20-play-leap-09-list-design.png` · app `img/BUG-20-play-leap-09-list-app.png` ; `play-leap-10-list`: design `img/BUG-20-play-leap-10-list-design.png` · app `img/BUG-20-play-leap-10-list-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở SunnyPlay.tsx. Đức chốt giữ: chữ Miễn phí / Premium trước mô tả từng trò.

### BUG-21 — Giao diện Tối: 8 màn có bản vẽ tối đều lệch (nền phần đầu nhiều màn xanh đen thay vì tím mận, nền thẻ xám tím, phần tử khác)

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-113 TC-114 TC-115 TC-116 TC-117 TC-118 TC-112 TC-119
- **Bước tái hiện:**
  1. Cài đặt → Tùy chọn ứng dụng → Giao diện → chọn `Tối` → `Xong`.
  2. Về tab `Tuần này`.
- **Expected (theo design):** 8 màn giống ảnh design ở 49 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/home-in-leap-dark.png` · `design/home-between-leaps-dark.png` · `design/leap-10-list-dark.png` · …).
- **Actual:** 49 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `home-in-leap-dark` — design `img/BUG-21-home-in-leap-dark-design.png` · app `img/BUG-21-home-in-leap-dark-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | 2 hoa trang trí cạnh bé | hoa vàng và hoa xanh dạng nổi 3D, nhuỵ trắng | hoa phẳng 2D: vàng cam và xanh ngọc nhạt, nhuỵ đen | Thấp | chắc |
  | 3 | ảnh đại diện bé (góc trái trên) | mặt bé nhắm mắt cười, có lọn tóc | mặt bé mở mắt (2 chấm đen), lọn tóc chỉ còn chấm nhỏ | Thấp | chắc |
  | 5 | 3 mặt bé ở "Mẹ thấy bé thế nào?" | 3 mặt bé có lọn tóc xoăn, da hồng sáng | 3 mặt bé nhạt màu, lọn tóc chỉ còn chấm | Thấp | chắc |
  | 6 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tông nền và nền các thẻ | nền tím mận; thẻ "Mẹ thử hôm nay", "Bám mẹ hơn", "Dễ cáu" nền tím mận nhạt hơn | nền khớp design; chỉ thẻ "Mẹ thử hôm nay" và "Bám mẹ hơn" ngả nâu rất nhẹ (#493638 ↔ #48313c) | Thấp | không chắc |
  | 4 | nút bánh răng và nút chuông | nút bánh răng nền xanh tím đậm, nút chuông nền tím mận nhạt hơn (2 nút khác nền) | 2 nút cùng nền xám tím đậm #342b39: nút bánh răng khớp, nút chuông không nhạt hơn như design (#48313c) | Thấp | không chắc |

  (Ảnh app của `home-in-leap-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `home-between-leaps-dark` — design `img/BUG-21-home-between-leaps-dark-design.png` · app `img/BUG-21-home-between-leaps-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Cài đặt → `Chỉnh sửa` → bấm `Để trống và dùng ngày sinh`, đổi ngày sinh sao cho bé 58 tuần tuổi (ngày chạy 25/12/2026 thì chọn 08/11/2025) → `Lưu thay đổi`. → Về tab `Tuần này`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền nửa trên màn | nền tím mận (giống hệt màn trong Leap bản tối) | nền xanh đen chuyển dần sang xanh lá sẫm | Vừa | chắc |
  | 2 | 2 bên nhân vật bé | không có hoa trang trí lớn | thừa 2 hoa phẳng lớn nhuỵ đen: vàng nâu (trái) và xanh (phải) | Thấp | chắc |
  | 3 | đoạn hướng dẫn ↔ nút "Xem cách chơi" | đoạn chữ cách thẻ trên và nút dưới một khoảng rõ; ngắt dòng "…rồi chờ / xem con muốn…" | đoạn chữ sát thẻ trên và sát nút; ngắt dòng "…rồi chờ xem / con muốn…" | Thấp | chắc |
  | 4 | ảnh đại diện bé | mặt bé nhắm mắt cười, có lọn tóc | mặt bé mở mắt, lọn tóc chỉ còn chấm | Thấp | chắc |
  | 5 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

  (Ảnh app của `home-between-leaps-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `leap-10-list-dark` — design `img/BUG-21-leap-10-list-dark-design.png` · app `img/BUG-21-leap-10-list-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Tab `Leap` → mục `10 Leap`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn (tiêu đề Leap + 3 tab) | nền đỏ mận đậm, hoạ tiết hoa rải khắp | nền xanh đen chuyển xanh lục đậm, chỉ một hàng hoa (giống màn Lịch) | Vừa | chắc |
  | 3 | nền thẻ của 9 dòng Leap thường | thẻ nâu mận, nổi rõ trên nền tím đen | thẻ xám tím đậm #342b39 thay vì nâu mận #48313c, kém nổi hơn nhưng vẫn tách nền | Thấp | chắc |
  | 4 | mũi tên cuối mỗi dòng | màu trắng | màu tím nhạt | Thấp | chắc |
  | 5 | vị trí chữ trong thẻ dòng | dòng “Tuần …” nằm sát mép trên thẻ, tên Leap ở giữa | 2 dòng chữ căn giữa thẻ theo chiều dọc | Thấp | chắc |
  | 6 | mép trên phần nội dung | mép ngang thẳng | tấm nền bo 2 góc trên | Thấp | chắc |
  | 7 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | màu chữ toàn màn (tiêu đề “Leap”, tên 10 Leap, “Hiện tại”) | chữ trắng, tên Leap đậm | chữ trắng đúng design; chỉ tên Leap nét mảnh hơn (bề ngang hẹp hơn khoảng 5%) | Thấp | không chắc |

  (Ảnh app của `leap-10-list-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `leap-calendar-weeks-dark` — design `img/BUG-21-leap-calendar-weeks-dark-design.png` · app `img/BUG-21-leap-calendar-weeks-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Tab `Leap` → mục `Lịch`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | thẻ tóm tắt dưới lưới — dòng tiêu đề | Bé ở tuần 54 · Leap 8 | Tuần 55 · Leap 8 | Vừa | chắc |
  | 2 | thẻ tóm tắt dưới lưới — dòng phụ | Leap 9 từ khoảng 26/01 · Còn 38 ngày | Leap 9 bắt đầu khoảng 26/01 · Còn 32 ngày | Vừa | chắc |
  | 3 | nền thẻ tóm tắt và nút chọn “Theo tuần / Theo ngày” | thẻ tóm tắt nền xanh tím than; khung nút chọn nền nâu mận, nút đang chọn xanh tím than | thẻ tóm tắt và nút đang chọn khớp (#403658); chỉ khung nút chọn xám tím #392f3a thay vì nâu mận #48313c | Thấp | chắc |
  | 4 | mặt bé trong thẻ tóm tắt | mặt ngạc nhiên (miệng chữ o, một bên mày nhướn), sáng | mặt cười (miệng cong) thay vì mặt ngạc nhiên; không bị tối | Thấp | chắc |
  | 5 | phần đầu màn và mép trên phần nội dung | hoạ tiết hoa rải khắp, mép ngang thẳng | chỉ một hàng hoa, phần nội dung là tấm nền bo 2 góc trên | Thấp | chắc |
  | 6 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

  (Ảnh app của `leap-calendar-weeks-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `leap-calendar-days-dark` — design `img/BUG-21-leap-calendar-days-dark-design.png` · app `img/BUG-21-leap-calendar-days-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Tab `Leap` → mục `Lịch` → `Theo ngày`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền thẻ của các dòng ngày | dòng “Hôm nay” nền xanh tím than, 6 dòng còn lại nền nâu mận nổi rõ trên nền | dòng "Hôm nay" khớp (#403658); 6 dòng còn lại xám tím #392f3a thay vì nâu mận #48313c | Thấp | chắc |
  | 2 | liên kết “Các mốc” | nằm cao hơn dòng khoảng ngày một chút, thụt vào so với mép phải của thẻ | nằm ngang hàng dòng khoảng ngày, sát mép phải | Thấp | chắc |
  | 3 | ô số ngày trong mỗi dòng | thụt vào rõ so với mép trái thẻ | sát mép trái thẻ hơn | Thấp | chắc |
  | 4 | phần đầu màn và mép trên phần nội dung | hoạ tiết hoa rải khắp, mép ngang thẳng | chỉ một hàng hoa, phần nội dung là tấm nền bo 2 góc trên | Thấp | chắc |
  | 5 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

  (Ảnh app của `leap-calendar-days-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `leap-week-detail-dark` — design `img/BUG-21-leap-week-detail-dark-design.png` · app `img/BUG-21-leap-week-detail-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Tab `Leap` → mục `Lịch` → bấm ô `Tuần 54`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình bé đầu màn | bé sáng màu như bản sáng, miệng cười mở | bé sáng đúng design; chỉ miệng cười mỉm (nét cong mảnh) thay vì cười mở | Thấp | chắc |
  | 2 | 2 bông hoa cạnh hình bé | hoa nổi 3D: vàng (trái), xanh lá (phải), nhụy sáng | hoa phẳng: vàng cam (trái), xanh ngọc nhạt (phải), nhuỵ đen | Thấp | chắc |
  | 3 | tiêu đề màn “Tuần 54 · Leap 8” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 4 | câu chính “Bé có thể cần mẹ ở gần hơn” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 5 | câu “Ngày dự kiến có thể sớm hoặc muộn hơn.” và 2 nút | cách đoạn gợi ý một khoảng rộng, 2 nút nằm gần đáy màn | nằm ngay dưới đoạn gợi ý, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 6 | nút quay lại | nền tròn sáng mờ (trắng trong) | nền tròn xám tím đậm #342b39, tối hơn nền (design sáng hơn nền, #48313c) | Thấp | chắc |

  (Ảnh app của `leap-week-detail-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `leap-08-read-dark` — design `img/BUG-21-leap-08-read-dark-design.png` · app `img/BUG-21-leap-08-read-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Tab `Leap` → bấm `Đọc về Leap 8`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng minh hoạ đầu màn | tím mận / đỏ rượu đậm | xanh đen ngả xanh cổ vịt | Vừa | chắc |
  | 2 | nhãn chữ hoa trên tiêu đề bài | TUẦN 51–55 · MỐC THAM KHẢO | nhìn trên ảnh là 'TUÂN 51–55 · MÔC THAM KHẢO': không thấy dấu huyền trên Ầ và dấu sắc trên Ố (nghi dấu chồng trên chữ hoa bị cắt khi vẽ) | Vừa | chắc |
  | 3 | hình bé và hoa trang trí | hình bé sáng màu; hoa vàng + xanh nổi khối 3D | hình bé sáng đúng design; hoa vẽ phẳng (vàng cam, xanh ngọc nhạt), nhuỵ đen | Thấp | chắc |
  | 4 | nút quay lại | nền tròn sáng mờ (trắng trong) | nền tròn xám tím đậm #342b39, không sáng mờ như design | Thấp | chắc |
  | 5 | tiêu đề đầu màn 'Leap 8' | chữ không chân, trắng | chữ có chân; màu trắng đúng design | Thấp | chắc |
  | 6 | icon trong thẻ 'Mẹ thử hôm nay' | sao 4 cánh nét viền màu tím nhạt | hình lấp lánh tô đặc màu xanh lá | Thấp | chắc |

  (Ảnh app của `leap-08-read-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `tools-tab-dark` — design `img/BUG-21-tools-tab-dark-design.png` · app `img/BUG-21-tools-tab-dark-app.png` · đường vào: Bật giao diện `Tối` (Cài đặt → Tùy chọn ứng dụng → Giao diện). → Bấm tab `Tiện ích`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | mục Ghi nhanh, dòng phụ | Cữ ăn, ngủ, tã và tâm trạng | Cữ ăn, giấc ngủ, tã và tâm trạng | Vừa | chắc |
  | 2 | mục Ăn, chơi và ngủ, icon bên trái | icon trăng lưỡi liềm | icon mặt trời | Vừa | chắc |
  | 3 | nền phần đầu màn (sau tiêu đề và bé) | chuyển sắc mận tím đỏ | chuyển sắc xanh đen → xanh rêu đậm | Vừa | chắc |
  | 4 | nền bảng danh sách và 6 thẻ | nền tím than, thẻ màu mận sáng hơn nền rõ rệt | nền bảng khớp (#211c27); 6 thẻ xám tím #392f3a thay vì mận #48313c, kém nổi hơn | Thấp | chắc |
  | 5 | hình bé và 2 bông hoa | bé sáng nguyên màu như bản sáng; hoa 3D vàng / xanh ngọc tươi | bé sáng đúng design; hoa phẳng vàng cam / xanh ngọc nhạt, nhân hoa đen | Thấp | chắc |
  | 6 | vòng tròn nền icon của 6 mục | xen kẽ xanh lục đậm (Âm thanh, Số đo, Nhật ký) và tím than (Đếm giờ, EASY, Ghi nhanh) | cả 6 vòng đều tím đậm | Thấp | chắc |
  | 7 | thanh tab dưới, icon Chơi cùng bé | tam giác play nét viền (rỗng) | tam giác play tô đặc | Thấp | chắc |
  | 8 | mục Đếm giờ bú mẹ, icon bình sữa | bình sữa nét mảnh có vạch chia | bình sữa kiểu khác | Thấp | chắc |

  (Ảnh app của `tools-tab-dark` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** `home-in-leap-dark`: design `img/BUG-21-home-in-leap-dark-design.png` · app `img/BUG-21-home-in-leap-dark-app.png` ; `home-between-leaps-dark`: design `img/BUG-21-home-between-leaps-dark-design.png` · app `img/BUG-21-home-between-leaps-dark-app.png` ; `leap-10-list-dark`: design `img/BUG-21-leap-10-list-dark-design.png` · app `img/BUG-21-leap-10-list-dark-app.png` ; `leap-calendar-weeks-dark`: design `img/BUG-21-leap-calendar-weeks-dark-design.png` · app `img/BUG-21-leap-calendar-weeks-dark-app.png` ; `leap-calendar-days-dark`: design `img/BUG-21-leap-calendar-days-dark-design.png` · app `img/BUG-21-leap-calendar-days-dark-app.png` ; `leap-week-detail-dark`: design `img/BUG-21-leap-week-detail-dark-design.png` · app `img/BUG-21-leap-week-detail-dark-app.png` ; `leap-08-read-dark`: design `img/BUG-21-leap-08-read-dark-design.png` · app `img/BUG-21-leap-08-read-dark-app.png` ; `tools-tab-dark`: design `img/BUG-21-tools-tab-dark-design.png` · app `img/BUG-21-tools-tab-dark-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở theme/useWonder.ts, components/Wonder.tsx.

### BUG-22 — 3 màn giới thiệu: tiêu đề không đậm / sai màu, nền bảng dưới và hoa trang trí khác design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-001 TC-002 TC-003
- **Bước tái hiện:**
  1. Xoá app rồi cài lại (hoặc Cài đặt → Tùy chọn ứng dụng → Xoá toàn bộ dữ liệu → xác nhận xoá).
  2. Mở app: màn giới thiệu 1.
- **Expected (theo design):** 3 màn giống ảnh design ở 23 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/onboarding-1.png` · `design/onboarding-2.png` · `design/onboarding-3.png`).
- **Actual:** 23 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `onboarding-1` — design `img/BUG-22-onboarding-1-design.png` · app `img/BUG-22-onboarding-1-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề lớn "Bé đang ở tuần khủng hoảng nào?" | chữ có chân, ĐẬM, màu nâu | chữ có chân, nét THƯỜNG, màu gần đen | Vừa | chắc |
  | 2 | logo "Muby" đầu màn | chữ có chân, đậm | chữ có chân, nét thường (mảnh hơn rõ) | Thấp | chắc |
  | 3 | đoạn mô tả dưới tiêu đề | chữ màu nâu đậm | chữ màu xám | Thấp | chắc |
  | 4 | bảng trắng nửa dưới | nền kem ấm | nền trắng xám lạnh, sát đáy có dải xám mờ | Thấp | chắc |
  | 5 | hoa trang trí quanh bé | 2 hoa nổi: vàng (bên trái, ngang vai bé) và hồng (bên phải) | 3 hoa nổi: vàng (trái, cao hơn), xanh ngọc (phải), hồng nhỏ (trái, sát đồi cỏ) | Thấp | chắc |
  | 6 | chấm chỉ trang (2 chấm chưa chọn) | chấm hồng xám | chấm xám nhạt | Thấp | chắc |
  | 7 | thẻ "Lịch Leap" | "Ví dụ" nằm cùng hàng "Lịch Leap", lề trong rộng | "Ví dụ" nằm sát góc trên phải, lề trong hẹp hơn, hàng chấm tuần sát tiêu đề hơn | Thấp | chắc |
  | 8 | tiêu đề ↔ đoạn mô tả | cách nhau thoáng | đoạn mô tả sát tiêu đề hơn, cỡ chữ mô tả nhỏ hơn nên ngắt dòng khác ("…được gọi là một / Leap.") | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | link cuối "Điều khoản và quyền riêng tư" | chữ to hơn | chữ nhỏ hơn một chút | Thấp | không chắc |

  Màn `onboarding-2` — design `img/BUG-22-onboarding-2-design.png` · app `img/BUG-22-onboarding-2-app.png` · đường vào: Mở app lần đầu (chưa có dữ liệu). → Bấm `Tiếp tục`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề lớn "Vì sao dạo này bé hay quấy?" | chữ có chân, ĐẬM, màu nâu | chữ có chân, nét THƯỜNG, màu gần đen | Vừa | chắc |
  | 2 | logo "Muby" | đậm | nét thường | Thấp | chắc |
  | 3 | đoạn mô tả | chữ nâu đậm, 3 dòng | chữ xám, nhỏ hơn nên chỉ 2 dòng, sát tiêu đề hơn | Thấp | chắc |
  | 4 | bảng trắng nửa dưới | nền kem ấm | nền trắng xám lạnh, đáy có dải xám mờ | Thấp | chắc |
  | 6 | khuôn mặt bé nhỏ thứ hai (góc phải trên) | mặt bé đang ngủ, có lọn tóc, má hồng, da cùng tông mặt thứ nhất | mặt bé nhạt màu hơn, lọn tóc gần như mất (chỉ còn chấm), miệng cười, có chữ "z" bên cạnh | Thấp | chắc |
  | 7 | chấm chỉ trang chưa chọn | hồng xám | xám nhạt | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | hoa trang trí nổi | 2 hoa: vàng (trái) và hồng (phải, cạnh tay mẹ) | 3 hoa: vàng (trái, cao hơn), xanh ngọc (phải, cạnh đầu bé), hồng (trái, thấp) | Thấp | không chắc |

  Màn `onboarding-3` — design `img/BUG-22-onboarding-3-design.png` · app `img/BUG-22-onboarding-3-app.png` · đường vào: Mở app lần đầu (chưa có dữ liệu). → Bấm `Tiếp tục` 2 lần.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề lớn "Mẹ có thể làm gì cho bé?" | chữ có chân, ĐẬM, màu nâu | chữ có chân, nét THƯỜNG, màu gần đen | Vừa | chắc |
  | 2 | logo "Muby" | đậm | nét thường | Thấp | chắc |
  | 3 | đoạn mô tả | chữ nâu đậm | chữ xám, sát tiêu đề hơn | Thấp | chắc |
  | 4 | bảng trắng nửa dưới | nền kem ấm | nền trắng xám lạnh, đáy có dải xám mờ | Thấp | chắc |
  | 7 | chấm chỉ trang chưa chọn | hồng xám | xám nhạt | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 5 | hoa xanh ngọc bên phải | hoa xanh nằm ở khoảng trống phía trên đầu bé, không chạm nhân vật | hoa xanh nằm đè lên mép đầu bé (trông như cài trên đầu) | Thấp | không chắc |
  | 6 | hoa hồng cạnh chân bé | có 1 hoa hồng nổi bên phải, cạnh chân bé | không thấy hoa hồng | Thấp | không chắc |

- **Ảnh:** `onboarding-1`: design `img/BUG-22-onboarding-1-design.png` · app `img/BUG-22-onboarding-1-app.png` ; `onboarding-2`: design `img/BUG-22-onboarding-2-design.png` · app `img/BUG-22-onboarding-2-app.png` ; `onboarding-3`: design `img/BUG-22-onboarding-3-design.png` · app `img/BUG-22-onboarding-3-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở onboarding.tsx.

### BUG-23 — 3 màn biểu hiện (bám mẹ / dễ cáu / muốn tự làm): lệch chữ nút và hiển thị

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-019 TC-020 TC-021
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, mục `Mẹ thấy bé thế nào?`, bấm `Bám mẹ hơn`.
- **Expected (theo design):** 3 màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/observe-clingy.png` · `design/observe-fussy.png` · `design/observe-self-do.png`).
- **Actual:** 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `observe-clingy` — design `img/BUG-23-observe-clingy-design.png` · app `img/BUG-23-observe-clingy-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề thanh trên "Bé bám mẹ hơn" | chữ không chân, đậm, màu gần đen | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 2 | 2 hoa trang trí cạnh minh hoạ | hoa xanh và hoa vàng dạng nổi 3D bóng | hoa xanh và hoa cam dạng phẳng 2D | Thấp | chắc |
  | 3 | khoảng cách dọc trong thẻ nội dung | các khối (tiêu đề, câu lý do, thẻ xanh, nút) cách nhau thoáng, nút và link nằm sát đáy màn | các khối xếp sát nhau hơn, thẻ xanh thấp hơn (ít lề dưới), dưới link còn khoảng trống lớn | Thấp | chắc |

  Màn `observe-fussy` — design `img/BUG-23-observe-fussy-design.png` · app `img/BUG-23-observe-fussy-app.png` · đường vào: Ở tab `Tuần này`, mục `Mẹ thấy bé thế nào?`, bấm `Dễ cáu`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nút chính | Xem cách dỗ bé | Thử âm thanh dỗ bé | Vừa | chắc |
  | 2 | câu lý do dưới tiêu đề | Bé biết mình muốn gì nhưng có thể chưa nói được cách nhờ mẹ. | Bé biết mình muốn gì nhưng chưa nói được cách nhờ mẹ. | Vừa | chắc |
  | 3 | tiêu đề thanh trên "Bé dễ cáu" | chữ không chân, đậm | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 4 | 2 hoa trang trí cạnh minh hoạ | hoa xanh và hoa vàng dạng nổi 3D | hoa xanh và hoa cam dạng phẳng 2D | Thấp | chắc |
  | 5 | khoảng cách dọc trong thẻ nội dung | các khối cách nhau thoáng, nút sát đáy | các khối sát nhau hơn, dưới link còn khoảng trống | Thấp | chắc |

  Màn `observe-self-do` — design `img/BUG-23-observe-self-do-design.png` · app `img/BUG-23-observe-self-do-app.png` · đường vào: Ở tab `Tuần này`, mục `Mẹ thấy bé thế nào?`, bấm `Muốn tự làm`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | câu lý do dưới tiêu đề | Có thể con muốn tự luồn tay vào tay áo. | Bé có thể muốn tự luồn tay vào tay áo. | Vừa | chắc |
  | 2 | đoạn trong thẻ "Mẹ thử cách này" | Mẹ giữ rộng ống tay áo rồi chờ bé đưa tay vào. Nếu con bị vướng, kéo nhẹ phần vải qua khuỷu tay. | Mẹ giữ rộng ống tay áo, chờ bé đưa tay vào. Nếu bé vướng, kéo nhẹ phần vải qua khuỷu tay. | Vừa | chắc |
  | 3 | tiêu đề thanh trên "Bé muốn tự làm" | chữ không chân, đậm | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 4 | 2 hoa trang trí cạnh minh hoạ | hoa xanh và hoa vàng dạng nổi 3D | hoa xanh và hoa cam dạng phẳng 2D | Thấp | chắc |
  | 5 | khoảng cách dọc trong thẻ nội dung | các khối cách nhau thoáng, nút sát đáy | các khối sát nhau hơn, dưới link còn khoảng trống | Thấp | chắc |

- **Ảnh:** `observe-clingy`: design `img/BUG-23-observe-clingy-design.png` · app `img/BUG-23-observe-clingy-app.png` ; `observe-fussy`: design `img/BUG-23-observe-fussy-design.png` · app `img/BUG-23-observe-fussy-app.png` ; `observe-self-do`: design `img/BUG-23-observe-self-do-design.png` · app `img/BUG-23-observe-self-do-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx.

### BUG-24 — Đếm giờ bú mẹ (chưa chạy / bên trái / bên phải): tiêu đề `Cữ ăn`, thừa 3 tab, bố cục khác design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-068 TC-084 TC-085
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Đếm giờ bú mẹ`.
- **Expected (theo design):** 3 màn giống ảnh design ở 31 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-feed-timer-idle.png` · `design/tools-feed-timer-left.png` · `design/tools-feed-timer-right.png`).
- **Actual:** 31 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `tools-feed-timer-idle` — design `img/BUG-24-tools-feed-timer-idle-design.png` · app `img/BUG-24-tools-feed-timer-idle-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Bú mẹ": hình bình sữa, câu hỏi, 2 thẻ Trái / Phải, link nhập phút | màn "Cữ ăn" có 3 tab "Bú mẹ" (đang chọn) · "Bú bình" · "Ăn dặm"; đếm giờ bú mẹ là nội dung tab đầu | Vừa | chắc |
  | 2 | tiêu đề màn | Bú mẹ (căn giữa, không chân) | Cữ ăn (căn trái, có chân) | Vừa | chắc |
  | 3 | hình minh hoạ phần đầu | bình sữa 3D trong vòng tròn trắng, nền chuyển sắc cam → vàng có hoa | mặt bé (đang há miệng), nền xám trắng phẳng, không hoa | Vừa | chắc |
  | 4 | câu hỏi giữa màn | Bé bú bên nào? | không có | Vừa | chắc |
  | 5 | đồng hồ tổng | không có đồng hồ tổng | số lớn "00:00" ở giữa, trên 2 nút bên | Vừa | chắc |
  | 6 | 2 khối chọn bên bú | 2 thẻ vuông bo góc (hồng "Trái", tím "Phải"), mỗi thẻ có số 00:00 lớn và nút "▷ Bắt đầu" | 2 hình tròn xám, mỗi hình có icon play đặc, tên bên và số 00:00 nhỏ; không có nút "Bắt đầu" | Vừa | chắc |
  | 7 | hàng chọn giờ bắt đầu | không có | "Bắt đầu:" + 2 nút "Bây giờ" (đang chọn) · "Chọn giờ…" | Vừa | chắc |
  | 8 | nút chính | không có nút chính ở trạng thái chưa chạy | nút "Lưu cữ bú" (xám, đang khoá) | Vừa | chắc |
  | 9 | tên 2 bên | Trái / Phải | Bên trái / Bên phải | Thấp | chắc |
  | 10 | nút trong 2 thẻ | Bắt đầu (2 nút, đỏ và tím) | không có chữ "Bắt đầu" trên nút (chỉ icon play) | Thấp | chắc |
  | 11 | dưới 2 nút bên | không có | dòng hướng dẫn "Chạm một bên để bắt đầu. Chạm bên kia để đổi bên." | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 12 | link "Nhập số phút bú" | đỏ mận đậm | đỏ san hô, sáng hơn | Thấp | không chắc |

  Màn `tools-feed-timer-left` — design `img/BUG-24-tools-feed-timer-left-design.png` · app `img/BUG-24-tools-feed-timer-left-app.png` · đường vào: Bấm tab `Tiện ích`. → Bấm `Đếm giờ bú mẹ`. → Bấm `Bên trái`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Đếm giờ bú mẹ": hình bình sữa, tên bên đang bú, 1 đồng hồ, 2 nút | màn "Cữ ăn" 3 tab (Bú mẹ · Bú bình · Ăn dặm): mặt bé, đồng hồ tổng, 2 hình tròn Bên trái / Bên phải, hàng chọn giờ bắt đầu, nút lưu | Vừa | chắc |
  | 2 | tiêu đề màn | Đếm giờ bú mẹ | Cữ ăn | Vừa | chắc |
  | 3 | hình minh hoạ phần đầu | bình sữa 3D trong vòng tròn trắng, nền chuyển sắc cam → vàng có hoa | mặt bé, nền xám trắng phẳng | Vừa | chắc |
  | 4 | dòng báo bên đang bú | Bé bú bên trái | không có câu này; bên đang chạy thể hiện bằng hình tròn "Bên trái" tô hồng + icon tạm dừng | Vừa | chắc |
  | 5 | đồng hồ | 1 đồng hồ màu đỏ mận (giờ của bên đang bú) | đồng hồ tổng màu đen, có chấm đỏ phía trước; giờ từng bên ghi nhỏ trong 2 hình tròn | Vừa | chắc |
  | 6 | nút đổi bên | nút "Đổi sang bên phải" | không có nút này; đổi bên bằng cách chạm hình tròn "Bên phải" (theo dòng hướng dẫn) | Vừa | chắc |
  | 7 | nút chính | Dừng và xem lại (có icon tạm dừng) | Lưu cữ bú (không icon) | Vừa | chắc |
  | 8 | phần dưới màn | không có | thêm: dòng "Chạm một bên để bắt đầu. Chạm bên kia để đổi bên." · hàng "Bắt đầu: Bây giờ / Chọn giờ…" · link "Nhập số phút bú" | Vừa | chắc |
  | 9 | nút chính | đỏ mận đậm | đỏ san hô sáng, có bóng hồng | Thấp | chắc |

  (Ảnh app của `tools-feed-timer-left` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `tools-feed-timer-right` — design `img/BUG-24-tools-feed-timer-right-design.png` · app `img/BUG-24-tools-feed-timer-right-app.png` · đường vào: Bấm tab `Tiện ích`. → Bấm `Đếm giờ bú mẹ`. → Bấm `Bên trái`, rồi bấm `Bên phải`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Đếm giờ bú mẹ": hình bình sữa, tên bên đang bú, 1 đồng hồ, 2 nút | màn "Cữ ăn" 3 tab (Bú mẹ · Bú bình · Ăn dặm): mặt bé, đồng hồ tổng, 2 hình tròn Bên trái / Bên phải, hàng chọn giờ bắt đầu, nút lưu | Vừa | chắc |
  | 2 | tiêu đề màn | Đếm giờ bú mẹ | Cữ ăn | Vừa | chắc |
  | 3 | hình minh hoạ phần đầu | bình sữa 3D trong vòng tròn trắng, nền chuyển sắc cam → vàng có hoa | mặt bé, nền xám trắng phẳng | Vừa | chắc |
  | 4 | dòng báo bên đang bú | Bé bú bên phải | không có câu này; hình tròn "Bên phải" tô hồng + icon tạm dừng | Vừa | chắc |
  | 5 | đồng hồ | 1 đồng hồ màu đỏ mận (giờ của bên đang bú) | đồng hồ tổng màu đen, có chấm đỏ phía trước; giờ từng bên ghi nhỏ trong 2 hình tròn | Vừa | chắc |
  | 6 | nút đổi bên | nút "Đổi sang bên trái" | không có nút này; đổi bên bằng cách chạm hình tròn "Bên trái" | Vừa | chắc |
  | 7 | nút chính | Dừng và xem lại (có icon tạm dừng) | Lưu cữ bú (không icon) | Vừa | chắc |
  | 8 | phần dưới màn | không có | thêm: dòng "Chạm một bên để bắt đầu. Chạm bên kia để đổi bên." · hàng "Bắt đầu: Bây giờ / Chọn giờ…" · link "Nhập số phút bú" | Vừa | chắc |
  | 10 | nút chính | đỏ mận đậm | đỏ san hô sáng, có bóng hồng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | đồng hồ tổng so với 2 bên (chỉ ở app) | — | tổng 00:07 nhưng Bên trái 00:04 + Bên phải 00:02 = 00:06 | Thấp | không chắc |

  (Ảnh app của `tools-feed-timer-right` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** `tools-feed-timer-idle`: design `img/BUG-24-tools-feed-timer-idle-design.png` · app `img/BUG-24-tools-feed-timer-idle-app.png` ; `tools-feed-timer-left`: design `img/BUG-24-tools-feed-timer-left-design.png` · app `img/BUG-24-tools-feed-timer-left-app.png` ; `tools-feed-timer-right`: design `img/BUG-24-tools-feed-timer-right-design.png` · app `img/BUG-24-tools-feed-timer-right-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở timers.tsx, logging.tsx.

### BUG-25 — Số đo → Cân nặng / Chiều cao: app mở màn `Các lần đo` khác màn biểu đồ của design

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-082 TC-083
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Số đo của bé` (phải có ít nhất 1 lần đo; chưa có thì bấm `Thêm số đo`, nhập 9,6 kg · 75,5 cm · 45,2 cm rồi lưu).
  3. Bấm dòng `Cân nặng`.
- **Expected (theo design):** 2 màn giống ảnh design ở 18 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/growth-weight.png` · `design/growth-height.png`).
- **Actual:** 18 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `growth-weight` — design `img/BUG-25-growth-weight-design.png` · app `img/BUG-25-growth-weight-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Cân nặng": hình cân, số đo lớn, biểu đồ cột, nút thêm | màn "Các lần đo" có hàng tab "Cân nặng" (đang chọn) · "Chiều cao" · "Cữ ăn" · "Giấc ngủ"; nội dung cân nặng là tab đầu | Vừa | chắc |
  | 2 | tiêu đề màn | Cân nặng (căn giữa, không chân) | Các lần đo (căn trái, có chân) | Vừa | chắc |
  | 3 | phần đầu màn | hình cái cân 3D trong vòng tròn trắng, nền xanh nhạt có hoa | không có hình; thay bằng dòng "Bống · 12 tháng 20 ngày" và hàng tab | Vừa | chắc |
  | 4 | số đo chính "9,6 kg" | căn giữa, màu xanh lục đậm | căn trái, màu đen; phía trên có tiêu đề chữ có chân "Cân nặng của Bống" | Vừa | chắc |
  | 5 | dòng ngày đo | Lần đo gần nhất · 19/12 (dưới số đo) | ĐO NGÀY 25/12 (chữ hoa nhỏ, trên tiêu đề) | Vừa | chắc |
  | 6 | dưới số đo chính | không có | 2 dòng nhận xét: "Số đo này nằm trong khoảng tham khảo của WHO." · "Khoảng 67 trong 100 bé cùng tuổi và giới có cân nặng thấp hơn mức này." | Vừa | chắc |
  | 7 | biểu đồ | thẻ xanh nhạt "4 lần đo gần nhất": biểu đồ cột, mỗi cột có số ở trên và ngày ở dưới | thẻ "Cân nặng theo tuổi" + link đỏ "Xem nhật ký": dải xanh tham khảo WHO từ "Mới sinh" đến "Hiện tại · 12 tháng 20 ngày", 1 chấm đỏ của bé, chú giải "Bống" / "Khoảng tham khảo WHO"; trục đứng không ghi số | Vừa | chắc |
  | 8 | dưới biểu đồ | không có | 2 thẻ tóm tắt: "Cân nặng 9,6 kg · Lần đo đầu" và "Chiều cao 75,5 cm · Lần đo đầu" (bị cắt ở đáy màn) | Vừa | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | nút chính cuối màn | nút xanh "+ Thêm số đo" thấy ngay trong khung hình | không thấy trong khung hình | Vừa | không chắc |

  (Ảnh app của `growth-weight` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

  Màn `growth-height` — design `img/BUG-25-growth-height-design.png` · app `img/BUG-25-growth-height-app.png` · đường vào: Bấm tab `Tiện ích`. → Bấm `Số đo của bé` (phải có ít nhất 1 lần đo; chưa có thì bấm `Thêm số đo`, nhập 9,6 kg · 75,5 cm · 45,2 cm rồi lưu). → Bấm dòng `Cân nặng`, rồi bấm tab `Chiều cao`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Chiều cao": hình thước dây, số đo lớn, biểu đồ cột, nút thêm | màn "Các lần đo" có hàng tab "Cân nặng" · "Chiều cao" (đang chọn) · "Cữ ăn" · "Giấc ngủ" | Vừa | chắc |
  | 2 | tiêu đề màn | Chiều cao (căn giữa, không chân) | Các lần đo (căn trái, có chân) | Vừa | chắc |
  | 3 | phần đầu màn | hình thước dây 3D trong vòng tròn trắng, nền xanh nhạt có hoa | không có hình; thay bằng dòng "Bống · 12 tháng 20 ngày" và hàng tab | Vừa | chắc |
  | 4 | số đo chính "75,5 cm" | căn giữa, màu xanh lục đậm | căn trái, màu đen; phía trên có tiêu đề chữ có chân "Chiều cao của Bống" | Vừa | chắc |
  | 5 | dòng ngày đo | Lần đo gần nhất · 19/12 (dưới số đo) | ĐO NGÀY 25/12 (chữ hoa nhỏ, trên tiêu đề) | Vừa | chắc |
  | 6 | dưới số đo chính | không có | 2 dòng nhận xét: "Số đo này nằm trong khoảng tham khảo của WHO." · "Khoảng 61 trong 100 bé cùng tuổi và giới có chiều cao thấp hơn mức này." | Vừa | chắc |
  | 7 | biểu đồ | thẻ xanh nhạt "4 lần đo gần nhất": biểu đồ cột, mỗi cột có số ở trên và ngày ở dưới | thẻ "Chiều cao theo tuổi" + link đỏ "Xem nhật ký": dải xanh tham khảo WHO từ "Mới sinh" đến "Hiện tại · 12 tháng 20 ngày", 1 chấm đỏ của bé, chú giải "Bống" / "Khoảng tham khảo WHO"; trục đứng không ghi số | Vừa | chắc |
  | 8 | dưới biểu đồ | không có | 2 thẻ tóm tắt: "Cân nặng 9,6 kg · Lần đo đầu" và "Chiều cao 75,5 cm · Lần đo đầu" (bị cắt ở đáy màn) | Vừa | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | nút chính cuối màn | nút xanh "+ Thêm số đo" thấy ngay trong khung hình | không thấy trong khung hình | Vừa | không chắc |

  (Ảnh app của `growth-height` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** `growth-weight`: design `img/BUG-25-growth-weight-design.png` · app `img/BUG-25-growth-weight-app.png` ; `growth-height`: design `img/BUG-25-growth-height-design.png` · app `img/BUG-25-growth-height-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở growth.tsx.

### BUG-26 — 3 bài Thư viện miễn phí: mở dạng bảng trượt, không có hình minh hoạ, nút `Về Thư viện` thay `Xem bài khác`

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-095 TC-096 TC-097
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` → `Thư viện`.
  2. Bấm `Đọc trong 1 phút ›` ở đầu màn.
- **Expected (theo design):** 3 màn giống ảnh design ở 21 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/library-article-box.png` · `design/library-article-yawn.png` · `design/library-article-feed-more.png`).
- **Actual:** 21 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  Màn `library-article-box` — design `img/BUG-26-library-article-box-design.png` · app `img/BUG-26-library-article-box-app.png`

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng, có nút quay lại | app là bảng trượt, design là màn riêng: bảng trượt đè lên màn Thư viện đã làm mờ, có thanh kéo và nút × để đóng | Vừa | chắc |
  | 2 | hình minh hoạ đầu bài | nền tím nhạt, hình 3D chiếc hộp có bóng trong vòng tròn trắng, 2 bông hoa | không có hình, không có vùng nền màu | Vừa | chắc |
  | 3 | tên bài 'Bé đưa hộp cho mẹ rồi đòi lại' | căn giữa, chữ đậm, cỡ lớn, 2 dòng | căn trái, nét thường, cỡ nhỏ hơn, 1 dòng | Vừa | chắc |
  | 4 | nút cuối bài | Xem bài khác | Về Thư viện | Vừa | chắc |
  | 5 | nút cuối bài | nút bầu nền tím, chữ trắng, có icon sách, neo ở đáy màn | dòng chữ đỏ không nền, nằm ngay dưới đoạn cuối | Vừa | chắc |
  | 6 | tiêu đề 'Thư viện' ở đầu | căn giữa, chữ không chân | căn trái, chữ có chân đậm | Thấp | chắc |
  | 7 | dưới tên bài | không có | thêm nhãn nền tím nhạt 'Leap · 1 phút đọc' | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | thân bài | chữ nâu, nền kem hồng (đo: `#FFFAF6`) | chữ gần đen, nền trắng (đo: `#FFFFFF`) | Thấp | không chắc |

  Màn `library-article-yawn` — design `img/BUG-26-library-article-yawn-design.png` · app `img/BUG-26-library-article-yawn-app.png` · đường vào: Bấm bánh răng `Cài đặt` → `Thư viện`. → Bấm bài `Khi bé ngáp lúc đang chơi`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng, có nút quay lại | app là bảng trượt, design là màn riêng: bảng trượt đè lên màn Thư viện đã làm mờ, có thanh kéo và nút × để đóng | Vừa | chắc |
  | 2 | hình minh hoạ đầu bài | nền tím nhạt, hình 3D mặt trăng và sao trong vòng tròn trắng, 2 bông hoa | không có hình, không có vùng nền màu | Vừa | chắc |
  | 3 | tên bài 'Khi bé ngáp lúc đang chơi' | căn giữa, chữ đậm, cỡ lớn | căn trái, nét thường, cỡ nhỏ hơn | Vừa | chắc |
  | 4 | nút cuối bài | Xem bài khác | Về Thư viện | Vừa | chắc |
  | 5 | nút cuối bài | nút bầu nền tím, chữ trắng, có icon sách, neo ở đáy màn | dòng chữ đỏ không nền, nằm ngay dưới đoạn cuối | Vừa | chắc |
  | 6 | tiêu đề 'Thư viện' ở đầu | căn giữa, chữ không chân | căn trái, chữ có chân đậm | Thấp | chắc |
  | 7 | dưới tên bài | không có | thêm nhãn nền tím nhạt 'Giấc ngủ · 1 phút đọc' | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | thân bài | chữ nâu, nền kem hồng (đo: `#FFFAF6`) | chữ gần đen, nền trắng (đo: `#FFFFFF`) | Thấp | không chắc |

  Màn `library-article-feed-more` — design `img/BUG-26-library-article-feed-more-design.png` · app `img/BUG-26-library-article-feed-more-app.png` · đường vào: Bấm bánh răng `Cài đặt` → `Thư viện`. → Bấm bài `Khi bé muốn bú thêm`.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng, có nút back, tiêu đề 'Thư viện' ở giữa | bảng trượt phủ lên màn Thư viện, tiêu đề 'Thư viện' căn trái, nút × góc phải | Vừa | chắc |
  | 2 | đầu màn | hình bình sữa trong vòng tròn, nền tím nhạt có hoa | không có hình minh hoạ | Vừa | chắc |
  | 3 | tiêu đề bài | 'Khi bé muốn bú thêm' căn giữa, chữ đậm lớn | 'Khi bé muốn bú thêm' căn trái, chữ thường nhỏ hơn | Vừa | chắc |
  | 4 | nút cuối | nút tím đầy 'Xem bài khác' có icon sách | liên kết chữ đỏ 'Về Thư viện', không icon | Vừa | chắc |
  | 5 | dưới tiêu đề bài | (không có) | nhãn 'Ăn uống · 1 phút đọc' | Thấp | chắc |

- **Ảnh:** `library-article-box`: design `img/BUG-26-library-article-box-design.png` · app `img/BUG-26-library-article-box-app.png` ; `library-article-yawn`: design `img/BUG-26-library-article-yawn-design.png` · app `img/BUG-26-library-article-yawn-app.png` ; `library-article-feed-more`: design `img/BUG-26-library-article-feed-more-design.png` · app `img/BUG-26-library-article-feed-more-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở library.tsx, data/library.ts.

### BUG-27 — Màn Tạo lịch cho bé (`baby-info-empty`): 9 điểm lệch design, nặng nhất ở: tiêu đề thanh trên "Thông tin của bé" · câu giải thích dưới ô Ngày dự sinh · dòng "Hồ sơ chỉ lưu trên máy này"

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-004
- **Bước tái hiện:**
  1. Mở app lần đầu (chưa có dữ liệu).
  2. Bấm `Tiếp tục` 2 lần rồi `Xem lịch của bé` (hoặc `Bỏ qua`).
- **Expected (theo design):** màn giống ảnh design ở 9 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/baby-info-empty.png`).
- **Actual:** 9 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề thanh trên "Thông tin của bé" | căn GIỮA màn, chữ không chân đậm | căn TRÁI sát nút back, chữ có chân đậm | Vừa | chắc |
  | 2 | câu giải thích dưới ô Ngày dự sinh | Muby tính lịch theo ngày dự sinh. Nếu mẹ bỏ trống, Muby sẽ dùng ngày sinh. | Muby tính lịch Leap theo ngày dự sinh. Nếu mẹ bỏ trống, Muby tạm dùng ngày sinh. | Vừa | chắc |
  | 3 | dòng "Hồ sơ chỉ lưu trên máy này" | có icon khiên có dấu tick đứng trước chữ | không có icon, chỉ có chữ | Thấp | chắc |
  | 4 | nút "Xem lịch của bé" và 2 dòng phía trên nó | nút nằm sát đáy màn; các dòng "Chọn ngày sinh để xem lịch của bé." và "Hồ sơ chỉ lưu…" cách nhau thoáng | nút nằm cao hơn (khoảng 4/5 màn), phía dưới còn khoảng trống lớn; các dòng xếp sát nhau | Thấp | chắc |
  | 5 | nút "Xem lịch của bé" (đang mờ) | nền hồng be nhạt, chữ nâu | nền xám trung tính, chữ xám | Thấp | chắc |
  | 6 | 2 ô chọn ngày | nền trắng kem, viền hồng be, chữ gợi ý nâu nhạt | nền xám nhạt, viền xám, chữ gợi ý xám | Thấp | chắc |
  | 7 | nhãn "Ngày sinh", "Ngày dự sinh · nếu mẹ nhớ" | chữ đậm màu gần đen | chữ đậm màu xám | Thấp | chắc |
  | 8 | khối biểu mẫu dưới phần đầu màn | là thẻ kem bo tròn 2 góc trên, chồng lên nền hồng | nền trắng xám, mép trên thẳng, không bo góc | Thấp | chắc |
  | 9 | nút "Thêm tên và giới tính của bé" | nền hồng rất nhạt, dấu + nét mảnh | nền hồng đậm hơn một bậc, dấu + nét đậm | Thấp | chắc |

- **Ảnh:** design `img/BUG-27-design.png` · app `img/BUG-27-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở onboarding.tsx.

### BUG-28 — Màn Tên và giới tính tùy chọn (`baby-name-gender-empty`): 10 điểm lệch design, nặng nhất ở: cả màn · nhãn nhóm giới tính · câu gợi ý trên nút Xong

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-005
- **Bước tái hiện:**
  1. Mở app lần đầu, đi tới màn `Thông tin của bé`.
  2. Bấm `+ Thêm tên và giới tính của bé`.
- **Expected (theo design):** màn giống ảnh design ở 10 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/baby-name-gender-empty.png`).
- **Actual:** 10 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng, có nút back, tiêu đề "Thêm thông tin" căn giữa | app là bảng trượt, design là màn riêng: bảng có thanh kéo + nút ×, thấy màn "Thông tin của bé" mờ phía sau, tiêu đề "Thêm thông tin" căn trái chữ có chân | Vừa | chắc |
  | 2 | nhãn nhóm giới tính | Giới tính | Giới tính (không bắt buộc) | Vừa | chắc |
  | 3 | câu gợi ý trên nút Xong | Mẹ có thể bổ sung sau trong Cài đặt. | Mẹ có thể bổ sung sau trong Hồ sơ. | Vừa | chắc |
  | 4 | nút chính "Xong" | đỏ đậm (cùng màu nút chính các màn khác) | hồng san hô nhạt hơn hẳn, có quầng sáng cam quanh nút | Vừa | chắc |
  | 5 | 3 lựa chọn Bé gái / Bé trai / Chưa rõ | viên thuốc bo tròn hẳn, cao, nền hồng nhạt, chữ đậm màu nâu | ô chữ nhật bo góc, thấp, nền xám nhạt, chữ nét thường màu đen | Vừa | chắc |
  | 6 | phần minh hoạ bé | bé đứng trên nền hồng có hoạ tiết hoa mờ, kèm hoa vàng và hoa xanh nổi | bé nhỏ hơn, đứng trên nền trắng, không có nền hồng và không có hoa | Thấp | chắc |
  | 7 | ô "Tên gọi ở nhà" | có icon hình người ở cuối ô, nền ô trắng kem viền hồng be | không có icon, nền ô xám nhạt viền xám | Thấp | chắc |
  | 8 | câu gợi ý "Mẹ có thể bổ sung sau…" | chữ xám nâu nhạt | chữ nâu đỏ đậm | Thấp | chắc |
  | 9 | vị trí nút "Xong" | nút nằm sát đáy màn, cách câu gợi ý một khoảng lớn | nút nằm ngay dưới câu gợi ý, dưới nút còn khoảng trống lớn | Thấp | chắc |
  | 10 | nhãn "Tên gọi ở nhà", "Giới tính" | chữ đậm gần đen | chữ đậm màu xám | Thấp | chắc |

- **Ảnh:** design `img/BUG-28-design.png` · app `img/BUG-28-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở onboarding.tsx.

### BUG-29 — Nhập tên bé: không có màn riêng `Tên gọi ở nhà` (`Dùng tên Bống` / `Để trống`); tên gõ ngay trong bảng `Thêm thông tin` và trong bảng `Chỉnh sửa`

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-006 TC-128 TC-234
- **Bước tái hiện:**
  1. Mở app lần đầu, đi tới màn `Thông tin của bé`.
  2. Bấm `+ Thêm tên và giới tính của bé`.
  3. Bấm ô `Tên gọi ở nhà`, gõ `Bống`.
  4. (Luồng #115) Ở màn profile-edit: bấm ô tên.
- **Expected (theo design):** Luồng #9: ở baby-name-gender-empty, bấm ô `Tên gọi ở nhà` → tới baby-name-input-filled (`Dùng tên Bống` / `Để trống`); Luồng #115: ở profile-edit, bấm ô tên → tới baby-name-input-filled; màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/baby-name-input-filled.png` · `design/_flows.md` + `checklist.md` Luồng #9, #115).
- **Actual:** Luồng #9: bấm ô tên thì gõ ngay trong bảng `Thêm thông tin`, không có màn `Tên gọi ở nhà`, không có `Dùng tên Bống` / `Để trống`; flow ghi chú `ĐANG LỆCH`; Luồng #115: bấm ô tên trong bảng `Thông tin của Bống` thì sửa ngay tại chỗ, không mở màn `Tên gọi ở nhà`; 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Tên gọi ở nhà" (có nút back) chỉ để nhập tên | không có màn này; tên nhập ngay trong bảng trượt `Thêm thông tin` cùng với 3 lựa chọn giới tính | Vừa | chắc |
  | 2 | tiêu đề lớn trong thẻ | Mẹ thường gọi con là gì? | không có câu này | Vừa | chắc |
  | 3 | nút chính | Dùng tên Bống (nền đỏ đậm) | không có nút `Dùng tên Bống` (bảng `Thêm thông tin` chỉ có nút `Xong`, là nút đúng của màn `baby-name-gender-empty`) | Vừa | chắc |
  | 4 | link dưới nút chính | Để trống | không có link này | Vừa | chắc |
  | 5 | minh hoạ bé | bé áo xanh lá, vẻ mặt ngạc nhiên, nền hồng có hoa vàng + hoa xanh | bé áo cam, mặt cười, nền trắng, không hoa | Thấp | chắc |
  | 6 | ô nhập tên | có icon hình người cuối ô, nền trắng kem | không có icon, nền xám nhạt | Thấp | chắc |

- **Ảnh:** design `img/BUG-29-design.png` · app `img/BUG-29-app.png`
- **Tự kiểm sau khi sửa:** Lúc khai báo: `＋ Thêm tên và giới tính của bé` → bấm ô `Tên gọi ở nhà`: mở màn riêng `Tên gọi ở nhà` có nút `Dùng tên Bống` và `Để trống` như ảnh design. Ở Cài đặt → `Chỉnh sửa` → bấm ô tên: cũng mở màn đó. Rồi so màn với bảng điểm lệch bên dưới.
- **Trả lời:** Đã sửa theo design ở babyFields.tsx.

### BUG-30 — Màn Giao diện và đơn vị (`appearance-units`): 8 điểm lệch design, nặng nhất ở: cả màn · 3 lựa chọn Màu giao diện · 2 lựa chọn Đơn vị đo

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-012
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` (góc trên phải).
  2. Bấm `Tùy chọn ứng dụng`.
  3. Bấm dòng `Giao diện`.
- **Expected (theo design):** màn giống ảnh design ở 8 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/appearance-units.png`).
- **Actual:** 8 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút back, tiêu đề "Giao diện và đơn vị" căn giữa | app là bảng trượt, design là màn riêng: có thanh kéo + nút ×, thấy màn "Tùy chọn ứng dụng" mờ phía sau, tiêu đề căn trái chữ có chân | Vừa | chắc |
  | 2 | 3 lựa chọn Màu giao diện | 3 viên thuốc chữ căn giữa, mỗi cái 1 màu riêng: "Sáng" nền cam nhạt + icon mặt trời, "Tối" nền tím than chữ trắng + icon trăng, "Theo thiết bị" nền xanh bạc hà + icon bánh răng + dấu tick bên phải | 3 hàng danh sách chữ căn trái: icon trong vòng tròn tím nhạt bên trái, mũi tên "›" bên phải; "Sáng" và "Tối" cùng nền xám nhạt; hàng đang chọn nền hồng nhạt | Vừa | chắc |
  | 3 | 2 lựa chọn Đơn vị đo | 2 viên thuốc nằm NGANG cạnh nhau: "kg · cm" tô đỏ đậm chữ trắng (đang chọn), "lb · in" nền hồng nhạt chữ đỏ | 2 hàng xếp DỌC, chữ căn trái: "kg · cm" nền hồng nhạt viền đỏ san hô + dấu tick bên phải, "lb · in" nền xám nhạt chữ đen | Vừa | chắc |
  | 4 | hàng "Theo thiết bị" (đang chọn) | icon bánh răng trước chữ, dấu tick xanh ở cuối hàng | không có icon bánh răng: dấu tick nằm trong vòng tròn bên trái (thay chỗ icon), cuối hàng vẫn là mũi tên "›" | Thấp | chắc |
  | 5 | đầu màn | có minh hoạ đầu bé cười trên nền tím nhạt có hoa | không có minh hoạ | Thấp | chắc |
  | 6 | tiêu đề mục "Màu giao diện", "Đơn vị đo" | chữ có chân màu gần đen | chữ có chân màu nâu đỏ | Thấp | chắc |
  | 7 | nút "Xong" ↔ hàng "lb · in" | nút cách khối đơn vị một khoảng rộng | nút nằm sát ngay dưới hàng "lb · in" | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 8 | lớp phủ tối của màn nền | (không có bảng trượt) | lớp tối chỉ phủ từ dưới thanh trạng thái; dải thanh trạng thái vẫn sáng màu tím nhạt, tạo một vạch ngang rõ | Thấp | không chắc |

- **Ảnh:** design `img/BUG-30-design.png` · app `img/BUG-30-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-31 — Màn Trước Leap đầu tiên (`home-before-leap-1`): 5 điểm lệch design, nặng nhất ở: hàng đầu màn · dòng phải của thẻ "7 ngày tới" · 2 bên nhân vật bé

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-018
- **Bước tái hiện:**
  1. Cài đặt → `Chỉnh sửa` → bấm `Để trống và dùng ngày sinh`, đổi ngày sinh sao cho bé 3 tuần tuổi (ngày chạy 25/12/2026 thì chọn 01/12/2026) → `Lưu thay đổi`.
  2. Về tab `Tuần này`.
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/home-before-leap-1.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hàng đầu màn | không có thẻ bé, không có nút bánh răng, không có nút chuông; màn bắt đầu bằng dòng "WONDER WEEKS · TRƯỚC LEAP 1" | có ảnh bé + "Bống" + "3 tuần tuổi" + nút bánh răng + nút chuông như các trạng thái khác của Tuần này | Vừa | chắc |
  | 2 | dòng phải của thẻ "7 ngày tới" | 30/12–05/01 · Trước Leap 1 (ngày/tháng, không ghi năm dù vắt qua năm mới) | 26/12/2026–01/01/2027 · Trước Leap 1 (ghi cả năm, dòng dài gần chạm chữ "7 ngày tới") | Vừa | chắc |
  | 3 | 2 bên nhân vật bé | không có hoa trang trí lớn | thừa 2 hoa phẳng lớn: vàng cam (trái) và xanh (phải) | Thấp | chắc |
  | 4 | đoạn hướng dẫn ↔ nút "Xem Leap 1" | đoạn chữ cách nút một khoảng rõ | đoạn chữ nằm sát ngay trên nút | Thấp | chắc |
  | 5 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

  (Ảnh app của `home-before-leap-1` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-31-design.png` · app `img/BUG-31-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở WonderWeek.tsx. Đức chốt giữ: hàng đầu màn có Cài đặt khi chưa tới Leap 1.

### BUG-32 — Màn 30 trò theo 10 Leap (`play-all-leaps`): 5 điểm lệch design, nặng nhất ở: danh sách 10 Leap · dòng "Mỗi Leap có 3 trò chơi" · nền các hàng (trừ Leap 8)

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-023
- **Bước tái hiện:**
  1. Bấm tab `Chơi cùng bé`.
  2. Bấm `Xem trò chơi của cả 10 Leap`.
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/play-all-leaps.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | danh sách 10 Leap | 10 hàng thấp, chữ mô tả nét thường, mỗi hàng 1 dòng → thấy đủ Leap 1–10 trong 1 màn | hàng cao hơn nhiều, chữ mô tả đậm và to → Leap 3, 6, 8, 9 xuống 2 dòng, 1 màn chỉ thấy tới Leap 9 (hàng Leap 9 bị cắt ở mép dưới) | Vừa | chắc |
  | 2 | dòng "Mỗi Leap có 3 trò chơi" | chữ xanh lá đậm | chữ nâu | Thấp | chắc |
  | 3 | nền các hàng (trừ Leap 8) | nền cam đào rất nhạt | nền trắng | Thấp | chắc |
  | 4 | tiêu đề thanh trên "Chơi theo Leap" | chữ không chân, đậm | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 5 | nhãn "Leap 1" … "Leap 9" | chữ to, đậm | chữ nhỏ hơn chữ mô tả bên cạnh | Thấp | chắc |

- **Ảnh:** design `img/BUG-32-design.png` · app `img/BUG-32-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở SunnyPlay.tsx.

### BUG-33 — Màn Mẹ chọn lúc bắt đầu (`premium-paywall`): 11 điểm lệch design, nặng nhất ở: cả màn · dòng mua một lần dưới nút chính — chữ · dòng mua một lần — kiểu hiển thị

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-035
- **Bước tái hiện:**
  1. Bấm tab `Chơi cùng bé`.
  2. Bấm trò `Đường vòng` (Premium). KHÔNG bấm nút nào trong bảng Premium.
- **Expected (theo design):** màn giống ảnh design ở 11 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/premium-paywall.png`).
- **Actual:** 11 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút quay lại, tiêu đề “Muby Premium” căn giữa, chữ không chân | app là bảng trượt, design là màn riêng: có thanh kéo, nút × bên phải, tiêu đề “Muby Premium” căn trái chữ có chân, thấy màn nền mờ phía sau | Vừa | chắc |
  | 3 | dòng mua một lần dưới nút chính — chữ | Hoặc mua một lần · 79.000đ | Mua một lần · ‹giá› (thiếu chữ "Hoặc") | Vừa | chắc |
  | 4 | dòng mua một lần — kiểu hiển thị | liên kết chữ đỏ, không nền | nút bo tròn nền tím nhạt, chữ tím, cao bằng nút chính | Vừa | chắc |
  | 5 | nền sau hình minh hoạ | nền chuyển sắc tím nhạt có hoạ tiết hoa | nền trắng của bảng trượt, không hoạ tiết | Thấp | chắc |
  | 6 | dòng “Dùng thử 7 ngày khi mẹ sẵn sàng” | chữ đậm, to hơn | chữ thường, nhỏ hơn | Thấp | chắc |
  | 7 | icon dòng “30 trò chơi có hướng dẫn từng bước” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |
  | 8 | icon dòng “Đọc trọn bộ bài trong Thư viện” | icon quyển sách | icon ngôi sao lấp lánh | Thấp | chắc |
  | 9 | liên kết “Để sau” | chữ xám nâu, đậm vừa | chữ đỏ, đậm | Thấp | chắc |
  | 10 | liên kết “Khôi phục giao dịch” | chữ tím | chữ đỏ | Thấp | chắc |
  | 11 | 3 dòng quyền lợi | icon và chữ thụt vào, giãn dòng rộng | icon sát lề trái, dòng sát nhau hơn | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | tiêu đề lớn dưới hình minh hoạ | Thêm trò cho từng Leap | Chơi “Nhìn theo đồ chơi” | Vừa | không chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này. Thêm ở lượt 2 ngày 25/12 (cần máy thật, không phải lỗi app): trên máy ảo, bấm `Mua một lần` hoặc `Khôi phục giao dịch` thì hiện hộp đăng nhập của Apple (`Sign in to Apple Account`); đã bấm `Cancel`, app ở lại bảng Premium và vẫn là gói miễn phí.

- **Ảnh:** design `img/BUG-33-design.png` · app `img/BUG-33-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở premium.tsx. Đức chốt giữ: tiêu đề Premium theo đúng thứ mẹ vừa bấm.

### BUG-34 — Màn Trình phát mô phỏng (`tools-sound-player`): 9 điểm lệch design, nặng nhất ở: cả màn · tên âm “Tiếng shh-shh” · nút play

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-042
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Âm thanh dỗ bé`.
  3. Bấm `Tiếng shh-shh`.
- **Expected (theo design):** màn giống ảnh design ở 9 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-sound-player.png`).
- **Actual:** 9 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng: nền đêm tràn lên hết đầu màn, nút quay lại, tiêu đề “Dỗ bé” trắng căn giữa | app là bảng trượt, design là màn riêng: thanh kéo, nút ×, tiêu đề “Dỗ bé” đen căn trái chữ có chân; hình nền đêm thu thành một thẻ bo góc | Vừa | chắc |
  | 2 | tên âm “Tiếng shh-shh” | nằm dưới hình, trong phần nền sáng, chữ nâu | nằm đè trên đầu hình nền đêm, chữ trắng | Vừa | chắc |
  | 3 | nút play | vòng tròn tím đậm, tam giác trắng nét viền, nằm vắt giữa hình và phần nền sáng | vòng tròn kem, tam giác tím đậm tô đặc, nằm hẳn trong hình | Vừa | chắc |
  | 4 | dòng “Tự tắt sau 15 phút” | nằm trong phần nền sáng, dưới câu nhắc, chữ tím đậm | nằm trên hình nền đêm, ngay dưới nút play, chữ trắng | Vừa | chắc |
  | 5 | hàng âm lượng dưới câu nhắc | không có | Âm lượng  −  30%  + | Vừa | chắc |
  | 6 | 4 nút thời lượng 15 / 30 / 45 / 60 phút | nút viên thuốc; đang chọn nền tím đậm chữ trắng, chưa chọn nền tím nhạt chữ tím, chữ đậm | nút chữ nhật bo góc; đang chọn nền hồng nhạt chữ đen, chưa chọn nền xám nhạt chữ đen, chữ thường | Vừa | chắc |
  | 7 | hàng công tắc dưới 4 nút thời lượng | không có | Phát khi khóa máy / Âm thanh tiếp tục khi rời Muby (icon trăng, công tắc đang bật) | Vừa | chắc |
  | 8 | câu “Đặt máy xa bé và mở âm lượng nhỏ.” | chữ xám nâu, nằm ngay dưới tên âm | chữ nâu đỏ đậm hơn, nằm ngay dưới thẻ hình | Thấp | chắc |
  | 9 | tiêu đề phía trên 4 nút thời lượng | không có | Hẹn giờ tắt | Thấp | chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-34-design.png` · app `img/BUG-34-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở soothing.tsx, data/soothing.ts. Đức chốt giữ: chỉnh âm lượng và phát khi khóa máy.

### BUG-35 — Màn Lịch (`leap-calendar-weeks`): 5 điểm lệch design, nặng nhất ở: thẻ tóm tắt dưới lưới — dòng tiêu đề · thẻ tóm tắt dưới lưới — dòng phụ · mặt bé trong thẻ tóm tắt

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-043
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `Lịch` (đang ở `Theo tuần`).
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-calendar-weeks.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | thẻ tóm tắt dưới lưới — dòng tiêu đề | Bé ở tuần N · Leap 8 (có chữ `Bé ở`) | Tuần N · Leap 8 (thiếu chữ `Bé ở`) | Vừa | chắc |
  | 2 | thẻ tóm tắt dưới lưới — dòng phụ | Leap 9 từ khoảng 26/01 · Còn N ngày | Leap 9 bắt đầu khoảng 26/01 · Còn N ngày (`bắt đầu khoảng` thay cho `từ khoảng`) | Vừa | chắc |
  | 3 | mặt bé trong thẻ tóm tắt | mặt ngạc nhiên (miệng chữ o, một bên mày nhướn) | mặt cười | Thấp | chắc |
  | 4 | phần đầu màn (tiêu đề Leap + 3 tab) | dải nền tím có hoạ tiết hoa rải khắp, kết thúc bằng mép ngang thẳng | nền tím chuyển sắc, chỉ một hàng hoa, phần nội dung là tấm nền bo 2 góc trên | Thấp | chắc |
  | 5 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

- **Ảnh:** design `img/BUG-35-design.png` · app `img/BUG-35-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở LeapCalendar.tsx, leap.tsx.

### BUG-36 — Màn Lịch một tuần (`calendar-7-days`): 8 điểm lệch design, nặng nhất ở: dòng khoảng ngày · đoạn giải thích dưới câu tóm tắt · câu tóm tắt dưới 7 ô ngày — kiểu chữ

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-044
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm thẻ `7 ngày tới`.
- **Expected (theo design):** màn giống ảnh design ở 8 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/calendar-7-days.png`).
- **Actual:** 8 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | dòng khoảng ngày | kiểu `20 – 26 tháng 12` (ngày – ngày + chữ `tháng`) | kiểu số có gạch chéo: `25 – 31/12` (chụp 24/12); khi 7 ngày vắt sang năm sau thì hiện `26/12/2026 – 01/01/2027` (ảnh đính kèm, chụp 25/12) | Vừa | chắc |
  | 2 | đoạn giải thích dưới câu tóm tắt | Leap 8 dự kiến kết thúc ngày 28/12. Bé có thể học mỗi kỹ năng sớm hoặc muộn hơn. | Leap 8 dự kiến kết thúc ngày 28/12. Bé có thể học kỹ năng sớm hoặc muộn hơn. | Vừa | chắc |
  | 3 | câu tóm tắt dưới 7 ô ngày — kiểu chữ | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 4 | tiêu đề màn “7 ngày tới” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 5 | chữ thứ và icon trong ô ngày nền hồng | chữ thứ tím đậm (in đậm), icon tím | chữ thứ đỏ (chữ thường), icon đỏ | Thấp | chắc |
  | 6 | hình bé đầu màn | bé đứng hai tay buông, miệng cười to; có 2 bông hoa nổi (vàng bên trái, xanh bên phải) | bé đứng hai tay buông như design, miệng cười mỉm (design cười to); không có 2 bông hoa nổi vàng và xanh | Thấp | chắc |
  | 7 | nút “Xem bé đang học gì” và “Xem đủ 79 tuần” | đẩy xuống gần đáy màn, cách đoạn giải thích một khoảng rộng | nằm ngay dưới đoạn giải thích, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 8 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

- **Ảnh:** design `img/BUG-36-design.png` · app `img/BUG-36-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx.

### BUG-37 — Màn Lịch 79 tuần (`calendar-79-weeks`): 6 điểm lệch design, nặng nhất ở: câu hướng dẫn dưới lưới · câu hướng dẫn dưới lưới — màu · dòng phụ dưới tiêu đề — dấu ngăn

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-045
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm thẻ `7 ngày tới`.
  2. Bấm `Xem đủ 79 tuần`.
- **Expected (theo design):** màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/calendar-79-weeks.png`).
- **Actual:** 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | câu hướng dẫn dưới lưới | Viền tím là tuần này. Chạm một tuần để xem ngày. | Viền tím là tuần này. Chạm từng ô để xem ngày. | Vừa | chắc |
  | 2 | câu hướng dẫn dưới lưới — màu | chữ tím, đậm vừa | chữ xám nâu, thường | Thấp | chắc |
  | 3 | dòng phụ dưới tiêu đề — dấu ngăn | 2 vế ngăn bằng dấu ` / ` | 2 vế ngăn bằng dấu ` · ` | Thấp | chắc |
  | 4 | tiêu đề màn “79 tuần đầu” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 5 | hàng chú giải 3 màu | nằm trong dải nền hồng đầu màn, phía trên mép phần nội dung | nằm trong tấm nền trắng bo góc, cùng khối với lưới | Thấp | chắc |
  | 6 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

- **Ảnh:** design `img/BUG-37-design.png` · app `img/BUG-37-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở LeapCalendar.tsx, leap.tsx.

### BUG-38 — Màn Tin của bé (`news`): 16 điểm lệch design, nặng nhất ở: tiêu đề màn · mục 1 — dòng tên · mục 1 — dòng phụ

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-047
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm chuông `Tin của bé` (góc trên phải).
- **Expected (theo design):** màn giống ảnh design ở 16 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/news.png`).
- **Actual:** 16 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | tiêu đề màn | Thông báo | Tin của bé | Vừa | chắc |
  | 2 | mục 1 — dòng tên | Leap 8 của Bống | Leap 8 | Vừa | chắc |
  | 3 | mục 1 — dòng phụ | Bé đang thử nhiều cách lấy đồ | Bé thử nhiều cách để lấy đồ chơi | Vừa | chắc |
  | 4 | mục 2 — dòng tên | Trò mở hộp lấy bóng | Mở hộp lấy bóng | Vừa | chắc |
  | 5 | mục 2 — dòng phụ | 3 bước chơi cùng con | Chơi cùng bé | Vừa | chắc |
  | 6 | mục 3 — dòng tên | 7 ngày sắp tới | 7 ngày tới | Vừa | chắc |
  | 7 | mục 3 — dòng phụ | Xem lịch theo ngày và tuần | Xem lịch dự kiến | Vừa | chắc |
  | 8 | nền phần đầu màn | nền chuyển sắc tím nhạt | nền chuyển sắc hồng đào | Vừa | chắc |
  | 9 | hình minh hoạ đầu màn | bé đứng, áo liền xanh lá, mặt ngạc nhiên; 2 hoa nổi vàng (trái) và xanh (phải) | bé ngồi, áo liền cam, cầm lục lạc vàng; 2 hoa phẳng xanh (trái) và cam (phải) | Vừa | chắc |
  | 10 | mục 2 — hình bên trái | hình 3D chiếc hộp cam có quả bóng vàng | icon tam giác play tím trong vòng tròn tím nhạt | Vừa | chắc |
  | 11 | liên kết cuối màn | Về tuần này | Về Tuần này | Thấp | chắc |
  | 12 | mục 5 “Cài đặt lời nhắc” — icon | icon bánh răng | icon chuông (giống mục 4) | Thấp | chắc |
  | 13 | màu icon và vòng tròn icon của mục 1, 4, 5 | icon đỏ trên vòng tròn hồng nhạt (mục 3 tím trên tím nhạt) | cả 5 mục icon tím trên vòng tròn tím nhạt | Thấp | chắc |
  | 14 | nền thẻ của 5 mục | thẻ nền xám nhạt | thẻ nền trắng, gần như lẫn vào nền | Thấp | chắc |
  | 15 | tiêu đề màn — kiểu chữ | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 16 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

- **Ảnh:** design `img/BUG-38-design.png` · app `img/BUG-38-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-39 — Màn Nhắc trước Leap (`leap-reminder-offer`): 13 điểm lệch design, nặng nhất ở: dòng ngày dự kiến dưới câu hỏi · đoạn giải thích · nền phần đầu màn

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-048
- **Bước tái hiện:**
  1. Chưa hẹn nhắc lần nào. Ở tab `Tuần này`, bấm chuông `Tin của bé`.
  2. Bấm `Hẹn nhắc trước Leap 9`.
- **Expected (theo design):** màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-reminder-offer.png`).
- **Actual:** 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | dòng ngày dự kiến dưới câu hỏi | Dự kiến 26/01/2027 | Dự kiến từ 26/01 | Vừa | chắc |
  | 2 | đoạn giải thích | Mẹ có thể nhận lời nhắc trước 3 ngày, kèm một ví dụ để dễ nhận ra điều bé đang tập. | Muby sẽ nhắc trước 3 ngày và vào cuối mỗi Leap. Mẹ có thể tắt trong Cài đặt. | Vừa | chắc |
  | 4 | nền phần đầu màn | nền chuyển sắc tím nhạt | nền chuyển sắc hồng đào | Vừa | chắc |
  | 5 | hình minh hoạ đầu màn | bé đứng, áo liền cam, miệng cười; 2 hoa nổi vàng (trái) và xanh (phải) | bé ngồi, áo liền cam, cầm lục lạc vàng; 2 hoa phẳng xanh (trái) và cam (phải) | Vừa | chắc |
  | 6 | dòng ngày dự kiến — kiểu chữ | chữ tím, đậm | chữ nâu, thường | Thấp | chắc |
  | 7 | đoạn giải thích — căn lề | căn giữa | căn trái | Thấp | chắc |
  | 8 | thẻ ví dụ — màu | thẻ nền tím nhạt, vòng tròn icon trắng, dòng “Xem ví dụ ở Leap 9” chữ tím | thẻ nền trắng, vòng tròn icon tím nhạt, dòng “Xem ví dụ ở Leap 9” chữ xám | Thấp | chắc |
  | 9 | nút chính “Nhắc mẹ trước 3 ngày” | có icon chuông trước chữ | không có icon | Thấp | chắc |
  | 10 | tiêu đề màn “Lời nhắc Leap” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 12 | nút chính và “Để sau” | đẩy xuống gần đáy màn | nằm ngay dưới thẻ ví dụ, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 13 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 3 | thẻ ví dụ — dòng tên | Bé thử xem mẹ phản ứng ra sao | Bé thử xem việc gì được phép làm | Vừa | không chắc |
  | 11 | câu hỏi “Leap 9 bắt đầu khi nào?” | chữ nâu đen | chữ nâu đỏ | Thấp | không chắc |

  (Ảnh app của `leap-reminder-offer` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-39-design.png` · app `img/BUG-39-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-40 — Màn Các mốc dự kiến của bé (`leap-milestones`): 11 điểm lệch design, nặng nhất ở: danh sách “Sắp tới” (3 mốc) · mốc Leap 10 — dòng phụ · nút chính “Xem lịch 79 tuần”

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-051
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `Lịch`.
  3. Bấm `Theo ngày`.
  4. Bấm `Các mốc`.
- **Expected (theo design):** màn giống ảnh design ở 11 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-milestones.png`).
- **Actual:** 11 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | danh sách “Sắp tới” (3 mốc) | dòng thời gian: chấm màu bên trái (xanh / tím / tím), tên mốc, ngày màu tím căn phải (29/12 · 26/01 · 13/04), dòng phụ bên dưới; không có nền thẻ, không mũi tên | 3 thẻ bo góc có mũi tên bên phải; ngày đưa vào đầu dòng phụ (“29/12 · Chơi lại trò bé vừa học”); thẻ “Giữa hai Leap” nền xanh nhạt có icon mặt trời, 2 thẻ còn lại nền trắng không có chấm màu | Vừa | chắc |
  | 2 | mốc Leap 10 — dòng phụ | Bé nhận ra mỗi người thích một món | Bé hiểu mỗi người thích một món | Vừa | chắc |
  | 3 | nút chính “Xem lịch 79 tuần” | nền tím, có icon lịch trước chữ | nền đỏ, không có icon | Vừa | chắc |
  | 4 | thẻ Leap hiện tại — dòng “Leap 8 · Tuần 51–55” | chữ tím, đậm, to | chữ nâu đen, đậm, nhỏ hơn | Thấp | chắc |
  | 5 | thẻ Leap hiện tại — dòng “24/11 – 28/12” | chữ đậm, to, màu nâu đen | chữ thường, nhỏ, màu xám nâu | Thấp | chắc |
  | 6 | nút “7 ngày tới” cạnh tiêu đề “Sắp tới” | có icon lịch trước chữ | chỉ có chữ, nút hẹp hơn | Thấp | chắc |
  | 7 | mặt bé trong thẻ Leap hiện tại | mặt ngạc nhiên (miệng chữ o, một bên mày nhướn) | mặt cười | Thấp | chắc |
  | 8 | mũi tên trong thẻ Leap hiện tại | màu tím | màu xám nâu | Thấp | chắc |
  | 9 | phần đầu màn | dải nền tím kết thúc bằng mép ngang thẳng, thẻ Leap hiện tại cách mép một khoảng rộng | nền tím chuyển sắc, phần nội dung là tấm nền bo 2 góc trên, thẻ nằm sát mép trên tấm nền | Thấp | chắc |
  | 10 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 11 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

- **Ảnh:** design `img/BUG-40-design.png` · app `img/BUG-40-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx. Dòng 2 của bảng chưa đổi: design gọi Leap 10 bằng hai cách, app giữ một cách.

### BUG-41 — Màn Nhận ra kỹ năng (`leap-08-skills`): 13 điểm lệch design, nặng nhất ở: hình minh hoạ · câu dẫn dưới tiêu đề 'Bé đã thử cách nào?' · 3 dòng kỹ năng: hình bên trái

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-062
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm `Bé đang học gì?`.
- **Expected (theo design):** màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-08-skills.png`).
- **Actual:** 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ | bé đứng một mình, áo liền quần cam, mặt cười | bé ngồi mở hộp đỏ có quả bóng vàng | Vừa | chắc |
  | 2 | câu dẫn dưới tiêu đề 'Bé đã thử cách nào?' | Mỗi bé có nhịp riêng. Mẹ thử để ý lúc hai mẹ con chơi cùng nhau. | Mỗi bé có nhịp riêng. Chạm để lưu ngày mẹ thấy bé làm được, chạm lại để bỏ dấu. | Vừa | chắc |
  | 3 | 3 dòng kỹ năng: hình bên trái | mỗi dòng có 1 hình 3D bên trái: hộp có bóng, tháp vòng nhiều màu, quyển sách tím | không có hình; bên trái là 1 ô tròn viền xám để chạm | Vừa | chắc |
  | 4 | 3 dòng kỹ năng: ô đánh dấu | ô vuông bo góc viền đỏ nằm bên phải | ô tròn viền xám nằm bên trái; bên phải là chữ 'Chưa' màu xám | Vừa | chắc |
  | 5 | dưới nút chính | không có gì | thêm liên kết 'Về lịch Leap' màu đỏ | Vừa | chắc |
  | 6 | tiêu đề đầu màn 'Kỹ năng ở Leap 8' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 7 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 8 | nền vùng minh hoạ đầu màn | xanh mint chuyển vàng nhạt (đo trên ảnh: `#DEECDA` → `#FBF0D3`) | nhạt hơn, phần dưới ít vàng hơn (đo trên ảnh: `#E5F3E8` → `#F6F7EB`) | Thấp | chắc |
  | 9 | câu dẫn dưới tiêu đề | chữ nâu xám nhạt | chữ nâu đậm | Thấp | chắc |
  | 10 | 3 dòng kỹ năng: nền thẻ | nền màu xen kẽ: cam nhạt, xanh mint, cam nhạt | cả 3 thẻ nền trắng | Thấp | chắc |
  | 11 | 3 dòng kỹ năng: chữ | chữ đậm | chữ nét thường (nội dung 'Tự tìm cách lấy đồ trong hộp' / 'Chỉ tay để nhờ mẹ lấy đồ' / 'Làm theo khi mẹ cất đồ' giống design) | Thấp | chắc |
  | 12 | nút chính 'Chơi trò mở hộp lấy bóng' | có icon tam giác phát trước chữ | không có icon | Thấp | chắc |
  | 13 | vị trí nút chính | nút neo gần đáy màn, có khoảng trống giữa danh sách và nút | nút nằm ngay dưới danh sách, bên dưới còn trống | Thấp | chắc |

- **Ảnh:** design `img/BUG-41-design.png` · app `img/BUG-41-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở leap.tsx.

### BUG-42 — Màn Sau Leap 10 (`after-leap-10`): 9 điểm lệch design, nặng nhất ở: nền phần đầu màn · mục “Chơi cùng bé” — hình bên trái · mục “Xem lại 10 Leap” — icon

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-063
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm thẻ `7 ngày tới`.
  2. Bấm `Xem đủ 79 tuần`.
  3. Bấm `Sau tuần 79`.
- **Expected (theo design):** màn giống ảnh design ở 9 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/after-leap-10.png`).
- **Actual:** 9 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền phần đầu màn | nền chuyển sắc vàng nhạt xuống cam đào | nền chuyển sắc hồng xuống cam đào | Vừa | chắc |
  | 2 | mục “Chơi cùng bé” — hình bên trái | hình 3D chiếc hộp cam có quả bóng vàng | icon tam giác play tím trong vòng tròn tím nhạt | Vừa | chắc |
  | 3 | mục “Xem lại 10 Leap” — icon | icon quyển sách đỏ trên vòng tròn hồng nhạt | icon mặt bé (giống icon tab “Tuần này”) tím trên vòng tròn tím nhạt | Thấp | chắc |
  | 4 | mục “Cài đặt” — icon | icon hình người đỏ trên vòng tròn hồng nhạt | icon bánh răng tím trên vòng tròn tím nhạt | Thấp | chắc |
  | 5 | hoa trang trí cạnh hình bé | 2 bông hoa nổi: vàng (trái), xanh lá (phải) | không có 2 bông hoa nổi, chỉ có hoạ tiết hoa mờ | Thấp | chắc |
  | 6 | nền thẻ của 3 mục | thẻ nền xám nhạt | thẻ nền trắng, gần như lẫn vào nền | Thấp | chắc |
  | 7 | tiêu đề màn “Sau tuần 79” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 8 | khoảng cách giữa đoạn giải thích và 3 mục | cách một khoảng rộng | 3 mục nằm sát ngay dưới đoạn giải thích, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 9 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

- **Ảnh:** design `img/BUG-42-design.png` · app `img/BUG-42-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx.

### BUG-43 — Màn Tiện ích chăm bé (`tools-tab`): 7 điểm lệch design, nặng nhất ở: mục Ghi nhanh, dòng phụ · mục Ăn, chơi và ngủ, icon bên trái · vòng tròn nền icon của 6 mục

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-064
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
- **Expected (theo design):** màn giống ảnh design ở 7 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-tab.png`).
- **Actual:** 7 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | mục Ghi nhanh, dòng phụ | Cữ ăn, ngủ, tã và tâm trạng | Cữ ăn, giấc ngủ, tã và tâm trạng | Vừa | chắc |
  | 2 | mục Ăn, chơi và ngủ, icon bên trái | icon trăng lưỡi liềm | icon mặt trời | Vừa | chắc |
  | 3 | vòng tròn nền icon của 6 mục | xen kẽ: xanh mint (Âm thanh dỗ bé, Số đo của bé, Nhật ký của bé) và tím nhạt (Đếm giờ bú mẹ, Ăn chơi và ngủ, Ghi nhanh); nét icon xanh đậm / tím theo nền | cả 6 vòng đều tím nhạt, nét icon tím | Thấp | chắc |
  | 4 | mục Đếm giờ bú mẹ, icon bình sữa | bình sữa nét mảnh có 3 vạch chia bên trái | bình sữa kiểu khác (thân có 2 vạch ngang, núm nhọn) | Thấp | chắc |
  | 5 | thanh tab dưới, icon Chơi cùng bé | tam giác play nét viền (rỗng) | tam giác play tô đặc | Thấp | chắc |
  | 6 | hoa trang trí 2 bên bé (vàng bên trái, xanh bên phải) | hoa nổi 3D (vàng đậm, xanh ngọc), có chấm trắng li ti trên nền | hoa phẳng 2D (cam nhạt, xanh nhạt), nền không có chấm trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 7 | tiêu đề "Tiện ích chăm bé" | nâu đen đậm | nâu đỏ, nhạt hơn một chút | Thấp | không chắc |

- **Ảnh:** design `img/BUG-43-design.png` · app `img/BUG-43-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở AppFlow.tsx.

### BUG-44 — Màn Số đo của bé (`tools-growth`): 11 điểm lệch design, nặng nhất ở: phần đầu màn (tên bé, ngày đo, hình bé) · hình bé ở phần đầu · icon 3 thẻ Cân nặng / Chiều cao / Vòng đầu

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-065
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Số đo của bé` (đã có ít nhất 1 lần đo: 9,6 kg · 75,5 cm · 45,2 cm).
- **Expected (theo design):** màn giống ảnh design ở 11 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-growth.png`).
- **Actual:** 11 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | phần đầu màn (tên bé, ngày đo, hình bé) | tên "Bống" + dòng ngày đo căn trái, bé đứng ở bên phải | hình bé ở giữa phía trên, tên "Bống" và dòng ngày đo căn giữa bên dưới; phần đầu cao hơn nên danh sách bị đẩy xuống | Vừa | chắc |
  | 2 | hình bé ở phần đầu | bé đứng, áo liền cam (cùng nhân vật với tab Tiện ích) | bé ngồi ôm khối vuông xanh, kiểu vẽ khác (có tóc xoăn, mắt to) | Vừa | chắc |
  | 3 | icon 3 thẻ Cân nặng / Chiều cao / Vòng đầu | Cân nặng: hình cân 3D xanh · Chiều cao: thước dây 3D vàng · Vòng đầu: icon thước trong vòng hồng | cả 3 thẻ dùng cùng 1 icon biểu đồ đường màu tím | Vừa | chắc |
  | 4 | nền 3 thẻ số đo | cả 3 thẻ nền xám rất nhạt | 3 thẻ 3 màu: cam nhạt (Cân nặng), xanh nhạt (Chiều cao), tím nhạt (Vòng đầu) | Vừa | chắc |
  | 5 | thẻ Cách đọc biểu đồ | thẻ nền tím nhạt nổi bật, tách khỏi 3 thẻ trên bằng khoảng trống lớn; dòng phụ "Xem bài trong Thư viện" chữ tím | thẻ nền gần như trùng màu nền trang, nằm liền ngay dưới 3 thẻ; dòng phụ chữ xám | Vừa | chắc |
  | 6 | nút chính | nền xanh lục đậm, chữ trắng | nền đỏ mận, chữ hồng nhạt | Vừa | chắc |
  | 7 | tiêu đề "Số đo của bé" | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 8 | dòng ngày đo dưới tên bé | chữ xanh lục đậm | chữ nâu xám | Thấp | chắc |
  | 9 | thẻ Cách đọc biểu đồ, icon | icon cuốn sách trong vòng tròn trắng | icon ngôi sao lấp lánh trong vòng tròn tím | Thấp | chắc |
  | 10 | nút chính | + Thêm số đo (có icon dấu cộng trước chữ) | Thêm số đo (không có dấu cộng) | Thấp | chắc |
  | 11 | nút chính | ghim sát đáy màn, cách danh sách một khoảng trống | nằm ngay dưới thẻ Cách đọc biểu đồ, phía dưới còn trống khoảng 1/7 màn | Thấp | chắc |

- **Ảnh:** design `img/BUG-44-design.png` · app `img/BUG-44-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở growth.tsx.

### BUG-45 — Màn Ghi nhanh (`tools-quick-log`): 6 điểm lệch design, nặng nhất ở: cả màn · lưới 6 ô · hình trong 6 ô

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-066
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
- **Expected (theo design):** màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/tools-quick-log.png`).
- **Actual:** 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng phủ kín, nền chuyển sắc hồng có hoa | app là bảng trượt, design là màn riêng: bảng trắng cao khoảng 60% màn, có thanh kéo, thấy màn nền mờ phía sau, nửa dưới bảng để trống | Vừa | chắc |
  | 2 | lưới 6 ô | 2 cột × 3 hàng, ô lớn | 3 cột × 2 hàng, ô nhỏ | Vừa | chắc |
  | 3 | hình trong 6 ô | hình đồ vật 3D riêng từng ô: bình sữa, trăng sao, tã, mặt bé cười, cái cân, cuốn sách | cả 6 ô đều là mặt bé, chỉ khác biểu cảm | Vừa | chắc |
  | 4 | ô Cữ ăn, Giấc ngủ, Tã — dòng phụ dưới tên | không có dòng phụ | thêm "chọn lượng" · "chọn giờ" · "chọn loại" (3 ô hàng dưới không có dòng phụ) | Vừa | chắc |
  | 5 | tên ô / dòng phụ so với mép dưới ô | tên ô cách mép dưới ô khá rộng | chữ nằm sát mép dưới ô ("chọn lượng", "Tâm trạng"… gần chạm viền bo) | Thấp | chắc |
  | 6 | dòng "Mẹ muốn ghi gì?" | cỡ lớn, cách tiêu đề một khoảng rộng | cỡ nhỏ hơn, nằm sát ngay dưới tiêu đề | Thấp | chắc |

- **Ảnh:** design `img/BUG-45-design.png` · app `img/BUG-45-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-46 — Màn Ghi cữ ăn (`log-feed-amount`): 13 điểm lệch design, nặng nhất ở: cả màn · phần chọn giờ bú · nhãn phần chọn giờ

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-070
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Cữ ăn`.
- **Expected (theo design):** màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-feed-amount.png`).
- **Actual:** 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút back, hình bình sữa 3D trên nền cam có hoa | app là bảng trượt, design là màn riêng: bảng trắng có thanh kéo + nút ×, màn Cữ ăn mờ phía sau, không có hình minh hoạ | Vừa | chắc |
  | 2 | phần chọn giờ bú | 1 thẻ có icon lịch: "Giờ bú" / "Vừa xong · 9:41" + mũi tên › (bấm sang màn chọn giờ) | nhãn "Lúc nào?" + 4 nút: "Vừa xong" (đang chọn) · "15 phút trước" · "30 phút trước" · "Chọn giờ…" | Vừa | chắc |
  | 3 | nhãn phần chọn giờ | Giờ bú | Lúc nào? | Vừa | chắc |
  | 4 | 4 mức chọn nhanh 60 / 80 / 100 / 120 ml | 4 nút viên thuốc trên 1 hàng; mức đang chọn nền hồng, chữ đỏ | lưới 2 cột × 2 hàng, ô lớn; mức đang chọn viền đỏ + nền hồng nhạt, chữ đen | Vừa | chắc |
  | 5 | lối sang đếm giờ bú mẹ | Đếm giờ bú mẹ (link chữ đỏ, căn giữa) | Bú mẹ · đếm giờ › (ô xám trong lưới) | Vừa | chắc |
  | 6 | cạnh ô "Bú mẹ · đếm giờ ›" | không có | ô "Khác…" | Vừa | chắc |
  | 7 | câu hỏi "Bé vừa bú bao nhiêu?" | tiêu đề lớn, chữ có chân đậm, căn giữa | dòng phụ nhỏ màu xám, chữ không chân, căn trái dưới tiêu đề bảng | Thấp | chắc |
  | 8 | số lượng "120 ml" | chữ không chân, rất lớn, màu nâu cam | chữ có chân, nhỏ hơn, màu nâu đỏ sẫm | Thấp | chắc |
  | 9 | 2 nút − / + | vòng tròn nền cam nhạt, dấu nâu cam đậm | vòng tròn nền xám nhạt, dấu nâu mảnh | Thấp | chắc |
  | 10 | giá trị giờ đang chọn | Vừa xong · 9:41 (có giờ cụ thể) | Vừa xong (không hiện giờ cụ thể) | Thấp | chắc |
  | 11 | nhãn trên các mức chọn nhanh | Hoặc chọn nhanh | không có nhãn | Thấp | chắc |
  | 12 | nút chính | ✓ Lưu cữ bú (có dấu tích trước chữ) | Lưu cữ bú (không có dấu tích) | Thấp | chắc |
  | 13 | dưới nút chính | không có | link đỏ "← Quay lại"; dưới nữa bảng còn trống khoảng 1/6 màn | Thấp | chắc |

  (Ảnh app của `log-feed-amount` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-46-design.png` · app `img/BUG-46-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-47 — Màn Đang đếm giờ (`log-sleep-timer-running`): 9 điểm lệch design, nặng nhất ở: hình minh hoạ phần đầu · dòng trạng thái · giờ bắt đầu

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-074
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Giấc ngủ`.
  4. Bấm `Đếm giờ ngủ ›`.
  5. Bấm `Bắt đầu đếm giờ ngủ`.
- **Expected (theo design):** màn giống ảnh design ở 9 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-sleep-timer-running.png`).
- **Actual:** 9 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | hình minh hoạ phần đầu | trăng sao 3D trong vòng tròn trắng, nền tím nhạt có hoa | mặt bé đang ngủ trong vòng tròn, nền phẳng (màu vòng tròn không đọc được: ảnh màn này luôn có lớp phủ xám) | Vừa | chắc |
  | 2 | dòng trạng thái | Bé đang ngủ (chữ có chân, lớn, nâu đen) | Bống đang ngủ (chữ không chân, nhỏ hơn, xanh dương) | Vừa | chắc |
  | 4 | giờ bắt đầu | 1 dòng chữ "Bắt đầu lúc 9:41" | 2 ô cạnh nhau: "Bắt đầu" / "08:21 · sửa" và "Thức dậy" / "-" | Vừa | chắc |
  | 5 | nút chính "Bé đã dậy" | nền tím đậm, có icon mặt trời trước chữ, ghim đáy màn | nền đỏ, không icon, nằm giữa màn | Vừa | chắc |
  | 6 | dưới nút chính | không có | link đỏ "Huỷ giấc này" | Vừa | chắc |
  | 7 | tiêu đề màn | "Giấc ngủ" căn giữa, chữ không chân | "Giấc ngủ" căn trái sát nút back, chữ có chân | Thấp | chắc |
  | 9 | trên nút chính | không có | dòng hướng dẫn: Bấm “Bé đã dậy” để lưu giấc ngủ vào nhật ký. | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 3 | đồng hồ đếm, dạng số | 00:12:38 (giờ:phút:giây) | 00:03 (phút:giây, có chấm đỏ phía trước) | Vừa | không chắc |
  | 8 | đồng hồ đếm, màu | tím đậm | đen | Thấp | không chắc |

  (Ảnh app của `log-sleep-timer-running` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-47-design.png` · app `img/BUG-47-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở timers.tsx, logging.tsx. Đức chốt giữ: hủy giấc ngủ và sửa giờ bắt đầu.

### BUG-48 — Màn Thay tã (`log-diaper`): 10 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · dưới câu hỏi

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-076
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Tã`.
  4. Chọn `Ướt`.
- **Expected (theo design):** màn giống ảnh design ở 10 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-diaper.png`).
- **Actual:** 10 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút back, hình tã 3D trên nền xanh nhạt có hoa | app là bảng trượt, design là màn riêng: bảng trắng có thanh kéo + nút ×, tab Tiện ích mờ phía sau, không có hình minh hoạ | Vừa | chắc |
  | 2 | tiêu đề | Thay tã | Tã | Vừa | chắc |
  | 3 | dưới câu hỏi | không có phần chọn giờ | nhãn "Lúc nào?" + 4 nút "Vừa xong" (đang chọn) · "15 phút trước" · "30 phút trước" · "Chọn giờ…" | Vừa | chắc |
  | 4 | nhãn 3 lựa chọn | Tã ướt · Tã bẩn · Cả hai | Ướt · Bẩn · Cả hai | Vừa | chắc |
  | 5 | 3 lựa chọn, bố cục | 3 hàng dọc, mỗi hàng có hình tã 3D bên trái | 2 ô "Ướt" / "Bẩn" cạnh nhau + 1 ô "Cả hai" rộng hết hàng; không có hình | Vừa | chắc |
  | 6 | nút chính | nền xanh lục đậm | nền đỏ mận | Vừa | chắc |
  | 7 | câu hỏi "Tã của bé thế nào?" | tiêu đề lớn, chữ có chân, căn giữa | dòng phụ nhỏ màu xám, căn trái dưới tiêu đề bảng | Thấp | chắc |
  | 8 | dấu hiệu lựa chọn đang chọn | nền xanh nhạt + dấu tích ✓ xanh ở bên phải | viền đỏ + nền hồng nhạt, không có dấu tích | Thấp | chắc |
  | 9 | nút chính | ✓ Lưu vào nhật ký (có dấu tích) | Lưu vào nhật ký (không có dấu tích) | Thấp | chắc |
  | 10 | dưới nút chính | không có | link đỏ "← Quay lại"; nửa dưới bảng để trống | Thấp | chắc |

  (Ảnh app của `log-diaper` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-48-design.png` · app `img/BUG-48-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở logging.tsx. Đức chốt giữ: mục "Lúc nào?" khi ghi tã.

### BUG-49 — Màn Tâm trạng (`log-mood`): 10 điểm lệch design, nặng nhất ở: cả màn · câu hỏi · các mức tâm trạng

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-078
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh`.
  3. Bấm ô `Tâm trạng`.
  4. Chọn mức đầu tiên (`Vui lắm`).
- **Expected (theo design):** màn giống ảnh design ở 10 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/log-mood.png`).
- **Actual:** 10 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút back, hình mặt bé cười lớn trên nền hồng có hoa | app là bảng trượt, design là màn riêng: bảng trắng có thanh kéo + nút ×, tab Tiện ích mờ phía sau, không có hình minh hoạ lớn | Vừa | chắc |
  | 2 | câu hỏi | Bé đang thế nào? | Hôm nay bé thế nào? | Vừa | chắc |
  | 3 | các mức tâm trạng | 3 mức: Vui vẻ · Bình thường · Khó chịu | 5 mức: Vui lắm · Thoải mái · Hơi quấy · Cáu kỉnh · Khóc nhiều | Vừa | chắc |
  | 4 | các mức tâm trạng, bố cục | 3 hàng dọc: mặt bé bên trái + tên bên phải | 5 ô xếp ngang 1 hàng: mặt bé ở trên + tên ở dưới | Vừa | chắc |
  | 5 | nút chính | nền xanh lục đậm | nền đỏ mận | Vừa | chắc |
  | 6 | dưới tiêu đề "Tâm trạng" | không có | dòng phụ "Chọn biểu cảm của bé." | Thấp | chắc |
  | 7 | dấu hiệu mức đang chọn (mức đầu tiên ở cả hai) | nền xanh nhạt + dấu tích ✓ | nền hồng nhạt, không có dấu tích | Thấp | chắc |
  | 8 | nút chính | ✓ Lưu vào nhật ký (có dấu tích) | Lưu vào nhật ký (không có dấu tích) | Thấp | chắc |
  | 9 | khoảng cách giữa hàng ô tâm trạng và nút chính | cách nhau một khoảng rộng | nút chính nằm sát ngay mép dưới hàng ô, gần như chạm | Thấp | chắc |
  | 10 | dưới nút chính | không có | link đỏ "← Quay lại"; hơn nửa dưới bảng để trống | Thấp | chắc |

  (Ảnh app của `log-mood` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-49-design.png` · app `img/BUG-49-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở logging.tsx.

### BUG-50 — Màn Thêm số đo (`growth-add`): 8 điểm lệch design, nặng nhất ở: phần đầu màn · hàng Ngày đo · 3 dòng Cân nặng / Chiều cao / Vòng đầu

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-081
- **Bước tái hiện:**
  1. Bấm tab `Tiện ích`.
  2. Bấm `Số đo của bé`.
  3. Bấm `Thêm số đo`, nhập 9.6 / 75.5 / 45.2.
- **Expected (theo design):** màn giống ảnh design ở 8 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/growth-add.png`).
- **Actual:** 8 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | phần đầu màn | hình cái cân 3D trong vòng tròn trắng, nền xanh → vàng có hoa | không có hình minh hoạ; form bắt đầu ngay dưới tiêu đề | Vừa | chắc |
  | 2 | hàng Ngày đo | nhãn "Ngày đo" bên trái, nút viên thuốc xanh nhạt có icon lịch + ngày ở bên phải | nhãn "Ngày đo" ở trên, ô nhập rộng hết hàng, icon lịch ở mép phải ô | Vừa | chắc |
  | 3 | 3 dòng Cân nặng / Chiều cao / Vòng đầu | 3 thẻ: hình 3D (cân, thước dây) + tên + giá trị xanh đậm ở bên phải + mũi tên › | 3 ô nhập: nhãn ở trên, số ở bên trái ô, đơn vị (kg / cm) ở mép phải; không hình, không mũi tên | Vừa | chắc |
  | 4 | dưới ô Vòng đầu | không có | 2 nút "Ở nhà" (đang chọn) · "Phòng khám", không có nhãn nhóm | Vừa | chắc |
  | 5 | trên nút chính | không có | nhãn "Ghi chú" + ô nhập có chữ gợi ý "Không bắt buộc" | Vừa | chắc |
  | 6 | nút chính | nền xanh lục đậm (#23665C) | nền đỏ mận (#B63746) | Vừa | chắc |
  | 7 | tiêu đề "Thêm số đo" | chữ không chân | chữ có chân, đậm | Thấp | chắc |
  | 8 | nút chính | ✓ Lưu số đo (có dấu tích) | Lưu số đo (không có dấu tích) | Thấp | chắc |

  (Ảnh app của `growth-add` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-50-design.png` · app `img/BUG-50-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở growth.tsx.

### BUG-51 — Màn Chỉnh sửa hồ sơ (`profile-edit`): 12 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · thứ tự các ô

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-087
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt`.
  2. Bấm `Chỉnh sửa` cạnh tên bé.
- **Expected (theo design):** màn giống ảnh design ở 12 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/profile-edit.png`).
- **Actual:** 12 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng "Sửa hồ sơ" có nút back, đầu màn nền hồng có minh hoạ đầu bé | app là bảng trượt, design là màn riêng: bảng có thanh kéo + nút ×, thấy màn "Cài đặt" mờ phía sau, không có minh hoạ | Vừa | chắc |
  | 2 | tiêu đề | thanh trên "Sửa hồ sơ" + tiêu đề lớn "Bé sinh ngày nào?" | chỉ 1 tiêu đề "Thông tin của Bống"; không có "Sửa hồ sơ" và không có "Bé sinh ngày nào?" | Vừa | chắc |
  | 3 | thứ tự các ô | Tên bé → Ngày sinh → Ngày dự sinh → câu giải thích → Giới tính | Tên bé → Ngày sinh → Giới tính → Ngày dự sinh → câu giải thích | Vừa | chắc |
  | 4 | nhãn ô ngày dự sinh | Ngày dự sinh · không bắt buộc | Ngày dự sinh · nếu mẹ nhớ | Vừa | chắc |
  | 5 | câu giải thích ngày dự sinh | Muby tính lịch Leap từ ngày dự sinh. Để trống nếu mẹ muốn dùng ngày sinh. | Muby tính lịch Leap theo ngày dự sinh. Nếu mẹ bỏ trống, Muby tạm dùng ngày sinh. | Vừa | chắc |
  | 6 | dòng trên nút lưu | icon ổ khoá + "Hồ sơ được lưu trên điện thoại này." (chữ xanh lá) | không có dòng này | Vừa | chắc |
  | 7 | nút "Lưu thay đổi" | đỏ đậm | hồng san hô nhạt hơn hẳn, có quầng sáng cam quanh nút | Vừa | chắc |
  | 8 | 3 lựa chọn giới tính | viên thuốc bo tròn hẳn, cao, nền hồng nhạt, chữ đậm nâu | ô chữ nhật bo góc, thấp, nền xám nhạt (ô đang chọn nền hồng), chữ nét thường đen | Vừa | chắc |
  | 9 | nhãn nhóm giới tính | Giới tính · không bắt buộc | Giới tính (không bắt buộc) | Thấp | chắc |
  | 10 | 3 ô nhập | nền trắng kem, viền hồng be; ô tên có icon hình người cuối ô | nền xám nhạt, viền xám; ô tên không có icon | Thấp | chắc |
  | 11 | nhãn các ô | chữ đậm gần đen | chữ đậm màu xám | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 12 | lớp phủ tối của màn nền | (không có bảng trượt) | lớp tối chỉ phủ từ dưới thanh trạng thái; dải thanh trạng thái vẫn hồng sáng, tạo vạch ngang rõ | Thấp | không chắc |

- **Ảnh:** design `img/BUG-51-design.png` · app `img/BUG-51-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-52 — Màn Xác nhận xóa (`delete-data-confirm`): 6 điểm lệch design, nặng nhất ở: cả màn · lựa chọn giữ dữ liệu · lựa chọn xoá

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-091
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` → `Tùy chọn ứng dụng`.
  2. Bấm `Xoá toàn bộ dữ liệu`. CHỈ nhìn hộp xác nhận rồi bấm nút giữ lại.
- **Expected (theo design):** màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/delete-data-confirm.png`).
- **Actual:** 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng: thanh trên "Dữ liệu trên máy" + nút back, minh hoạ bé áo xanh ngạc nhiên, tiêu đề lớn, đoạn cảnh báo, 2 lựa chọn xếp dọc sát đáy | không có màn riêng: hộp thoại hệ thống nổi giữa màn "Tùy chọn ứng dụng" (màn nền mờ đi), không minh hoạ | Vừa | chắc |
  | 2 | lựa chọn giữ dữ liệu | "Giữ lại dữ liệu" là NÚT CHÍNH, to, nền xanh lá đậm chữ trắng — lựa chọn an toàn nổi nhất | "Thôi" là nút xám chữ đen, cùng cỡ và đứng ngang hàng với nút xoá | Vừa | chắc |
  | 3 | lựa chọn xoá | "Xóa toàn bộ dữ liệu" — link chữ đỏ, nhỏ, dưới nút chính | "Xoá hết" — nút xám chữ đỏ, cùng cỡ với "Thôi" | Vừa | chắc |
  | 4 | câu hỏi | Xóa dữ liệu của bé? | Xoá toàn bộ dữ liệu? | Vừa | chắc |
  | 5 | đoạn cảnh báo | Hồ sơ, kỹ năng đã chọn, các lần đo và nhật ký trên máy sẽ bị xóa. Mẹ sẽ không thể khôi phục chúng. | Hồ sơ bé, nhật ký, số đo, đồng hồ, lời nhắc và cột mốc trên máy này sẽ mất hẳn, không lấy lại được. Muby Premium thì vẫn còn. | Vừa | chắc |
  | 6 | chính tả chữ "xoá" | Xóa / xóa (dấu sắc trên o) | Xoá (dấu sắc trên a) | Thấp | chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-52-design.png` · app `img/BUG-52-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở me.tsx. Đức chốt giữ: câu nói rõ mọi thứ sẽ bị xóa.

### BUG-53 — Màn Quyền riêng tư (`privacy-terms`): 8 điểm lệch design, nặng nhất ở: cả màn · tiêu đề · cách trình bày các mục

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-093
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` → `Tùy chọn ứng dụng`.
  2. Bấm `Điều khoản & Quyền riêng tư`.
- **Expected (theo design):** màn giống ảnh design ở 8 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/privacy-terms.png`).
- **Actual:** 8 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng có nút back, đầu màn nền xanh nhạt có minh hoạ bé áo cam + 2 hoa | app là bảng trượt, design là màn riêng: bảng có thanh kéo + nút ×, thấy màn "Tùy chọn ứng dụng" mờ phía sau, không minh hoạ | Vừa | chắc |
  | 2 | tiêu đề | Điều khoản và dữ liệu | Điều khoản & Quyền riêng tư | Vừa | chắc |
  | 3 | cách trình bày các mục | 3 mục, mỗi mục 1 tiêu đề lớn đậm đứng riêng 1 dòng + đoạn chữ xám bên dưới, các mục cách nhau xa | 4 đoạn liền, tiêu đề mục là mấy chữ đậm mở đầu đoạn (cùng cỡ với chữ thường), các đoạn sát nhau | Vừa | chắc |
  | 4 | mục 1 (dữ liệu của bé) | Hồ sơ của bé / Thông tin bé và các lần ghi được lưu trên điện thoại này. Mẹ có thể xóa trong Cài đặt. | Dữ liệu của bé là của bạn. Nhật ký và số đo được lưu trên máy này. Mẹ vẫn xem và ghi thêm khi hết thời gian dùng thử. | Vừa | chắc |
  | 5 | đoạn thứ 2 của app | không có | Không bán dữ liệu. Muby không bán hoặc chia sẻ nhật ký của bé với bên thứ ba. | Vừa | chắc |
  | 6 | mục lịch Leap | Lịch Leap chỉ để tham khảo / Bé có thể học kỹ năng sớm hoặc muộn hơn mốc dự kiến. | Nội dung tham khảo. Lịch Leap ước tính theo The Wonder Weeks. Thời điểm học kỹ năng ở mỗi bé có thể khác nhau. Nếu lo về sức khỏe của bé, hãy hỏi bác sĩ. | Vừa | chắc |
  | 7 | mục Premium | Dùng thử Premium / Mẹ chọn lúc dùng thử. Sau 7 ngày, Muby về gói miễn phí. Giá mua một lần là 79.000đ. | Muby Premium. Mẹ chọn khi nào bắt đầu dùng thử miễn phí 7 ngày. Hết 7 ngày, Muby tự chuyển về gói miễn phí. Nếu muốn giữ Premium, mẹ trả một lần 79.000đ. Không tự gia hạn. | Vừa | chắc |
  | 8 | nút "Đã hiểu" | có dấu tick trước chữ | chỉ có chữ | Thấp | chắc |

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-53-design.png` · app `img/BUG-53-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở me.tsx. Đức chốt giữ: phần điều khoản dài hơn design.

### BUG-54 — Màn Thư viện (`library`): 13 điểm lệch design, nặng nhất ở: nền vùng đầu màn · hình minh hoạ đầu màn · khối gợi ý (nhãn + tiêu đề + nút đọc)

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-094
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt`.
  2. Bấm `Thư viện`.
- **Expected (theo design):** màn giống ảnh design ở 13 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/library.png`).
- **Actual:** 13 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nền vùng đầu màn | tím nhạt | hồng đào chuyển kem | Vừa | chắc |
  | 2 | hình minh hoạ đầu màn | quyển sách tím có dây đánh dấu xanh, đặt trong vòng tròn trắng, căn giữa | bé ngồi mở hộp đỏ có bóng vàng, không có vòng tròn, lệch về bên phải | Vừa | chắc |
  | 3 | khối gợi ý (nhãn + tiêu đề + nút đọc) | nằm trong thẻ trắng bên dưới vùng minh hoạ, căn giữa | nằm đè trên nền màu cạnh hình minh hoạ, căn trái; thẻ trắng chỉ bắt đầu sau đó | Vừa | chắc |
  | 4 | tiêu đề bài gợi ý | Bé đưa hộp rồi đòi lại | Bé đưa hộp cho mẹ rồi đòi lại | Vừa | chắc |
  | 5 | nút 'Đọc trong 1 phút' | nút bầu nền tím, chữ trắng, có icon sách | dòng chữ xanh lá 'Đọc trong 1 phút ›' (không nền, không icon) | Vừa | chắc |
  | 6 | trên danh sách bài | không có | thêm tiêu đề 'Mẹ muốn đọc gì?' + hàng lọc: 'Tất cả' (đang chọn), 'Giấc ngủ', 'Ăn uống', 'Leap', 'Gắn kết' (ô cuối bị cắt ở mép phải) | Vừa | chắc |
  | 7 | các dòng bài: nền + icon | thẻ nền xám nhạt, icon 3D màu (trăng sao, bình sữa, cái cân) | thẻ nền trắng, icon nét mảnh trong vòng tròn tím nhạt (trăng, bình sữa, trái tim) | Vừa | chắc |
  | 8 | danh sách bài: số bài | 3 bài: 'Khi bé ngáp lúc đang chơi' · 'Khi bé muốn bú thêm' · 'Cách đọc biểu đồ cân nặng' | thêm 2 bài không có ở design: 'Ôm con khi bé khóc' (Gắn kết) và 'Hát rồi vỗ tay ở Leap 4' (Leap · Premium) | Vừa | chắc |
  | 9 | bài 'Cách đọc biểu đồ cân nặng' (Lớn khôn · Premium) | là dòng thứ 3, thấy ngay không cần cuộn | không thấy trong ảnh; danh sách dài quá 1 màn, dòng thứ 4 đã bị cắt ở đáy (file chữ lúc mở bài cho thấy bài này vẫn có, nằm thứ 5 → phải cuộn mới tới) | Vừa | chắc |
  | 10 | tiêu đề đầu màn 'Thư viện' | chữ không chân, đậm vừa | chữ có chân, đậm | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |
  | 12 | nhãn 'GỢI Ý CHO LEAP 8' | chữ tím | chữ đỏ | Thấp | chắc |
  | 13 | 'Đọc về cả 10 Leap' | nút bầu nền tím nhạt, chữ tím căn giữa, không icon | thẻ ngang nền tím nhạt: icon sách bên trái, chữ đậm màu nâu căn trái, mũi tên bên phải | Thấp | chắc |

- **Ảnh:** design `img/BUG-54-design.png` · app `img/BUG-54-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở library.tsx, data/library.ts.

### BUG-55 — Màn Đọc thử (`library-article-premium-preview`): 10 điểm lệch design, nặng nhất ở: cả màn · đầu màn · đoạn đọc thử

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-098
- **Bước tái hiện:**
  1. Gói miễn phí. Bấm bánh răng `Cài đặt` → `Thư viện`.
  2. Cuộn xuống, bấm bài `Cách đọc biểu đồ cân nặng`.
- **Expected (theo design):** màn giống ảnh design ở 10 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/library-article-premium-preview.png`).
- **Actual:** 10 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng, có nút back | bảng trượt phủ lên màn Thư viện, nút × | Vừa | chắc |
  | 2 | đầu màn | hình cái cân xanh trong vòng tròn, nền tím có hoa | không có hình minh hoạ | Vừa | chắc |
  | 3 | đoạn đọc thử | Mỗi chấm là một lần mẹ cân bé. Nối các chấm lại, mẹ sẽ thấy cân nặng của con thay đổi ra sao qua từng tháng. | Một chấm trên biểu đồ ghi lại một lần đo. Đường nối nhiều lần đo mới cho mẹ thấy sức lớn của con thay đổi ra sao theo thời gian. | Vừa | chắc |
  | 4 | dòng mờ dưới đoạn đọc thử | (không có) | Ở tab Lớn khôn, chọn Cân nặng rồi xem ngày đo và đơn vị… (app không có tab nào tên 'Lớn khôn') | Vừa | chắc |
  | 5 | khối mời Premium — tiêu đề | Đọc toàn bài với Premium | Dùng thử Premium 7 ngày để đọc trọn bài. | Vừa | chắc |
  | 6 | khối mời Premium — nút chính | nút tím 'Xem cách mở toàn bài' có icon ổ khoá | nút đỏ 'Xem Premium', không icon | Vừa | chắc |
  | 7 | dưới tiêu đề bài | (không có) | nhãn 'Lớn khôn · 1 phút đọc' | Thấp | chắc |
  | 8 | nút 'Để sau' | nằm riêng dưới khối tím, căn giữa | nằm trong khối, cạnh nút chính | Thấp | chắc |
  | 9 | khối mời Premium — màu | nền tím nhạt, chữ tím | nền hồng nhạt viền đỏ, chữ đen | Thấp | chắc |
  | 10 | tiêu đề bài | 'Cách đọc biểu đồ cân nặng' căn giữa 2 dòng, đậm lớn | căn trái 1 dòng, chữ thường nhỏ hơn | Thấp | chắc |

- **Ảnh:** design `img/BUG-55-design.png` · app `img/BUG-55-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở library.tsx, data/library.ts.

### BUG-56 — Màn Đã hẹn nhắc (`leap-reminder-set`): 11 điểm lệch design, nặng nhất ở: câu xác nhận dưới “Đã hẹn ngày 23/01” · thẻ “Leap 9” — dòng phụ · nền phần đầu màn

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-099
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm chuông `Tin của bé`.
  2. Bấm `Hẹn nhắc trước Leap 9`.
  3. Bấm `Nhắc mẹ trước 3 ngày`.
- **Expected (theo design):** màn giống ảnh design ở 11 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-reminder-set.png`).
- **Actual:** 11 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | câu xác nhận dưới “Đã hẹn ngày 23/01” | Mẹ sẽ nhận lời nhắc 3 ngày trước khi Leap 9 dự kiến bắt đầu. | Muby sẽ nhắc mẹ 3 ngày trước khi Leap 9 dự kiến bắt đầu. | Vừa | chắc |
  | 2 | thẻ “Leap 9” — dòng phụ | Xem điều bé có thể đang tập | Bé thử xem việc gì được phép làm | Vừa | chắc |
  | 3 | nền phần đầu màn | nền chuyển sắc tím nhạt | nền chuyển sắc hồng đào | Vừa | chắc |
  | 4 | hình minh hoạ đầu màn | bé đứng, áo liền cam, miệng cười; 2 hoa nổi vàng (trái) và xanh (phải) | bé ngồi, áo liền cam, cầm lục lạc vàng; 2 hoa phẳng xanh (trái) và cam (phải); hình cao hơn nên phần nội dung bắt đầu thấp hơn | Vừa | chắc |
  | 5 | nút chính — chữ | Về tuần này | Về Tuần này | Thấp | chắc |
  | 6 | nút chính — icon | có icon ngôi nhà trước chữ | không có icon | Thấp | chắc |
  | 7 | dòng “Đã hẹn ngày 23/01” | chữ tím | chữ nâu đỏ đậm | Thấp | chắc |
  | 8 | thẻ “Leap 9” — màu | thẻ nền tím nhạt, vòng tròn icon trắng, dòng phụ chữ tím, mũi tên tím | thẻ nền trắng, vòng tròn icon tím nhạt, dòng phụ chữ xám, mũi tên xám | Thấp | chắc |
  | 9 | tiêu đề màn “Lời nhắc Leap” | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 10 | thẻ “Leap 9” và nút chính | thẻ cách câu xác nhận một khoảng rộng, nút chính nằm gần đáy màn | thẻ và nút xếp sát ngay dưới câu xác nhận, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 11 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  (Ảnh app của `leap-reminder-set` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-56-design.png` · app `img/BUG-56-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-58 — Màn Hôm nay (`leap-today`): 5 điểm lệch design, nặng nhất ở: nhãn "LEAP 8 · TUẦN 51–55" · thẻ "Bé đang học gì?" · mũi tên thẻ "Chơi cùng bé hôm nay"

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-014
- **Bước tái hiện:**
  1. Bấm tab `Leap` (mục `Hôm nay`).
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-today.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn "LEAP 8 · TUẦN 51–55" | TUẦN (thấy rõ dấu huyền trên chữ Ầ) | trên màn hiện `LEAP 8 · TUÂN 51–55`: chữ Ầ mất dấu huyền, chỉ còn dấu mũ | Vừa | chắc |
  | 2 | thẻ "Bé đang học gì?" | tiêu đề và dòng phụ màu xanh lá đậm, mũi tên đỏ | tiêu đề màu đen, dòng phụ màu xám, mũi tên nâu đen | Thấp | chắc |
  | 3 | mũi tên thẻ "Chơi cùng bé hôm nay" | mũi tên đỏ | mũi tên nâu đen | Thấp | chắc |
  | 4 | phần đầu màn (tiêu đề Leap + 3 tab) | dải tím nhạt có mép dưới thẳng; phần nội dung bên dưới nền kem phẳng | nền tím chuyển dần sang kem, không có mép thẳng; phần nội dung là thẻ bo tròn 2 góc trên | Thấp | chắc |
  | 5 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

- **Ảnh:** design `img/BUG-58-design.png` · app `img/BUG-58-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở LeapCalendar.tsx, leap.tsx.

### BUG-61 — Màn Trò miễn phí (`play-detail-free`): 4 điểm lệch design, nặng nhất ở: nhãn trên tên trò "LEAP 8 · MIỄN PHÍ" · tiêu đề thanh trên "Chơi cùng bé" · 2 hoa trang trí cạnh minh hoạ

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-022
- **Bước tái hiện:**
  1. Ở tab `Tuần này`, bấm thẻ `Mẹ thử hôm nay` (hoặc tab `Chơi cùng bé` → `Mở hộp lấy bóng`).
- **Expected (theo design):** màn giống ảnh design ở 4 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/play-detail-free.png`).
- **Actual:** 4 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn trên tên trò "LEAP 8 · MIỄN PHÍ" | MIỄN PHÍ (thấy rõ dấu ngã trên chữ Ễ) | trên ảnh đọc như "MIÊN PHÍ" — không thấy dấu ngã phía trên dấu mũ | Vừa | chắc |
  | 2 | tiêu đề thanh trên "Chơi cùng bé" | chữ không chân, đậm | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 3 | 2 hoa trang trí cạnh minh hoạ | hoa xanh và hoa vàng dạng nổi 3D | hoa xanh và hoa cam dạng phẳng 2D | Thấp | chắc |
  | 4 | tên trò ↔ bước 1 | bước 1 cách tên trò một khoảng rõ | bước 1 nằm sát tên trò hơn | Thấp | chắc |

- **Ảnh:** design `img/BUG-61-design.png` · app `img/BUG-61-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở SunnyPlay.tsx.

### BUG-64 — Màn Xem tuần đã chọn (`leap-week-detail`): 8 điểm lệch design, nặng nhất ở: nhãn chữ hoa “MẸ THỬ TUẦN NÀY” · tiêu đề màn “Tuần 54 · Leap 8” · câu chính “Bé có thể cần mẹ ở gần hơn”

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-050
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `Lịch`.
  3. Bấm ô `Tuần 54`.
- **Expected (theo design):** màn giống ảnh design ở 8 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-week-detail.png`).
- **Actual:** 8 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nhãn chữ hoa “MẸ THỬ TUẦN NÀY” | MẸ THỬ TUẦN NÀY (chữ Ầ có đủ dấu mũ và dấu huyền) | trên màn hiện `MẸ THỬ TUÂN NÀY`: chữ Ầ mất dấu huyền, chỉ còn dấu mũ | Vừa | chắc |
  | 2 | tiêu đề màn “Tuần 54 · Leap 8” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 3 | câu chính “Bé có thể cần mẹ ở gần hơn” | chữ không chân, đậm, màu nâu đen | chữ có chân, màu nâu đỏ | Thấp | chắc |
  | 4 | 2 bông hoa cạnh hình bé | hoa nổi 3D: vàng (trái), xanh lá (phải) | hoa phẳng: cam vàng (trái), xanh bạc hà (phải) | Thấp | chắc |
  | 5 | miệng của hình bé | miệng cười mở (tô đỏ) | miệng cười mỉm (một nét cong) | Thấp | chắc |
  | 7 | câu “Ngày dự kiến có thể sớm hoặc muộn hơn.” và 2 nút | cách đoạn gợi ý một khoảng rộng, 2 nút nằm gần đáy màn | nằm ngay dưới đoạn gợi ý, phía dưới còn khoảng trống lớn | Thấp | chắc |
  | 8 | nút quay lại | nền tròn xám nhạt | nền tròn trắng | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 6 | nền phần đầu màn | cam đào chuyển hồng (đo trên ảnh: `#FFE3CE` → `#FFE6E2`) | nhạt hơn: hồng đào nhạt chuyển kem (đo trên ảnh: `#FFE9DD` → `#FFF6E9`) | Thấp | không chắc |

- **Ảnh:** design `img/BUG-64-design.png` · app `img/BUG-64-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở LeapCalendar.tsx, leap.tsx.

### BUG-65 — Màn Hướng dẫn theo trò đã chọn (`play-detail-premium`): 3 điểm lệch design, nặng nhất ở: link dưới nút 'Chọn trò khác' · tiêu đề thanh trên 'Chơi cùng bé' · hoa trang trí cạnh hình mẹ và bé

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-024
- **Bước tái hiện:**
  1. Bật dùng thử Premium (Cài đặt → Muby Premium → `Bắt đầu 7 ngày miễn phí`).
  2. Tab `Chơi cùng bé` → bấm trò `Đường vòng`.
- **Expected (theo design):** màn giống ảnh design ở 3 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/play-detail-premium.png`).
- **Actual:** 3 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | link dưới nút 'Chọn trò khác' | Về Tuần này | Xem 30 trò theo Leap | Vừa | chắc |
  | 2 | tiêu đề thanh trên 'Chơi cùng bé' | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 3 | hoa trang trí cạnh hình mẹ và bé | hoa xanh ngọc đậm bên trái, hoa vàng bên phải | hoa xanh ngọc nhạt bên trái (cao hơn), hoa cam bên phải (cao hơn) | Thấp | chắc |

  (Ảnh app của `play-detail-premium` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-65-design.png` · app `img/BUG-65-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở SunnyPlay.tsx.

### BUG-66 — Màn Đã bắt đầu dùng thử (`premium-trial-started`): 4 điểm lệch design, nặng nhất ở: cả màn · câu ghi hạn dùng thử · dòng 'Mẹ có 7 ngày để thử'

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-036
- **Bước tái hiện:**
  1. Gói miễn phí, chưa từng dùng thử. Tab `Chơi cùng bé` → bấm trò `Đường vòng`.
  2. Bấm `Bắt đầu 7 ngày miễn phí`.
- **Expected (theo design):** màn giống ảnh design ở 4 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/premium-trial-started.png`).
- **Actual:** 4 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cả màn | màn riêng: nửa trên nền xanh bạc hà có hoa và hình bé lớn, nửa dưới thẻ kem | bảng trượt nền trắng có tiêu đề 'Muby Premium' và nút × góc phải, hình bé nhỏ, phía sau vẫn là tab Chơi cùng bé | Vừa | chắc |
  | 2 | câu ghi hạn dùng thử | Dùng đến hết ngày dd/mm/yyyy. Sau đó Muby tự về gói miễn phí. Mẹ không mất phí. (hạn tính theo ngày, không ghi giờ) | Đến hh:mm dd/mm/yyyy, Muby tự về gói miễn phí. Mẹ không mất phí. (hạn ghi cả giờ phút: 'Đến 09:14 01/01/2027') | Vừa | chắc |
  | 3 | dòng 'Mẹ có 7 ngày để thử' | chữ xanh ĐẬM, lớn | chữ xanh nét thường, nhỏ hơn | Thấp | chắc |
  | 4 | 2 nút 'Xem hướng dẫn' / 'Về Tuần này' | nằm sát đáy màn, cách đoạn chữ một khoảng trống lớn | nằm ngay dưới đoạn chữ, nửa dưới bảng để trống | Thấp | chắc |

  (Ảnh app của `premium-trial-started` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-66-design.png` · app `img/BUG-66-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở premium.tsx.

### BUG-67 — Màn Thời hạn và quyền lợi (`premium-status-trial`): 9 điểm lệch design, nặng nhất ở: cuối màn · cuối màn · câu ghi hạn dùng thử

- **Mức:** Vừa · **Trạng thái:** Fixed (Đức chốt giữ phần app có thêm, 25/12/2026) · **TC:** TC-037
- **Bước tái hiện:**
  1. App phải đang dùng thử Premium. Nếu đang ở gói miễn phí: tab `Chơi cùng bé` → bấm trò `Đường vòng` → bấm `Bắt đầu 7 ngày miễn phí`.
  2. Bấm bánh răng `Cài đặt` → bấm `Muby Premium`.
- **Expected (theo design):** màn giống ảnh design ở 9 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/premium-status-trial.png`).
- **Actual:** 9 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | cuối màn | (không có nút nào dưới 3 mục) | thừa nút đỏ lớn `Mua một lần · ‹giá›` (trên máy ảo giá hiện `$2.99`, là giá của cửa hàng thử nên không tính là lệch) | Vừa | chắc |
  | 2 | cuối màn | (không có) | thừa link 'Về Tuần này' | Vừa | chắc |
  | 3 | câu ghi hạn dùng thử | Hết ngày dd/mm/yyyy, Muby trở về gói miễn phí. Mẹ không mất phí. | Đến hh:mm dd/mm/yyyy, Muby tự về gói miễn phí. Mẹ không mất phí. ('Đến 09:14 01/01/2027') | Vừa | chắc |
  | 4 | mục Thư viện — dòng phụ | Đọc tất cả bài viết | Đọc các bài theo chủ đề | Vừa | chắc |
  | 5 | icon 3 mục quyền lợi | 3 hình 3D màu: hộp có bóng, radio xanh, quyển sách tím | 3 icon nét tím trong vòng tròn tím nhạt (tam giác phát, nốt nhạc, ngôi sao) | Vừa | chắc |
  | 6 | hình bé đầu màn | bé đứng, áo cam cài khuy, 2 hoa (vàng trái, xanh ngọc phải) | bé ngồi cầm khối xanh, 2 hoa (xanh ngọc trái, cam phải) | Vừa | chắc |
  | 7 | tiêu đề thanh trên 'Muby Premium' | chữ không chân, đậm | chữ có chân | Thấp | chắc |
  | 8 | nền đầu màn | tím chuyển hồng đào (đo trên ảnh: `#EFDCF0` → `#FDE1D6`) | tím rất nhạt chuyển kem (đo trên ảnh: `#EEE2F9` → `#F9F1F0`) | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 9 | tiêu đề 'Còn 7 ngày dùng thử' | đậm, lớn | nét thường hơn, nhỏ hơn một chút | Thấp | không chắc |

  (Ảnh app của `premium-status-trial` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ghi chú:** Cần tác giả quyết: sửa app theo design hay cập nhật design. Lượt đề xuất luồng cho rằng ở màn này app đang làm tốt hơn design (DE-XUAT.md mục DX-09). Chưa quyết thì chưa sửa các dòng về bố cục / phần tử thừa của bug này.

- **Ảnh:** design `img/BUG-67-design.png` · app `img/BUG-67-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa ở premium.tsx. Sau đó bỏ hẳn dùng thử 7 ngày khỏi bản 1.0 (25/12/2026), nên màn này chỉ còn cho mẹ đã mua.

### BUG-68 — Màn Đọc trọn bài (`library-article-premium-full`): 5 điểm lệch design, nặng nhất ở: nội dung bài · đoạn 2 của bài · cả màn

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** TC-101
- **Bước tái hiện:**
  1. App phải đang dùng thử Premium (nếu đang ở gói miễn phí: tab `Chơi cùng bé` → trò `Đường vòng` → `Bắt đầu 7 ngày miễn phí`). Bấm bánh răng `Cài đặt` → `Thư viện`.
  2. Cuộn xuống, bấm bài `Cách đọc biểu đồ cân nặng`.
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/library-article-premium-full.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nội dung bài | 2 mục có tiêu đề con: 'Xem từng lần cân' — Mỗi chấm là một lần mẹ cân bé. Chạm vào chấm để xem ngày và số cân đã lưu. · 'Nhìn lại theo thời gian' — Đường nối các chấm cho mẹ thấy số cân thay đổi qua các lần đo. Mẹ có thể mở lịch sử để kiểm tra số đã nhập. | 3 đoạn không có tiêu đề con: Một chấm trên biểu đồ ghi lại một lần đo. Đường nối nhiều lần đo mới cho mẹ thấy sức lớn của con thay đổi ra sao theo thời gian. · Ở tab Lớn khôn, chọn Cân nặng rồi xem ngày đo và đơn vị. Nếu một điểm khác xa các điểm trước, mẹ hãy kiểm tra lại ngày nhập, số lẻ và đơn vị trên cân. · Ví dụ, ở mức 50, khoảng một nửa số bé cùng tuổi và giới trong nhóm tham khảo nhẹ hơn bé. Mẹ không cần cố đưa bé về mức 50. Nếu băn khoăn về xu hướng của con, mẹ nên mang các lần đo tới bác sĩ nhi. | Vừa | chắc |
  | 2 | đoạn 2 của bài | (không nhắc tên tab nào) | nhắc 'tab Lớn khôn' trong khi app không có tab tên Lớn khôn (4 tab: Tuần này, Leap, Chơi cùng bé, Tiện ích) | Vừa | chắc |
  | 3 | cả màn | màn riêng có nút back, đầu màn có hình bé trên nền xanh có hoa | bảng trượt phủ lên màn Thư viện, tiêu đề 'Thư viện' căn trái, nút ×, không có hình | Vừa | chắc |
  | 4 | dưới tiêu đề bài | (không có) | nhãn 'Lớn khôn · 1 phút đọc' | Thấp | chắc |
  | 5 | tiêu đề bài 'Cách đọc biểu đồ cân nặng' | đậm, lớn | nét thường, nhỏ hơn | Thấp | chắc |

  (Ảnh app của `library-article-premium-full` chụp lúc dò tay ngày 2026-12-25, chưa có flow chụp lại.)

- **Ảnh:** design `img/BUG-68-design.png` · app `img/BUG-68-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở library.tsx, data/library.ts. Bài về biểu đồ cân nặng đổi chữ "chấm" thành "cột" cho khớp biểu đồ cột.

### BUG-69 — Lưu từ bảng trượt (Ghi nhanh, sửa hồ sơ) xong: lớp phủ xám của bảng còn lại trên mọi màn, tới khi mở rồi đóng 1 bảng khác

- **Mức:** Vừa · **Trạng thái:** Fixed · **TC:** —
- **Bước tái hiện:**
  1. Mở app (tab `Tuần này`), bấm tab `Tiện ích`.
  2. Bấm `Ghi nhanh` → `Tã` → `Ướt` → `Lưu vào nhật ký`.
  3. Chờ dòng báo `Đã ghi tã · Ướt` tắt, bấm tab `Tuần này`, rồi tab `Leap`.
- **Expected (theo design):** Bảng trượt đóng thì lớp phủ tối phía sau bảng tắt theo; các màn sáng bình thường như design (nguồn: `design/leap-today.png`, `design/log-diaper-saved.png`; không ảnh design nào có lớp phủ khi không có bảng đang mở).
- **Actual:** Sau khi lưu, cả app (kể cả thanh trạng thái) vẫn bị phủ 1 lớp xám tối dù không còn bảng nào mở; đổi qua 4 tab trong hơn 1 phút lớp phủ vẫn còn (ảnh `img/BUG-69-x-soat-scrim-2.png`: tab Leap). App vẫn bấm được. Lớp phủ chỉ hết khi mở 1 bảng trượt rồi bấm `Đóng` (ảnh `img/BUG-69-x-soat-scrim-4.png`: tab Tuần này sau khi mở rồi đóng `Ghi nhanh`). Cũng gặp sau khi bấm `Lưu thay đổi` ở Cài đặt → `Chỉnh sửa`. Đóng bảng bằng `Đóng` hoặc `Xong` (đổi giao diện) thì KHÔNG bị. Mới thấy trên máy ảo, chưa thử máy thật. Tìm ra khi soát lại 25/12: trước đó hiện tượng này bị ghi rải thành dòng "toàn màn tối xám / chữ xỉn" ở nhiều màn. Thêm ở lượt 2 ngày 25/12: không cần lưu cũng bị. Tiện ích → `Ghi nhanh` → `Giấc ngủ` → `Đếm giờ ngủ ›`: màn đếm giờ ngủ mở ra đã có lớp phủ xám (độ sáng trung bình ảnh 145 so với 232 lúc sạch), và vì đây là đường duy nhất tới màn này nên 3 màn giấc ngủ (`Bé bắt đầu ngủ lúc nào?`, `Bống đang ngủ`, màn sau `Bé đã dậy`) người dùng luôn thấy bị phủ xám; mở rồi đóng bảng `Ghi giấc ngủ đã qua` ngay trên màn đó cũng không hết.

- **Ảnh:** `leap-today`: design `img/BUG-69-design.png` ; app (bổ sung) `img/BUG-69-x-soat-scrim-2.png` ; app (bổ sung) `img/BUG-69-x-soat-scrim-4.png`
- **Tự kiểm sau khi sửa:** Làm lại 3 bước tái hiện, rồi làm lại với Cài đặt → `Chỉnh sửa` → `Lưu thay đổi`: sau khi bảng đóng, mọi tab sáng bình thường, thanh trạng thái không bị tối.
- **Trả lời:** Đã sửa theo design ở components/Sheet.tsx, logging.tsx, me.tsx.

### BUG-57 — Màn Mở lại kể cả khi chưa ghi (`home-in-leap`): 6 điểm lệch design, nặng nhất ở: ảnh đại diện bé (góc trái trên) · 2 hoa trang trí cạnh bé · nút chuông

- **Mức:** Thấp · **Trạng thái:** Fixed · **TC:** TC-013
- **Bước tái hiện:**
  1. Mở app: tab `Tuần này`.
- **Expected (theo design):** màn giống ảnh design ở 6 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/home-in-leap.png`).
- **Actual:** 6 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | ảnh đại diện bé (góc trái trên) | mặt bé nhắm mắt cười, có lọn tóc xoăn rõ | mặt bé mở mắt (2 chấm đen), lọn tóc gần như mất (chỉ còn 1 vệt nhỏ) | Thấp | chắc |
  | 2 | 2 hoa trang trí cạnh bé | hoa vàng và hoa xanh dạng nổi 3D bóng | hoa vàng cam và hoa xanh bạc hà dạng phẳng 2D | Thấp | chắc |
  | 3 | nút chuông | nền xám nhạt trong mờ (khác nút bánh răng nền trắng) | nền trắng đặc giống nút bánh răng | Thấp | chắc |
  | 4 | 3 thẻ "Mẹ thấy bé thế nào?" | 3 mặt bé có lọn tóc xoăn; thẻ "Bám mẹ hơn" nền vàng kem | 3 mặt bé nhạt màu hơn, lọn tóc chỉ còn vệt nhỏ; thẻ "Bám mẹ hơn" nền cam đào nhạt | Thấp | chắc |
  | 5 | thanh tab, icon "Chơi cùng bé" | tam giác chỉ có viền | tam giác tô đặc | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 6 | tiêu đề "Mẹ thấy bé thế nào?" | chữ gần đen | chữ nâu | Thấp | không chắc |

- **Ảnh:** design `img/BUG-57-design.png` · app `img/BUG-57-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở WonderWeek.tsx.

### BUG-59 — Màn Chơi cùng bé (`play-tab`): 5 điểm lệch design, nặng nhất ở: viên "Leap 8" góc phải trên · nút "Xem trò chơi của cả 10 Leap" · 3 thẻ trò chơi

- **Mức:** Thấp · **Trạng thái:** Fixed · **TC:** TC-015
- **Bước tái hiện:**
  1. Bấm tab `Chơi cùng bé`.
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/play-tab.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | viên "Leap 8" góc phải trên | có icon (hình quả táo / đồng hồ, giống icon tab Tuần này) trước chữ "Leap 8", viên rộng, nền trắng trong mờ | không có icon, viên hẹp hơn, nền trắng đặc | Thấp | chắc |
  | 2 | nút "Xem trò chơi của cả 10 Leap" | có icon tam giác (play) trước chữ | không có icon, chỉ có chữ | Thấp | chắc |
  | 3 | 3 thẻ trò chơi | nền xám nhạt | nền trắng, có bóng đổ nhẹ | Thấp | chắc |
  | 5 | thanh tab, icon "Chơi cùng bé" (đang chọn) | tam giác chỉ có viền, màu đỏ | tam giác tô đặc, màu đỏ | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 4 | tiêu đề "Chơi trò nào hôm nay?" | chữ gần đen | chữ nâu | Thấp | không chắc |

- **Ảnh:** design `img/BUG-59-design.png` · app `img/BUG-59-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở SunnyPlay.tsx.

### BUG-60 — Màn Cài đặt (`settings`): 5 điểm lệch design, nặng nhất ở: nút "Chỉnh sửa" · tiêu đề "Cài đặt" · mũi tên "›" của 4 mục

- **Mức:** Thấp · **Trạng thái:** Fixed · **TC:** TC-016
- **Bước tái hiện:**
  1. Bấm bánh răng `Cài đặt` (góc trên phải tab Tuần này).
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/settings.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | nút "Chỉnh sửa" | chữ đỏ nằm trong viên thuốc nền xám nhạt | chỉ là chữ đỏ, không có nền viên thuốc, nằm sát mép phải | Thấp | chắc |
  | 2 | tiêu đề "Cài đặt" | chữ không chân, đậm, màu gần đen | chữ có chân, đậm, màu nâu | Thấp | chắc |
  | 3 | mũi tên "›" của 4 mục | màu đỏ | màu nâu xám | Thấp | chắc |
  | 4 | ảnh đại diện bé | mặt bé nhắm mắt cười | mặt bé mở mắt (2 chấm đen) cười | Thấp | chắc |
  | 5 | link "Về Tuần này" | cách mục cuối một khoảng lớn | nằm gần ngay dưới mục cuối | Thấp | chắc |

- **Ảnh:** design `img/BUG-60-design.png` · app `img/BUG-60-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở me.tsx.

### BUG-62 — Màn 10 Leap (`leap-10-list`): 5 điểm lệch design, nặng nhất ở: mũi tên cuối các dòng Leap (trừ dòng Leap 8) · phần đầu màn (tiêu đề Leap + 3 tab) · thanh tab dưới — icon “Chơi cùng bé”

- **Mức:** Thấp · **Trạng thái:** Fixed · **TC:** TC-046
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `10 Leap`.
- **Expected (theo design):** màn giống ảnh design ở 5 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-10-list.png`).
- **Actual:** 5 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | mũi tên cuối các dòng Leap (trừ dòng Leap 8) | màu nâu đen | màu tím | Thấp | chắc |
  | 3 | phần đầu màn (tiêu đề Leap + 3 tab) | dải nền tím có hoạ tiết hoa rải khắp, kết thúc bằng mép ngang thẳng | nền tím chuyển sắc, chỉ một hàng hoa, phần nội dung là tấm nền bo 2 góc trên | Thấp | chắc |
  | 5 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

  Chưa chắc — KHÔNG bắt buộc sửa (người so không khẳng định được trên ảnh; mở ảnh design + ảnh app xem trước, thấy đúng là lệch thì mới sửa):

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 2 | nền của 9 dòng Leap thường | dòng nằm trực tiếp trên nền, không thấy thẻ | mỗi dòng có một thẻ trắng rất nhạt | Thấp | không chắc |
  | 4 | câu “Chọn một Leap để đọc về giai đoạn đó.” | chữ xám nâu nhạt | chữ nâu đậm hơn | Thấp | không chắc |

- **Ảnh:** design `img/BUG-62-design.png` · app `img/BUG-62-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở leap.tsx.

### BUG-63 — Màn Lịch theo ngày (`leap-calendar-days`): 4 điểm lệch design, nặng nhất ở: liên kết “Các mốc” · ô số ngày trong mỗi dòng · phần đầu màn (tiêu đề Leap + 3 tab)

- **Mức:** Thấp · **Trạng thái:** Fixed · **TC:** TC-049
- **Bước tái hiện:**
  1. Bấm tab `Leap`.
  2. Bấm mục `Lịch`.
  3. Bấm `Theo ngày`.
- **Expected (theo design):** màn giống ảnh design ở 4 điểm liệt kê trong bảng dưới (cột `Đúng theo design`) (nguồn: `design/leap-calendar-days.png`).
- **Actual:** 4 điểm đang khác, xem cột `App đang hiện` của bảng dưới.

  | # | Vị trí | Đúng theo design | App đang hiện | Mức | Độ chắc |
  |---|---|---|---|---|---|
  | 1 | liên kết “Các mốc” | thụt vào so với mép phải của thẻ | sát mép phải của thẻ | Thấp | chắc |
  | 2 | ô số ngày trong mỗi dòng | thụt vào rõ so với mép trái thẻ | sát mép trái thẻ hơn | Thấp | chắc |
  | 3 | phần đầu màn (tiêu đề Leap + 3 tab) | dải nền tím có hoạ tiết hoa rải khắp, kết thúc bằng mép ngang thẳng | nền tím chuyển sắc, chỉ một hàng hoa, phần nội dung là tấm nền bo 2 góc trên | Thấp | chắc |
  | 4 | thanh tab dưới — icon “Chơi cùng bé” | tam giác play nét viền | tam giác play tô đặc | Thấp | chắc |

- **Ảnh:** design `img/BUG-63-design.png` · app `img/BUG-63-app.png`
- **Tự kiểm sau khi sửa:** Làm lại bước tái hiện, đặt màn app cạnh ảnh design của bug này: mọi dòng trong bảng đều giống cột `Đúng theo design`.
- **Trả lời:** Đã sửa theo design ở LeapCalendar.tsx, leap.tsx.
