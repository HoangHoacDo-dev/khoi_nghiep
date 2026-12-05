# Prompt 01 — Authentication và hồ sơ nền

Đọc AGENTS.md, SRS, Architecture, API Contract. Thực hiện một vertical slice:
1. ASP.NET Core Identity register/login/logout/current user/password reset flow (email delivery có thể dùng development sink).
2. Role Student/Admin; StudentProfile 1:1 AppUser.
3. API `/api/v1/auth/*` và `/api/v1/me/profile`.
4. Frontend screens: register, login, student onboarding, profile view/edit.
5. Test auth, duplicate email, validation, anonymous access, profile ownership.

Yêu cầu:
- Chọn một cơ chế auth nhất quán, giải thích cookie/CSRF hoặc JWT/refresh token/CORS trước khi code.
- Không lưu token trong localStorage.
- Không cho client set role, userId hoặc status đặc quyền.
- Dùng DTO; validation; ProblemDetails; audit login/profile changes ở mức phù hợp.
- Build/test và ghi README.
