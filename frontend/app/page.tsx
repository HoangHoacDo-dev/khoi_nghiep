"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ApiRequestError,
  archiveTimelineEntry,
  createTimelineEntry,
  getCurrentUser,
  getTimelineEntries,
  login,
  logout,
  register,
  requestPasswordReset,
  updateTimelineEntry,
  type CurrentUser,
  type TimelineEntry,
  type TimelineEntryType,
} from "@/lib/career-id-api";

type EntryTone = "violet" | "mint" | "amber";
type AuthMode = "login" | "register" | "forgot";

const typeOptions: { value: TimelineEntryType; label: string }[] = [
  { value: "CourseProject", label: "Đồ án môn học" },
  { value: "PersonalProject", label: "Dự án cá nhân" },
  { value: "Internship", label: "Thực tập" },
  { value: "WorkExperience", label: "Kinh nghiệm làm việc" },
  { value: "ClubActivity", label: "Hoạt động câu lạc bộ" },
  { value: "Competition", label: "Cuộc thi" },
  { value: "Certificate", label: "Chứng chỉ" },
  { value: "Achievement", label: "Thành tích" },
  { value: "Volunteer", label: "Tình nguyện" },
  { value: "Other", label: "Khác" },
];

const typePresentation: Record<
  TimelineEntryType,
  { label: string; tone: EntryTone; icon: IconName }
> = {
  CourseProject: { label: "Đồ án / Dự án", tone: "violet", icon: "timeline" },
  PersonalProject: { label: "Đồ án / Dự án", tone: "violet", icon: "timeline" },
  Internship: { label: "Kinh nghiệm", tone: "mint", icon: "skills" },
  WorkExperience: { label: "Kinh nghiệm", tone: "mint", icon: "skills" },
  ClubActivity: { label: "Hoạt động", tone: "mint", icon: "skills" },
  Competition: { label: "Hoạt động", tone: "amber", icon: "evidence" },
  Certificate: { label: "Chứng chỉ", tone: "amber", icon: "evidence" },
  Achievement: { label: "Thành tích", tone: "amber", icon: "evidence" },
  Volunteer: { label: "Tình nguyện", tone: "mint", icon: "skills" },
  Other: { label: "Khác", tone: "violet", icon: "timeline" },
};

const navigation = [
  { label: "Tổng quan", href: "#overview", icon: "overview" },
  { label: "Dòng thời gian", href: "#timeline", icon: "timeline" },
  { label: "Minh chứng", href: "#evidence", icon: "evidence" },
  { label: "Kỹ năng", href: "#skills", icon: "skills" },
  { label: "Hồ sơ cá nhân", href: "#profile", icon: "profile" },
] as const;

const iconPaths = {
  overview: "M3 3h7v7H3z M14 3h7v5h-7z M14 11h7v10h-7z M3 13h7v8H3z",
  timeline: "M12 8v4l3 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  evidence: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z M4 5.5v16",
  skills: "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  profile: "M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  plus: "M12 5v14 M5 12h14",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3",
  close: "M18 6 6 18 M6 6l12 12",
  chevron: "m9 18 6-6-6-6",
} as const;

type IconName = keyof typeof iconPaths;

export default function Home() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<TimelineEntry | null>(null);
  const [entryActionId, setEntryActionId] = useState<string | null>(null);
  const [totalEntries, setTotalEntries] = useState(0);
  const [timelinePage, setTimelinePage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    let active = true;
    void getCurrentUser()
      .then(async (currentUser) => {
        if (!active) return;
        setUser(currentUser);
        const result = await getTimelineEntries();
        if (active) {
          setEntries(result.items);
          setTotalEntries(result.totalCount);
          setTimelinePage(result.page);
        }
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof ApiRequestError && error.status === 401)) return;
        setPageError(errorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      if (authMode === "register") {
        const result = await register(email, password);
        setAuthNotice(
          result.emailConfirmationRequired
            ? "Tài khoản đã được tạo. Hãy mở email để xác nhận trước khi đăng nhập."
            : "Tài khoản đã sẵn sàng. Bạn có thể đăng nhập ngay.",
        );
      } else if (authMode === "forgot") {
        await requestPasswordReset(email);
        setAuthNotice("Nếu email thuộc tài khoản đã xác nhận, liên kết đặt lại mật khẩu đã được gửi.");
      } else {
        await login(email, password);
        const currentUser = await getCurrentUser();
        const result = await getTimelineEntries();
        setUser(currentUser);
        setEntries(result.items);
        setTotalEntries(result.totalCount);
        setTimelinePage(result.page);
        setPageError("");
      }
    } catch (error: unknown) {
      setAuthError(errorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      setUser(null);
      setEntries([]);
      setTotalEntries(0);
      setTimelinePage(1);
      setAuthMode("login");
      setAuthNotice("Bạn đã đăng xuất.");
      setNotice("");
    } catch (error: unknown) {
      setNotice(errorMessage(error));
    }
  }

  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const type = String(formData.get("type") ?? "") as TimelineEntryType;
    const title = String(formData.get("title") ?? "").trim();
    const startDate = String(formData.get("startDate") ?? "");
    const description = String(formData.get("description") ?? "").trim();
    const contribution = String(formData.get("contribution") ?? "").trim();

    if (!typeOptions.some((option) => option.value === type) || !title || !startDate) {
      setFormError("Vui lòng kiểm tra các trường bắt buộc.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    try {
      const draft = {
        type,
        title,
        startDate,
        description,
        contribution,
        ...(editingEntry && {
          context: editingEntry.context,
          roleDescription: editingEntry.roleDescription,
          outcome: editingEntry.outcome,
          endDate: editingEntry.endDate,
          academicYear: editingEntry.academicYear,
          semester: editingEntry.semester,
        }),
      };
      if (editingEntry) {
        const updated = await updateTimelineEntry(editingEntry.id, draft);
        setEntries((currentEntries) =>
          currentEntries
            .map((entry) => entry.id === updated.id ? updated : entry)
            .sort((left, right) =>
              right.startDate.localeCompare(left.startDate) ||
              right.createdAtUtc.localeCompare(left.createdAtUtc),
            ),
        );
        setNotice("Hoạt động đã được cập nhật.");
      } else {
        const created = await createTimelineEntry(draft);
        setEntries((currentEntries) =>
          [...currentEntries, created]
            .sort((left, right) =>
              right.startDate.localeCompare(left.startDate) ||
              right.createdAtUtc.localeCompare(left.createdAtUtc),
            )
            .slice(0, timelinePage * 20),
        );
        setTotalEntries((currentCount) => currentCount + 1);
        setNotice("Hoạt động đã được lưu vào hồ sơ của bạn.");
      }
      setIsAddDialogOpen(false);
      setEditingEntry(null);
      form.reset();
    } catch (error: unknown) {
      setFormError(errorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  function openCreateDialog() {
    setEditingEntry(null);
    setFormError("");
    setIsAddDialogOpen(true);
  }

  function openEditDialog(entry: TimelineEntry) {
    setEditingEntry(entry);
    setFormError("");
    setIsAddDialogOpen(true);
  }

  async function archiveEntry(entry: TimelineEntry) {
    if (!window.confirm(`Lưu trữ hoạt động “${entry.title}”?`)) return;

    setEntryActionId(entry.id);
    setPageError("");
    try {
      await archiveTimelineEntry(entry.id);
      setEntries((currentEntries) => currentEntries.filter((item) => item.id !== entry.id));
      setTotalEntries((currentCount) => Math.max(0, currentCount - 1));
      setNotice("Hoạt động đã được lưu trữ.");
    } catch (error: unknown) {
      setPageError(errorMessage(error));
    } finally {
      setEntryActionId(null);
    }
  }

  async function loadMoreEntries() {
    setIsLoadingMore(true);
    setPageError("");
    try {
      const result = await getTimelineEntries(timelinePage + 1);
      setEntries((currentEntries) => [...currentEntries, ...result.items]);
      setTimelinePage(result.page);
      setTotalEntries(result.totalCount);
    } catch (error: unknown) {
      setPageError(errorMessage(error));
    } finally {
      setIsLoadingMore(false);
    }
  }

  if (isLoading) {
    return (
      <main className="auth-view">
        <section className="auth-panel" aria-live="polite">
          <span className="brand-mark">C</span>
          <h1>Đang tải hồ sơ…</h1>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="auth-view">
        <section className="auth-panel" aria-labelledby="auth-title">
          <Link className="brand auth-brand" href="/">
            <span className="brand-mark">C</span>
            <span className="brand-name">CareerID</span>
          </Link>
          <p className="eyebrow">HỒ SƠ NGHỀ NGHIỆP CỦA BẠN</p>
          <h1 id="auth-title">
            {authMode === "register"
              ? "Tạo tài khoản"
              : authMode === "forgot"
                ? "Đặt lại mật khẩu"
                : "Chào mừng trở lại"}
          </h1>
          <p className="auth-description">
            {authMode === "register"
              ? "Tạo không gian riêng để lưu giữ hành trình học tập và nghề nghiệp."
              : authMode === "forgot"
                ? "Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu."
                : "Đăng nhập để xem và cập nhật dòng thời gian của bạn."}
          </p>
          <form className="auth-form" onSubmit={handleAuthSubmit}>
            <label>
              Email
              <input autoComplete="email" name="email" required type="email" />
            </label>
            {authMode !== "forgot" && (
              <label>
                Mật khẩu
                <input
                  autoComplete={authMode === "register" ? "new-password" : "current-password"}
                  minLength={authMode === "register" ? 8 : undefined}
                  name="password"
                  required
                  type="password"
                />
              </label>
            )}
            {authMode === "login" && (
              <button
                className="auth-text-button"
                onClick={() => {
                  setAuthMode("forgot");
                  setAuthError("");
                  setAuthNotice("");
                }}
                type="button"
              >
                Quên mật khẩu?
              </button>
            )}
            {(authError || pageError) && (
              <p className="auth-error" role="alert">{authError || pageError}</p>
            )}
            {authNotice && <p className="auth-success" role="status">{authNotice}</p>}
            <button className="button button-primary full-width auth-submit" disabled={authBusy} type="submit">
              {authBusy
                ? "Đang xử lý…"
                : authMode === "register"
                  ? "Tạo tài khoản"
                  : authMode === "forgot"
                    ? "Gửi liên kết"
                    : "Đăng nhập"}
            </button>
          </form>
          <div className="auth-switch">
            {authMode === "forgot" ? (
              <button
                className="auth-text-button"
                onClick={() => setAuthMode("login")}
                type="button"
              >
                Quay lại đăng nhập
              </button>
            ) : (
              <>
                <span>{authMode === "register" ? "Đã có tài khoản?" : "Chưa có tài khoản?"}</span>
                <button
                  className="auth-text-button"
                  onClick={() => {
                    setAuthMode(authMode === "register" ? "login" : "register");
                    setAuthError("");
                    setAuthNotice("");
                  }}
                  type="button"
                >
                  {authMode === "register" ? "Đăng nhập" : "Tạo tài khoản"}
                </button>
              </>
            )}
          </div>
          <p className="auth-footnote">
            Dùng email và mật khẩu bạn tự chọn. Mật khẩu cần tối thiểu 8 ký tự.
          </p>
        </section>
      </main>
    );
  }

  const displayName = user.email?.split("@")[0] || "bạn";
  const initials = displayName.slice(0, 2).toLocaleUpperCase("vi-VN");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="#overview" aria-label="CareerID - Tổng quan">
          <span className="brand-mark">C</span>
          <span className="brand-name">CareerID</span>
        </Link>

        <p className="nav-caption">KHÔNG GIAN CỦA BẠN</p>
        <nav className="side-nav" aria-label="Điều hướng chính">
          {navigation.map((item, index) => (
            <Link
              className={`nav-link${index === 0 ? " active" : ""}`}
              href={item.href}
              key={item.label}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.label === "Dòng thời gian" && (
                <span className="nav-count">{totalEntries}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-card">
            <span className="privacy-icon"><Icon name="lock" size={17} /></span>
            <div>
              <strong>Riêng tư mặc định</strong>
              <p>Chỉ bạn xem được hồ sơ này.</p>
            </div>
          </div>
          <div className="account-card">
            <span className="avatar">{initials}</span>
            <span className="account-copy">
              <strong>{displayName}</strong>
              <small>{user.roles.includes("Admin") ? "Quản trị viên" : "Khách hàng"}</small>
            </span>
            <button aria-label="Đăng xuất" className="icon-button" onClick={handleLogout} type="button">
              <Icon name="chevron" size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <div className="preview-notice">
          <span className="preview-dot" />
          Dữ liệu dòng thời gian đã đồng bộ với tài khoản của bạn
        </div>

        <header className="welcome-row">
          <div>
            <p className="eyebrow">TỔNG QUAN</p>
            <h1>Chào {displayName} <span aria-hidden="true">👋</span></h1>
            <p className="welcome-copy">
              Mỗi trải nghiệm bạn ghi lại hôm nay sẽ giúp hồ sơ nghề nghiệp ngày mai đầy đủ hơn.
            </p>
          </div>
          <button className="button button-primary" onClick={openCreateDialog}>
            <Icon name="plus" size={18} />
            Thêm hoạt động
          </button>
        </header>

        {(notice || pageError) && (
          <div className={`inline-notice${pageError ? " error-notice" : ""}`} role={pageError ? "alert" : "status"}>
            <span>{pageError || notice}</span>
            <button
              aria-label="Đóng thông báo"
              onClick={() => {
                setNotice("");
                setPageError("");
              }}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        <section className="stats-grid" aria-label="Tóm tắt hồ sơ">
          <StatCard label="Hoạt động đã ghi" value={String(totalEntries)} detail="Đã lưu trên máy chủ" icon="timeline" tone="blue" />
          <StatCard label="Kỹ năng tích lũy" value="—" detail="Chưa triển khai" icon="skills" tone="violet" />
          <StatCard label="Minh chứng" value="—" detail="Chưa triển khai" icon="evidence" tone="mint" />
          <StatCard label="Mức hoàn thiện" value="—" detail="Chưa triển khai" icon="profile" tone="amber" />
        </section>

        <div className="content-grid">
          <section className="panel timeline-panel" id="timeline">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">HÀNH TRÌNH CỦA BẠN</p>
                <h2>Dòng thời gian gần đây</h2>
              </div>
              <button className="text-button" onClick={openCreateDialog}>
                Thêm mới <Icon name="arrow" size={16} />
              </button>
            </div>

            <div className="timeline-list">
              {entries.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state-icon"><Icon name="timeline" size={22} /></span>
                  <h3>Hành trình của bạn bắt đầu từ đây</h3>
                  <p>Thêm trải nghiệm đầu tiên. Nội dung được lưu riêng tư trong tài khoản.</p>
                  <button className="button button-secondary" onClick={openCreateDialog}>
                    <Icon name="plus" size={17} /> Thêm hoạt động
                  </button>
                </div>
              ) : (
                entries.map((entry) => {
                  const presentation = typePresentation[entry.type];
                  return (
                    <article className="timeline-item" key={entry.id}>
                      <span className={`timeline-marker ${presentation.tone}`} aria-hidden="true">
                        <Icon name={presentation.icon} size={17} />
                      </span>
                      <div className="timeline-entry">
                        <div className="entry-topline">
                          <span className={`category-tag ${presentation.tone}`}>{presentation.label}</span>
                          <time dateTime={entry.startDate}>{formatDate(entry.startDate)}</time>
                        </div>
                        <h3>{entry.title}</h3>
                        <p className="entry-context">
                          {entry.description || entry.context || entry.roleDescription || "Chưa bổ sung mô tả."}
                        </p>
                        {entry.contribution && <p className="entry-contribution">{entry.contribution}</p>}
                        <div className="entry-footer">
                          <span className="private-label"><Icon name="lock" size={13} /> Riêng tư</span>
                          <span className="draft-label">Tự khai báo</span>
                          <div className="entry-actions">
                            <button onClick={() => openEditDialog(entry)} type="button">Sửa</button>
                            <button
                              disabled={entryActionId === entry.id}
                              onClick={() => void archiveEntry(entry)}
                              type="button"
                            >
                              {entryActionId === entry.id ? "Đang lưu…" : "Lưu trữ"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {entries.length < totalEntries && (
              <button
                className="panel-footer-link"
                disabled={isLoadingMore}
                onClick={loadMoreEntries}
                type="button"
              >
                {isLoadingMore ? "Đang tải…" : "Tải thêm hoạt động"}
                <Icon name="arrow" size={16} />
              </button>
            )}
          </section>

          <div className="right-column">
            <section className="panel profile-panel" id="profile">
              <div className="panel-heading compact">
                <div>
                  <p className="eyebrow">HỒ SƠ CÁ NHÂN</p>
                  <h2>Tiến độ hoàn thiện</h2>
                </div>
                <span className="progress-value">—</span>
              </div>
              <p className="panel-copy">Phần hồ sơ cá nhân sẽ được mở trong lát triển khai tiếp theo.</p>
              <ul className="check-list">
                <li><span>—</span> Thông tin cơ bản</li>
                <li><span>—</span> Mục tiêu nghề nghiệp</li>
                <li><span>—</span> Kỹ năng nổi bật</li>
              </ul>
              <span className="button button-secondary full-width disabled-button">
                Sắp ra mắt
              </span>
            </section>

            <section className="panel evidence-panel" id="evidence">
              <div className="panel-heading compact">
                <div>
                  <p className="eyebrow">MINH CHỨNG</p>
                  <h2>Lưu nguồn cho hoạt động</h2>
                </div>
                <span className="evidence-icon"><Icon name="evidence" size={19} /></span>
              </div>
              <p className="panel-copy">Tải tài liệu và liên kết riêng tư sẽ được bổ sung sau.</p>
            </section>

            <section className="panel skills-panel" id="skills">
              <div className="panel-heading compact">
                <div>
                  <p className="eyebrow">KỸ NĂNG</p>
                  <h2>Kỹ năng đang phát triển</h2>
                </div>
                <Icon name="skills" size={20} />
              </div>
              <p className="panel-copy">Kỹ năng sẽ được tổng hợp từ các hoạt động ở giai đoạn tiếp theo.</p>
            </section>
          </div>
        </div>

        <footer className="page-footer">
          <span>CareerID · Hồ sơ nghề nghiệp của bạn</span>
          <span><Icon name="lock" size={13} /> Hồ sơ được đặt riêng tư theo mặc định</span>
        </footer>
      </main>

      {isAddDialogOpen && (
        <div className="dialog-backdrop">
          <section
            aria-labelledby="dialog-title"
            aria-modal="true"
            className="dialog"
            role="dialog"
          >
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">GHI LẠI HÀNH TRÌNH</p>
                <h2 id="dialog-title">{editingEntry ? "Chỉnh sửa hoạt động" : "Thêm hoạt động mới"}</h2>
              </div>
              <button
                aria-label="Đóng biểu mẫu"
                className="icon-button"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setEditingEntry(null);
                }}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>
            <p className="dialog-description">
              Ghi lại vai trò và đóng góp. Nội dung được lưu riêng tư; trạng thái xác thực không tự thay đổi.
            </p>
            <form className="entry-form" key={editingEntry?.id ?? "new-entry"} onSubmit={addEntry}>
              <label>
                Tên hoạt động <span>*</span>
                <input
                  autoFocus
                  defaultValue={editingEntry?.title}
                  maxLength={120}
                  name="title"
                  placeholder="Ví dụ: Đồ án phát triển ứng dụng..."
                  required
                />
              </label>
              <div className="form-row">
                <label>
                  Loại hoạt động
                  <select name="type" defaultValue={editingEntry?.type ?? "CourseProject"}>
                    {typeOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Ngày bắt đầu <span>*</span>
                  <input defaultValue={editingEntry?.startDate} name="startDate" type="date" required />
                </label>
              </div>
              <label>
                Mô tả hoạt động
                <textarea
                  defaultValue={editingEntry?.description}
                  maxLength={2000}
                  name="description"
                  placeholder="Bối cảnh hoặc mục tiêu của hoạt động."
                  rows={2}
                />
              </label>
              <label>
                Vai trò / đóng góp
                <textarea
                  defaultValue={editingEntry?.contribution}
                  maxLength={2000}
                  name="contribution"
                  placeholder="Bạn đã làm gì và đóng góp cụ thể ra sao?"
                  rows={3}
                />
              </label>
              {formError && <p className="auth-error" role="alert">{formError}</p>}
              <div className="form-note">
                <Icon name="lock" size={15} />
                Riêng tư theo mặc định · Tự khai báo
              </div>
              <div className="dialog-actions">
                <button
                  className="button button-secondary"
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    setEditingEntry(null);
                  }}
                  type="button"
                >
                  Hủy
                </button>
                <button className="button button-primary" disabled={isSubmitting} type="submit">
                  <Icon name="plus" size={17} />
                  {isSubmitting ? "Đang lưu…" : editingEntry ? "Lưu thay đổi" : "Lưu hoạt động"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

function StatCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: IconName;
  tone: "blue" | "violet" | "mint" | "amber";
}) {
  return (
    <article className="stat-card">
      <span className={`stat-icon ${tone}`}><Icon name={icon} size={19} /></span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
