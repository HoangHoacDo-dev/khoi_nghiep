# Prompt 06 — Kiểm thử, bảo mật và triển khai

Thực hiện pre-release hardening:
- Review OWASP-style risks cho auth, authorization, uploads, public share, IDOR, CSRF/CORS, rate limit, secrets.
- Kiểm thử access control trên mọi API cá nhân.
- Unit/integration/e2e tests, build release, migration review.
- Structured logging/redaction, correlation IDs, health checks.
- Database/file backup và restore drill; ghi kết quả.
- Performance smoke test cho timeline và portfolio.
- HTTPS, production config, secrets management, CORS allowlist, security headers.
- Kiểm tra quyền tác giả và dữ liệu giả lập/demo.

Không đánh dấu Go-Live nếu có lỗi critical/high, không có backup restore, không có privacy/terms đã được nhóm rà soát hoặc chưa có cách xử lý sự cố dữ liệu.

Báo cáo checklist Pass/Fail, đường dẫn test và các rủi ro còn lại.
