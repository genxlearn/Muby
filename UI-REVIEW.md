# Soi giao diện — những gì còn lại

## Muby 3.3 · 21/12/2026 · Kiểm thử trước khi đẩy Git

Đã đối chiếu bản [sáng](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=271-3681) và [tối](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=271-4236) trên iPhone 17 giả lập. Bản Metro tạm dùng hồ sơ mẫu và đặt sẵn màn để chụp 39 trạng thái ở mỗi chế độ. Trang xem cục bộ là `Muby33-iOS.html`. Nút nổi của Expo Go che chuông ở góc phải trên Tuần này. Một số tiêu đề dài có thể cần cuộn để xem đủ hàng biểu hiện.

- Đạt `./scripts/preflight.sh`, kiểm tra nội dung ở múi giờ Việt Nam và New York, các bộ thử Premium, IAP, chuyển động và `git diff --check`. Bộ thử nội dung bao gồm 79 tuần, 10 bài, 8.708 ngày dự báo, chuyển năm, ngày dự sinh và trạng thái sau Leap cuối.
- Bộ thử React tạm dùng dịch vụ mô phỏng để chạm đủ 79 ô lịch, quay về Theo ngày, chuyển sang các mốc, dự báo và sau tuần 79, mở mười bài và mười danh sách trò chơi, mở Dỗ bé, Ghi nhanh, Premium và vào 10 Leap từ Thư viện.
- Chưa thử trên máy thật, chưa kiểm tra giao dịch StoreKit thực tế hoặc phát thông báo. Chưa tạo bản TestFlight mới.

## Muby 3.2 · 21/12/2026 · TestFlight 1.0.0 (16)

Đức đã duyệt. Đã chạy lại preflight, kiểm thử nội dung, Premium, IAP, chuyển động và kiểm tra thay đổi trước khi gửi. App Store Connect xác nhận bản 16 đang kiểm thử nội bộ lúc 16:44 giờ Việt Nam.

Đối chiếu [Figma 3.2](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=241-1465) bằng ứng dụng trên iPhone 17 giả lập. Trang duyệt cục bộ `Muby32-iOS.html` có 84 trạng thái, mỗi trạng thái có ảnh sáng và tối. Dùng bản sao Metro tạm với hồ sơ mẫu và trạng thái được đặt sẵn để chụp. Ảnh không chứng minh giao dịch thật, xác thực sinh trắc học hoặc việc iOS phát thông báo đúng giờ.

- P0 gồm ba màn giới thiệu, nhập và sửa hồ sơ, chọn tháng và năm, ngày chưa đủ hoặc không hợp lệ và trạng thái thử lại. Đã tăng chiều cao phần sửa hồ sơ để nút lưu hiện trọn trên iPhone 17.
- P1 gồm Home trước, trong từng Leap, giữa hai Leap và sau tuần 79, lịch, dấu hiệu, kỹ năng, trò chơi, Dỗ bé, bài đọc và các trạng thái Premium. Khi nội dung dài hoặc đồng hồ đang chạy, mẹ có thể cần cuộn để thấy thẻ trò chơi.
- P2 gồm cài đặt, nhắc lịch, ghi nhanh có xác nhận, nhật ký, đồng hồ, biểu đồ, nhập và xem số đo. Đã sửa trường hợp nhật ký hiện tên biểu tượng và kiểm tra đổi kg/cm sang lb/in. Một số luồng dùng bảng trượt và điều khiển iOS thay cho màn minh họa trong prototype.
- Đạt `./scripts/preflight.sh`, các bộ `test-content.cjs`, `test-premium.cjs`, `test-iap.cjs`, `scripts/illustrations/test.mjs` và `git diff --check`. Bộ thử React tạm dùng bộ nhớ và StoreKit mô phỏng để kiểm tra quay lại giữ bản nháp, lỗi ghi rồi thử lại, lưu cữ bú, đổi đơn vị, đóng Premium, dùng thử, mở đúng trò và khôi phục giao dịch.
- Chưa kiểm tra iPhone thật, Face ID thật, phát âm thanh khi khóa máy thật, thông báo đến máy và thanh toán qua App Store. Chưa đo hiệu năng khởi động trên thiết bị thật.

## Lần đầu mở Muby · 21/12/2026 · chờ duyệt

- [Bốn màn chính](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=224-1375) và [đối chiếu 28 màn 2.0 cùng 8 màn 2.1](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=224-1383). Kiểm tra 83 màn hiện hành, 397 liên kết và 15 thao tác đổi trạng thái, không thấy đích sai hoặc chữ tràn khung. Figma dùng dữ liệu mẫu khi chạm trường nhập.
- iPhone 17 giả lập, bản sao Metro với lưu trữ hồ sơ giả lập. Soi cả sáng và tối cho ba màn, hồ sơ trống, đã điền, hai ngày cách nhau quá xa, lỗi lưu, lỗi đọc và đích Leap khi lưu thành công. Đã sửa nền hộp bóng và mép trên minh họa. Chưa thử trên máy thật.
- Chạy thử các hàm xử lý với React và bộ nhớ giả lập. Đã kiểm tra Bỏ qua ở cả hai bước, quay lại giữ bản nháp, nhập ngày không hợp lệ, lưu chỉ ngày sinh, lưu đủ trường và thử lại sau lỗi ghi.
- Đạt preflight, kiểm thử nội dung, Premium, mua hàng, chuyển động 3D và `git diff --check`. Chưa tạo bản phát hành mới.

## Sửa giật hình 3D · 19/12/2026 · bản 15

Trong video quay màn “Bé đang học gì?” trước khi sửa, có khung lộ bàn chân ở trên đầu Bống và khuôn mặt khác ở cạnh phải. Ảnh tĩnh sau khi phát xong không thể hiện lỗi này.

Đã cập nhật [đặc tả 3D](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=171-283). iOS nội suy giữa các mẫu thời gian kể cả khi đường cong ban đầu đã làm tròn. `Film` nay lấy phần nguyên của đồng hồ ngay trên luồng native rồi tính cả hai tọa độ từ cùng một chỉ số. Giữ thời lượng 1,44 giây, tải trễ và 36 ảnh cũ. Không thêm thư viện vào ứng dụng.

- Quay lại hai màn chào ở cả hai chế độ trên iPhone 17 giả lập. Sau khi sửa vẫn thấy cử động tay và chớp mắt, không còn bắt gặp hình bị cắt hoặc lọt từ ô bên cạnh. Đã xem 17 trạng thái sáng và tối gồm cả màn chào, các tab chính, Ghi nhanh, Premium, EASY, hồ sơ, trò chơi, thư viện, đồng hồ, thông báo và lịch.
- `node scripts/illustrations/test.mjs` kiểm tra 18 bộ hình và mô phỏng đồng hồ native lấy mẫu lệch pha ở 60, 90 và 120 Hz. Preflight, nội dung, Premium và IAP mô phỏng đều qua. Chưa đo trên iPhone thật.

## Nội dung và thao tác · 19/12/2026 · đưa vào bản 15

- [Leap 8](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=18-1195) dùng tiêu đề “Bé thử nhiều cách để lấy đồ chơi”. [Bảng 10 Leap](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=175-2778) và [tài liệu nguồn](app/CONTENT.md) dùng để đối chiếu khi sửa tiếp.
- Đã xem 39 trạng thái ở cả chế độ sáng và tối trên máy ảo iPhone 17, gồm các mốc trước và sau Leap, lịch, nhật ký, Lớn khôn, Sunny Play, Dỗ bé, Thư viện, Premium, hồ sơ và các bước đầu. Dữ liệu mẫu và điều khiển chuyển màn chỉ nằm trong bản sao kiểm thử.
- Đã sửa bảng hướng dẫn để mở phía trên thanh điều hướng, thử mở và đóng, kiểm tra hai tình huống khác nhau. Đã chỉnh khoảng đệm và chụp lại nút “Xem Premium” ở phần đọc thử. Nút nằm trên một dòng ở cả hai chế độ.
- Preflight, test-content, test-premium, test-iap và bộ thử minh họa đều qua. Kiểm tra lịch ở múi giờ Việt Nam và Los Angeles. Các bài thử dùng mô phỏng cho mua hàng và thông báo. Chưa thử trên iPhone thật hoặc quan sát các mẹ dùng bản mới.
- Bản 14 thuộc phiên trước, chưa có các thay đổi nội dung này.

<a id="motion-1812"></a>
## Bình luận Figma và minh họa 3D · 18/12/2026 · đã gửi TestFlight 1.0.0 (14)

Đã đối chiếu Figma trước khi sửa code, kiểm tra sáng và tối rồi đóng 4/4 bình luận. Lần đọc lại sau khi thêm minh họa không còn bình luận mở.

| Thiết kế | Kết quả |
|---|---|
| [Hôm nay](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=39-2152) | Thanh tiến độ có vạch ngày, điểm hiện tại và phần trăm theo ngày thực tế. Kiểm tra bóng của thẻ thống kê ở cuối trang. |
| [Leap](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=18-1195) | Các thẻ liên quan cách nhau 12 pt, các nhóm cách nhau 28 pt. |
| [Thanh điều hướng](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=36-346) | Ba tab luôn hiện tên. Khoảng trống cuối trang tính theo thanh nổi và vùng an toàn của máy để nội dung cuối cuộn lên trên thanh. |
| [Bống và hoa](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=171-283) | 7 tư thế, 7 biểu cảm, 4 màu hoa. Giữ ảnh tĩnh khi bật Giảm chuyển động, khi Bống khóc hoặc đồng hồ ngủ đang chạy. Dừng khi app vào nền. Màn khởi động và hình nhỏ vẫn dùng SVG. |

Đã thử trên iPhone 17 giả lập iOS 27.2 với hồ sơ mẫu, gồm cả màn chào, Hôm nay, Leap, Lớn khôn, Sunny Play, Thư viện, Mama, thông báo, EASY và đồng hồ. Đã kiểm tra ảnh sau khi phát xong và khi buộc bật Giảm chuyển động.

Đo 5 cặp trên bản phát triển, từ lúc JavaScript bắt đầu đến sự kiện bố cục đầu tiên. SVG mất 422, 427, 412, 444, 421 ms (trung vị 422 ms). Bản 3D mất 531, 545, 429, 430, 418 ms (trung vị 430 ms). Hai cặp đầu chạy cùng lúc với preflight. Yêu cầu ảnh chuyển động đầu tiên trễ hơn bố cục 580–655 ms. Tài nguyên tăng 3.705.299 byte, mã Hermes tăng 19.355 byte. Mẫu nhỏ và chưa đo toàn bộ thời gian mở nguội trên iPhone thật.

<a id="premium-1612"></a>
## Ba quyền lợi Premium · 16/12/2026 · chờ duyệt

Đã cập nhật Figma trước khi sửa giao diện. Không còn bình luận mở lúc kiểm tra. Phần này thay thế nhận xét cũ về ba quyền lợi bên dưới.

| Luồng và Figma | Kết quả |
|---|---|
| Ghi nhanh → Dỗ bé · [B5](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=16-1037) | Hiện shh-shh và ba âm có khóa, điều chỉnh âm lượng, hẹn 15/30/45/60 phút và công tắc chạy nền. Bản cài cũ báo rõ khi thiếu bộ phát. |
| Ghi nhanh → Sunny Play · [C5](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=137-2707) · [C6](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=137-2768) | Mẫu Leap 8 có ba trò. Bản miễn phí có nút mở khóa. Bản Premium hiện đủ ba bước và nút thu gọn của trò Hộp bí mật. |
| Lớn khôn → Thư viện · [D3](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=21-1828) · [D4](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=21-1934) | Bài nổi bật Leap 8 là “Khi con đã có kế hoạch riêng”. Bài “Chơi với bé ở Leap 4” trong danh sách có bản xem trước và bản đầy đủ cùng nội dung. |
| Mama · [E1](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=22-1815) · [E2](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=22-2016) | Đồng bộ quyền lợi trong Figma. Màn mở khóa ghi rõ nhịp tim mô phỏng, hướng dẫn từng bước và Thư viện đầy đủ. |

Đã xem 20 ảnh iPhone 17, iOS 27.2. Mỗi chế độ sáng và tối có 10 trạng thái gồm Ghi nhanh, Dỗ bé, lỗi thiếu bộ phát, hai trạng thái Sunny Play, danh sách bài, bài nổi bật, bài khóa, toàn bài và màn mua. Bản sao kiểm thử tạm đặt sẵn các trạng thái và quyền trong bộ nhớ. Ảnh xác nhận cách hiển thị. Chưa thử giao dịch Sandbox hoặc phát âm thanh trên thiết bị. Bộ kiểm thử mô phỏng xác nhận logic điều khiển, hẹn tắt, chạy nền, xử lý lỗi và phân quyền.

Đã tham khảo [AAP về âm lượng và thời gian nghe](https://publications.aap.org/pediatrics/article/152/5/e2023063752/194468/), [AAP về giấc ngủ](https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/a-parents-guide-to-safe-sleep.aspx) và [chơi khi bé thức](https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/Back-to-Sleep-Tummy-to-Play.aspx), [CDC về dấu hiệu đói và no](https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html) và [WHO về theo dõi tăng trưởng](https://www.who.int/publications/m/item/10-steps-to-successful-growth-assessment-and-counselling).

<a id="kiem-tra-1612"></a>
## Kiểm tra ngày 16/12/2026 · HEAD `1b9cc50` và thay đổi local

Đã xem 11/12 màn trong mục D ở cả sáng và tối trên iPhone 17, iOS 27.2, với hồ sơ mẫu đang ở ngày 32/35 của Leap 8. Bản đã cài dùng Metro từ bản Desktop. Thư mục `src/screens` khớp với workspace khi đối chiếu. Chưa thử IAP mới trên thiết bị. Đã kiểm tra cấu trúc frame sáng trong [Figma](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/?node-id=2-162). Chưa có trang frame tối riêng trong danh sách trang. Các mục A–E phía dưới là hồ sơ cũ.

### Cần chốt trước khi bán Premium

| Quyền lợi | Kết quả kiểm tra |
|---|---|
| 3 âm thanh dỗ bé | E2 trong app nêu mưa, suối và nhịp tim mẹ. B5 thực tế có shh-shh, mưa và suối. Trong `screens/sheets.tsx` nút phát, hẹn giờ và chạy nền chỉ đổi state, thanh âm lượng tĩnh. Không có bộ phát. Danh sách ở `data/sampleData.ts` chỉ đánh dấu hai âm thanh Premium. |
| Sunny Play từng bước | Ghi nhanh → Sunny Play chỉ chuyển tab Leap. `SunnyPlaySection` có trong `screens/shared.tsx` nhưng không được gắn vào màn nào. |
| Thư viện đầy đủ | D3 ghi “Nổi bật · Leap 8” trên bài về Leap 4. Mở bài “Giấc ngủ tuần 15 thay đổi thế nào” lại thấy nội dung bé bám mẹ. Trong `screens/growth.tsx`, `FEATURED` cố định ở Leap 4 và D4 dùng chung thân bài cho mọi tiêu đề, kể cả sau khi mở khóa. |

Đề nghị hoàn thiện các quyền lợi trên hoặc thu hẹp nội dung chào bán trong Figma, thẻ Mama, paywall và mô tả IAP trước khi nộp. Chưa thay đổi thiết kế.

### Kết quả theo đường vào

| Màn | Sáng và tối |
|---|---|
| C4 v2 · Chi tiết Leap | Hôm nay → Xem chi tiết. Dòng “Kéo dài” hiện cả “Khoảng 5 tuần” và “~3 ngày”. Số thứ hai là thời gian còn lại, thiếu chữ “còn”. |
| C2 · Lịch | Leap → Lịch. Đã xem lưới Theo tuần 1–77, khác phạm vi 1–30 của frame mẫu. |
| C3 · Hành trình | Leap → Hành trình. Hiện 7 leap đã qua và đang ở Leap 8. Chữ tuần trên thẻ khá mờ trong chế độ tối. |
| D2 · Thêm lần đo | Lớn khôn → cuộn xuống → + Thêm lần đo. Thấy ba chỉ số, ngày, nơi đo và nút lưu. Không lưu dữ liệu thử. |
| B8 · Nhật ký | “Đang thức” và “Tất cả biểu đồ” cùng mở Nhật ký. “Xem tất cả” của Các lần đo cũng trỏ vào Nhật ký theo mã nguồn. Dữ liệu mẫu dùng tên icon `bottle`, `moon`, `diaper` nên `ListRow` in chữ bị cắt. Ghi nhanh và timer hiện lưu emoji. Cần dùng đúng định dạng khi tạo dữ liệu chụp ảnh. |
| D3 · Thư viện | Lớn khôn → cuộn xuống → Thư viện cho mama. Xem lỗi nội dung ở trên. |
| B7 · Thông báo | Chuông → trạng thái trống “Hết rồi”. Chưa kiểm tra thông báo iOS đến thật. |
| B6 · EASY | **Chưa xem được.** Có route trong `AppFlow.tsx`, nhưng chỉ `EasyEducationCard` gọi `go('easy')` và không có màn nào dùng thẻ này. |
| B9 · Đồng hồ bú | Ghi nhanh → Cữ ăn → Bú mẹ · đếm giờ. Đã xem trạng thái chờ, hai bên đều 00:00. |
| B10 · Đồng hồ ngủ | Ghi nhanh → Giấc ngủ → Đếm giờ ngủ. Chỉ xem trạng thái chờ. Dòng mô tả nói dùng giờ ngủ để dự báo leap, trong khi `computeBabyState` chỉ nhận ngày sinh, dự sinh và thời điểm hiện tại. |
| B5 · Dỗ bé | Ghi nhanh → Dỗ bé. Có các thẻ cuộn ngang, bốn lựa chọn hẹn giờ và công tắc chạy nền. Xem giới hạn ở trên. |
| E2 · Paywall | Mama → Mở khóa trọn đời. Thấy giá 79.000đ, Khôi phục giao dịch và Để sau ở cả hai chế độ. Giá có thể là giá dự phòng. Không thực hiện giao dịch. |

**Mama** chỉ cho bật hoặc tắt giao diện tối sau khi rời “Tự động theo máy” (`screens/me.tsx`). Đã khôi phục riêng `muby.themePref` về `auto` trên máy ảo và xác nhận nhãn sau khi mở lại. Các đề xuất B1–B7 vẫn chưa duyệt.

## Hồ sơ trước lần kiểm tra này

Cập nhật: 16/12/2026 · HEAD `05302de` · soi trên iPhone 17 simulator, iOS 27.2

Bé dùng để soi: sinh `2025-11-26` (12 tháng 20 ngày, Leap 8, ngày 32/35), 3 bản ghi, 1 lần đo
9,4kg. Đây là độ tuổi làm màn hình đầy nhất.

---

## A. Đã sửa

Commit `05302de`.

### A1. Vệt ngang dưới thanh status bar

Đức phát hiện từ ảnh TestFlight: thanh status bar có nền riêng thay vì nền của màn hình.

Nguyên nhân: `Glow()` trong `app/src/screens/Today.tsx` đặt ở `top: 0` của **nội dung**, mà
nội dung nằm trong `SafeAreaView edges={['top']}` nên bắt đầu dưới status bar. Dải sau đồng hồ
trơ `colors.bgCanvas`.

Đo dọc cột x=360, chế độ tối:

```
y=108  rgb=(20, 20, 20)     <- bgCanvas trần
y=115  rgb=(35, 29, 23)     <- glow bắt đầu
```

Nhảy +15/+9/+3 trong 7 pixel: một đường kẻ ngang. Chế độ sáng rõ hơn, kem trên hồng đào.

Sửa: gradient bắt đầu từ `-insets.top`, cao `280 + insets.top`. Đo lại cùng cột: mỗi bước lệch
0 đến 2 đơn vị, liền mạch từ y=5 xuống y=300.

### A2. Chữ lọt xuống dưới thanh nav

`app/src/components/nav.tsx`: lớp mờ dưới nav kết thúc ở `colors.bgCanvas + 'E6'`, tức 90%.
Dòng chữ trượt xuống dưới thanh pill vẫn đọc được ở một phần mười cường độ, và ở chế độ sáng
thì gần như đọc bình thường. Trên màn Leap có hai dòng tư vấn nằm hẳn dưới thanh tab.

Sửa: điểm cuối thành `FF`.

### A3. Thanh tiến trình onboarding

`app/src/screens/onboarding.tsx` màn cuối tô 1 trong 2 đoạn, trong khi lưu xong là vào thẳng
app. Sửa: tô cả hai.

### A4. Import chết

`app/src/screens/growth.tsx` import `TabHeader` mà không dùng.

---

## B. Tìm thấy nhưng chưa sửa, vì là quyết định thiết kế

Theo quy trình thì sửa trên Figma trước. Để Đức chốt.

### B1. Sheet Ghi nhanh thừa chỗ

`app/src/screens/sheets.tsx:148` cố định `height="72%"`.

- Bước chọn mục: 6 ô kết thúc ở ~40% chiều cao sheet, thừa gần 580px trắng.
- Bước chọn lượng: nội dung kết thúc sớm, thừa ~290px.

Đề nghị: cho sheet co theo nội dung, hoặc hạ xuống ~52% cho bước đầu.

### B2. Chỉ vào được Mama từ tab Hôm nay

`MamaAvatarButton` chỉ có ở `Today.tsx:91`. `leap.tsx` và `growth.tsx` tự dựng header riêng
không có avatar, và comment trong `growth.tsx` ghi rõ đây là chủ ý theo frame D1.

Nhưng tab Cộng đồng vừa bị gỡ, nên giờ còn 3 tab và **2 trong 3 không có đường nào vào Cài
đặt, Premium, hay Xoá dữ liệu**. Mẹ phải quay về Hôm nay trước.

Đề nghị: hỏi Đức xem frame D1 có còn đúng sau khi bớt tab không.

### B3. Nhãn "Hôm nay" trên thanh tiến trình leap

`app/src/screens/Today.tsx:290`. Nhãn nằm cố định giữa thanh, còn mốc đánh dấu chạy theo ngày.
Ở ngày 32/35 mốc ở 92% mà chữ "Hôm nay" vẫn ở giữa, đọc như hai thứ không liên quan.

Đề nghị: cho nhãn chạy theo mốc, hoặc đổi thành nhãn trung lập.

### B4. Chip "Lúc nào?" rơi hàng

`app/src/screens/sheets.tsx:181`. Bốn chip "Vừa xong / 15 phút trước / 30 phút trước /
Chọn giờ..." không vừa một hàng, chip thứ tư rơi xuống một mình.

### B5. Ba trong sáu ô Ghi nhanh không có dòng phụ

`app/src/screens/sheets.tsx:26-33`. "Cữ ăn / Giấc ngủ / Tã" có `sub`, còn "Cảm xúc / Dỗ bé /
Sunny Play" để rỗng. Ô vẫn vuông đều nhau (`aspectRatio: 1`) nhưng chữ bên trong so le.

### B6. "Đánh giá ứng dụng" chỉ hiện toast

`app/src/screens/me.tsx:427` hiện "Cảm ơn mama! Chờ chút để mở App Store nhé 💛" rồi thôi.
Một nút không làm gì. Nên dùng `expo-store-review`, hoặc gỡ khỏi v1.

### B7. Tương phản màu trượt WCAG AA

Tính lại từ `app/src/theme/tokens.ts`:

| Cặp màu | Tỉ lệ | |
|---|---|---|
| chữ trắng trên nút coral `#F2646C` | 3,08:1 | trượt |
| `textMuted #A3A3A3` trên nền trắng | 2,52:1 | trượt |
| `textBrand #E5565D` trên nền trắng | 3,61:1 | trượt |
| `textSuccess #099D78` trên nền trắng | 3,44:1 | trượt |
| chữ `#222222` trên nút coral | 5,16:1 | đạt |

Cách rẻ nhất là đổi chữ trên nút coral sang `#222222`. Nhưng đổi màu phải lên Figma trước.

---

## C. Báo động nhầm, đã kiểm xong, đừng kiểm lại

### C1. "MẸ HIỂU BÉ" trông như mất dấu hỏi

Ảnh chụp simulator hiện "MẸ HIÊU BÉ". Đã quét pixel: có mực ở hàng dấu, đúng vị trí trên chữ
Ể (x=363..370, ngay trên thân chữ x=361..371). Đã đọc thẳng bảng cmap của file font: cả
`Inter_700Bold.ttf` lẫn `Fraunces_600SemiBold.ttf` đều có `U+1EC2 Ể`, `U+1EC3 ể`, `U+1EC1 ề`,
`U+1EB9 ẹ`, `U+1EEF ữ`, `U+1EAD ậ`, `U+0110 Đ`.

Ảnh simulator bị thu nhỏ còn ~60% nên nuốt nét dấu. **Không phải lỗi font.**

### C2. Thẻ thứ ba ở "Hôm nay đến giờ" bị cắt ở mép phải

Đúng ý đồ. Comment ở `Today.tsx:397` ghi rõ frame Figma cũng cắt như vậy và hàng này cuộn ngang.

---

## D. Chưa soi lần nào

| Màn | Vào bằng |
|---|---|
| Leap detail | Leap → "Xem chi tiết" |
| Leap subtab Lịch | Leap → chip "Lịch" |
| Leap subtab Hành trình | Leap → chip "Hành trình" |
| Thêm số đo | Lớn khôn → thẻ Cân nặng |
| Lịch sử | Hôm nay → "Xem tất cả" |
| Thư viện | Lớn khôn → "Tất cả biểu đồ" hoặc thẻ thư viện |
| Thông báo | Hôm nay → chuông |
| EASY | Hôm nay → thẻ "Đang thức" |
| Đồng hồ bú | Ghi nhanh → Cữ ăn → "Bú mẹ · đếm giờ" |
| Đồng hồ ngủ | Ghi nhanh → Giấc ngủ |
| Sheet Dỗ bé | Ghi nhanh → Dỗ bé |
| Paywall | Mama → "Mở khóa trọn đời" |

Chế độ tối mới soi Hôm nay, Leap, Lớn khôn. Mama, onboarding và các sheet mới soi chế độ sáng.

---

## E. Cách soi

```bash
cd app
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios --device <udid>
```

Đổi sáng/tối bằng `set_appearance` của công cụ simulator, hoặc Settings → Developer →
Dark Appearance trong máy ảo.

Đo màu để bắt những chỗ lệch nền mà mắt khó thấy: giải mã PNG ảnh chụp rồi đọc pixel theo cột.
Cách này tìm ra A1, và loại được C1. Máy này **không có PIL**, nên tự giải nén PNG bằng
`zlib` và bỏ filter từng hàng.
