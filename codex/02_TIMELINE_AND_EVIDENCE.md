# Prompt 02 — Timeline, skills và kho minh chứng

Thực hiện vertical slice hồ sơ nghề nghiệp:
1. TimelineEntry CRUD, loại hoạt động, năm học/học kỳ, vai trò cá nhân, đóng góp, kết quả.
2. TimelineEntryRevision lưu snapshot bất biến mỗi khi sửa; owner xem lịch sử.
3. Skill catalog + TimelineEntrySkill.
4. EvidenceAsset upload/link + TimelineEntryEvidence.
5. Default private, owner-only access, download/stream qua API.
6. Filters/pagination; UI timeline grouped by academic year/semester; form add/edit entry; evidence vault.

Security tests bắt buộc:
- User A không thể GET/PUT/DELETE entry/evidence của User B.
- Không thể tải file bằng URL tĩnh.
- MIME/extension/size/path traversal được kiểm tra.
- Upload không tự đặt Verified.
- Gỡ entry-evidence link không xóa nhầm file còn được dùng.

Không xây CV, AI hay billing ở prompt này. Share link/QR cơ bản sẽ làm ở prompt 03.
