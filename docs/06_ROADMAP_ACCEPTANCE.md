# 06. LỘ TRÌNH TRIỂN KHAI VÀ TIÊU CHÍ NGHIỆM THU

## Giai đoạn 0 — Khởi tạo kỹ thuật
**Đầu ra:** repo chạy local, backend/frontend tách lớp, SQL Server kết nối, migration đầu tiên, CI/build/test cơ bản, README.  
**Nghiệm thu:** một lệnh chạy được; health check API; frontend gọi được endpoint health; không chứa secret trong repo.

## Giai đoạn 1 — MVP hồ sơ tích lũy
**Chức năng:** auth, StudentProfile, TimelineEntry CRUD, phân loại theo năm học/học kỳ, skills, upload/link evidence, private-by-default, revision history, share link/QR cơ bản có scope và revoke, export dữ liệu, audit, admin tối thiểu.

**Nghiệm thu chức năng**
1. Student đăng ký/đăng nhập/đăng xuất; người khác không dùng session đó truy cập được.
2. Student tạo và sửa hồ sơ nền; dữ liệu tồn tại sau khi đăng xuất/đăng nhập lại.
3. Student tạo/sửa/ẩn/xóa entry; lọc theo năm/học kỳ/type.
4. Không thể đọc/sửa entry của user khác bằng cách đổi ID trên URL.
5. Evidence chỉ owner xem/tải; file không thể mở bằng URL tĩnh.
6. File loại không được phép hoặc quá dung lượng bị từ chối.
7. Một file có thể gắn với entry; gỡ liên kết không vô tình xóa file nếu file còn được dùng.
8. Entry có file đính kèm không tự thành Verified.
9. Owner có thể export dữ liệu; yêu cầu xóa được ghi nhận và xử lý theo quy trình.
10. Audit log có sự kiện create/update/share/revoke/export/delete; không chứa token/password.
11. Dữ liệu private không xuất hiện trên trang public.
12. Có test cho authentication, ownership, upload, export và delete.

## Giai đoạn 2 — CV và Portfolio
**Chức năng:** target role, chọn timeline entries, CV templates, immutable CV version snapshot, user confirmation, PDF, portfolio public đầy đủ và reminders. Share link/QR cơ bản và revoke đã triển khai từ MVP.

**Nghiệm thu:** từng dòng CV truy được về entry nguồn; sửa entry gốc không âm thầm sửa CV cũ; không xuất CV trước khi user xác nhận; Portfolio chỉ hiển thị nội dung trong scope và link thu hồi có hiệu lực ngay.

## Giai đoạn 3 — Monetization & Organization
**Chức năng:** ProductPlan/Plus, subscription, order/payment (sau khi chốt payment partner), SupportRequest, mentor assignment, OrganizationProgram, participants, aggregated report.

**Nghiệm thu:** giá và trạng thái đơn được lưu snapshot; Plus hết hạn không khóa hồ sơ cốt lõi; mentor chỉ thấy nội dung được cấp; organization chỉ nhận báo cáo tổng hợp hoặc dữ liệu có consent/căn cứ; tiền và trạng thái giao dịch đối soát được.

## Giai đoạn 4 — Hardening và mở rộng
- Security test, load test, backup restore, monitoring, deployment.
- Kiểm thử nhiều thiết bị và khả năng truy cập.
- Chuẩn hóa bộ ngành/nghề, CV template và hỗ trợ đa ngôn ngữ nếu đã có nhu cầu.

## Liên hệ cổng kiểm chứng trong đề án
| Cổng | Ngưỡng theo kế hoạch đề án | Mối liên hệ với sản phẩm |
|---|---|---|
| Gate 1 — 31/03/2027 | 100 SV dùng thử; ≥60% hoàn thiện hồ sơ cơ bản; ≥30% có ít nhất 2 bản ghi/minh chứng; có giao dịch Plus hoặc hỗ trợ CV đầu tiên; không có sự cố dữ liệu nghiêm trọng | Onboarding, timeline/evidence, metrics, security MVP |
| Gate 2 — 30/06/2027 | 200 tài khoản, ≥50 Plus, ≥40% quay lại cập nhật, 1 hợp đồng tổ chức | Retention, Plus, support workflow, organization pilot |
| Gate 3 — 31/12/2027 | 400 tài khoản, 100 Plus, 40 lượt CV, 2 chương trình | Monetization MVP ổn định |
| Gate 4 — 31/12/2028 | 1.500 tài khoản, 400 Plus, 8 chương trình, ≥2 tổ chức mua lặp lại | Mở rộng có kiểm soát |

Các con số trên là mục tiêu/kế hoạch trong thuyết minh, không phải kết quả đã đạt.

## Quy trình làm việc theo Codex
Mỗi sprint chỉ làm 1–2 vertical slices. Không chuyển sang phase sau nếu acceptance criteria phase hiện tại chưa đạt. Mọi thay đổi DB phải có migration và rollback note; mọi endpoint dữ liệu cá nhân phải có test ownership.
