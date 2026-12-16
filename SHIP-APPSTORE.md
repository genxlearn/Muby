# Đưa Muby 1.0.0 lên App Store

Cập nhật: 16/12/2026 · HEAD `05302de`

Tài liệu này là đường đi từ chỗ đang đứng đến chỗ app nằm trên App Store. Mỗi bước ghi rõ
**ai làm được**: có những bước chỉ Đức làm được vì cần đăng nhập App Store Connect, agent
không có và không nên có.

Đọc [`HANDOVER.md`](HANDOVER.md) trước nếu chưa nắm dự án.

---

## 0. Đang đứng ở đâu

| | |
|---|---|
| Nhánh | `implement-baby-wonder-weeks-expo`, HEAD `05302de` |
| Trên GitHub | `055af56` — **chậm 24 commit** |
| TestFlight | 1.0.0 (11), chỉ có tới `1bb9fa7`, **chậm 5 commit** |
| App Store | chưa nộp lần nào |
| Bundle ID | `com.muby.app` |
| ASC App ID | `6844614621` |
| Apple Team | `SU9CR23SFP` (Duc Pham, Individual) |
| Sản phẩm IAP | `com.muby.app.premium.lifetime` — **chưa tạo** |

---

## 1. Đẩy code lên GitHub — ai cũng làm được

24 commit đang nằm trên một chiếc laptop, trong đó có toàn bộ bản sắp nộp. Ổ cứng hỏng là mất
hết. Làm trước mọi thứ khác.

```bash
cd /Users/mac/Desktop/muby/Muby && git push origin implement-baby-wonder-weeks-expo
```

---

## 2. Tạo sản phẩm IAP — chỉ Đức làm được

**Đây là thứ chắc chắn làm app bị trả về nếu bỏ qua.** Code đã gọi StoreKit thật rồi
(`app/src/data/iap.ts`), nên nếu sản phẩm không tồn tại thì `fetchProducts` trả rỗng, màn
Premium hỏng, và reviewer bấm vào sẽ thấy nút mua không làm gì.

Trong App Store Connect → app Muby → **Monetization → In-App Purchases → +**:

| Trường | Giá trị |
|---|---|
| Type | **Non-Consumable** (không phải subscription) |
| Reference Name | Muby Premium Lifetime |
| Product ID | `com.muby.app.premium.lifetime` — **phải khớp từng ký tự** |
| Price | 79.000đ (chọn tier VND tương ứng) |
| Display Name (vi) | Muby Premium |
| Description (vi) | Mở khoá trọn bộ 10 leap, Sunny Play từng bước, 3 âm thanh dỗ bé và thư viện đầy đủ. Trả một lần, dùng trọn đời, không gia hạn. |
| Review screenshot | Ảnh chụp màn Paywall trong app |

Rồi **gắn IAP này vào bản 1.0.0 và gửi duyệt cùng lúc**. Apple duyệt IAP riêng với app, nhưng
lần đầu thì phải nộp chung, nếu không app được duyệt mà nút mua vẫn chết.

Sau khi tạo xong, agent chạy lại app và kiểm `fetchProduct()` trả về giá thật chứ không phải
`null`. Đến lúc đó mới mua thử được bằng Sandbox tester.

---

## 3. Chính sách quyền riêng tư — Đức làm, agent soạn được nội dung

App Store bắt buộc có **URL đang chạy thật**. Trong app đã có sheet "Điều khoản & Quyền riêng
tư" nhưng Apple cần một trang web.

Nội dung thì ngắn, vì sự thật đơn giản: **Muby không gửi gì ra khỏi máy.** Không server, không
tài khoản, không analytics. Hồ sơ bé, nhật ký, số đo, cột mốc đều nằm trong AsyncStorage trên
điện thoại. Thứ duy nhất rời máy là giao dịch mua Premium, và nó đi thẳng qua Apple.

Dựng bằng GitHub Pages hoặc một trang tĩnh bất kỳ cũng được.

---

## 4. Khai App Privacy — chỉ Đức làm được

App Store Connect → App Privacy. Vì app không thu thập gì:

- **Data Collection: No**, cho mọi hạng mục.
- Nếu bị hỏi về mua hàng: Apple xử lý giao dịch, app không lưu thông tin thanh toán nào.

Khai sai chỗ này bị trả về, mà khai đúng ở đây lại dễ vì câu trả lời thật là "không".

---

## 5. Ảnh chụp màn hình và mô tả — Đức duyệt, agent chụp được

Cần ảnh cho **6.9"** (iPhone 17 Pro Max) và **6.5"**. Agent chụp được bằng simulator, nhớ
seed dữ liệu cho đẹp (xem mục 8 bên dưới).

Năm màn nên chụp:

1. Hôm nay — thẻ leap với "Ngày 32 / 35" và dải 7 ngày tới
2. Leap — thẻ "Leap 8 · Kế hoạch"
3. Lớn khôn — biểu đồ WHO có đường của bé
4. Màn Thêm số đo hoặc Ghi nhanh
5. Mama — thẻ Premium

Còn phải điền: tên app, subtitle, mô tả, từ khoá, danh mục (Health & Fitness hoặc Medical),
độ tuổi, URL hỗ trợ.

> **Cẩn thận chỗ độ tuổi và danh mục.** Muby nói về sức khoẻ trẻ em. Trong app đã có câu
> "Dự báo leap và gợi ý EASY mang tính tham khảo, không thay thế tư vấn y khoa. Khi lo lắng
> về sức khoẻ của bé, hãy hỏi bác sĩ nhi." Nên giữ nguyên câu đó và nói cùng giọng trong phần
> mô tả, đừng hứa hẹn gì về y tế.

---

## 6. Khuyến mãi bằng Offer Code — Đức làm, khi nào cần

Mã giảm giá tự viết đã bị gỡ (lý do trong `HANDOVER.md` mục 7). Muốn khuyến mãi thì dùng
**Offer Codes** của Apple, tạo trong App Store Connect ngay dưới sản phẩm IAP.

---

## 7. Những chỗ từng suýt bị trả về, đã xử lý

Ghi lại để người sau đừng vô tình mở lại.

| Guideline | Vấn đề | Đã xử lý |
|---|---|---|
| 3.1.1 | Mở khoá nội dung số không qua IAP | Đã cắm StoreKit thật qua `expo-iap`, có nút Khôi phục |
| 3.1.1 | Mã giảm giá tự viết, kiểm ở client | Đã xoá, chuyển sang Offer Code |
| 2.1 | Màn Design System nội bộ lọt vào bản phát hành | Đã gói sau `__DEV__` |
| 2.1 / 4.2 | Tab Cộng đồng không có gì chạy | Đã gỡ khỏi nav, giữ file |
| 2.1 | Công tắc "Nhắc nhẹ nhàng" không gắn với gì | Đã cắm `expo-notifications` thật |
| 2.3.1 | Bán "Đồng bộ gia đình (sắp có)" trong IAP | Đã gỡ khỏi paywall, thẻ Premium và mục Gia đình |
| 4.8 | Đăng nhập mạng xã hội kéo theo Sign in with Apple | Bỏ hẳn đăng nhập |
| 5.1.1(v) | Phải xoá được tài khoản trong app | Không còn tài khoản. Vẫn có "Xoá toàn bộ dữ liệu" |
| 2.1 | Đăng nhập OTP tự in mã ra màn hình | Bỏ hẳn |

**Chưa xử lý, còn là rủi ro:**

- Sản phẩm IAP chưa tồn tại (mục 2). Đây là cái nặng nhất.
- Chưa mua thử thật lần nào.
- Nút "Đánh giá ứng dụng" trong Mama chỉ hiện toast, chưa mở App Store. Nhỏ, nhưng là một nút
  không làm gì.

---

## 8. Trình tự chạy thử trước khi nộp — agent làm

Quy trình bắt buộc nằm ở `app/AGENTS.md`. Bản dành riêng cho lần nộp này:

```bash
cd app
npx tsc --noEmit
./scripts/preflight.sh
LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 npx expo run:ios --device <udid>
```

Seed dữ liệu để màn hình có gì mà xem (sửa đường dẫn container cho đúng máy):

```bash
M=$(find ~/Library/Developer/CoreSimulator/Devices/<UDID>/data/Containers/Data/Application \
  -path "*com.muby.app/RCTAsyncLocalStorage_V1/manifest.json" | head -1)
```

Rồi ghi vào `manifest.json` các khoá `bww.baby.v1.local`, `bww.logs.v1.local`,
`bww.measures.v1.local` (hình dạng xem `HANDOVER.md` mục 4). Bé sinh `2025-11-26` cho ra
Leap 8, là lúc màn hình có nhiều thứ nhất để soi.

**Phải soi cả sáng lẫn tối**, đổi bằng `set_appearance`. Danh sách màn chưa soi nằm ở
`UI-REVIEW.md`.

---

## 9. Build và nộp — agent chạy, nhưng chỉ khi Đức nói OK

> `app/AGENTS.md`: *Đức nói OK thì mới build. Không suy ra sự đồng ý từ chỗ nào khác, không từ
> tin nhắn tự động, không từ lượt trước, không từ chính mình.*

```bash
cd app && npx eas-cli@latest build --platform ios --profile production --non-interactive --no-wait
```

Lệnh in ra build id. Chờ xong rồi nộp:

```bash
cd app && npx eas-cli@latest submit --platform ios --profile production --id <BUILD_ID> --non-interactive
```

Hai điều cần biết:

- **EAS nén thư mục trên máy rồi upload thẳng, không đọc GitHub.** Nên code chưa commit cũng
  lên build, và code đã push mà chưa có trên máy thì không lên.
- `appVersionSource: remote` + `autoIncrement: true`, nên build number do EAS tự tăng. Lần gần
  nhất là 11.
- Chạy nền không ổn định trên máy này: lệnh dài bị đẩy xuống nền hay chết im lặng, log 0 byte.
  Chạy foreground với `--no-wait`, hoặc `nohup ... & disown`.

Nộp xong, Apple xử lý binary 5 đến 10 phút, rồi vào App Store Connect bấm **Submit for Review**
kèm IAP.

---

## 10. Thứ tự tôi đề nghị

1. `git push` (mục 1)
2. Đức tạo IAP (mục 2) và trang quyền riêng tư (mục 3)
3. Agent soi nốt các màn chưa soi, sửa những gì ở `UI-REVIEW.md` mà Đức đồng ý
4. Agent chạy lại app, kiểm `fetchProduct()` ra giá thật, mua thử bằng Sandbox tester
5. Agent báo cáo, **dừng**
6. Đức nói OK → build + submit (mục 9)
7. Đức điền App Privacy, ảnh, mô tả (mục 4, 5) → Submit for Review
