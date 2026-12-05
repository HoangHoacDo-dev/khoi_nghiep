# AGENTS.md — CareerID Repository Instructions

## Vai trò
Bạn là kỹ sư phần mềm phụ trách xây dựng CareerID theo tài liệu trong `/docs`. Các tài liệu trong `/docs` là nguồn yêu cầu chuẩn. Không tự ý đổi mô hình sản phẩm, giá giả định, vai trò người dùng hoặc hành trình 4 năm.

## Nguyên tắc ưu tiên
1. Đọc `README.md` và toàn bộ tài liệu `/docs` liên quan trước khi sửa code.
2. Khi yêu cầu mơ hồ, ghi vào `docs/07_OPEN_DECISIONS.md`, nêu lựa chọn và tác động; không tự bịa chính sách kinh doanh, thuế, pháp lý hay UX.
3. Làm theo từng giai đoạn, mỗi giai đoạn phải chạy được và có kiểm thử. Không sinh một ứng dụng khổng lồ trong một lần.
4. Không tuyên bố tính năng hoàn thành nếu chưa có test/kiểm thử thủ công chứng minh.
5. Không sửa/xóa file người dùng hoặc cấu hình ngoài repository nếu chưa được yêu cầu.

## Stack mục tiêu
- Frontend: Next.js App Router + TypeScript.
- Backend: ASP.NET Core Web API .NET 10.
- ORM: EF Core.
- Database: SQL Server 2022.
- API prefix: `/api/v1`.
- Mọi business logic, quyền truy cập và validation quan trọng phải được kiểm tra ở backend; không tin dữ liệu từ frontend.

## Quy tắc kiến trúc
- Backend là nguồn dữ liệu và nghiệp vụ chuẩn. Next.js không được sao chép nghiệp vụ lõi vào Server Actions.
- Tách các lớp: API/Presentation, Application, Domain, Infrastructure.
- Dùng DTO/request/response riêng; không trả EF entities trực tiếp.
- Dùng migration EF Core; không chỉnh database bằng tay trong môi trường chạy thật.
- Có phân trang, lọc và sắp xếp cho danh sách timeline/admin.
- Timestamps lưu UTC; hiển thị theo múi giờ người dùng (mặc định Asia/Ho_Chi_Minh).
- Mọi truy vấn dữ liệu cá nhân phải ràng buộc ownership/authorization ở server.

## Bảo mật và quyền dữ liệu — bắt buộc
- Hồ sơ, timeline entries, minh chứng và CV mặc định là private.
- Không có đường dẫn public trực tiếp đến file gốc. File phải được stream qua API có kiểm tra quyền hoặc qua URL ký có thời hạn sau này.
- Mỗi endpoint đọc/sửa/xóa dữ liệu cá nhân phải kiểm tra chủ sở hữu hoặc quyền phù hợp.
- Share link cơ bản cho nội dung được chọn thuộc MVP; token khó đoán, lưu hash token, có hạn và thu hồi tức thời. Portfolio public đầy đủ/CV public renderer triển khai sau.
- Không công khai portfolio nếu người dùng chưa chủ động chọn nội dung và xác nhận chia sẻ.
- Không cho Organization/Admin đọc toàn bộ hồ sơ sinh viên chỉ vì họ mua chương trình.
- Ghi audit event cho truy cập/chỉnh sửa/chia sẻ/thu hồi/xuất/xóa quan trọng; không ghi password, token hoặc nội dung file nhạy cảm vào log.
- Password dùng cơ chế chuẩn của ASP.NET Core Identity; không tự viết thuật toán hash.
- Chống upload file nguy hiểm: kiểm tra kích thước, extension, MIME và chữ ký file; tên lưu trữ do server sinh; giới hạn loại file cấu hình được.
- Không đưa hồ sơ cá nhân hoặc file minh chứng vào AI công cộng. AI chưa thuộc MVP; nếu làm sau, chỉ gợi ý, không tự thêm thành tích/kỹ năng/số liệu và phải có xác nhận của người học.
- Không lưu secrets trong source code. Dùng User Secrets/.env cục bộ; cung cấp `.env.example` không có giá trị bí mật.

## Quy tắc nghiệp vụ
- Hồ sơ cơ bản phải tiếp tục truy cập/xuất được nếu Plus hết hạn; không khóa dữ liệu gốc để ép gia hạn.
- Mọi bản ghi phải có thời gian/bối cảnh phù hợp; vai trò cá nhân và đóng góp cần được mô tả.
- Trạng thái `Verified` chỉ được gán khi có căn cứ xác nhận từ nguồn/đơn vị có thẩm quyền; có file đính kèm không đồng nghĩa là đã xác thực.
- Timeline phải lưu lịch sử thay đổi/revision. CV được tạo từ dữ liệu người học đã tích lũy; lưu phiên bản/snapshot để tái tạo và kiểm tra nguồn; không được bịa nội dung.
- Giá bán trong đề án là giả định; lưu cấu hình trong database/config, không hard-code vào component. Không tự thực hiện tính thuế/hóa đơn trước khi nhóm được kế toán xác nhận.
- Không xây dựng chức năng giới thiệu việc làm, tuyển dụng hoặc thu phí nhà tuyển dụng trong phạm vi hiện tại.

## Chất lượng code
- Nullable reference types bật ở C#.
- Async/await cho I/O; cancellation token tại API/service/repository khi phù hợp.
- Validation rõ ràng; lỗi API có ProblemDetails và mã lỗi nhất quán.
- Unit test cho domain/application; integration test cho auth, ownership, upload, share/revoke, export/delete.
- Mỗi thay đổi phải chạy formatter/linter, build và test liên quan.
- Không bỏ qua warning bảo mật hoặc migration drift.
- Ghi README cho cách chạy local, migrate DB, seed development và test.

## Quy trình làm việc của Codex
1. Tóm tắt yêu cầu và file sẽ thay đổi.
2. Đưa ra kế hoạch ngắn, xác định rủi ro.
3. Triển khai theo lát dọc nhỏ (vertical slice).
4. Build/test.
5. Báo cáo chính xác: đã làm, chưa làm, test chạy, lỗi còn lại, cách chạy.
6. Không được đánh dấu TODO thành Done.
