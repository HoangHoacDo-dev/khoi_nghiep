# Prompt 04 — CV và Portfolio

Xây giai đoạn 2 dựa trên dữ liệu timeline/evidence đã có:
1. Người học nhập vị trí mục tiêu và chọn các bản ghi/kỹ năng muốn đưa vào CV.
2. Template CV cơ bản có thể tùy chỉnh; dữ liệu hiển thị phải truy nguồn về TimelineEntry.
3. Lưu immutable CvVersion snapshot (nội dung, source entry IDs, template/version, created time).
4. User preview, xác nhận rồi mới export PDF.
5. Portfolio public đầy đủ có scope chọn nội dung; tái sử dụng share-link token/revoke của MVP. QR chỉ trỏ tới share URL, không chứa dữ liệu riêng tư.
6. Share link expiry/revoke dùng cơ chế đã xây.

Test:
- dữ liệu không có trong hồ sơ không xuất hiện trong CV.
- thay đổi entry gốc không sửa CV version cũ.
- không xuất nếu chưa user confirm.
- revoked QR/share không truy cập được.
- public portfolio không lộ email/phone hoặc evidence private nếu chưa chọn.
