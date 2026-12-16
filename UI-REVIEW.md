# Soi giao diện — những gì còn lại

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
