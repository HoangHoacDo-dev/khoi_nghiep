# 01. ĐẶC TẢ YÊU CẦU SẢN PHẨM (SRS) — CAREERID

**Phiên bản:** 1.0 — 03/12/2026  
**Nguồn nghiệp vụ:** Bản thuyết minh CareerID đã điều chỉnh định hướng hồ sơ nghề nghiệp tích lũy 4 năm và mô hình miễn phí kết hợp trả phí.

## 1. Tầm nhìn sản phẩm
CareerID là nền tảng hồ sơ nghề nghiệp số đồng hành với sinh viên xuyên suốt 4 năm đại học. Người học bắt đầu bằng hồ sơ nền, liên tục ghi nhận hoạt động, kỹ năng, dự án, thành tích, chứng chỉ và minh chứng theo từng học kỳ. Khi cần ứng tuyển, người học chọn lọc dữ liệu đã tích lũy để tạo CV/portfolio theo vị trí.

CareerID có hai nhịp giá trị:
- **Tích lũy liên tục:** dữ liệu được bổ sung theo năm học/học kỳ, có thời điểm, bối cảnh, vai trò cá nhân, kết quả và tình trạng minh chứng.
- **Tổng hợp tại cột mốc:** dữ liệu được chọn lọc thành CV và portfolio khi thực tập, tốt nghiệp hoặc ứng tuyển.

CV là một đầu ra của hồ sơ nghề nghiệp, không phải toàn bộ sản phẩm.

## 2. Vấn đề người dùng
1. Dữ liệu đồ án, bài thực hành, câu lạc bộ, chứng chỉ và dự án nằm rải rác.
2. Thiếu mốc thời gian/bối cảnh nên khó nhớ lại trải nghiệm.
3. CV chỉ ghi “tham gia”, chưa thể hiện rõ vai trò và đóng góp cá nhân.
4. Minh chứng thất lạc, liên kết hỏng hoặc chưa rõ quyền chia sẻ.
5. Đến năm cuối, sinh viên phải nhớ lại và chọn lọc nhiều năm dữ liệu trong thời gian ngắn.

## 3. Nhóm người dùng và vai trò
| Vai trò | Mục tiêu | Phạm vi quyền |
|---|---|---|
| Guest | Xem giới thiệu, đăng ký, đăng nhập | Không đọc dữ liệu riêng tư |
| Student | Quản lý hồ sơ, timeline, minh chứng, CV/portfolio, chia sẻ và quyền dữ liệu | Chỉ truy cập dữ liệu của mình; chủ động cấp/thu hồi chia sẻ |
| Admin | Quản lý vận hành, tài khoản, cấu hình và xử lý sự cố | Không mặc nhiên đọc nội dung hồ sơ riêng tư; chỉ truy cập khi có nhiệm vụ và căn cứ hợp lệ, có audit |
| Mentor/Reviewer | Hỗ trợ CV hoặc rà soát theo yêu cầu được giao | Chỉ xem hồ sơ/đầu mục được sinh viên cấp quyền trong thời hạn xử lý |
| Organization Manager | Quản lý chương trình đồng hành theo lớp/nhóm | Xem tiến độ/báo cáo tổng hợp; không mặc nhiên xem hồ sơ cá nhân |

**MVP ban đầu:** Guest, Student, Admin. Mentor/Reviewer và Organization Manager triển khai sau khi luồng phân quyền lõi được kiểm thử.

## 4. Hành trình người dùng 4 năm
| Giai đoạn | Việc người học làm | Giá trị trên CareerID |
|---|---|---|
| Năm 1 — Khởi tạo | Tạo hồ sơ nền, mục tiêu nghề nghiệp, thêm hoạt động/bài thực hành đầu tiên | Bắt đầu có hồ sơ và lịch sử từ sớm |
| Năm 2 — Tích lũy | Thêm đồ án, CLB, kỹ năng, hoạt động; mô tả vai trò và minh chứng | Làm rõ đóng góp cá nhân; tạo thói quen cập nhật |
| Năm 3 — Phát triển | Thêm dự án chuyên ngành, chứng chỉ, cuộc thi, thực tập; rà soát khoảng trống kỹ năng | Hồ sơ có chiều sâu và gắn với mục tiêu nghề nghiệp |
| Năm 4 — Ứng tuyển | Chọn vị trí, lọc thành tựu/minh chứng, tạo CV và portfolio | Có nhiều đầu ra từ cùng một nguồn dữ liệu |

## 5. Phạm vi chức năng

### 5.1. MVP — giai đoạn đầu tiên
**MUST**
- Đăng ký, đăng nhập, đăng xuất và quản lý phiên.
- Tạo/cập nhật hồ sơ nền: họ tên hiển thị, trường, khoa/ngành, khóa/năm học, mục tiêu nghề nghiệp, giới thiệu ngắn.
- Tạo/sửa/ẩn/xóa bản ghi timeline.
- Phân loại bản ghi theo năm học/học kỳ và loại hoạt động.
- Mỗi bản ghi có tiêu đề, mô tả, thời gian, bối cảnh, vai trò cá nhân, kết quả, kỹ năng liên quan và trạng thái.
- Đính kèm minh chứng bằng tệp hoặc liên kết; lưu nguồn, quyền chia sẻ và trạng thái xác nhận.
- Quyền mặc định private; người dùng xem, sửa, tải xuống, xóa dữ liệu của mình.
- Xuất dữ liệu hồ sơ cá nhân ở định dạng có cấu trúc (JSON/CSV) và tải các tệp minh chứng của chính mình.
- Trang quản trị cơ bản để quản lý tài khoản và xem chỉ số tổng hợp không nhạy cảm.
- Cấp/thu hồi liên kết chia sẻ cho nội dung người học chọn; hỗ trợ QR mở liên kết có kiểm soát.
- Lưu lịch sử thay đổi của bản ghi nghề nghiệp.
- Audit log cho các hành động quan trọng.
- Seed dữ liệu giả lập riêng cho môi trường Development; không dùng dữ liệu thật trong seed.

**SHOULD**
- Bộ lọc theo năm học, học kỳ, loại hoạt động, kỹ năng và trạng thái minh chứng.
- Nhắc cập nhật theo lịch cấu hình (đề án nêu mốc 30/60 ngày; thời điểm bật phải cấu hình được).
- Dashboard tiến độ hồ sơ theo năm học.

**NOT IN MVP**
- Thu tiền trực tuyến thật.
- AI xử lý hồ sơ cá nhân.
- Admin xem hàng loạt hồ sơ riêng tư.
- Dashboard tổ chức có dữ liệu định danh.
- Hệ thống giới thiệu việc làm/tuyển dụng.

### 5.2. Giai đoạn 2 — CV & Portfolio
- Chọn vị trí mục tiêu và dữ liệu phù hợp từ timeline.
- Tạo CV theo vị trí và lưu nhiều phiên bản.
- Lưu snapshot dữ liệu nguồn của từng phiên bản CV.
- Xuất PDF; nội dung phải được người học xem và xác nhận trước khi xuất.
- Portfolio có trang public URL/QR đầy đủ, với phạm vi nội dung do người học chọn.
- CV templates theo vị trí và quản lý nhiều bản CV dựa trên cùng dữ liệu gốc.

### 5.3. Giai đoạn 3 — Mô hình kinh doanh
Các mức dưới đây là **giá giả định trong đề án, có thể điều chỉnh sau kiểm chứng**:
- Tài khoản cơ bản: miễn phí.
- CareerID Plus: 99.000 đồng/năm; mở rộng dung lượng, nhiều phiên bản CV, tự rà soát theo học kỳ, portfolio/QR.
- Hỗ trợ CV chuyên sâu: 249.000 đồng/lượt; người hướng dẫn cùng người học chọn minh chứng và biên tập CV theo vị trí; thời hạn dự kiến 3 ngày làm việc.
- Chương trình tổ chức: 7.900.000 đồng/30 suất; hướng dẫn tạo hồ sơ, cập nhật theo học kỳ, lưu minh chứng, tổng hợp CV và báo cáo tổng hợp.

Quy tắc: hồ sơ cơ bản và quyền xuất dữ liệu gốc không bị khóa nếu Plus hết hạn. Giá/thuế/hóa đơn/thanh toán phải cấu hình và được kế toán xác nhận; không hard-code công thức thuế vào frontend.

## 6. Quy tắc nghiệp vụ cốt lõi
- NB-01: Mọi bản ghi timeline thuộc một tài khoản chủ sở hữu.
- NB-02: Mọi bản ghi cần thời điểm hoặc khoảng thời gian; thời gian tương lai không được tự động coi là thành tựu đã hoàn tất.
- NB-03: Vai trò cá nhân phải tách khỏi mô tả chung của hoạt động nhóm.
- NB-04: Đính tệp minh chứng không đồng nghĩa với `Verified`.
- NB-05: `Verified` chỉ do reviewer có thẩm quyền cấp, kèm nguồn, người xác nhận và thời điểm.
- NB-06: Hồ sơ và minh chứng private mặc định.
- NB-07: Chủ sở hữu phải có thể thu hồi share link; thu hồi có hiệu lực ngay ở API.
- NB-08: Organization không nhận quyền xem hồ sơ cá nhân chỉ vì đã mua chương trình.
- NB-09: CV chỉ sử dụng dữ liệu được người học chọn; mọi dữ kiện phải truy ngược được về bản ghi nguồn.
- NB-10: AI (nếu triển khai sau) chỉ gợi ý; không tạo thêm kinh nghiệm, kỹ năng, số liệu, chức danh hoặc chứng chỉ.
- NB-11: Không lưu tài liệu mật, tài khoản nội bộ, dữ liệu sức khỏe/định danh đặc biệt nếu không có căn cứ và nhu cầu hợp pháp.
- NB-12: Người học có quyền xem, sửa, xuất, ẩn, xóa dữ liệu và quản lý sự đồng ý theo quy trình được pháp lý duyệt.
- NB-13: Mỗi lần chỉnh sửa bản ghi phải tạo revision history; không ghi đè mất lịch sử cũ.

## 7. Tiêu chí chất lượng nội dung hồ sơ
Theo thang kiểm tra trong đề án:
- Đầy đủ và đúng thời gian.
- Vai trò và đóng góp cá nhân rõ.
- Minh chứng và nguồn hợp lệ; quyền chia sẻ phù hợp (tiêu chí bắt buộc).
- Có thể tái sử dụng khi lọc CV.
- Quyền và sử dụng dữ liệu được kiểm soát (tiêu chí bắt buộc).

## 8. Chỉ số sản phẩm cần đo
- Tỷ lệ hoàn thiện hồ sơ sau đăng ký: mục tiêu ≥60% ở Gate 1.
- Tỷ lệ tài khoản có ít nhất hai bản ghi/minh chứng: mục tiêu ≥30% ở Gate 1.
- Tỷ lệ quay lại cập nhật trong 30–60 ngày: mục tiêu ≥40% ở Gate 2.
- Số tài khoản hoạt động; bản ghi mới; minh chứng hợp lệ; share tạo/thu hồi; yêu cầu xuất/xóa.
- Giai đoạn kinh doanh: số Plus, hỗ trợ CV, chương trình tổ chức và giao dịch đã đối soát.

## 9. Ngoài phạm vi và tuyên bố sản phẩm
CareerID lưu trữ, tổ chức và trình bày dữ liệu nghề nghiệp do người học cung cấp; hỗ trợ chuẩn bị hồ sơ ứng tuyển. Không làm dịch vụ giới thiệu việc làm, không thu phí tuyển dụng và không bảo đảm người học được phỏng vấn/tuyển dụng.
