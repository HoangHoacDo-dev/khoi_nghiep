# 05. BẢO MẬT, QUYỀN RIÊNG TƯ VÀ QUẢN TRỊ DỮ LIỆU

## 1. Dữ liệu mặc định riêng tư
- StudentProfile, TimelineEntry, EvidenceAsset và CV mặc định private.
- Chỉ đưa nội dung lên Portfolio khi người học chủ động chọn và xác nhận chia sẻ.
- Không có quyền truy cập chỉ vì role là Admin, Mentor hoặc Organization Manager; phải có policy và scope cụ thể.

## 2. Ownership và phân quyền
- Mọi truy vấn cá nhân phải lọc theo `CurrentUserId` hoặc quyền delegation.
- Không tin `userId` gửi từ client.
- Admin chỉ quản trị tài khoản/cấu hình; truy cập nội dung cá nhân phải có ticket/lý do, quyền tối thiểu và audit.
- Mentor chỉ được assign vào một SupportRequest; quyền hết khi request hoàn tất hoặc bị thu hồi.
- Organization chỉ xem số liệu tổng hợp, trừ trường hợp người học đồng ý rõ ràng cho một dữ liệu cụ thể.

## 3. Minh chứng và file upload
- Private storage, file key ngẫu nhiên; không lưu dưới `wwwroot`.
- Allowlist định dạng và dung lượng do cấu hình.
- Validate extension + MIME + file signature; không tin `Content-Type` từ browser.
- Tạo checksum để phát hiện trùng/lỗi; scan malware khi có môi trường triển khai phù hợp.
- Tệp gốc không tự động public cùng portfolio; cần chọn rõ file/preview được phép chia sẻ.

## 4. Share link và QR
- Token đủ entropy; chỉ lưu hash token.
- Có expiry, revoke, scope theo trường dữ liệu/entry/evidence.
- Revoke phải vô hiệu ngay cả khi link/QR đã được chia sẻ.
- Không đặt thông tin cá nhân trực tiếp trong URL.
- Có rate limit cho endpoint public; log access ở mức tối thiểu, tránh lưu IP quá mức nếu không có căn cứ.

## 5. Xác thực và bảo vệ tài khoản
- ASP.NET Core Identity; password policy cấu hình được; hỗ trợ email confirmation và reset password.
- Refresh token rotation và revoke; bảo vệ cookie/CSRF theo phương án auth được chọn.
- Rate limit login/reset; khóa tạm có kiểm soát để hạn chế brute-force.
- Không log password, token, secret hoặc full resume.

## 6. Quyền dữ liệu chủ thể
- Xem và cập nhật hồ sơ.
- Xuất dữ liệu.
- Ẩn hoặc xóa bản ghi.
- Thu hồi chia sẻ.
- Gửi yêu cầu xóa tài khoản/dữ liệu.
- Xem consent và thông tin mục đích xử lý.

Quy trình xóa phải xét các nghĩa vụ lưu trữ chứng từ/giao dịch và legal hold. Không tự động xóa log pháp lý bắt buộc; cần chính sách retention được cố vấn pháp lý/kế toán phê duyệt.

## 7. AI và sự chính xác
- AI chưa nằm trong MVP.
- Nếu đưa vào giai đoạn sau: chỉ gửi trường dữ liệu cần thiết; ẩn định danh khi có thể; thông báo rõ cho người học; dùng nhà cung cấp có điều khoản xử lý dữ liệu phù hợp.
- AI chỉ gợi ý phân loại/diễn đạt; không được tạo thêm kỹ năng, chức danh, số liệu, chứng chỉ hoặc kết quả.
- Người học xác nhận mọi câu chữ trước khi phát hành CV.
- Không tự đổi trạng thái minh chứng thành Verified.

## 8. Audit, logs, backup
- Ghi ai làm gì, lên thực thể nào, lúc nào, correlation ID và kết quả.
- Không đưa nội dung nhạy cảm vào log.
- Có backup database và metadata file; test restore.
- Mục tiêu thử nghiệm trong đề án: khôi phục hoạt động trong một ngày làm việc.

## 9. Điều kiện go-live
- Không còn lỗi critical/high đã biết ở auth/ownership/upload/share.
- Có privacy notice, terms, consent UX do cố vấn rà soát.
- Kiểm thử truy cập chéo và thu hồi link.
- Quy trình xử lý sự cố dữ liệu và liên hệ người dùng.
- Có backup và diễn tập restore.
- Có kiểm tra quyền tác giả/quyền chia sẻ với sản phẩm học tập.
