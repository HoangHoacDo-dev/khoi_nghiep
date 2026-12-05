# 04. API CONTRACT — PHIÊN BẢN KHỞI ĐẦU

**Base path:** `/api/v1`  
**Định dạng:** JSON; lỗi theo ProblemDetails; file qua multipart/form-data hoặc stream được bảo vệ.

## 1. Nguyên tắc
- API là ranh giới nghiệp vụ; không trả EF entities trực tiếp.
- Các endpoint `/me/*` lấy user từ claim xác thực, không nhận `userId` tùy ý từ client.
- Với route có `{id}`, backend phải kiểm tra ownership/permission trước khi đọc, sửa hoặc xóa.
- Danh sách hỗ trợ `page`, `pageSize`, `sort`, filter; giới hạn pageSize.
- Mutations quan trọng có audit event.

## 2. Authentication
| Method | Endpoint | Vai trò | Mục đích |
|---|---|---|---|
| GET | `/auth/csrf` | Guest | Lấy request token cho antiforgery; mutation gửi header `X-CSRF-TOKEN` |
| POST | `/auth/register` | Guest | Tạo tài khoản và gán role `Customer`; Production yêu cầu xác nhận email |
| POST | `/auth/confirm-email` | Guest | Xác nhận email bằng userId và token |
| POST | `/auth/resend-confirmation` | Guest | Gửi lại email xác nhận |
| POST | `/auth/login` | Guest | Đăng nhập |
| POST | `/auth/logout` | Authenticated | Kết thúc phiên cookie |
| GET | `/auth/me` | Authenticated | Thông tin tài khoản và danh sách role |
| POST | `/auth/forgot-password` | Guest | Khởi tạo khôi phục mật khẩu |
| POST | `/auth/reset-password` | Guest | Đặt mật khẩu mới bằng token hợp lệ |

Phiên hiện dùng cookie HttpOnly; không có endpoint refresh token. Mọi mutation dưới `/api/v1` cần antiforgery token.
Mật khẩu tối thiểu 8 ký tự, không bắt buộc loại ký tự cụ thể. Development xác nhận email tự động; Production vẫn bắt buộc xác nhận. Role `Admin` và `Customer` được tạo khi API khởi động; tài khoản admin được bootstrap từ `BootstrapAdmin:Email` và `BootstrapAdmin:Password` trong cấu hình bảo mật, không dùng mật khẩu mặc định.

## 3. Student profile
| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/me/profile` | Lấy hồ sơ nền |
| PUT | `/me/profile` | Tạo/cập nhật hồ sơ nền |
| POST | `/me/profile/avatar` | Tải ảnh đại diện (nếu được bật) |
| DELETE | `/me/profile/avatar` | Xóa ảnh đại diện |

## 4. Timeline entries
| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/me/timeline-entries` | Danh sách phân trang, lọc theo `type` và `academicYear` |
| POST | `/me/timeline-entries` | Tạo bản ghi |
| GET | `/me/timeline-entries/{entryId}` | Chi tiết một bản ghi thuộc user |
| PUT | `/me/timeline-entries/{entryId}` | Cập nhật |
| PATCH | `/me/timeline-entries/{entryId}/status` | Lưu trữ bản ghi |

`pageSize` tối đa là 100. API hiện chưa cung cấp xóa/khôi phục hoặc lọc theo skill.

### Request mẫu — tạo timeline entry
```json
{
  "type": "CourseProject",
  "title": "Website quản lý ký túc xá",
  "description": "Đồ án nhóm của học phần ...",
  "context": "Học kỳ 2, năm học 2026–2027",
  "roleDescription": "Phụ trách chức năng quản lý phòng",
  "contribution": "Thiết kế API và kiểm tra dữ liệu nhập",
  "outcome": "Hoàn thành phần chức năng được phân công",
  "startDate": "2027-02-01",
  "endDate": "2027-05-20",
  "academicYear": 2,
  "semester": 2,
  "skillIds": []
}
```

Backend không tự kết luận nội dung này đã được xác thực. Nếu không có nguồn xác nhận, trạng thái vẫn là `SelfDeclared` hoặc `EvidenceAttached`.

## 5. Skills
| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/skills` | Tra cứu danh mục |
| POST | `/me/skill-suggestions` | Đề xuất kỹ năng mới (nếu bật) |
| PUT | `/me/timeline-entries/{entryId}/skills` | Gắn kỹ năng cho bản ghi |

## 6. Evidence
| Method | Endpoint | Mục đích |
|---|---|---|
| POST | `/me/evidence` | Upload tệp riêng tư |
| POST | `/me/evidence/link` | Lưu metadata liên kết nguồn |
| GET | `/me/evidence` | Danh sách minh chứng của user |
| GET | `/me/evidence/{evidenceId}/content` | Stream sau khi kiểm tra quyền |
| PUT | `/me/evidence/{evidenceId}` | Sửa metadata/quyền |
| DELETE | `/me/evidence/{evidenceId}` | Xóa minh chứng |
| POST | `/me/timeline-entries/{entryId}/evidence` | Gắn minh chứng vào bản ghi |
| DELETE | `/me/timeline-entries/{entryId}/evidence/{evidenceId}` | Gỡ liên kết bản ghi-minh chứng |

## 7. Export, privacy và share
| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/me/export` | Tạo gói xuất dữ liệu của chính user |
| POST | `/me/share-links` | Tạo link cho nội dung được chọn (MVP) |
| GET | `/me/share-links` | Danh sách link đã tạo (MVP) |
| POST | `/me/share-links/{shareId}/revoke` | Thu hồi link (MVP) |
| GET | `/public/share/{token}` | Xem đúng nội dung nằm trong scope của link (MVP) |
| GET | `/public/portfolio/{token}` | Xem portfolio public đầy đủ (giai đoạn 2) |
| POST | `/me/privacy/deletion-requests` | Gửi yêu cầu xóa tài khoản/dữ liệu |
| GET | `/me/consents` | Xem lịch sử consent |
| POST | `/me/consents` | Ghi nhận consent cụ thể |

## 8. CV và portfolio — giai đoạn 2
| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/me/cv-documents` | Danh sách hồ sơ CV |
| POST | `/me/cv-documents` | Tạo CV theo vị trí |
| GET | `/me/cv-documents/{cvId}` | Chi tiết CV |
| POST | `/me/cv-documents/{cvId}/versions` | Tạo snapshot phiên bản mới |
| POST | `/me/cv-versions/{versionId}/confirm` | Người học xác nhận nội dung |
| GET | `/me/cv-versions/{versionId}/pdf` | Tải PDF đã được xác nhận |
| POST | `/me/portfolios` | Tạo portfolio từ dữ liệu đã chọn |

## 9. Business/admin — giai đoạn 3
- `GET /plans`, `GET /me/subscription`, `POST /me/orders`, `GET /me/orders/{id}`.
- `POST /me/support-requests`, `GET /me/support-requests`, `GET /mentor/support-requests`, `POST /mentor/support-requests/{id}/assign`.
- `POST /organizations`, `POST /organizations/{id}/programs`, `POST /programs/{id}/participants`, `GET /programs/{id}/aggregate-report`.
- `GET /admin/users`, `PATCH /admin/users/{id}/status`, `GET /admin/metrics`.

Không bật payment provider cho tới khi nhóm chốt đơn vị bán, phương thức hóa đơn, chính sách hoàn tiền và hợp đồng/điều khoản.

## 10. Mã lỗi gợi ý
- `AUTH_INVALID_CREDENTIALS`
- `AUTH_EMAIL_NOT_CONFIRMED`
- `FORBIDDEN_RESOURCE_OWNER`
- `VALIDATION_ERROR`
- `EVIDENCE_FILE_TYPE_NOT_ALLOWED`
- `EVIDENCE_FILE_TOO_LARGE`
- `SHARE_LINK_EXPIRED`
- `SHARE_LINK_REVOKED`
- `CV_SOURCE_ENTRY_NOT_FOUND`
- `CONSENT_REQUIRED`
- `RESOURCE_NOT_FOUND`
- `CONFLICT_DUPLICATE_RECORD`

Mã lỗi được trả trong ProblemDetails extension; không lộ stack trace/SQL error cho client.
