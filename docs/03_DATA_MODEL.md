# 03. MÔ HÌNH DỮ LIỆU VÀ ERD

## 1. Nguyên tắc thiết kế
- User sở hữu hồ sơ và dữ liệu nghề nghiệp.
- Timeline là nguồn dữ liệu nghề nghiệp gốc; CV/portfolio là đầu ra từ dữ liệu này.
- Evidence là tài sản có metadata/quyền truy cập riêng, có thể gắn với nhiều bản ghi nhưng phải kiểm tra quyền và ownership.
- Trạng thái xác nhận không được suy ra chỉ vì có file đính kèm.
- Share link là quyền truy cập có phạm vi, thời hạn và khả năng thu hồi; không phải public URL tới tệp gốc.
- Các bảng có dữ liệu cá nhân cần `CreatedAtUtc`, `UpdatedAtUtc` và owner/tenant scope phù hợp.

## 2. ERD lõi

![ERD CareerID](../diagrams/erd_core.png)

## 3. Thực thể MVP

### AppUser
Dùng ASP.NET Core Identity. Có `Id`, `Email`, `PasswordHash`, `EmailConfirmed`, `Status`, `CreatedAtUtc`, `LastLoginAtUtc`. Không tự xây bảng password riêng.

### StudentProfile
- `Id`, `UserId` (unique FK), `DisplayName`, `UniversityName`, `FacultyName`, `MajorName`, `Cohort`, `CurrentAcademicYear`, `CareerGoal`, `ShortBio`, `AvatarStorageKey?`, `CreatedAtUtc`, `UpdatedAtUtc`.
- Ngày sinh, địa chỉ nhà và dữ liệu nhạy cảm không thuộc hồ sơ tối thiểu mặc định.

### TimelineEntry
- `Id`, `UserId`, `EntryType`, `Title`, `Description`, `Context`, `RoleDescription`, `Contribution`, `Outcome`, `StartDate`, `EndDate?`, `AcademicYear`, `Semester?`, `Status`, `VerificationStatus`, `Visibility`, `CreatedAtUtc`, `UpdatedAtUtc`, `ArchivedAtUtc?`.
- `EntryType`: CourseProject, PersonalProject, Internship, WorkExperience, ClubActivity, Competition, Certificate, Achievement, Volunteer, Other.
- `Status`: Draft, Active, Archived.
- `VerificationStatus`: SelfDeclared, EvidenceAttached, NeedsReview, VerifiedByAuthorizedSource.
- `Visibility`: Private, SelectedShare. Default Private.

### Skill
Danh mục kỹ năng có `Id`, `Name`, `NormalizedName`, `Category`, `IsActive`. Có thể cho phép người dùng đề xuất kỹ năng mới nhưng cần chuẩn hóa để tránh trùng.

### TimelineEntrySkill
Bảng nối `TimelineEntryId`, `SkillId`, `ProficiencyLabel?`, `EvidenceNote?`. ProficiencyLabel ở MVP chỉ là mô tả tự đánh giá, không coi là chứng nhận.

### TimelineEntryRevision
- `Id`, `TimelineEntryId`, `RevisionNumber`, `SnapshotJson`, `ChangedByUserId`, `ChangedAtUtc`, `ChangeNote?`.
- Revision cũ là bất biến; người học có thể xem lịch sử.

### EvidenceAsset
- `Id`, `OwnerUserId`, `OriginalFileName`, `StorageKey`, `ContentType`, `FileSizeBytes`, `Checksum`, `SourceUrl?`, `SourceName?`, `PermissionStatus`, `VerificationStatus`, `UploadedAtUtc`, `DeletedAtUtc?`.
- `PermissionStatus`: OwnerOnly, ShareWithSelectedLink, PublicAuthorized (chỉ dùng khi chủ sở hữu xác nhận và quyền chia sẻ hợp lệ).

### TimelineEntryEvidence
Bảng nối `TimelineEntryId`, `EvidenceAssetId`, `Caption`, `SortOrder`.

### ShareLink (MVP cơ bản)
- `Id`, `OwnerUserId`, `TokenHash`, `ShareType`, `ScopeJson`, `CreatedAtUtc`, `ExpiresAtUtc?`, `RevokedAtUtc?`, `LastAccessedAtUtc?`.
- MVP: chỉ chia sẻ bản ghi/nội dung cụ thể người học chọn; QR trỏ tới link đã cấp. Portfolio public đầy đủ triển khai giai đoạn 2.
- Lưu hash token; token thô chỉ hiển thị một lần khi tạo. Mỗi request phải kiểm tra revoked/expiry và scope.

### AuditEvent
- `Id`, `ActorUserId?`, `SubjectUserId?`, `Action`, `EntityType`, `EntityId`, `OccurredAtUtc`, `CorrelationId`, `MetadataJson` (chỉ metadata tối thiểu).
- Không ghi password, token, nội dung minh chứng hay toàn bộ hồ sơ.

## 4. Thực thể giai đoạn 2/3

### CvDocument / CvVersion
- `CvDocument`: owner, target position, language, template key, status.
- `CvVersion`: version number, immutable content snapshot, source entry IDs, generated PDF storage key, created time, confirmed by user/time.
- Khi bản ghi nguồn được cập nhật, CV version cũ không tự thay đổi; người dùng tạo phiên bản mới.

### ProductPlan / Subscription / Order / PaymentTransaction
- Quản lý gói Free/Plus, thời hạn, trạng thái, order amount, payment status, external transaction reference.
- Giá tiền lưu integer VND; không float.
- Giá và trạng thái thuế phải là config/versioned records, không hard-code vào frontend. Tax treatment cần kế toán phê duyệt.

### SupportRequest
- Owner, target position, required date, status, reviewer, agreed scope, fee snapshot, payment status, delivery timestamps, revision count.
- Reviewer chỉ truy cập hồ sơ khi user cấp quyền cho request.

### Organization / OrganizationProgram / ProgramParticipant
- Organization, program 30 seats, contract/price snapshot, start/end, participant invitations/consents, aggregated report.
- Bên tổ chức không được tự động truy cập hồ sơ/tệp của participant.

## 5. Quy ước chung
- Khóa chính dùng GUID/UUID hoặc bigint; chọn một chuẩn thống nhất cho toàn solution. Đề xuất GUID cho dữ liệu có thể chia sẻ và bigint identity nội bộ nếu cần hiệu năng.
- Lưu UTC `datetime2`; chuyển timezone ở presentation.
- Soft-delete chỉ dùng khi có nhu cầu nghiệp vụ; phải có quy trình hard delete/ẩn danh theo retention/legal hold được duyệt.
- Index: `TimelineEntry(UserId, AcademicYear, Semester, StartDate)`, `EvidenceAsset(OwnerUserId, UploadedAtUtc)`, `ShareLink(TokenHash)`, `AuditEvent(SubjectUserId, OccurredAtUtc)`.
- Unique constraints: `StudentProfile.UserId`, `Skill.NormalizedName`, `CvVersion(CvDocumentId, VersionNumber)`.

## 6. Chưa quyết định
- Dùng GUID hay bigint xuyên suốt.
- Đại học/ngành là free text, danh mục chuẩn hay kết hợp.
- Giới hạn dung lượng Free/Plus và dung lượng tệp tối đa.
- Thời hạn mặc định của share link.
- Quy định giữ/xóa file sau khi đóng tài khoản và các trường hợp phải lưu theo pháp luật.
