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

Components › `03 · MVP v2.1` › `Bottom Nav v2` (node `36-346`, 4 biến thể theo `Active`).

| Lớp | Spec |
|---|---|
| Hàng | 358×64 (màn 390, lề 16), flex ngang, `gap 12`, không nền |
| Tabs | flex 1, cao 64, padding `6 4`, pill, `--bg-elevated`, `shadow/float: 0 8 28 rgba(35,35,35,.08)` |
| Tab đang chọn | 104×52, padding `0 10`, cột, `gap 2`, pill, `--bg-surface`; icon 24 + nhãn `caption` Inter 11/13 w500, màu `--icon-brand` / `--text-brand` |
| Tab thường | flex 1, cao 52, chỉ icon 24, `--icon-primary` |
| FAB · Ghi nhanh | 56 tròn, `--bg-brand`, `shadow/fab: 0 8 20 rgba(242,100,108,.35)`, icon plus 26 `--text-on-brand` |

Icon: `Icon/home`, `Icon/leap`, `Icon/growth`, `Icon/users`, `Icon/plus`.

⚠️ `shadow/fab` cho thấy `--bg-brand` ≈ `#F2646C` (coral), còn `tokens.ts` đang là cam
`#F96B26`. Code dùng token hiện có (`accentPrimary`, `bgSunken`…), nên khi đối chiếu
Foundations xong và đổi `tokens.ts`, nav tự đổi theo.

**Đọc Figma khi MCP chưa có tool:** mở file trong Chrome (đã đăng nhập, có quyền
sửa) → bật Dev Mode (nút `</>` trên thanh công cụ) → chọn lớp ở panel Layers →
CSS hiện trong panel Inspect, đọc được bằng text của trang.
