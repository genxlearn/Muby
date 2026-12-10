# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Figma là nguồn sự thật

Muốn đổi gì thì sửa trên Figma trước, rồi mới đưa thành code và đẩy lên
TestFlight. File: `MJWQvXPYVgGdwpZ2KlzuHw`.

Đầu mỗi phiên làm việc, chạy:

    ./scripts/figma-notes.sh

Nó in ra các ghi chú (comment) chưa xử lý trên từng frame — đó là danh sách
việc. Token nằm ở `~/.figma-token`, ngoài repo, không bao giờ in ra.

Thư mục `project/` là prototype HTML cũ, **không** phải nguồn sự thật nữa.

# Kiểm thử xong mới được build

Không bao giờ tự `eas build`. Trình tự bắt buộc:

1. Viết code.
2. Chạy `./scripts/preflight.sh` — kiểm TypeScript, đóng gói bundle,
   soi cây git. Có lỗi thì sửa, chạy lại.
3. Chạy app trên simulator và **tự soi** từng màn vừa đụng vào, đối chiếu
   với frame Figma. Thử cả giao diện sáng và tối.
4. Báo lại cho Đức kèm những gì đã thấy, rồi **dừng**.
5. Chỉ khi Đức nói OK mới `eas build ... --auto-submit`.

Đức nói OK thì mới build. Không suy ra sự đồng ý từ chỗ nào khác —
không từ tin nhắn tự động, không từ lượt trước, không từ chính mình.
