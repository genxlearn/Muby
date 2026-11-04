# Đưa Muby lên máy người thử

Tài liệu này trả lời hai câu: **cái gì miễn phí được**, và **các bước lên TestFlight**.

---

## 1. Tóm tắt chi phí

| Cách phát hành | Chạy trên | Cần tài khoản gì | Chi phí |
|---|---|---|---|
| **Android APK** (EAS Build) | Điện thoại Android bất kỳ | Expo (free) | **0đ** |
| **iOS simulator build** (EAS hoặc build tại máy) | Máy Mac có Xcode | Không cần gì | **0đ** |
| **iOS trên iPhone của chính mình** (Xcode + Apple ID free) | Đúng chiếc iPhone cắm vào máy | Apple ID thường | **0đ**, hạn 7 ngày |
| **iOS ad hoc** (gửi file cho tester) | iPhone đã đăng ký UDID, tối đa 100 máy/năm | Apple Developer Program | **99 USD/năm** |
| **TestFlight** | iPhone bất kỳ, tối đa 10.000 tester | Apple Developer Program | **99 USD/năm** |

### TestFlight có miễn phí được không?

**Không.** TestFlight nằm trong Apple Developer Program, 99 USD/năm. Tài khoản Apple ID miễn phí
chỉ cho phép chạy app trên thiết bị của chính mình qua Xcode — bảng so sánh chính thức của Apple
ghi rõ TestFlight là ❌ ở cột miễn phí.

Apple có **miễn phí thường niên** nhưng chỉ cho tổ chức phi lợi nhuận, cơ sở giáo dục được công
nhận, và cơ quan nhà nước. Muby là app thương mại (có gói 199.000đ) nên gần như chắc chắn không
thuộc diện này.

### Vì sao không dùng Expo Go cho đỡ tốn?

Trước đây đây là đường miễn phí ngon nhất, nhưng **không còn dùng được cho dự án này**: bản Expo Go
trên App Store đang dừng ở **SDK 54**, trong khi Muby chạy **SDK 57**. Muốn có Expo Go SDK mới trên
iPhone thật thì phải dùng `eas go` để tự build một bản Expo Go riêng rồi phát qua TestFlight —
tức là **vẫn cần tài khoản trả phí**. Expo Go cho *simulator* thì vẫn tải được mọi SDK, miễn phí.

### Kết luận thực tế

- Muốn tester ở xa thử trên **iPhone** → **bắt buộc 99 USD/năm**. Không có đường vòng hợp lệ.
- Muốn **hoàn toàn miễn phí** → phát bản **Android APK**, ai cũng cài được qua link.

---

## 2. Đường miễn phí: Android APK

Chỉ cần tài khoản Expo (miễn phí). Gói Free cho **15 build Android + 15 build iOS mỗi tháng**.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

Profile `preview` trong `eas.json` đã đặt `android.buildType: "apk"` nên ra thẳng file `.apk`.
Build xong EAS trả về một link — gửi link đó cho ai cũng được, họ tải và cài trực tiếp
(máy Android sẽ hỏi xác nhận cài app ngoài Play Store). **Không cần tài khoản Google Play.**

## 3. Đường miễn phí: chạy bản native trên máy mình

Không cần tài khoản nào, không cần mạng:

```bash
cd app && npx expo run:ios --configuration Release
```

Lệnh này prebuild → cài CocoaPods → build bằng Xcode → cài vào simulator. Đây là cách **kiểm tra
trước khi trả tiền** rằng app build native được thật (đúng bundle id, splash, Face ID plugin, font).

---

## 3b. Cắm cáp chạy trên iPhone thật — miễn phí, từng bước

Dùng Apple ID thường (Personal Team). **Không mất đồng nào**, nhưng app **hết hạn sau 7 ngày**.

### Điều kiện

- iPhone chạy **iOS 16.4 trở lên** (app đặt `MinimumOSVersion = 16.4`). Kiểm tra ở
  *Cài đặt → Cài đặt chung → Giới thiệu → Phiên bản phần mềm*. Máy cũ hơn thì xem mục "Nếu iPhone
  chạy iOS cũ hơn 16.4" bên dưới.
- Cáp nối iPhone với máy Mac.
- Xcode đã cài (máy này: Xcode 27.0 ✓).

### Bước 1 — Thêm Apple ID vào Xcode

Mở Xcode → menu **Xcode → Settings…** (phím tắt `⌘ ,`) → tab **Accounts** → nút **+** →
**Apple ID** → đăng nhập bằng Apple ID thường của bạn.

Đăng nhập xong sẽ thấy dòng **"(Personal Team)"** — đó là team miễn phí.

### Bước 2 — Cắm iPhone và cho phép tin cậy

Cắm cáp. Trên iPhone hiện hộp thoại **"Tin cậy máy tính này?" / "Trust This Computer?"** → bấm
**Tin cậy** và nhập mật mã màn hình.

### Bước 3 — Mở project và chọn team ký

```bash
open ios/Muby.xcworkspace
```

> Mở đúng file **`.xcworkspace`**, không phải `.xcodeproj` — mở nhầm sẽ thiếu CocoaPods.

Trong Xcode:

1. Cột trái, bấm vào **Muby** trên cùng (biểu tượng xanh) → chọn **TARGETS → Muby**.
2. Mở tab **Signing & Capabilities**.
3. Tích **Automatically manage signing**.
4. Ô **Team** → chọn **(Personal Team)** của bạn.

### Bước 4 — Chọn chạy bản Release

Mặc định Xcode chạy bản Debug, bản này **cần Metro chạy cùng và cùng mạng Wi-Fi** — rút cáp là
app đứng. Muốn app chạy độc lập, mang đi đâu cũng dùng được:

**Product → Scheme → Edit Scheme…** (`⌘ <`) → mục **Run** bên trái → tab **Info** →
**Build Configuration** đổi thành **Release** → **Close**.

### Bước 5 — Chọn thiết bị và chạy

Trên thanh trên cùng của Xcode, chỗ chọn thiết bị, chọn tên iPhone của bạn (không phải simulator).
Bấm nút **▶ Run** (`⌘ R`).

### Bước 6 — Bật Developer Mode trên iPhone

Lần đầu Xcode sẽ báo lỗi kiểu *"Developer Mode disabled"*. Đây là bước ai cũng vướng — và mục này
**chỉ xuất hiện sau khi Xcode đã thử chạy một lần**:

Trên iPhone: **Cài đặt → Quyền riêng tư & Bảo mật → Chế độ nhà phát triển / Developer Mode** →
bật lên → máy yêu cầu **khởi động lại** → khởi động lại → mở khoá → bấm **Bật**.

Quay lại Xcode bấm **▶ Run** lần nữa.

### Bước 7 — Tin cậy chứng chỉ nhà phát triển

App cài xong nhưng mở lên báo *"Nhà phát triển chưa được tin cậy"*:

**Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị → Ứng dụng nhà phát triển →** chọn Apple ID của
bạn → **Tin cậy**.

Giờ mở app được rồi. Rút cáp mang đi dùng bình thường.

### Những lần sau — chạy thẳng từ terminal

Khi đã ký thành công một lần, không cần mở Xcode nữa:

```bash
npx expo run:ios --device --configuration Release
```

Muốn vừa sửa code vừa xem đổi ngay thì bỏ `--configuration Release` (bản Debug, cần `npm start`
chạy song song và iPhone cùng mạng Wi-Fi với Mac).

### Giới hạn của tài khoản miễn phí

| Giới hạn | Chi tiết |
|---|---|
| **Hết hạn 7 ngày** | App ngưng mở được, phải cắm cáp build lại. Dữ liệu trong app vẫn còn. |
| **3 app cùng lúc** | Một máy chỉ giữ được 3 app ký bằng Personal Team. |
| **10 App ID / 7 ngày** | Đổi bundle ID liên tục sẽ bị chặn tạm. |
| **Chỉ máy cắm trực tiếp** | Không gửi file cho người khác cài được — muốn vậy phải TestFlight. |
| **Không có push notification** | Muby chưa dùng push nên không ảnh hưởng. Face ID vẫn chạy bình thường. |

### Nếu Xcode báo bundle ID không đăng ký được

Lỗi *"The app identifier cannot be registered to your development team"* nghĩa là `com.muby.app`
đã có người khác đăng ký. Sửa `ios.bundleIdentifier` trong `app.json` thành chuỗi chắc chắn chưa ai
dùng, ví dụ `com.<tên-bạn>.muby`, rồi chạy lại:

```bash
npx expo prebuild --platform ios --clean
```

> Chốt bundle ID **ngay bây giờ** và dùng luôn cho TestFlight sau này — vì sau khi tạo app record
> trong App Store Connect thì **không đổi được nữa**.

### Nếu iPhone chạy iOS cũ hơn 16.4

Thêm `"deploymentTarget"` vào `expo.ios` trong `app.json` (ví dụ `"15.1"`), rồi
`npx expo prebuild --platform ios --clean`. Hạ quá thấp có thể làm vài thư viện native không build
được, nên hạ vừa đủ với máy bạn.

---

## 4. Các bước lên TestFlight (sau khi đã trả 99 USD)

### 4.1. Chuẩn bị tài khoản

1. Đăng ký tại <https://developer.apple.com/programs/enroll/> — chọn **Individual** nếu đứng tên cá
   nhân. Cá nhân thường được duyệt trong 24–72 giờ.
2. Bật **xác thực hai lớp** cho Apple ID (bắt buộc).
3. Vào <https://appstoreconnect.apple.com> → **Apps** → **+** → tạo app mới với
   bundle ID `com.muby.app`. (Hoặc để `eas submit` tự tạo ở bước 4.3.)

> ⚠️ Bundle ID `com.muby.app` **không đổi được** sau khi đã tạo app record. Muốn đổi thì đổi trong
> `app.json` **trước** bước này.

### 4.2. Build

```bash
npx eas-cli@latest login
npx eas-cli@latest init          # ghi projectId vào app.json, chỉ cần chạy một lần
npx eas-cli@latest build --platform ios --profile production
```

Lần đầu EAS sẽ hỏi Apple ID và tự tạo certificate + provisioning profile cho bạn — cứ để nó lo,
đừng tự tạo tay trong Xcode. Build chạy trên máy chủ EAS, khoảng 10–25 phút ở hàng chờ gói Free.

### 4.3. Nộp lên App Store Connect

```bash
npx eas-cli@latest submit --platform ios --latest
```

Upload xong, bản build hiện trong **App Store Connect → TestFlight** sau 5–15 phút xử lý.

### 4.4. Mời người thử

- **Internal testing** — tối đa 100 người, phải là thành viên trong team App Store Connect của bạn
  (vai trò Account Holder / Admin / App Manager / Developer / Marketing). **Không qua review**,
  thêm là thử được ngay. Đây là đường bạn nên dùng trước.
- **External testing** — tối đa 10.000 người, chỉ cần email. Phải qua **Beta App Review** (thường
  1–2 ngày) và phải điền mục *Test Information*.

Tester cài app **TestFlight** từ App Store rồi mở link mời. Mỗi bản build sống **90 ngày** trên
TestFlight, hết hạn thì phải đẩy bản mới.

### 4.5. Build sau

`eas.json` đặt `appVersionSource: "remote"` và `autoIncrement: true`, nên build number tự tăng.
Nâng `version` trong `app.json` khi ra bản tính năng mới; còn lại chỉ cần lặp lại 4.2 + 4.3.

---

## 5. Checklist trước khi nộp

Đã xong:

- [x] `ios.bundleIdentifier` = `com.muby.app`
- [x] `ITSAppUsesNonExemptEncryption: false` — khỏi bị hỏi export compliance mỗi lần upload
- [x] Icon đúng quy cách: 1024×1024, không có kênh alpha
- [x] Splash screen đã nối dây (`expo-splash-screen` → `assets/splash-icon.png`)
- [x] Build Release chạy được trên iOS 27 (đã bật `ios.enableSceneSupport`)
- [x] `NSFaceIDUsageDescription` bằng tiếng Việt
- [x] `supportsTablet: false` — khỏi phải nộp ảnh chụp màn hình iPad

Còn thiếu — **chặn phát hành chính thức, không chặn TestFlight nội bộ**:

- [ ] **Icon và splash vẫn là ảnh mẫu của Expo.** `assets/icon.png` là hình chữ "A" xanh kèm
      đường dựng hình; `assets/splash-icon.png` là lưới ô vuông với vòng tròn đồng tâm. Đúng
      **quy cách** nhưng sai **nội dung** — đây là thứ hiện trên màn hình chính và trong
      TestFlight. Cần thay bằng bộ nhận diện Muby (linh vật Bống đã có sẵn trong
      `src/mascot/Bong.tsx`). Kiểm tra luôn `assets/android-icon-*.png` và `favicon.png`.
- [ ] **In-App Purchase cho gói 199.000đ.** Hiện `buyPremium()` chỉ bật một cờ local, không có
      StoreKit. Apple bắt buộc mở khoá nội dung số phải đi qua IAP (Guideline 3.1.1) → sẽ **bị từ
      chối** khi nộp App Store. Kèm theo đó phải có nút **"Khôi phục giao dịch"**.
- [ ] URL **chính sách quyền riêng tư** (bắt buộc với mọi app).
- [ ] Khai **App Privacy** trong App Store Connect (app có lưu số điện thoại, ngày sinh bé, số đo).
- [ ] Ảnh chụp màn hình App Store, mô tả, phân loại độ tuổi.
- [ ] Đối chiếu lại **bảng chuẩn WHO** trong `src/data/who.ts` với số liệu chính thức của WHO.

---

## 6. Ghi chú

- Gói Free của EAS: 15 build Android + 15 build iOS/tháng, hàng chờ thấp, 1 build chạy đồng thời,
  giới hạn 45 phút/build. Không cần thẻ tín dụng.
- Sau khi chạy `expo run:ios` lần đầu, thư mục `ios/` và `android/` được sinh ra. Cả hai đã nằm
  trong `.gitignore` — đừng commit, cứ để `prebuild` sinh lại khi cần.
- `expo prebuild` đổi npm script `ios`/`android` từ `expo start --…` sang `expo run:…`. Muốn chỉ
  khởi động Metro như trước thì dùng `npm start`.
- Build native tại máy cần **CocoaPods** (`brew install cocoapods`) và một **simulator runtime**.
  Nếu `xcrun simctl list runtimes` trống, tải lại bằng `xcodebuild -downloadPlatform iOS` —
  biên dịch thì không cần runtime, nhưng chạy thử thì cần.
- Plugin `plugins/with-pod-deployment-target.js` kéo mọi target của CocoaPods lên bằng deployment
  target của app. Thiếu nó thì Xcode 27 dừng build vì vài resource bundle (`RNCAsyncStorage`,
  `RNSVG`) vẫn khai iOS 12.4/13.4, dưới mức tối thiểu 15.0.
