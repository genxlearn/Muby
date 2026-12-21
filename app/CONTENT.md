# Nội dung tiếng Việt của Muby · 19/12/2026

## Cách viết

Áp dụng nguyên tắc đọc lướt của [Steve Krug](https://sensible.com/dont-make-me-think/). Mẹ đọc tiêu đề là hình dung được một việc bé có thể làm. Dòng tiếp theo kể một cảnh quen thuộc. Khi mẹ chọn biểu hiện, đưa việc mẹ có thể thử lên trước lời giải thích. Nút ghi đúng việc xảy ra khi chạm.

Ví dụ ở Leap 8, quả bóng nằm trong hộp. Bé có thể mở nắp, lật hộp hoặc đưa cho mẹ. Cả ba cách đều giúp bé lấy bóng. Mẹ có thể đợi xem bé chọn cách nào.

## Đối chiếu 10 Leap

Các trang công khai của The Wonder Weeks gợi ý chủ đề cho từng Leap. Muby tự viết tình huống, trò chơi, câu nhắc và bài đọc bằng tiếng Việt. Mỗi tiêu đề chọn một ví dụ dễ quan sát. Bé có thể làm việc khác hoặc làm vào lúc khác.

| Nguồn | Ý chính | Tiêu đề trong Muby |
| --- | --- | --- |
| [Leap 1](https://thewonderweeks.com/leaps/leap-1/) | Cảm giác | Bé chú ý hơn đến giọng mẹ |
| [Leap 2](https://thewonderweeks.com/leaps/leap-2/) | Điều lặp lại | Bé nhận ra những gì lặp lại |
| [Leap 3](https://thewonderweeks.com/leaps/leap-3/) | Chuyển động liên tục | Bé nhìn theo vật đang di chuyển |
| [Leap 4](https://thewonderweeks.com/leaps/leap-4/) | Các việc nối tiếp nhau | Bé đoán được việc sắp xảy ra |
| [Leap 5](https://thewonderweeks.com/leaps/leap-5/) | Quan hệ giữa các vật | Bé nhận ra đồ ở gần hay xa |
| [Leap 6](https://thewonderweeks.com/leaps/leap-6/) | Phân nhóm | Bé nhận ra những món giống nhau |
| [Leap 7](https://thewonderweeks.com/leaps/leap-7/) | Trình tự | Bé làm hai việc theo thứ tự |
| [Leap 8](https://thewonderweeks.com/leaps/leap-8/) | Nhiều cách đạt cùng mục đích | Bé thử nhiều cách để lấy đồ chơi |
| [Leap 9](https://thewonderweeks.com/leaps/leap-9/) | Thử giới hạn | Bé thử xem việc gì được phép làm |
| [Leap 10](https://thewonderweeks.com/leaps/leap-10/) | Phân biệt mình với người khác | Bé hiểu mỗi người thích một món |

Lịch ưu tiên [ngày dự sinh](https://thewonderweeks.com/efaq/which-date-do-i-use-to-calculate-the-leaps/). Nếu mẹ bỏ trống, Muby dùng ngày sinh để ước tính. Giữ các khoảng tuần và mức dự báo hiện có của Muby. [Biểu hiện thực tế có thể lệch lịch](https://thewonderweeks.com/efaq/can-my-child-be-in-a-leap-while-the-app-indicates-something-else/). Tránh khẳng định nguyên nhân bé khóc hoặc kết luận về sức khỏe dựa trên lịch. Các kỹ năng để mẹ ghi nhận khi bắt gặp, không có hạn hoàn thành.

## Chăm sóc và dữ liệu

- Đối chiếu hướng dẫn dỗ bé và cảnh báo với NHS về [bé khóc](https://www.nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/) và [khi nào cần trợ giúp y tế](https://www.nhs.uk/baby/health/when-to-get-urgent-medical-help-for-babies-and-children-under-5/).
- Tham khảo AAP về [tư thế ngủ và chơi](https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/Back-to-Sleep-Tummy-to-Play.aspx) và [tiếng ồn](https://www.healthychildren.org/English/news/Pages/sounds-the-alarm-on-excessive-noise-and-risks-to-children.aspx), CDC về [dấu hiệu đói và no](https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html).
- [Chuẩn tăng trưởng của WHO](https://www.who.int/tools/child-growth-standards/standards) dùng để tham khảo theo tuổi và giới tính trong phạm vi dữ liệu của ứng dụng. Cữ ăn, giấc ngủ và tã lấy từ nhật ký. Nhãn, giá, quyền Premium và hướng dẫn thao tác dựa trên tính năng của Muby.

## Bảo trì

- Sửa dữ liệu gốc trong [sampleData.ts](src/data/sampleData.ts). Thứ tự ba kỹ năng trong từng Leap gắn với ngày mẹ đã đánh dấu, cần giữ nguyên khi sửa chữ.
- [Thư viện](src/data/library.ts) tra bài theo số Leap. [Lời nhắc](src/data/notifications.ts) dùng lại ví dụ và trò chơi. Kiểm tra cả thời điểm trước, trong, giữa và sau các Leap khi sửa [lịch](src/data/leapEngine.ts).
- Chạy `node scripts/test-content.cjs` và `node scripts/test-premium.cjs` trong thư mục `app`. Xem lại trên máy ảo sáng và tối, đặc biệt với tiêu đề dài và khi chưa có nhật ký.
