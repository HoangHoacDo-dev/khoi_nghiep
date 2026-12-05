# 02. KIẾN TRÚC KỸ THUẬT ĐỀ XUẤT

## 1. Quyết định kiến trúc cho MVP

| Thành phần | Công nghệ đề xuất | Vai trò |
|---|---|---|
| Web | Next.js App Router + TypeScript | Giao diện công khai, Student Portal, Admin Portal và Portfolio public có kiểm soát |
| API | ASP.NET Core Web API (.NET 10) | Nghiệp vụ, xác thực, phân quyền, validation, xuất dữ liệu |
| Application | C# application services/use cases | Điều phối use case và transaction |
| Domain | C# domain model | Quy tắc hồ sơ, timeline, minh chứng, chia sẻ |
| Infrastructure | EF Core, ASP.NET Core Identity, file storage adapter | SQL Server, auth, lưu tệp, email/reminder adapter |
| Database | SQL Server 2022 | Dữ liệu có cấu trúc |
| File storage | Local private folder khi dev; object storage private khi triển khai | Tệp minh chứng và file PDF |
| Tests | xUnit + integration tests; Vitest/Playwright ở frontend | Kiểm thử nghiệp vụ và giao diện |

**Lý do:** tách frontend/backend để ranh giới nghiệp vụ rõ ràng; backend ASP.NET Core phù hợp năng lực và môi trường .NET/SQL Server hiện có của nhóm. Next.js phù hợp cho trang giới thiệu và portfolio cần tải nội dung theo URL. Codex phải kiểm tra version/runtime hiện cài trước khi scaffold.

## 2. Sơ đồ tổng thể

![Kiến trúc tổng thể](../diagrams/architecture.png)

Luồng chuẩn:
1. Browser gọi Next.js.
2. Next.js gọi API ASP.NET Core qua HTTPS.
3. API xác thực phiên và kiểm tra quyền.
4. Application/Domain xử lý use case.
5. Infrastructure truy cập SQL Server và private file storage.
6. Audit event được ghi cho các hành động dữ liệu quan trọng.

Không đặt business rules quan trọng trong React component, Next.js route handler hoặc middleware frontend.

## 3. Cấu trúc solution đề xuất

```text
CareerID/
├─ AGENTS.md
├─ README.md
├─ docs/
├─ codex/
├─ frontend/
│  ├─ app/                 # Next.js App Router
│  ├─ components/
│  ├─ features/
│  ├─ lib/                 # API client, auth helpers, validators
│  ├─ styles/
│  └─ tests/
├─ backend/
│  ├─ CareerID.sln
│  ├─ src/
│  │  ├─ CareerID.Api/
│  │  ├─ CareerID.Application/
│  │  ├─ CareerID.Domain/
│  │  └─ CareerID.Infrastructure/
│  └─ tests/
│     ├─ CareerID.UnitTests/
│     └─ CareerID.IntegrationTests/
├─ database/
│  ├─ diagrams/
│  └─ seed-development/
├─ infra/
│  ├─ docker-compose.yml
│  └─ scripts/
└─ .env.example
```

Codex có thể tinh chỉnh tên folder sau khi kiểm tra template hiện tại, nhưng không được trộn Domain với Infrastructure hoặc để frontend truy cập DB trực tiếp.

## 4. Backend layers

- **API:** HTTP endpoints, authentication/authorization, request binding, response mapping, ProblemDetails.
- **Application:** use cases như `CreateTimelineEntry`, `AttachEvidence`, `CreateShareLink`, `ExportProfile`.
- **Domain:** entities, value objects, enums, rules; không phụ thuộc EF Core hoặc HTTP.
- **Infrastructure:** `DbContext`, EF configurations, Identity stores, file storage, email, audit persistence.

## 5. Authentication và authorization

Đề xuất ASP.NET Core Identity, role-based authorization và owner-based authorization.
- Role giai đoạn đầu: `Student`, `Admin`.
- Role bổ sung: `Mentor`, `OrganizationManager` sau khi luồng cấp quyền đã thiết kế.
- Access token ngắn hạn và refresh token rotation qua cookie HttpOnly/Secure (nếu chọn mô hình token); hoặc dùng cookie auth có anti-forgery nếu triển khai cùng site. Codex phải đề xuất một phương án nhất quán, nêu rõ CORS/CSRF trước khi code.
- Không lưu refresh token dạng rõ trong DB; lưu hash, expiry, revoked time.
- Không lưu token trong localStorage.

## 6. File storage
- Trong môi trường local, lưu ngoài `wwwroot` và ngoài đường dẫn static public.
- DB chỉ lưu metadata và storage key, không lưu file binary trong bảng thông thường.
- Client chỉ nhận file qua endpoint kiểm tra quyền.
- Tên vật lý do server sinh; tên gốc chỉ là metadata.
- Kiểm tra extension, MIME, chữ ký file, dung lượng; chặn path traversal và file thực thi.
- Có thể bổ sung malware scanning trước production.
- Mọi file share công khai phải là file/thumbnail đã được chủ sở hữu chọn công khai; không share EvidenceAsset riêng tư trực tiếp.

## 7. Environments
- `Development`: SQL Server local/Docker, fake data, local file storage, email sink.
- `Test`: database riêng, test file storage, không dùng dữ liệu cá nhân thật.
- `Production`: HTTPS, secret manager/environment variables, private storage, scheduled backups, monitoring, log redaction.

Không commit connection string, API key, JWT signing key hoặc thông tin thanh toán.

## 8. Observability và sao lưu
- Structured logs có correlation ID; không ghi token, password, file content hay dữ liệu hồ sơ đầy đủ.
- Audit log nghiệp vụ tách khỏi application logs.
- Health endpoint chỉ lộ trạng thái tối thiểu.
- Sao lưu database và file metadata phải có lịch; diễn tập restore định kỳ.
- Mục tiêu trong đề án: khôi phục hoạt động trong một ngày làm việc ở giai đoạn thử nghiệm.

## 9. Môi trường chạy đầu tiên
Đề xuất frontend và backend chạy local, SQL Server chạy bằng Docker Compose hoặc SQL Server Developer đã cài. Codex phải kiểm tra Docker, .NET SDK, Node.js và SQL Server sẵn có rồi chọn cách ít thay đổi máy nhất. Không tự cài phần mềm hệ thống nếu chưa xin phép.
