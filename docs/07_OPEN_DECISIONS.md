# 07. CÁC QUYẾT ĐỊNH CẦN CHỐT TRƯỚC KHI MỞ RỘNG

Codex không tự quyết định các nội dung này. Có thể dùng giá trị tạm thời trong Development, nhưng phải ghi rõ và không bật Production trước khi nhóm phê duyệt.

| Mã | Quyết định | Đề xuất tạm thời | Cần người chốt |
|---|---|---|---|
| D-01 | Tên miền/URL và nơi host | Local trước, production sau MVP | Nhóm |
| D-02 | Tên trường/ngành | Free text + danh mục chuẩn hóa dần | Nhóm sản phẩm |
| D-03 | Free storage/Plus storage | Chưa hard-code; đo chi phí và đề xuất sau thử nghiệm | Nhóm + tài chính |
| D-04 | Giới hạn file | Cấu hình theo môi trường; đề xuất ban đầu 10 MB/file để test, không coi là cam kết bán hàng | Nhóm kỹ thuật |
| D-05 | Loại file | PDF, PNG, JPG trước; DOCX tùy mức độ kiểm thử | Nhóm kỹ thuật |
| D-06 | Reminder 30/60 ngày | Cho phép người dùng chọn; mặc định 30 ngày sau khi có consent notification | Nhóm sản phẩm |
| D-07 | Share link default expiry | Đề xuất 30 ngày; owner có thể thu hồi bất kỳ lúc nào | Nhóm sản phẩm/pháp lý |
| D-08 | CV templates | Một mẫu cơ bản trước; mẫu theo ngành sau khi có reviewer | Nhóm + cố vấn |
| D-09 | Ngôn ngữ CV | Tiếng Việt trước; tiếng Anh giai đoạn sau | Nhóm |
| D-10 | Nhà cung cấp AI | Chưa triển khai MVP; yêu cầu rà soát xử lý dữ liệu trước khi chọn | Nhóm + pháp lý |
| D-11 | Cổng thanh toán | Chưa tích hợp; giai đoạn thử có thể xác nhận giao dịch thủ công | Nhóm tài chính |
| D-12 | Hóa đơn/thuế và loại hình dịch vụ | Theo xác nhận kế toán/cố vấn pháp lý; không tự suy luận trong code | Kế toán/cố vấn |
| D-13 | Chính sách xóa và retention | Lập bảng loại dữ liệu/thời hạn/nghĩa vụ lưu trữ | Pháp lý |
| D-14 | Quyền reviewer xác minh | Chỉ cấp trạng thái verified khi có tài liệu và thẩm quyền được định nghĩa | Cố vấn/nhóm |
| D-15 | Chương trình 30 suất | Cách mời, danh sách tham gia, báo cáo, consent và hợp đồng | Nhóm + nhà trường |
| D-16 | Quy trình khiếu nại/hoàn tiền | Chốt điều khoản trước khi bật thanh toán | Nhóm + kế toán/pháp lý |

## Quy tắc
Nếu thiếu quyết định, xây feature flag hoặc config để không phát hành, không giả định chính sách mặc định là chính sách đã được phê duyệt.
