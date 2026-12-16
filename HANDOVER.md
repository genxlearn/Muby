# Muby — Hồ sơ bàn giao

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
