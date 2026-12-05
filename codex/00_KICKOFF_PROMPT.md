# Prompt 00 — Khởi động dự án CareerID trong Codex

Bạn đang làm việc trong repository CareerID trên Windows. Trước khi tạo code, đọc đầy đủ:
- `AGENTS.md`
- `README.md`
- `docs/01_PRODUCT_SRS.md` đến `docs/07_OPEN_DECISIONS.md`

## Nhiệm vụ hiện tại
Chưa viết toàn bộ sản phẩm. Hãy khảo sát môi trường và chuẩn bị kế hoạch scaffold giai đoạn 0.

### Bước 1 — Khảo sát
Kiểm tra và báo cáo:
- Windows version, .NET SDK có sẵn, Node.js/npm/pnpm, SQL Server/Docker.
- Repository hiện tại có file gì; không ghi đè file đang tồn tại.
- Chứng minh các phiên bản bằng lệnh kiểm tra, không suy đoán.

### Bước 2 — Kế hoạch
Đề xuất cấu trúc repo và lệnh scaffold cho:
- Next.js App Router + TypeScript frontend.
- ASP.NET Core Web API .NET 10 backend.
- Domain/Application/Infrastructure/API projects.
- EF Core SQL Server + ASP.NET Core Identity.
- Unit tests và integration tests.
- `.env.example`, `.gitignore`, README local run.

Nếu môi trường không có .NET 10 hoặc Node version phù hợp, dừng và báo cụ thể; không tự cài đặt hệ thống khi chưa được phép.

### Bước 3 — Chốt trước khi thực hiện
Trình bày:
1. Phiên bản công cụ đã phát hiện.
2. Cấu trúc folder dự kiến.
3. Lệnh sẽ chạy.
4. File sẽ tạo/sửa.
5. Rủi ro/điểm chưa rõ.

Chỉ sau khi kế hoạch không làm mất file có sẵn, mới scaffold giai đoạn 0.

### Tiêu chí nghiệm thu giai đoạn 0
- Backend build thành công.
- Frontend build thành công.
- Backend có `/health`.
- Frontend có trang trạng thái kết nối API.
- SQL Server connection kiểm thử được qua một health/readiness check (không đưa secret vào source).
- Migration đầu tiên có thể tạo và apply trên database Development.
- README hướng dẫn chạy từng service.
- Có test smoke tối thiểu.

Không xây auth, timeline, upload hoặc CV ở prompt này. Đây chỉ là scaffold chạy được, sạch và có thể tiếp tục phát triển.

Kết thúc bằng báo cáo các lệnh đã chạy, kết quả build/test và file đã tạo.
