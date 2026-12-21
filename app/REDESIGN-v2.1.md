# Muby — làm lại UI theo Figma MVP v2.1

> Viết ngày 2026-12-09. Nguồn: đọc trực tiếp file Figma ở chế độ **xem ẩn danh**
> (chưa có Dev Mode), nên mọi con số về màu/spacing trong tài liệu này **chưa có**.
> Phần chữ thì đọc được rõ và chép lại bên dưới.

## 0. Nguồn chân lý

**Figma — "Muby — UI v2.0 (Peachy design system)"**

- File key: `MJWQvXPYVgGdwpZ2KlzuHw`
- https://www.figma.com/design/MJWQvXPYVgGdwpZ2KlzuHw/Muby-%E2%80%94-UI-v2.0--Peachy-design-system-

⚠️ **`project/` trong repo KHÔNG còn là nguồn chân lý.** Đó là prototype HTML thế hệ
trước (`Baby Wonder Weeks v3/v4`, `Muby App v6`). App hiện tại được dựng từ nó, nên
app đang hiện thực hoá design đời cũ. Đừng so app với `project/` nữa.

### Cấu trúc file Figma

| Page | Dùng để |
|---|---|
| Cover | bìa |
| **Foundations** | **token thật: màu, typography, spacing, variable** |
| **Components** | **component, có `Bottom Nav v2`** |
| Screens – Light | toàn bộ màn, chia section A–F |
| **IA · MVP v2.1** | phân tích điều hướng + nguyên tắc + bảng di trú |
| App Icon | icon |

### Node ID đã biết

| Node | ID |
|---|---|
| Section `F · MVP v2.1` | `39-2151` |
| Frame `Ghi chú MVP` | `44-2707` |
| Page `IA · MVP v2.1` | `38-39` |

### Section trong "Screens – Light"

```
A · Đăng nhập & Onboarding
B · Hôm nay
C · Leap
D · Lớn khôn
E · Mama & hệ thống
F · MVP v2.1          ← không phải bộ màn đầy đủ, xem dưới
```

`F` là **danh sách phạm vi + thứ tự triển khai MVP**, gồm bản `v2` ghi đè lên B/C
và các màn mới. Màn nền vẫn lấy từ B–E.

```
Ghi chú MVP
F1 · Cộng đồng (sắp ra mắt)      ← mới
B10 · Đếm giờ ngủ (đang chạy)    ← mới
B9 · Đếm giờ bú mẹ               ← mới
C4 v2 · Leap chi tiết + Bé đang học
B4 v2 · Ghi nhanh · Cữ ăn
B1 v2 · Hôm nay (trong leap)
```

## 1. Ghi chú MVP (chép từ frame `44-2707`)

> **MVP v2.1 · Thứ tự:** B1 v2 Hôm nay (gọn, 5 khối) → B4 v2 Ghi nhanh có chọn giờ
> → C4 v2 Leap + Bé đang học (không lưu ảnh) → B9 Đếm giờ bú mẹ → B10 Đếm giờ ngủ
> → F1 Cộng đồng sắp ra mắt.
>
> **Điều hướng mới:** component "Bottom Nav v2" (4 tab trong thanh riêng trắng, nút +
> tách riêng bên phải). Trang Mama mở từ ảnh đại diện góc trên. Khối khoá Premium ở
> C4 giữ nguyên, chờ quyết định về gói Premium. Phân tích IA ở trang "IA · MVP v2.1".

## 2. Điều hướng — trước và sau

### Hiện tại (= app đang chạy): 4 tab + nút ghi nhanh giữa

| Tab | Nội dung |
|---|---|
| Hôm nay | **14 khối nội dung**, EASY, Nhật ký, Thông báo |
| Leap | Hôm nay, Lịch 77 tuần, Hành trình, Chi tiết leap |
| Lớn khôn | Biểu đồ, Thêm đo lường, Thư viện |
| Mama | Hồ sơ bé, Premium, Cài đặt |

> Vấn đề (lời Figma): *Hôm nay ôm cả nội dung của Leap và Lớn khôn nên dài;
> Mama chiếm một tab dù ít dùng.*

### MVP v2.1: Hôm nay · Leap · Lớn khôn · Cộng đồng · nút + bên phải

| Đích | Nội dung |
|---|---|
| Hôm nay | Trạng thái sống · Đồng hồ đang chạy · Leap hôm nay + 7 ngày · 1 việc nên làm · Thống kê 3 ô · Vừa ghi (2) |
| Leap | Bống nhận thấy · Biểu hiện, việc nên làm · Sunny Play · Lịch, Hành trình · **Chi tiết: Bé đang học (mới)** |
| Nút + (phải) | Ghi nhanh + chọn giờ · **Đếm giờ bú mẹ (mới)** · **Đếm giờ ngủ (mới)** · Hộp đồ bé |
| Lớn khôn | Biểu đồ · Hôm nay của bé · Thư viện, EASY · Nhật ký |
| Cộng đồng | Sắp ra mắt · Đăng ký nhận tin · Nhóm Zalo theo leap |

> *Mama chuyển lên ảnh đại diện góc trên của mọi tab. Cộng đồng ở trạng thái
> "Sắp ra mắt" trong bản MVP.*

**Hệ quả với code:** `Tab` trong `src/navigation/AppContext.tsx` đổi tập giá trị —
bỏ `me` khỏi bottom nav, thêm `community`. `BottomNav` trong
`src/components/nav.tsx` phải dựng lại: FAB tròn ở giữa → nút + tách riêng bên phải,
4 tab nằm trong thanh trắng riêng.

## 3. Nguyên tắc màn Hôm nay — "trả lời 2 câu hỏi trong 5 giây"

1. **Bé đang thế nào?** → trạng thái sống + thẻ Leap hôm nay
2. **Mình nên làm gì tiếp?** → một việc nên làm, nút ghi nhanh bên phải
3. **Tối đa 6 khối.** Đếm cả khối có điều kiện. Khối thứ 7 phải **thay thế** khối khác.
4. **Mỗi khối một lối sâu hơn** — "Thêm ở Leap", "Xem tất cả" thay vì kéo dài màn.
5. **Không bán hàng ở Hôm nay** — không paywall, không sản phẩm.
6. Mục tiêu đo sau khi ra mắt: chiều dài màn từ **~4–5 xuống ~1,6 màn hình**.

## 4. Bảng di trú từng khối

Figma phân tích thẳng vào `Today.tsx` hiện tại. Đọc ở độ phân giải thấp nên
**cột trái bị khuyết chữ** — cần đọc lại khi có Dev Mode.

| Khối (hiện tại) | Quyết định | Đi đâu / vì sao |
|---|---|---|
| …chào, ảnh đại diện | Giữ | Ảnh đại diện mở trang Mama |
| …độ leap | Giữ (gộp) | Gộp vào thẻ Leap hôm nay |
| …hôm nay + dự báo 7 | Giữ | Lõi giá trị của Muby |
| …hết 10 leap | Giữ (có điều kiện) | Chỉ khi trạng thái đã xong |
| …"ap" và "Chuẩn bị" | Chuyển | Leap › Hôm nay (thẻ ngữ cảnh) |
| …thấy | Chuyển | Leap › Hôm nay, đầu trang |
| …a bé (gợi ý ngày) | Chuyển | Lớn khôn |
| …ên giờ (thống kê) | Giữ (thu gọn) | 3 ô: ăn, ngủ, tã; chạm để ghi |
| …hường thấy | Chuyển | Leap › Hôm nay |
| …eap N (nhiều thẻ) | Thu gọn | 1 việc nên làm, còn lại ở Leap |
| … / Bloom | Chuyển | — |
| …iệu EASY | Chuyển | — |

## 5. B1 v2 · Hôm nay — khác app hiện tại thế nào

| | App đang chạy | Figma B1 v2 |
|---|---|---|
| Tiêu đề | "Chào buổi sáng, mama 💛" + "12 tháng 13 ngày" | **"Thứ Năm của Bống ⌄"** + "Bống · 15 tuần 2 ngày" |
| Avatar | góc phải, cạnh chuông | **góc trái**, chuông sang phải |
| Hero | thẻ gradient cam lớn, chữ trắng | **bỏ** — thay bằng hệ thẻ trắng |
| Trạng thái sống | không có | **"Đang thức · 1 giờ 20 phút"** + lần bú cuối |
| Leap | nằm trong thẻ cam | thẻ trắng riêng: `Leap 4` · `Ngày 5/14` · progress · mốc ngày |
| 7 ngày tới | nằm trong thẻ cam | section riêng, có "Xem chi tiết" |
| Cuối màn | "Biểu hiện thường thấy", "Giúp bé hợp tác…" | "Việc nên làm hôm nay" + "Thêm ở Leap" |

## 6. Thứ tự triển khai

1. **Bottom Nav v2 + routing** — đụng mọi màn, làm trước ✅ (2026-12-09)
2. **Hôm nay v2** (B1 v2) — theo bảng di trú mục 4
3. **Leap** nhận nội dung chuyển sang + "Bé đang học"
4. **Ghi nhanh v2** (B4 v2) — thêm chọn giờ
5. **Đếm giờ bú / Đếm giờ ngủ** (B9, B10) — *không phải việc UI*: cần timer chạy
   nền, lưu trạng thái qua lần đóng app
6. **Cộng đồng** (F1) — placeholder "Sắp ra mắt"

## 7. Việc còn phải làm trước khi code

- [ ] Đọc page **Foundations** → đối chiếu variable thật với `src/theme/tokens.ts`
- [x] Đọc page **Components** → spec `Bottom Nav v2` (xem mục 9, đã dựng ở bước 1)
- [ ] Đọc lại **bảng di trú** mục 4 cho đủ chữ (hiện khuyết cột trái)
- [ ] Đọc spec từng frame: B1 v2, B4 v2, C4 v2, B9, B10, F1
- [ ] Chốt: Premium/paywall đi đâu, khi Hôm nay không được bán hàng nữa

## 8. Truy cập Figma

Server MCP chính thức **đã cài và đã xác thực**:

```
plugin:figma:figma: https://mcp.figma.com/mcp (HTTP) - ✔ Connected
```

Đăng nhập lại khi hết hạn:

```
claude mcp login plugin:figma:figma
```

⚠️ Tool của server chỉ nạp **lúc session khởi động**. Nếu xác thực giữa chừng thì
phải **mở session mới** mới thấy tool.

Trước mỗi lần gọi `use_figma`, nạp skill `figma:figma-use` (bắt buộc).

## 9. Spec `Bottom Nav v2` (đọc ở Dev Mode, 2026-12-09)

Components › `03 · MVP v2.1` › `Bottom Nav v2` (node `36-346`). Cập nhật 18/12/2026 cho ba tab đang dùng. Cộng đồng vẫn ẩn.

| Lớp | Spec |
|---|---|
| Hàng | 358×64 (màn 390, lề 16), flex ngang, `gap 12`, không nền |
| Tabs | flex 1, cao 64, padding `6 4`, pill, `--bg-elevated`, `shadow/float: 0 8 28 rgba(35,35,35,.08)` |
| Tab đang chọn | flex 1, cao 52, padding `0 10`, cột, `gap 2`, pill, `--bg-surface`, icon 24 + nhãn `caption` Inter 11/13 w500, màu `--icon-brand` / `--text-brand` |
| Tab thường | flex 1, cao 52, icon 24 và nhãn 11/13 w500, `gap 2`, màu chính |
| FAB · Ghi nhanh | 56 tròn, `--bg-brand`, `shadow/fab: 0 8 20 rgba(242,100,108,.35)`, icon plus 26 `--text-on-brand` |

Icon: `Icon/home`, `Icon/leap`, `Icon/growth`, `Icon/users`, `Icon/plus`.

⚠️ `shadow/fab` cho thấy `--bg-brand` ≈ `#F2646C` (coral), còn `tokens.ts` đang là cam
`#F96B26`. Code dùng token hiện có (`accentPrimary`, `bgSunken`…), nên khi đối chiếu
Foundations xong và đổi `tokens.ts`, nav tự đổi theo.

**Đọc Figma khi MCP chưa có tool:** mở file trong Chrome (đã đăng nhập, có quyền
sửa) → bật Dev Mode (nút `</>` trên thanh công cụ) → chọn lớp ở panel Layers →
CSS hiện trong panel Inspect, đọc được bằng text của trang.

## 10. Foundations — số thật (REST API, 2026-12-09)

Lấy qua `GET /v1/files/MJWQvXPYVgGdwpZ2KlzuHw/nodes?ids=3:6,3:186,3:255` nên đây là
giá trị chính xác, không phải đọc từ ảnh. **Chỉ có mode Light** — xem §10.5.

Mô tả của chính trang Foundations:
> Foundations rút từ Peachy iOS UI Kit · Fraunces cho tiêu đề & giọng Bống ·
> Inter cho số, nhãn, nội dung · **Màu thương hiệu coral #F2646C**

### 10.1 Màu (51 token, collection `Color`, mode Light)

| Nền | | Thương hiệu | |
|---|---|---|---|
| `bg/canvas` | `#FAFAFA` | `bg/brand` | `#F2646C` |
| `bg/base` | `#FFFFFF` | `bg/brand-pressed` | `#E5565D` |
| `bg/surface` | `#F5F5F5` | `bg/brand-subtle` | `#FFF0F0` |
| `bg/elevated` | `#FFFFFF` | `bg/brand-tonal` | `#FFE4E5` |
| `bg/inset` | `#F5F5F5` | `bg/glow-peach` | `#FFD6C2` |
| `bg/inverse` | `#222222` | `bg/glow-pink` | `#FFBDBE` |
| `bg/disabled` | `#E7E7E7` | | |

| Chữ | | Viền & icon | |
|---|---|---|---|
| `text/primary` | `#222222` | `border/default` | `#E7E7E7` |
| `text/secondary` | `#6B6B6B` | `border/strong` | `#A3A3A3` |
| `text/placeholder` | `#A3A3A3` | `border/focus` | `#F2646C` |
| `text/brand` | `#E5565D` | `border/ai` | `#8A6EE2` |
| `text/ai` | `#7259CF` | `icon/primary` | `#222222` |
| `text/success` | `#099D78` | `icon/secondary` | `#6B6B6B` |
| `text/warning` | `#CFA101` | `icon/brand` | `#E5565D` |
| `text/danger` | `#B42318` | `icon/ai` | `#7259CF` |

| Bống nhận thấy (AI) | | Trạng thái | |
|---|---|---|---|
| `bg/ai` | `#9B82F0` | `bg/success` | `#07C496` |
| `bg/ai-subtle` | `#F6F4FF` | `bg/success-subtle` | `#E3FDF2` |
| `bg/ai-tonal` | `#E3DEFF` | `bg/warning` | `#CFA101` |
| | | `bg/warning-subtle` | `#FEF5E0` |
| | | `bg/danger` | `#B42318` |
| | | `bg/danger-subtle` | `#FFF1F0` |

| Hoạt động | bg | fg |
|---|---|---|
| `activity/feed` (Ăn) | `#FEF4EB` | `#EF8C0F` |
| `activity/sleep` (Ngủ) | `#F0F7FE` | `#2288E8` |
| `activity/diaper` (Tã) | `#E3FDF2` | `#099D78` |
| `activity/growth` (Lớn) | `#FEF5E0` | `#CFA101` |

| Cường độ Leap (1 nắng → 5 bão) | |
|---|---|
| `leap/1` `#07C496` · `leap/2` `#7CE2BD` · `leap/3` `#F2BE3A` · `leap/4` `#EF8C0F` · `leap/5` `#F2646C` | |

### 10.2 So với `tokens.ts` hiện tại — đổi gần như toàn bộ

| | Cũ (app) | Mới (Figma) |
|---|---|---|
| Nền | `#FFF9F4` kem ấm | `#FAFAFA` xám trung tính |
| Thương hiệu | `#F96B26` **cam** | `#F2646C` **coral** |
| Chữ chính | `#201A15` nâu đen | `#222222` trung tính |
| Chữ phụ | `#6E655C` ấm | `#6B6B6B` trung tính |
| Cường độ | `intensity/1–5` sage→gạch | `leap/1–5` teal→coral |

Bảng màu chuyển từ **ấm/đào** sang **xám trung tính + điểm coral**. Nhóm mới hoàn
toàn: AI (tím), Hoạt động (ăn cam · ngủ xanh · tã lục · lớn vàng).

Không có trong Foundations: `gradientHero` (thẻ hero cam đã bị bỏ ở B1 v2),
`char*` và `onesie*` (màu của Bống — giữ nguyên, nằm ở nơi khác).

### 10.3 Typography — Fraunces (tiêu đề) + Inter (số, nhãn, nội dung)

| Vai trò | Font | size/line | weight | letter-spacing |
|---|---|---|---|---|
| title/2xl | Fraunces | 40/44 | 400 | −0.40 |
| title/xl | Fraunces | 34/41 | 400 | 0 |
| title/lg | Fraunces | 22/28 | 400 | 0 |
| voice (giọng Bống) | Fraunces | 17/24 | 400 | 0 |
| label/caps | Inter | 12/16 | 600 | **+0.96** |
| number/5xl | Inter | 64/72 | 600 | 0 |
| number/4xl | Inter | 48/56 | 600 | 0 |
| number/3xl | Inter | 40/44 | 600 | −0.80 |
| number/2xl | Inter | 28/34 | 600 | −0.28 |
| number/xl | Inter | 22/28 | 600 | 0 |
| number/lg | Inter | 20/26 | 600 | −0.20 |
| headline | Inter | 17/22 | 600 | 0 |
| body/lg | Inter | 17/24 | 400 | 0 |
| body | Inter | 15/20 | 400 | 0 |
| body/medium | Inter | 15/20 | 500 | 0 |
| body/semibold | Inter | 15/20 | 600 | 0 |
| footnote | Inter | 13/18 | 500 | 0 |
| footnote/semibold | Inter | 13/18 | 600 | 0 |
| caption | Inter | 11/13 | 500 | 0 |
| caption/semibold | Inter | 11/13 | 600 | 0 |

⚠️ Fraunces ở đây là **weight 400** cho mọi tiêu đề. App đang dùng 600/700 cho
tiêu đề — đó là một phần lý do chữ trông "nặng" hơn design.

### 10.4 Spacing · Radius · Shadow

> Lề màn hình 20 · padding thẻ 20 · khoảng cách giữa thẻ 16 · bo góc thẻ 16,
> thẻ lớn 24, sheet 32 · nút dạng viên thuốc.

```
space:  2xs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 20 · 2xl 24 · 3xl 32 · 4xl 40 · 5xl 48
        screen-margin 20 · card-padding 20
radius: data 4 · sm 8 · md 12 · card 16 · lg 16 · xl 24 · 2xl 32 · sheet 32 · pill 9999
```

| Shadow | Giá trị |
|---|---|
| `shadow/card` | `0 8px 32px 1px rgba(35,35,35,.04)` |
| `shadow/float` | `0 8px 28px rgba(35,35,35,.08)` |
| `shadow/fab` | `0 8px 20px rgba(242,100,108,.35)` |
| `shadow/sheet` | `0 -4px 24px rgba(0,0,0,.12)` |

### 10.5 ⚠️ Chưa có mode Dark

Collection `Color` **có** mode Dark, nhưng đọc không được: API biến trả 403
(`file_variables:read` chỉ có ở gói Enterprise), còn REST node API chỉ trả màu đã
resolve theo mode hiện tại của khung — đang là Light. Trang màn hình cũng tên
"Screens – **Light**".

App hiện **có** dark mode. Hai cách gỡ:
1. Đổi mode khung `Màu · Light / Dark` sang Dark trong Figma rồi fetch lại — sửa
   file nhưng đảo lại được.
2. Chốt là MVP v2.1 chỉ ra mắt light mode, tạm khoá dark.

Cần bạn quyết định trước khi viết lại `tokens.ts` phần dark.

## 11. Trang "IA · MVP v2.1" — đọc đủ qua API (2026-12-09)

Bản §4 trước đây đọc từ ảnh chụp nên cột trái bị cắt. Đây là bản đầy đủ, lấy
qua `GET /nodes?ids=38:39` — thay thế §4.

### 11.1 Kiểm kê màn Hôm nay: 14 khối → 6

Mỗi khối bị hỏi một câu: *mẹ có cần nó trong 5 giây đầu mở app không?*

| Khối | Quyết định | Đi đâu / vì sao |
|---|---|---|
| Đầu trang: chào, ảnh đại diện, chuông | **Giữ** | Ảnh đại diện mở trang Mama |
| Thanh tiến độ leap | **Giữ (gộp)** | Gộp vào thẻ Leap hôm nay |
| Thẻ Leap hôm nay + dự báo 7 ngày | **Giữ** | Lõi giá trị của Muby |
| Chúc mừng hết 10 leap | **Giữ (có điều kiện)** | Chỉ khi trạng thái đã xong |
| Thẻ "Sau leap" / "Chuẩn bị leap" | Chuyển | Leap › Hôm nay (thẻ ngữ cảnh) |
| Bống nhận thấy | Chuyển | Leap › Hôm nay, đầu trang |
| Hôm nay của bé (gợi ý ngày nắng) | Chuyển | Lớn khôn |
| Hôm nay đến giờ (thống kê) | **Giữ (thu gọn)** | 3 ô: ăn, ngủ, tã; chạm để ghi |
| Biểu hiện thường thấy | Chuyển | Leap › Hôm nay |
| Giúp bé ở Leap N (nhiều thẻ) | **Thu gọn** | 1 việc nên làm, còn lại ở Leap |
| Sunny Play / Bloom | Chuyển | Leap › Hôm nay (ngày nắng) |
| Thẻ giới thiệu EASY | Chuyển | Lớn khôn › Thư viện |
| Vừa ghi (3 dòng) | **Giữ (2 dòng)** | "Xem tất cả" mở Nhật ký |
| Banner nhắc nhở | **Bỏ** | Thay bằng thông báo đẩy |
| 🆕 Trạng thái sống | **Thêm** | Đang thức/ngủ, lần bú, tã gần nhất |
| 🆕 Đồng hồ đang chạy | **Thêm** | Khi đang đếm giờ bú hoặc ngủ |

### 11.2 Điều hướng sau v2.1

| Tab | Chứa |
|---|---|
| **Hôm nay** | Trạng thái sống · Đồng hồ đang chạy · Leap hôm nay + 7 ngày · 1 việc nên làm · Thống kê 3 ô · Vừa ghi (2) |
| **Leap** | Bống nhận thấy · Biểu hiện, việc nên làm · Sunny Play · Lịch, Hành trình · Chi tiết: Bé đang học 🆕 |
| **Lớn khôn** | Biểu đồ · Hôm nay của bé · Thư viện, EASY · Nhật ký |
| **Cộng đồng** | Sắp ra mắt · Đăng ký nhận tin · Nhóm Zalo theo leap |
| **Nút + (phải)** | Ghi nhanh + chọn giờ · Đếm giờ bú mẹ 🆕 · Đếm giờ ngủ 🆕 · Hộp dỗ bé |

> Vấn đề đang chữa: *Hôm nay ôm cả nội dung của Leap và Lớn khôn nên dài; Mama
> chiếm một tab dù ít dùng.*

### 11.3 Năm nguyên tắc cho màn Hôm nay

1. **Trả lời 2 câu hỏi trong 5 giây** — *Bé đang thế nào?* (trạng thái sống +
   thẻ Leap, mọi thứ khác là phụ) và *Mình nên làm gì tiếp?* (một việc nên làm,
   nút ghi nhanh bên phải thanh điều hướng).
2. **Tối đa 6 khối** — đếm cả khối có điều kiện. Khối thứ 7 phải thay một khối cũ.
3. **Mỗi khối một lối sâu hơn** — "Thêm ở Leap", "Xem tất cả" thay vì kéo dài màn.
4. **Không bán hàng ở Hôm nay** — không paywall, không sản phẩm khi bé đang khóc
   nhiều (mức 4–5).
5. **Đo sau khi ra mắt** — chiều dài màn từ ~4–5 xuống **~1,6 màn hình**; tỷ lệ
   chạm vào trạng thái sống hoặc nút + trong phiên đầu ngày; số ngày có ≥3 ghi chép.

### 11.4 Motion — "chuyển động có việc để làm"

Mỗi chuyển động phải phản hồi một cú chạm, báo một trạng thái, hoặc dẫn mắt tới
nội dung mới. Không chạy liên tục ở chỗ mẹ đang đọc. **Tắt hết khi máy bật
"Giảm chuyển động".**

| Loại | Thông số | Dùng ở |
|---|---|---|
| Chạm (press) | thu nhỏ 0.97 trong 90ms, trả về 160ms | Thẻ, dải trạng thái, nút + |
| Vào màn (enter) | mờ→rõ, trượt lên 10px, 280ms, lệch 50ms mỗi khối | Hôm nay lần đầu mở; đổi tab 200ms |
| Đổi tab | Giữ nguyên chiều rộng và nhãn, đổi màu tab được chọn | Thanh điều hướng |
| Bống 3D và hoa | Phát một lần trong 1,44 giây khi máy rảnh, sau khi đã hiện ảnh tĩnh ít nhất 550 ms | Minh họa lớn, trừ khi Bống khóc hoặc đồng hồ ngủ đang chạy |
| Trạng thái sống | nhịp thở 1,6s, phóng 1,35 và mờ dần | Chấm đồng hồ đang chạy, vòng quanh nút bên đang bú |
| Ru ngủ | **đứng yên** (bỏ nhịp thở 4s theo unslop) | Vòng tròn Bống khi bé đang ngủ |
| Hoàn thành | lò xo 0.6 → 1 (friction 5, tension 160) | Dấu tích "Bé đang học" |
| Easing | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Mọi chuyển động vào |

**Không làm:** không nảy, không trôi lặp (Bống đứng yên), không animate độ rộng.
Dấu tích hiện mượt ease-out, tab luôn hiện chữ. Không animate chữ đang đọc,
biểu đồ, hay khi bé đang khóc nhiều (mức 4–5).

### 11.5 Node ID của các khung MVP v2.1

| Khung | Node | Kích thước |
|---|---|---|
| B1 v2 · Hôm nay (trong leap) | `39:2152` | 390×1538 |
| B4 v2 · Ghi nhanh · Cữ ăn + chọn giờ | `42:2416` | 390×844 |
| C4 v2 · Leap chi tiết + Bé đang học | `42:2468` | 390×1418 |
| B9 · Đếm giờ bú mẹ | `42:2603` | 390×844 |
| B10 · Đếm giờ ngủ (đang chạy) | `42:2671` | 390×844 |
| F1 · Cộng đồng (sắp ra mắt) | `42:2723` | 390×844 |

1538 ÷ 844 = **1,82 màn hình** — khớp mục tiêu "~1,6 màn" ở §11.3.
