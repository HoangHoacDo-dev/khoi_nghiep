# Prompt 05 — Plus, dịch vụ hỗ trợ CV và chương trình tổ chức

Chỉ triển khai sau khi MVP/CV/Portfolio ổn định và nhóm đã chốt điều khoản kinh doanh.

Xây:
1. ProductPlan/Subscription và lịch sử thay đổi gói.
2. Plus: mở rộng tiện ích cấu hình được; khi hết hạn, hồ sơ cơ bản vẫn xem/sửa/xuất theo quyền cơ bản.
3. SupportRequest: vị trí ứng tuyển, phạm vi, reviewer assigned, deadline 3 ngày làm việc dự kiến, status, revisions, user permissions.
4. OrganizationProgram/participants, invitations, consent và aggregate reports.
5. Order/PaymentTransaction abstraction; ban đầu có thể dùng manual payment status; không tích hợp gateway khi chưa được nhóm chỉ định.
6. Giá dự kiến ban đầu là cấu hình: Plus 99.000 VND/năm; hỗ trợ CV 249.000 VND/lượt; tổ chức 7.900.000 VND/30 suất. Các giá là giả định, phải hiển thị rõ và có thể thay đổi.

Không hard-code VAT/tax rules hoặc khẳng định một dịch vụ được miễn/chịu thuế. Thêm tax category/config chỉ sau khi kế toán phê duyệt.

Security:
- Mentor chỉ xem dữ liệu được gán/cấp quyền.
- Organization chỉ xem tổng hợp trừ khi người học đồng ý rõ phạm vi cụ thể.
- Transaction idempotency, audit và đối soát.
