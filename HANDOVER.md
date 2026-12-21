# Muby — Hồ sơ bàn giao

## Muby 3.3 · 21/12/2026 · Bản trên Git

Đức đã duyệt [Figma 3.3](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=271-3681) để triển khai, kiểm thử và đẩy Git. Mốc mã 3.2 trước khi sửa là `ba21d36`. TestFlight gần nhất vẫn là 1.0.0 (16). Chưa build hay submit 3.3.

- Bốn tab là Tuần này, Leap, Chơi cùng bé và Tiện ích. Ảnh bé và bánh răng đều mở Cài đặt. Muby Premium nằm ngay dưới hồ sơ, trước Tin của bé, Thư viện và Tùy chọn ứng dụng.
- Leap có Hôm nay, Lịch và 10 Leap. Xem `app/src/screens/LeapCalendar.tsx` và `app/src/data/leapCalendar.ts`. Lịch dùng ngày dự sinh nếu có. Trong lịch, tuần 5 bao gồm ngày 32 đến 38 để khớp các ranh giới nửa tuần của bộ tính Leap. Tuổi hiển thị ở đầu trang vẫn tính từ ngày sinh.
- Tuần này hiển thị bảy ngày từ ngày mai. Lịch theo ngày bắt đầu từ hôm nay. Màu lịch thể hiện ước tính, không bảo đảm bé sẽ quấy. Mười bài trong `app/src/data/leapGuide.ts` đọc được ngoại tuyến, mở từ 10 Leap và Thư viện.
- Tab Tiện ích gồm Dỗ bé, đếm giờ bú, EASY, số đo, ghi nhanh và nhật ký. Đếm giờ ngủ nằm trong Ghi nhanh → Giấc ngủ. Xem phạm vi kiểm thử trong [UI-REVIEW.md](UI-REVIEW.md).

## Điểm tiếp tục mới nhất · 21/12/2026 · TestFlight 1.0.0 (16)

Đức đã duyệt đưa P0, P1 và P2 theo [Figma 3.2](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=241-1465) lên TestFlight. Lúc 16:44 giờ Việt Nam, [App Store Connect](https://appstoreconnect.apple.com/apps/6844614621/testflight/ios) xác nhận bản 16 hợp lệ (`VALID`) và đang kiểm thử nội bộ (`IN_BETA_TESTING`). Chưa gửi xét duyệt beta ngoài hoặc App Store Review.

[EAS Build 16](https://expo.dev/accounts/genx-studios-team/projects/muby/builds/d0ee3ae2-a78a-4727-96ca-a3cbd586ea8b) và [EAS Submit](https://expo.dev/accounts/genx-studios-team/projects/muby/submissions/c7e16dea-9607-4767-80df-7b4a9eb15582) đã hoàn tất. Nguồn là workspace `Muby-review`, HEAD `1b9cc50` cùng các thay đổi chưa commit. Không commit hoặc push.

- Lần mở đầu có ba màn giới thiệu, hồ sơ chỉ cần ngày sinh. Lưu xong vào Tuần này. Lịch ưu tiên ngày dự sinh khi có. Người đã có hồ sơ vào thẳng Tuần này.
- Ba tab là Tuần này, Lịch Leap và Chơi cùng bé. Xem `app/src/AppFlow.tsx`, `screens/WonderWeek.tsx`, `screens/SunnyPlay.tsx` và `components/Wonder.tsx`. Màn Today cũ không còn là điểm vào. Nhật ký, số đo, EASY, dỗ bé và đồng hồ nằm trong Hồ sơ → Tiện ích chăm bé.
- Dùng thử bắt đầu khi mẹ bấm xác nhận, giữ nguyên ngày đã kích hoạt và quyền đã mua. Trò đầu của Leap hiện tại và trò Mở hộp lấy bóng ở Leap 8 được chơi miễn phí. Giữ ngoại lệ âm thanh miễn phí khi mức độ khó chịu từ 4 trở lên. Đổi đơn vị chỉ ảnh hưởng nhập và hiển thị. Dữ liệu lưu theo kg và cm.
- Xem [UI-REVIEW.md](UI-REVIEW.md) để biết phạm vi kiểm thử. Tiếp theo kiểm tra trên iPhone thật với bản 16.

## Phiên trước · 21/12/2026 · Giới thiệu và hồ sơ

Đã cập nhật [luồng mở app trên Figma](https://www.figma.com/proto/MJWQvXPYVgGdwpZ2KlzuHw/Muby?page-id=208%3A768&node-id=215-602&starting-point-node-id=215%3A602) trước khi sửa code. Xem [bảng đối chiếu 2.0 và 2.1](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=224-1383). Thiết kế mới ưu tiên hiểu Leap và cách chơi. Nhật ký nằm trong Hồ sơ → Tiện ích chăm bé. Giữ quyết định dừng OTP giả, đồng bộ gia đình và Cộng đồng.

Trong app, `src/screens/onboarding.tsx` có ba màn giới thiệu và hồ sơ trên máy. Chỉ cần ngày sinh. Lưu thành công mở tab Leap. Nếu đọc hồ sơ lỗi, `App.tsx` cho tải lại trước khi tạo hồ sơ mới. Máy đã có hồ sơ vẫn mở như cũ. Hai ảnh tĩnh lấy từ thiết kế nằm trong `app/assets/onboarding/`.

Đã thử trên iPhone 17 giả lập, xem [UI-REVIEW.md](UI-REVIEW.md). Đợt này đưa luồng mở app vào code. Cấu trúc ba tab và cách nhóm tiện ích mới vẫn trên Figma. Khi chuyển phần điều hướng, giữ lối vào hồ sơ, biểu đồ, lịch sử và đồng hồ đang chạy. Chưa build hay submit. Giữ toàn bộ thay đổi chưa commit.

## Bản trước · 19/12/2026 · TestFlight 1.0.0 (15)

Lúc 10:48 giờ Việt Nam, [App Store Connect](https://appstoreconnect.apple.com/apps/6844614621/testflight/ios) xác nhận bản 15 hợp lệ (`VALID`) và đang thử nội bộ (`IN_BETA_TESTING`). Đã hoàn tất [EAS Build](https://expo.dev/accounts/genx-studios-team/projects/muby/builds/54e65424-2c0f-4ae1-a05f-f817d3a97459) và [EAS Submit](https://expo.dev/accounts/genx-studios-team/projects/muby/submissions/e6c15309-85c2-45b5-a3b5-12ec4f4f7aa3). Chưa nộp beta ngoài hoặc App Store Review.

Đức duyệt gửi sau khi kiểm tra lỗi giật hình. Bản này gồm nội dung tiếng Việt mới và bản sửa bộ phát 3D dùng chung cho Bống và hoa. Nguồn là workspace `Muby-review`, HEAD `1b9cc50` kèm các thay đổi chưa commit. Không commit hoặc push.

Đã tái hiện lỗi, quay lại chuyển động, kiểm tra sáng và tối trên máy ảo. Xem [UI-REVIEW.md](UI-REVIEW.md). Nên thử trên iPhone thật qua TestFlight, ưu tiên lúc Bống vẫy tay, khi vào tab Leap và lúc bật Giảm chuyển động. Các bước kiểm tra âm thanh và StoreKit trên máy thật vẫn còn.

## Phiên nội dung · 19/12/2026 · đã có trong bản 15

Đã cập nhật [Figma Leap 8](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=18-1195) và [bảng 10 Leap](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=175-2778) trước khi sửa giao diện. [Nguồn và cách viết](app/CONTENT.md) ghi rõ phạm vi tham khảo và các mốc ước tính.

Mẹ có thể chọn từng biểu hiện để xem cách giúp bé. Đã sửa lời nhắc theo ngày dự sinh, kiểm tra bé sinh trước ngày này, thay số mẫu ở nhật ký bằng dữ liệu mẹ đã ghi. Chi tiết kiểm thử trong [UI-REVIEW.md](UI-REVIEW.md).

Bản 14 trên TestFlight chưa có phần này.

## Phiên trước · 18/12/2026 · TestFlight 1.0.0 (14)

Lúc 22:22 giờ Việt Nam, [App Store Connect](https://appstoreconnect.apple.com/apps/6844614621/testflight/ios) xác nhận bản 14 đã vào kiểm thử nội bộ (`IN_BETA_TESTING`). Chưa gửi duyệt beta bên ngoài (`READY_FOR_BETA_SUBMISSION`).

Đức đã duyệt đưa giao diện và Bống 3D lên TestFlight. [EAS Build 14](https://expo.dev/accounts/genx-studios-team/projects/muby/builds/6713bd8b-5a86-400e-8fc4-8ca534fe2778) và [EAS Submit](https://expo.dev/accounts/genx-studios-team/projects/muby/submissions/a223839b-276d-4eb8-9833-bcee3750975d) đều hoàn tất. Apple xác nhận bản 14 hợp lệ (`VALID`). Chưa gửi duyệt App Store. Nguồn là workspace `Muby-review`, HEAD `1b9cc50` kèm các thay đổi chưa commit. Không commit hoặc push.

Đã xử lý và đóng cả 4 bình luận Figma sau khi kiểm tra giao diện. Xem [kết quả và số đo](UI-REVIEW.md#motion-1812) và [mẫu 3D](https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby?node-id=171-283).

Three.js và Sharp chỉ dùng khi tạo lại tài nguyên. Từ `app/scripts/illustrations/` chạy `npm ci --ignore-scripts`, `npm run render` rồi `node test.mjs` khi cần sửa mô hình. Giữ cả 36 tệp PNG trong `app/assets/bong/` và danh sách sinh tự động `app/src/mascot/poses.ts`. Khi phát, `Illustration.tsx` hiện ảnh tĩnh trước, chờ ít nhất 550 ms sau khi tải ảnh và đợi máy rảnh mới yêu cầu ảnh chuyển động. Phát một lượt 1,44 giây bằng Animated native. Nếu ảnh lỗi có SVG dự phòng.

Đã qua preflight, TypeScript, kiểm thử Premium, IAP mô phỏng, kiểm thử tài nguyên và kiểm tra sáng/tối trên iPhone 17 giả lập. Đã trả máy ảo về Metro cũ cổng 8081. Cần kiểm tra thời gian mở nguội, cuộn và bộ nhớ trên iPhone thật với bản 14. Các bước kiểm thử âm thanh và StoreKit của bản 13 vẫn còn.

## Phiên trước · 17/12/2026 · TestFlight 1.0.0 (13)

Đức đã duyệt gửi ba quyền lợi Premium lên TestFlight. [EAS Build 13](https://expo.dev/accounts/genx-studios-team/projects/muby/builds/e58e7940-a418-45c6-b786-be255120a2a0) và [EAS Submit](https://expo.dev/accounts/genx-studios-team/projects/muby/submissions/4e4909b3-2f03-40aa-a749-f5df71035c86) đều hoàn tất. App Store Connect ghi nhận bản 13 hợp lệ (`VALID`). Chưa nộp App Store Review. Bản này lấy từ workspace `Muby-review`, HEAD `1b9cc50` **kèm các thay đổi chưa commit**. Không push vào origin local.

Build 12 dừng khi ký vì plugin `expo-notifications` tự thêm quyền APNs. Muby chỉ hẹn lịch trên máy. Build 13 dùng `app/plugins/with-local-notifications.js` trước `expo-notifications` trong `app.json` để loại `aps-environment` khỏi cấu hình iOS. Giữ nguyên lịch nhắc và hồ sơ ký Apple. Đã kiểm tra cấu hình Expo, liên kết native, test Premium, test IAP và preflight.

Lúc 15:41 giờ Việt Nam, App Store Connect xác nhận bản 13 đã vào kiểm thử nội bộ (`IN_BETA_TESTING`). Chưa gửi duyệt beta bên ngoài. Tiếp theo thử trên iPhone qua TestFlight, ưu tiên phát âm thanh khi khóa máy, hẹn tắt, nhắc lịch và mua/khôi phục Sandbox. Cần xác nhận sản phẩm IAP trên App Store Connect. Chưa có phê duyệt phát hành App Store.

## Phiên trước · 16/12/2026 · ba quyền lợi Premium chờ Đức duyệt

Vẫn ở `Muby-review`, HEAD `1b9cc50`. Giữ cả các thay đổi IAP chưa commit từ phiên trước. Chưa commit, push, build native, build EAS hay submit. **Chờ Đức duyệt trước khi build hoặc submit.**

Đã cập nhật Figma trước khi sửa giao diện. Xem [các frame và kết quả kiểm tra](UI-REVIEW.md#premium-1612). Các ghi chú về ba lỗi Premium bên dưới mô tả tình trạng trước khi sửa.

1. Dỗ bé dùng [expo-audio cho SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/audio/). Bốn tệp WAV ngoại tuyến có thể tạo lại bằng `node scripts/make-sounds.cjs` trong `app/`. Giữ shh-shh miễn phí và ngoại lệ cho ngày cường độ từ 4. Mưa, suối, nhịp tim mô phỏng mở cho Premium và dùng thử. Mặc định 30%, 15 phút, bật phát nền. Không cần quyền micro.
2. Ghi nhanh → Sunny Play mở màn riêng. Có 30 trò, 90 bước trên 10 Leap. Giữa hai Leap, trò chơi theo Leap vừa qua. Dùng thử và Premium xem từng bước.
3. Thư viện có 10 bài nổi bật theo Leap và 5 bài theo chủ đề. Hai bài Premium có phần xem trước. Khi quyền đổi, bài đang mở hiện đầy đủ.

Trong `app/`, đã qua `node scripts/test-premium.cjs`, `node scripts/test-iap.cjs` và `./scripts/preflight.sh`. Đã soi 10 trạng thái sáng và tối trên iPhone 17 với dữ liệu mẫu. Đã trả máy ảo về Metro ban đầu cổng 8081 từ Desktop. Khi kiểm tra tiếp, trỏ Metro về đúng workspace.

**Còn phải xác minh** khi có bản iOS được duyệt tích hợp `expo-audio`. Thử phát liên tục qua nhiều vòng, chuyển âm, chỉnh âm lượng, hẹn tắt khi khóa máy, bật/tắt chạy nền và gián đoạn. Bản cài hiện tại thiếu module, chỉ kiểm tra được thông báo lỗi và mô phỏng logic. Chưa thử giá, mua, khôi phục và mở lại ứng dụng với StoreKit Sandbox. B1–B7 của đợt rà soát UI cũ vẫn chờ duyệt riêng.

## Phiên trước · 16/12/2026 · sau khi kiểm tra IAP và giao diện

Vẫn ở `Muby-review`, HEAD `1b9cc50`. Giữ toàn bộ thay đổi chưa commit. Origin là đường dẫn local, bỏ qua lệnh push cũ. Chưa build native, build EAS hay submit. Phải chờ Đức duyệt.

- Đã sửa luồng mua và khôi phục. `app/src/data/premiumRecord.ts` xếp hàng các lần ghi thử nghiệm và mua, chỉ cập nhật quyền sau khi lưu thành công. `iap.ts` đợi lưu xong mới gọi `finishTransaction`. Nếu lỗi, cho phép nhận lại giao dịch. `AppContext.tsx` dùng chung đường lưu cho mua, khôi phục và kiểm tra lúc mở app.
- Trong `app/`, `node scripts/test-iap.cjs` và `./scripts/preflight.sh` đều qua. Test dùng StoreKit và kho lưu trữ giả lập, kể cả lỗi ghi khi bộ nhớ đệm iOS đã đổi. Chưa xác minh sản phẩm trên App Store Connect, giá từ StoreKit hoặc mua và khôi phục trong Sandbox.
- CoreSimulator hoạt động khi truy cập ngoài sandbox. Device Hub có iPhone 17 chạy iOS 27.2, đã cài Muby. Metro cổng 8081 chạy từ `/Users/mac/Desktop/muby/Muby/app`, cùng mã màn hình nhưng khác phần IAP. Đã soi 11/12 màn cả sáng và tối, chưa vào được EASY. Đã trả giao diện về tự động. Xem [kết quả và đường vào từng màn](UI-REVIEW.md#kiem-tra-1612).
- Figma không có ghi chú mở. Chưa sửa Figma hay mã màn hình. Bảy đề xuất B1–B7 vẫn chờ duyệt.

**Ưu tiên tiếp theo** là chốt phạm vi Premium với Đức. Dỗ bé chưa phát âm thanh, Sunny Play chưa có đường vào hướng dẫn từng bước và Thư viện đang dùng chung nội dung. Cập nhật Figma trước khi sửa giao diện. Kiểm tra lại bằng Metro trỏ đúng workspace, sau đó thử mua, khôi phục và mở lại app trên Sandbox khi sản phẩm đã sẵn sàng.

### Ghi chú phiên trước

## Điểm tiếp tục · 16/12/2026 · Codex

Bản làm việc local `Muby-review`, HEAD `1b9cc50`. Theo xác nhận của Claude, đã push đến HEAD này, bỏ qua chỉ dẫn push cũ ở dưới. Origin của bản sao là đường dẫn local. Không push vào origin này.

Ba file chưa commit gồm `app/src/data/iap.ts`, `app/src/navigation/AppContext.tsx`, `app/scripts/test-iap.cjs`. Đã thêm listener, xử lý giao dịch đến muộn và chống xử lý lặp. Trong app, `node scripts/test-iap.cjs` và `./scripts/preflight.sh` đã qua. Chưa thử Sandbox.

Tiếp theo kiểm tra lưu quyền thành công trước finishTransaction, thử lại CoreSimulator (lỗi connection refused), review 12 màn theo UI-REVIEW.md. Đọc SHIP-APPSTORE.md trước UI-REVIEW.md. Chưa xác minh IAP trên App Store Connect. 7 đề xuất UI chưa duyệt, cập nhật Figma trước code. Chưa được phép build EAS hay submit.

Cập nhật: 16/12/2026 · Nhánh `implement-baby-wonder-weeks-expo` · HEAD `05302de`

Tài liệu này đủ để một người (hoặc một agent) khác tiếp nhận dự án mà không cần hỏi lại.

Bộ hồ sơ gồm bốn file, đọc theo thứ tự này:

| File | Nội dung |
|---|---|
| **HANDOVER.md** (file này) | Dự án là gì, quy trình, kiến trúc, đã xong, chưa xong |
| [`app/AGENTS.md`](app/AGENTS.md) | Quy trình bắt buộc, bản ngắn, agent đọc tự động |
| [`SHIP-APPSTORE.md`](SHIP-APPSTORE.md) | Các bước đưa 1.0.0 lên App Store, từng bước một |
| [`UI-REVIEW.md`](UI-REVIEW.md) | Những chỗ giao diện còn vướng, kèm file và dòng |

[`app/RELEASE.md`](app/RELEASE.md) là tài liệu cũ về TestFlight và các đường chạy thử miễn phí,
vẫn còn đúng nhưng không nói về App Store.

---

## 0. Việc phải làm đầu tiên

**24 commit chỉ tồn tại trên một chiếc laptop.** Remote đang ở `055af56` từ đầu tháng 11.
EAS build nén thư mục làm việc trên máy rồi upload thẳng, **không** đọc GitHub, nên bản
TestFlight số 11 chứa code chưa ai ngoài máy này có.

```bash
cd /Users/mac/Desktop/muby/Muby && git push origin implement-baby-wonder-weeks-expo
```

Nhánh `main` chưa từng được push. Trên remote mới chỉ có nhánh feature này.

---

## 1. Dự án là gì

App iOS cho mẹ Việt Nam theo dõi *wonder weeks* — 10 "leap" phát triển của bé. Toàn bộ giao
diện tiếng Việt.

Điều cần hiểu trước tiên: **app không có server, và không cần server.** Mười leap rơi vào
đúng những tuần cố định tính từ **ngày dự sinh** (5, 8, 12, 19, 26, 37, 46, 55, 64, 75), giống
nhau với mọi em bé. Bảng chuẩn tăng trưởng WHO cũng là bảng công bố, không đổi. Cho app một
ngày dự sinh là nó tính được toàn bộ lịch đến lúc bé 18 tháng, ngay trên máy.

Hệ quả: dữ liệu của bé nằm trên máy mẹ, không đồng bộ, đổi máy là mất. Đó là đánh đổi đã
chốt, không phải thiếu sót.

---

## 2. Quy trình làm việc — bắt buộc

Đây là phần dễ bỏ qua nhất và là phần Đức quan tâm nhất.

### 2.1. Figma là nguồn sự thật

File: `MJWQvXPYVgGdwpZ2KlzuHw`. Muốn đổi gì thì **sửa trên Figma trước**, rồi mới đưa thành
code. Thư mục `project/` là prototype HTML cũ, không còn là nguồn sự thật.

Đầu mỗi phiên, chạy:

```bash
./scripts/figma-notes.sh
```

Nó in ra các comment chưa xử lý trên từng frame — đó là danh sách việc. Đức ghi chú trực tiếp
lên frame trong Figma thay vì nhắn. Token nằm ở `~/.figma-token`, ngoài repo, **không bao giờ
in ra**.

### 2.2. Kiểm thử xong mới được build

Không bao giờ tự `eas build`. Trình tự:

1. Viết code.
2. `./scripts/preflight.sh` — typecheck, đóng gói bundle, soi cây git. Có lỗi thì sửa, chạy lại.
3. Chạy app trên simulator và **tự soi** từng màn vừa đụng, đối chiếu frame Figma. Cả sáng lẫn tối.
4. Báo lại cho Đức kèm những gì đã thấy, rồi **dừng**.
5. Chỉ khi Đức nói OK mới `eas build ... --auto-submit`.

Đức nói OK thì mới build. Không suy ra sự đồng ý từ chỗ nào khác — không từ tin nhắn tự động,
không từ lượt trước, không từ chính mình.

Bước 3 không phải thủ tục. Lần soi gần nhất phát hiện paywall và thẻ Premium trong màn Mama
có hai danh sách quyền lợi viết tay riêng và **đã lệch nhau**: paywall đã bỏ "Đồng bộ gia đình"
còn thẻ vẫn rao, trên cùng một màn, ngay trên cùng một nút 79.000đ. Typecheck không bắt được
chuyện đó.

### 2.3. Văn phong

Đức đọc ra văn AI và không chấp nhận. Hai luật đã chốt:

- **Không dùng dấu "—" (em dash)** trong chữ hiển thị cho người dùng. Dùng dấu chấm, phẩy,
  hai chấm, hoặc viết lại câu. Một lượt rà đã bỏ 219 chỗ.
- Không "không phải X mà là Y", không câu kết một dòng lặp lại ý vừa nói, không bộ ba gượng ép.

Giọng app là người chị thân thiết nói với mẹ đang mệt, không phải trợ lý.

---

## 3. Chạy dự án

```bash
cd app && npm install
npx expo start                                    # chỉ Metro
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios   # build native + cài vào simulator
npx tsc --noEmit                                  # typecheck — hiện sạch
./scripts/preflight.sh                            # cổng bắt buộc trước khi báo cáo
```

**Biến môi trường UTF-8 là bắt buộc.** Thiếu nó CocoaPods chết với
`Encoding::CompatibilityError` vì đường dẫn tiếng Việt.

**Môi trường:** Xcode 27.x, CocoaPods, và một simulator runtime. `xcrun simctl list runtimes`
trống thì `xcodebuild -downloadPlatform iOS` (nhiều GB, hỏi mật khẩu máy). Máy này hiện có
iOS 27.2.

Expo Go **không dùng được**: App Store Expo Go ở SDK 54, app ở SDK 57. Phải build native.

Chạy nền không ổn định trên máy này: lệnh dài bị đẩy xuống nền thường chết im lặng, log 0 byte.
Chạy `expo run:ios` ở foreground, hoặc `nohup ... & disown`, rồi kiểm bằng
`xcrun simctl listapps <udid> | grep muby`.

---

## 4. Kiến trúc

```
app/
  App.tsx          providers: Theme → [migrateToLocal gate] → Lock → Baby → Log → Timer → Gate
  app.json         plugins: local-auth, splash, pod-deployment-target, font, status-bar,
                   build-properties, expo-iap, expo-notifications
  eas.json         development / preview / production · appVersionSource: remote
  scripts/
    preflight.sh   cổng trước khi báo cáo
    figma-notes.sh đọc comment Figma thành danh sách việc
  src/
    data/
      leapEngine.ts    ❗ trái tim — mọi thứ suy ra từ ngày sinh + ngày dự sinh
      sampleData.ts    nội dung 10 leap (LEAPS)
      whoLms.ts        tham số LMS của WHO, percentile tính từ đây
      who.ts           dải chuẩn + growthVerdict()
      iap.ts           StoreKit qua expo-iap: mua, khôi phục, kiểm lúc mở app
      notifications.ts nhắc leap, hẹn giờ sẵn trên máy, không cần server
      pricing.ts       PREMIUM_PRICE = 79000 + formatVnd
    state/
      BabyContext.tsx  hồ sơ bé
      LogContext.tsx   ghi chép + số đo
      TimerContext.tsx đồng hồ bú/ngủ + cột mốc
      LockContext.tsx  khoá Face ID (không phải đăng nhập)
      migrateToLocal.ts chuyển dữ liệu từ thời còn tài khoản điện thoại
    navigation/AppContext.tsx  route/sheet/toast/intensity/premium/trial
    theme/           token sáng/tối, Txt chọn font theo weight
    mascot/Bong.tsx  linh vật SVG, 11 cảm xúc × 4 bộ đồ
    screens/         Today · leap · growth · me · onboarding · timers · sheets ·
                     shared · easy · DesignSystem · community (tạm gỡ khỏi nav)
```

**Quy tắc quan trọng nhất:** không hardcode bất cứ thứ gì phụ thuộc tuổi bé. `leapEngine.ts`
nhận ngày sinh (và ngày dự sinh nếu có) rồi trả về toàn bộ trạng thái. Mọi lỗi nặng của dự án
đều là vi phạm quy tắc này.

### Khoá lưu trữ

Tất cả nằm trong AsyncStorage, hậu tố `.local`:

```
bww.baby.v1.local        bww.logs.v1.local       bww.measures.v1.local
bww.timer.v1.local       bww.milestones.v1.local bww.premium.v2.local
bww.faceid.v1            bww.reminders.v1        bww.migrated.local.v1
muby.themePref
```

Trước đây mỗi khoá có hậu tố là số điện thoại. `migrateToLocal.ts` chép sang `.local` **trước
khi** bất kỳ provider nào đọc, chép chứ không chuyển, và không bao giờ đè lên thứ bản mới đã
ghi. Đã kiểm trên simulator với hai tài khoản cũ: nó lấy đúng tài khoản đang đăng nhập.

---

## 5. Đã xong

### Tháng 12/2026 — đợt sửa lớn

Bảy agent review quét toàn bộ code. Những lỗi xác nhận được bằng cách tự đọc lại đều đã sửa:

| Lỗi | Hậu quả nếu không sửa |
|---|---|
| Percentile so với tuổi hôm nay thay vì tuổi lúc đo | Báo động tăng trưởng giả cho mẹ |
| App tự lưu trung vị WHO thành số đo của bé | Biểu đồ bịa dữ liệu |
| Tuổi âm vào cuối tháng | "Bé 0 tháng -2 ngày" |
| Đọc nhật ký lỗi rồi ghi đè lên đĩa | Mất sạch nhật ký |
| `restorePremium` so `p.id` thay vì `p.productId` | Khôi phục luôn rỗng, mẹ bị đòi tiền lần hai |
| Paywall tự đóng khi bé quấy | Không bấm được nút Khôi phục |
| Timer xoá đồng hồ trước khi ghi log | Mất cữ bú |
| Hai timer giết nhau im lặng | Mất giấc ngủ đang đếm |
| Chấm đỏ thông báo vẽ vô điều kiện | Báo có tin khi không có |
| 4 thông báo giả hardcode | Nói với mọi mẹ "Bé đang trong Leap 4" |
| Màn Design System lọt vào bản phát hành | Mẹ bấm nhầm vào màn nội bộ |

Cộng thêm: mua Premium qua StoreKit thật (`expo-iap`), percentile tính từ tham số LMS của WHO,
giá chốt 79.000đ, bỏ hẳn mã giảm giá (dùng Offer Code của Apple thay thế), giao diện theo máy.

### Bỏ đăng nhập (`0898712`)

Không còn OTP, không còn `src/auth/`. Lý do: app không có server nên màn đăng nhập tự sinh mã
6 số rồi in lên chính màn hình của nó — reviewer của Apple sẽ đọc là luồng SMS hỏng. Thêm nữa
Guideline 4.8 buộc có Sign in with Apple nếu dùng đăng nhập mạng xã hội, và 5.1.1(v) buộc xoá
tài khoản trong app.

Face ID thành khoá cửa. iOS cho nhập mật mã máy khi quét hỏng — **phải giữ
`disableDeviceFallback: false`**, vì giờ không còn đường nào khác để vào.

Dòng "Đăng xuất" thành **"Xoá toàn bộ dữ liệu"**, hỏi lại hai lần, giữ nguyên Premium (giao
dịch thuộc về Apple ID chứ không thuộc về dữ liệu).

### Dọn trước App Store (`ff289c5`, `792d3ce`, `2b17da4`)

- **Bỏ tab Cộng đồng** khỏi nav. Bên trong không có gì chạy: hai nút chỉ hiện toast, nhóm Zalo
  chưa tồn tại. Guideline 2.1 + 4.2. File `screens/community.tsx` giữ nguyên để bật lại sau.
- **Bỏ "Đồng bộ gia đình (sắp có)"** khỏi paywall, khỏi thẻ Premium trong Mama, và bỏ cả nhóm
  "Gia đình". Bán một tính năng cần server mà không có server.
- **Cắm thông báo leap thật** (`expo-notifications`): trước mỗi leap 3 ngày, và một lần nữa khi
  leap dịu, lúc 9h sáng, hẹn sẵn trên máy. Trước đó công tắc "Nhắc nhẹ nhàng" mặc định **bật**
  mà không gắn với gì cả.

### Sửa giao diện sau khi soi app thật (`05302de`)

- **Vệt ngang trên đầu màn hình.** Vệt sáng ấm ở Hôm nay đặt ở `top: 0` của nội dung, mà nội
  dung bắt đầu dưới safe area, nên dải sau đồng hồ trơ nền canvas. Đo dọc giữa màn ở chế độ
  tối: nhảy từ `(20,20,20)` lên `(35,29,23)` ngay tại y=110. Giờ gradient bắt đầu từ
  `-insets.top`.
- **Chữ lọt xuống dưới thanh nav.** Lớp mờ kết thúc ở `E6` (90%), chữ trượt xuống dưới vẫn
  đọc được. Giờ đục hoàn toàn.
- Thanh tiến trình onboarding tô 1/2 ở màn cuối. Import `TabHeader` chết trong `growth.tsx`.

### Đã lên TestFlight

Bản **1.0.0 (11)**, build `3fba9a48`, submit xong 16/12/2026.
**Bản đó chỉ có tới commit `1bb9fa7`.** Năm commit sau đó chưa lên TestFlight: bỏ đăng nhập,
dọn paywall, bỏ tab Cộng đồng, thông báo leap, và sửa giao diện ở trên.

---

## 6. Chưa xong

### 6.1. Chặn phát hành App Store

**Chỉ Đức làm được** (cần tài khoản App Store Connect):

1. Tạo sản phẩm IAP `com.muby.app.premium.lifetime`, dạng **non-consumable**, giá 79.000đ, và
   **gửi duyệt cùng** bản 1.0.0. IAP không tồn tại thì app bị trả về theo 2.1. Hiện `fetchProduct`
   trả null và màn mua sẽ hỏng.
2. Link **chính sách quyền riêng tư** (bắt buộc, phải là URL thật đang chạy).
3. Phần **App Privacy** — khai báo thu thập dữ liệu. Câu trả lời đúng: app không gửi gì ra
   ngoài, mọi thứ ở trên máy.
4. Ảnh chụp màn hình, mô tả, từ khoá, độ tuổi.
5. **Offer Code** nếu muốn khuyến mãi (thay cho mã giảm giá đã bỏ).

### 6.2. Chưa kiểm thử được

- **Mua và khôi phục thật** chưa chạy lần nào, vì sản phẩm IAP chưa tồn tại trong App Store
  Connect. Đây là rủi ro lớn nhất còn lại.
- Đã soi trên simulator: Hôm nay (sáng + tối), Leap (tối), Lớn khôn (sáng + tối), Mama (sáng),
  ba bước onboarding, hộp xoá dữ liệu, hộp xin quyền thông báo, sheet Ghi nhanh.
  **Chưa soi:** Leap detail, subtab Lịch và Hành trình, Thêm số đo, Lịch sử, Thư viện,
  Thông báo, màn EASY, hai màn đồng hồ, sheet Dỗ bé, modal Paywall. Xem `UI-REVIEW.md`.
- Thông báo leap: công tắc đã chạy thật trên simulator (iOS hiện hộp xin quyền, bật xong báo
  đúng), lịch đã kiểm bằng tính toán, nhưng **chưa thấy một thông báo nào thật sự nhảy ra**.

### 6.3. Nội dung còn thiếu

`leapTotal` — số ngày khó chịu của từng leap — vẫn chưa có số thật.
thewonderweeks.com chặn truy cập tự động (trả 403 kèm bot challenge, **không được vượt**).
Cần Đức chép tay 10 con số đó từ sách hoặc app chính chủ.

### 6.4. Nợ kỹ thuật đã biết, chưa làm

- **Không có một bài test nào.** 10.395 dòng, 0 test.
- **Accessibility:** VoiceOver không đọc được gì ở nhiều chỗ; 5/6 cặp màu **trượt WCAG AA**:

  | Cặp màu | Tỉ lệ | |
  |---|---|---|
  | chữ trắng trên nút coral `#F2646C` | 3,08:1 | trượt |
  | `textMuted #A3A3A3` trên nền trắng | 2,52:1 | trượt |
  | `textBrand #E5565D` trên nền trắng | 3,61:1 | trượt |
  | `textSuccess #099D78` trên nền trắng | 3,44:1 | trượt |
  | chữ `#222222` trên nút coral | 5,16:1 | đạt |

  Sửa màu phải **lên Figma trước**, theo quy trình mục 2.1.
- Dynamic Type làm tràn chữ ở vài màn.
- `AppContext` không memo hoá value → render lại toàn cây.
- `HistoryScreen` dùng `ScrollView` không windowing.
- Chưa gọi `SplashScreen.preventAutoHideAsync()`.
- Hook SessionEnd trỏ vào `mnotch-relay.pl` đã xoá.
- `npm audit --omit=dev` còn 11 lỗ hổng, tất cả ở công cụ build.
  **Không chạy `npm audit fix --force`**: nó hạ `react-native-svg` 15.15.4 → 10.0.0, lùi 5 major,
  vỡ app.

---

## 7. Quyết định đã chốt và lý do

| Quyết định | Lý do |
|---|---|
| Không có server, dữ liệu trên máy mẹ | Lịch leap và chuẩn WHO đều tính được tại chỗ. Server chỉ cần cho đồng bộ, chưa đáng. |
| Bỏ đăng nhập thay vì cắm Zalo | SDK Zalo miễn phí, nhưng Guideline 4.8 kéo theo Sign in with Apple, Expo không có module chính thức, và không có server thì đăng nhập chẳng đồng bộ được gì. |
| Face ID + mật mã máy làm cổng | Không còn tài khoản để đăng nhập lại, nên mật mã máy là đường về duy nhất. |
| Giá 79.000đ, mua một lần, trọn đời | Đức chốt. Không gia hạn, không trừ tiền tự động. |
| Bỏ mã giảm giá, dùng Offer Code của Apple | Mã kiểm ở client đọc ra được từ bundle, và mã phần trăm vẫn tính tiền đầy đủ qua StoreKit. |
| Leap đếm từ **ngày dự sinh** | Não bắt đầu phát triển trong bụng. Bé sinh non 3 tuần mà chỉ nhập ngày sinh thì mọi mốc lệch 3 tuần. |
| `ios.bundleIdentifier = com.muby.app` | **Không đổi được** sau khi tạo app record. |
| `supportsTablet: false` | Layout phone cố định; bật iPad phải nộp thêm ảnh iPad. |
| `ITSAppUsesNonExemptEncryption: false` | Khỏi bị hỏi export compliance mỗi lần upload. |
| `plugins/with-pod-deployment-target.js` | Resource bundle của CocoaPods giữ deployment target từ podspec; Xcode 27 chặn dưới 15.0. |

---

## 8. Bẫy đã gặp — đừng giẫm lại

1. **`project/` là mockup, không phải nguồn chân lý.** Prototype tĩnh, bé luôn ở giữa Leap 4,
   intensity 3, nên nhiều nhánh logic chưa bao giờ chạy ở đó.
2. **Kiểm bằng bé ở nhiều độ tuổi.** Hầu hết lỗi nặng chỉ lộ ra ngoài vùng mặc định ~3,5 tháng.
3. **`ios/` và `android/` do prebuild sinh, đã gitignore.** Đừng sửa tay. Mọi thay đổi native
   đi qua `app.json` hoặc config plugin.
4. **`expo-iap` đặt mã sản phẩm ở `productId`, không phải `id`.** `id` là mã giao dịch. So nhầm
   làm khôi phục luôn rỗng. Xem `kit-api.d.ts:34-35`.
5. **`expo-iap` dùng khoá `apple`/`google` cho thuộc tính theo nền tảng, không phải `ios`.**
6. **Ghi xuống đĩa trước, lên màn hình sau.** Ngược lại là mẹ thấy đã lưu rồi mở lại thì mất.
7. **Python 3.14 từ python.org không có CA cert.** Tải bằng `curl`, parse bằng `python3 -I`.
8. **Đọc đúng tài liệu phiên bản** trước khi viết code Expo:
   https://docs.expo.dev/versions/v57.0.0/ . API đổi nhiều giữa các SDK.
9. **Không bao giờ vượt CAPTCHA hay bot challenge.** thewonderweeks.com chặn thì dừng và hỏi Đức.
10. **Token Figma ở `~/.figma-token`, chmod 600, ngoài repo.** Đọc bằng `$(cat ~/.figma-token)`,
    không bao giờ in ra.

---

## 9. Ba việc nên làm đầu tiên

1. **`git push origin implement-baby-wonder-weeks-expo`** — 24 commit đang nằm trên một máy.
2. **Tạo IAP `com.muby.app.premium.lifetime`** trong App Store Connect, gửi duyệt cùng 1.0.0.
3. **Chạy app trên simulator, soi Leap / Lớn khôn / timer / onboarding, cả sáng lẫn tối** —
   bước 3 của quy trình, chưa làm xong cho 4 commit cuối.
