# Muby 1.0: nội dung cho App Store Connect

Bản nháp để dán vào App Store Connect. Ngôn ngữ chính: Tiếng Việt.

## Đã chốt để điền

| Ô | Giá trị | Giới hạn |
|---|---|---|
| App Name | `Muby - Tuần khủng hoảng của bé` | 30/30 ký tự |
| Subtitle | `Cùng mẹ vượt qua từng Leap` | 26/30 ký tự |
| Primary category | Lifestyle | |
| Secondary category | Health & Fitness | |

**Vì sao tách ý "Cùng mẹ vượt qua tuần khủng hoảng của bé" làm hai:** cả câu dài 47 ký
tự, App Name và Subtitle mỗi ô chỉ nhận 30. Tên giữ phần mẹ sẽ gõ tìm ("tuần khủng
hoảng"), subtitle giữ phần "cùng mẹ vượt qua". Không lặp chữ giữa hai ô vì App Store chỉ
tính mỗi từ một lần khi tìm kiếm. Tên dưới icon trên màn hình iPhone vẫn là "Muby".

**Vì sao không có chữ "Wonder Weeks" trong tên và subtitle:** "The Wonder Weeks" là thương
hiệu của bên khác. Guideline 2.3.7 của Apple cấm dùng tên thương hiệu của người khác
trong metadata, và 5.2.1 nói về sở hữu trí tuệ. Để chữ đó trong subtitle hay keywords là
cớ dễ bị từ chối nhất.

**Vì sao Lifestyle trước Health & Fitness:** Apple không có danh mục "Nuôi dạy con".
Health & Fitness làm app bị soi theo các quy định về sức khoẻ (1.4.1) kỹ hơn, trong khi
Muby là lịch và nhật ký, không chẩn đoán gì. Lifestyle an toàn hơn; Health & Fitness để
làm danh mục phụ cho mẹ duyệt tìm vẫn thấy.

## Bản nháp, chờ Đức duyệt

### Promotional Text (170 ký tự, sửa được bất cứ lúc nào không cần nộp lại)

> Biết trước tuần nào bé hay quấy, vì sao, và mẹ có thể làm gì. Dữ liệu của bé chỉ nằm trên máy mẹ.

### Keywords (100 ký tự, phân cách bằng dấu phẩy, không có dấu cách sau dấu phẩy)

```
em bé,sơ sinh,mẹ bỉm,nhật ký bé,cữ bú,giấc ngủ,phát triển,cân nặng,chiều cao,quấy khóc
```

Không đưa "Muby", "leap", "tuần", "khủng hoảng" (đã có trong tên và subtitle), không đưa "wonder weeks" (thương hiệu).

### Description

> Muby giúp mẹ biết trước những tuần bé hay quấy khóc, bám mẹ, ngủ không yên, và hiểu
> vì sao.
>
> Trong khoảng 18 tháng đầu, bé trải qua 10 giai đoạn phát triển nhảy vọt, gọi là Leap. Muby tính
> lịch Leap theo ngày dự sinh của bé, cho mẹ thấy bé đang ở đâu, Leap tiếp theo bắt đầu khi
> nào, và mẹ có thể làm gì trong từng giai đoạn.
>
> MẸ CÓ GÌ TRONG MUBY
> • Lịch 10 Leap tính theo ngày dự sinh, dự báo 7 ngày tới
> • Dấu hiệu thường gặp ở từng Leap và cách mẹ có thể thử
> • Trò chơi cùng bé phù hợp với điều bé đang học
> • Nhật ký bú, ngủ, thay tã và các mốc phát triển
> • Theo dõi cân nặng, chiều cao, vòng đầu
> • Lời nhắc trước khi Leap mới bắt đầu
> • Khoá ứng dụng bằng Face ID
>
> DỮ LIỆU CỦA BÉ Ở LẠI TRÊN MÁY MẸ
> Muby không có tài khoản, không có máy chủ, không quảng cáo. Mọi thông tin mẹ nhập chỉ
> nằm trên iPhone của mẹ.
>
> MUBY PREMIUM
> Mở khoá toàn bộ trò chơi và nội dung cho mọi Leap. Trả một lần, dùng mãi, không gói
> định kỳ.
>
> Muby không thay thế bác sĩ. Khi bé có dấu hiệu bất thường, mẹ hãy đưa bé đi khám.

Đã kiểm: Leap 10 kết thúc ở tuần 79,5 (khoảng 18 tháng) theo sampleData.ts, nên dùng "khoảng 18 tháng", không dùng "20 tháng".

## URL

| Ô | Giá trị |
|---|---|
| Privacy Policy URL | `https://genxlearn.github.io/Muby/privacy/` (sau khi bật GitHub Pages) |
| Support URL | `https://genxlearn.github.io/Muby/support/` |
| Marketing URL | bỏ trống |

Nguồn hai trang nằm trong `docs/`. Email liên hệ trên hai trang: genx.learn@gmail.com.
