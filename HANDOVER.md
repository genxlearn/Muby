# Muby — Hồ sơ bàn giao

Cập nhật: 04/11/2026

Tài liệu này để người (hoặc agent) tiếp nhận dự án có thể làm việc được ngay mà không cần hỏi lại.
Đọc kèm [`app/RELEASE.md`](app/RELEASE.md) cho phần phát hành.

---

## 1. Dự án là gì

**Muby** — app iOS-first cho mẹ Việt Nam theo dõi *wonder weeks* (các "leap" phát triển của bé).
Toàn bộ giao diện tiếng Việt. App tính mọi thứ từ **ngày sinh thật** của bé: tuổi, leap đang diễn
ra, cường độ hôm nay, dự báo 7 ngày, nhịp EASY, khoảng tham chiếu theo tuổi.

Nguồn gốc: bản mockup HTML/CSS/JS dựng bằng Claude Design, nằm trong `project/`, kèm transcript
thiết kế trong `chats/`. Thư mục `app/` là bản port sang React Native.

---

## 2. Trạng thái kho mã — ⚠️ đọc trước khi làm gì khác

| | |
|---|---|
| Remote | `https://github.com/genxlearn/Muby.git` |
| Branch đang làm | `implement-baby-wonder-weeks-expo` |
| Remote đang ở | `e60631b` |
| Local đang ở | `f2ddc6a` |
| **Chưa push** | **7 commit** |

> ⚠️ **Toàn bộ công việc gần đây chỉ tồn tại trên một chiếc laptop.** Bảy commit — nội dung leap
> 7–10, lớp lưu trữ, chuẩn WHO, mã giảm giá, cấu hình phát hành, hai tài liệu — chưa có trên
> GitHub. Việc đầu tiên của bất kỳ cuộc bàn giao nào là đẩy chúng lên:
>
> ```bash
> cd /Users/mac/Desktop/muby/Muby && git push origin implement-baby-wonder-weeks-expo
> ```
>
> Nhánh `main` **chưa từng được push**. Trên remote mới chỉ có nhánh feature.

Bảy commit đó:

```
f2ddc6a  Document the free cable-to-iPhone testing path
dcbe780  Make the native build work locally, and document the release paths
feee147  Add discount codes to the Premium paywall
3c6975b  Persist what mama records, and derive growth from WHO instead of constants
e9325ab  Fix Today claiming the current leap is over on its calm days
f8fc8dc  Prepare iOS release config + match prototype's bottom-nav fade
e679448  Fill in leap content for leaps 7-10 and blossoming skills for all leaps
```

---

## 3. Chạy dự án

```bash
cd app && npm install
npm start                 # chỉ Metro
npx expo run:ios          # build native + cài vào simulator
npx tsc --noEmit          # typecheck — hiện sạch
```

**Điều kiện môi trường:** Xcode (máy cũ: 27.0), CocoaPods (`brew install cocoapods`), và một
simulator runtime. Nếu `xcrun simctl list runtimes` trống thì `xcodebuild -downloadPlatform iOS`.
Máy bàn giao hiện **đang thiếu runtime** — biên dịch vẫn được, chạy thử thì không.

Expo Go **không dùng được** cho dự án này: App Store Expo Go đang ở SDK 54, app ở SDK 57.

---

## 4. Kiến trúc

```
app/
  App.tsx                  providers: SafeArea → Theme → Auth → Baby → Log → Gate
  eas.json                 profile build: development / preview / production
  plugins/
    with-pod-deployment-target.js   kéo mọi target CocoaPods lên deployment target của app
  src/
    data/
      leapEngine.ts        ❗ trái tim dự án — mọi thứ suy ra từ ngày sinh
      sampleData.ts        nội dung 10 leap (triệu chứng, action, sunnyPlay, bloom, prepSigns)
      who.ts               chuẩn tăng trưởng WHO 2006 + growthVerdict()
      coupons.ts           mã giảm giá cho paywall
    state/
      BabyContext.tsx      hồ sơ bé, lưu theo tài khoản
      LogContext.tsx       ghi chép + số đo, lưu theo tài khoản
    navigation/AppContext.tsx   route/sheet/toast/intensity/premium/trial
    auth/                  OTP không mật khẩu, 2 backend: demo | supabase
    theme/                 token sáng/tối, Txt chọn font theo weight
    mascot/Bong.tsx        linh vật SVG, 11 cảm xúc × 4 bộ đồ
    screens/               Today · leap · growth · me · auth · sheets · shared · DesignSystem
```

**Quy tắc quan trọng:** không hardcode bất cứ thứ gì phụ thuộc tuổi bé. `leapEngine.ts` nhận ngày
sinh (và ngày dự sinh nếu có) rồi trả về toàn bộ trạng thái. Lỗi nặng nhất từng gặp trong dự án đều
là vi phạm quy tắc này.

---

## 5. Đã xong

- 5 tab: Hôm nay · Leap · [Ghi nhanh] · Lớn khôn · Mama, nav nổi 2+FAB+2
- Engine leap động theo ngày sinh/ngày dự sinh, 10 leap đủ nội dung
- Đăng nhập OTP không mật khẩu + Face ID, phiên lưu lại
- Ghi nhanh và Số đo **lưu thật** xuống AsyncStorage theo từng tài khoản
- Biểu đồ tăng trưởng theo dải chuẩn WHO đúng tuổi + giới tính, nhận định tính từ số đo thật
- Premium: reverse trial 7 ngày + mở khoá một lần 199.000đ + **mã giảm giá**
- Chế độ tối đầy đủ, empty state và error state các màn
- Cấu hình phát hành iOS: bundle id, splash, export compliance, eas.json
- Build native Release **đã chạy thành công** tại máy

---

## 6. Chưa xong — theo thứ tự ưu tiên

### 6.1. Chặn phát hành App Store

**In-App Purchase.** `ctx.buyPremium()` trong `src/navigation/AppContext.tsx` chỉ bật một cờ local:

```ts
buyPremium: () => saveRec({ ...rec, purchased: true }),
```

Không có StoreKit, không thanh toán, không biên lai. Apple bắt buộc mở khoá nội dung số phải qua
IAP (**Guideline 3.1.1**) → nộp App Store sẽ bị từ chối. Cần thêm `expo-in-app-purchases` hoặc
RevenueCat, **và** nút **"Khôi phục giao dịch"** (bắt buộc với sản phẩm non-consumable).

Không chặn TestFlight nội bộ — mã `MUBYTEST100` (giảm 100%) đã đủ để tester mở khoá.

### 6.2. Cần kiểm chứng trước khi phát hành

**Bảng WHO trong `src/data/who.ts` do AI chép vào, chưa đối chiếu nguồn chính thức.** File có
comment cảnh báo ngay đầu. Đây là app sức khoẻ trẻ em — một con số sai trong bảng này có thể khiến
app nói với phụ huynh rằng bé nhẹ cân bất thường là bình thường, hoặc ngược lại. **Phải đối chiếu
với https://www.who.int/tools/child-growth-standards/standards trước khi phát hành.**

### 6.3. Chưa rà soát

Các màn này chưa ai soi kỹ: subtab **Lịch** và **Hành trình** của tab Leap, màn **Leap Detail**,
**thư viện bài viết**, **thông báo**.

### 6.4. Việc khác

- Nâng Expo `57.0.2 → 57.0.24` và 8 package khác (`npx expo install --check`)
- `src/auth/config.ts` đang ở `mode: 'demo'` — OTP hiện ngay trong app, tài khoản lưu trên máy.
  Muốn SMS thật thì điền Supabase và đổi sang `'supabase'`
- Chưa chạy `eas init` → `app.json` **chưa có** `extra.eas.projectId`
- Badge vẫn ghi "Tuần nắng đẹp" khi bé đang trong leap (vấn đề câu chữ dùng chung)
- Chưa có chính sách quyền riêng tư, khai báo App Privacy, ảnh chụp màn hình App Store

---

## 7. Quyết định đã chốt và lý do

| Quyết định | Lý do |
|---|---|
| `ios.bundleIdentifier = com.muby.app` | **Không đổi được** sau khi tạo app record. Đổi thì phải đổi ngay bây giờ. |
| `supportsTablet: false` | Layout phone cố định; bật iPad sẽ phải nộp thêm ảnh iPad và các màn giãn xấu. |
| `ITSAppUsesNonExemptEncryption: false` | Khỏi bị hỏi export compliance mỗi lần upload. |
| Mã giảm giá kiểm ở client | Đủ cho promo và test. Mã nằm trong bundle, **đọc ra được** — mã không được rò rỉ thì phải kiểm phía server. |
| Sunny mode gate theo `status` | Gate theo intensity khiến Today tuyên bố "Leap N đã qua rồi" ngay giữa leap. Xem `e9325ab`. |
| `plugins/with-pod-deployment-target.js` | Resource bundle của CocoaPods giữ deployment target từ podspec; Xcode 27 chặn dưới 15.0. |

---

## 8. Bẫy đã gặp — đừng giẫm lại

1. **`project/` là mockup, không phải nguồn chân lý.** Bản prototype là tĩnh, bé luôn ở giữa Leap 4
   với intensity 3, nên nhiều nhánh logic chưa bao giờ chạy ở đó. Port nguyên si sẽ mang theo lỗi —
   đã xảy ra đúng một lần với sunny mode.
2. **Kiểm tra bằng bé ở nhiều độ tuổi khác nhau.** Hầu hết lỗi nặng chỉ lộ ra ở tuổi ngoài vùng
   mặc định (~3.5 tháng) của sample cũ.
3. **`ios/` và `android/` do prebuild sinh và đã gitignore.** Đừng sửa tay, đừng commit. Mọi thay đổi
   native phải đi qua `app.json` hoặc config plugin.
4. **`expo prebuild` đổi npm script `ios`/`android`** sang `expo run:*`. `npm start` vẫn chỉ chạy Metro.

---

## 9. Ba việc nên làm đầu tiên

1. **`git push origin implement-baby-wonder-weeks-expo`** — đưa 7 commit lên GitHub trước đã.
2. **Đối chiếu bảng WHO** trong `src/data/who.ts` với số liệu chính thức.
3. **Chốt đường Premium**: làm IAP thật, hay tạm ẩn nút mua và chỉ phát hành bằng mã giảm giá.
