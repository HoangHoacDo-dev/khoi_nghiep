# Prompt 03 — Privacy, export, audit và share link

Đọc docs/05_SECURITY_PRIVACY.md trước.

Xây:
1. Export dữ liệu cá nhân (metadata + file package) với job/status nếu cần.
2. Consent record và privacy settings tối thiểu.
3. Audit events cho create/update/delete/export/share/revoke.
4. Share link cơ bản thuộc MVP: token hash, expiry, scope, revoke; chỉ render nội dung entry/evidence người học chọn. QR trỏ tới link này.
5. Deletion request workflow; không tự xóa dữ liệu có legal hold/retention chưa được cấu hình.

Test:
- revoked/expired link không truy cập được.
- link không mở evidence không nằm trong scope.
- owner export chỉ dữ liệu của mình.
- audit không chứa token/file contents/password.
- truy cập public có rate limit và không lộ ID nội bộ dễ đoán.

Chưa đưa AI hoặc thanh toán vào.
