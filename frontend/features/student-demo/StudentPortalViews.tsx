"use client";

import { useMemo, useState } from "react";
import { Icon, type IconName } from "./Icon";
import {
  studentDemo,
  type DemoEvidence,
  type SectionId,
} from "./student-demo-data";
import styles from "./student-portal.module.css";

const evidenceFilters = [
  "Tất cả",
  "Tài liệu",
  "Hình ảnh",
  "Liên kết",
  "Sản phẩm",
  "Chứng chỉ",
  "Thành tích",
] as const;

const skillGroups = ["Chuyên môn", "Công cụ", "Kỹ năng mềm"] as const;

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.headingDescription}>{description}</p>
      </div>
      {action}
    </div>
  );
}

function DemoLabel({ children = "Dữ liệu demo" }: { children?: React.ReactNode }) {
  return <span className={styles.demoLabel}>{children}</span>;
}

export function OverviewView({
  onNavigate,
}: {
  onNavigate: (section: SectionId) => void;
}) {
  const { profile, stats, activities, journey } = studentDemo;
  const metricCards: {
    label: string;
    value: string;
    note: string;
    icon: IconName;
    tone: string;
  }[] = [
    {
      label: "Hoàn thiện hồ sơ",
      value: `${profile.completion}%`,
      note: "Còn vài bước để hoàn chỉnh",
      icon: "profile",
      tone: "indigo",
    },
    {
      label: "Hoạt động đã ghi",
      value: String(stats.activities),
      note: "Từ năm 1 đến hiện tại",
      icon: "journey",
      tone: "gold",
    },
    {
      label: "Kỹ năng tích lũy",
      value: String(stats.skills),
      note: "Người học tự khai báo",
      icon: "skills",
      tone: "blue",
    },
    {
      label: "Minh chứng đang lưu",
      value: String(stats.evidence),
      note: "Chưa có nội dung xác nhận",
      icon: "evidence",
      tone: "green",
    },
  ];

  return (
    <>
      <SectionHeading
        eyebrow={studentDemo.asOf.toLocaleUpperCase("vi-VN")}
        title={`Chào mừng trở lại, ${studentDemo.profile.shortName}!`}
        description="Mỗi trải nghiệm hôm nay là một phần giá trị trong hồ sơ nghề nghiệp tương lai của bạn."
        action={
          <button
            className={styles.outlineAction}
            onClick={() => onNavigate("profile")}
            type="button"
          >
            <Icon name="profile" size={16} />
            Xem hồ sơ
            <Icon name="arrow" size={15} />
          </button>
        }
      />

      <section aria-label="Chỉ số minh họa" className={styles.metricGrid}>
        {metricCards.map((metric) => (
          <article className={styles.metricCard} key={metric.label}>
            <div className={styles.metricTop}>
              <span className={`${styles.metricIcon} ${styles[metric.tone]}`}>
                <Icon name={metric.icon} size={18} />
              </span>
              <DemoLabel />
            </div>
            <p className={styles.metricLabel}>{metric.label}</p>
            <div className={styles.metricValueRow}>
              <strong>{metric.value}</strong>
              {metric.label === "Hoàn thiện hồ sơ" && (
                <span className={styles.metricPercent}>/ 100%</span>
              )}
            </div>
            <p className={styles.metricNote}>{metric.note}</p>
            {metric.label === "Hoàn thiện hồ sơ" && (
              <div
                aria-label={`Hoàn thiện hồ sơ ${profile.completion}%`}
                className={styles.progressTrack}
                role="meter"
                aria-valuenow={profile.completion}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${profile.completion}%` }} />
              </div>
            )}
          </article>
        ))}
      </section>

      <div className={styles.overviewGrid}>
        <section aria-labelledby="journey-preview-title" className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.eyebrow}>TÍCH LŨY QUA TỪNG NĂM</p>
              <h2 id="journey-preview-title">Hành trình 4 năm</h2>
            </div>
            <button
              className={styles.textAction}
              onClick={() => onNavigate("journey")}
              type="button"
            >
              Xem hành trình <Icon name="arrow" size={15} />
            </button>
          </div>
          <p className={styles.panelDescription}>
            Một hồ sơ nghề nghiệp được bồi đắp từ những trải nghiệm nhỏ mỗi học kỳ.
          </p>
          <div className={styles.journeyPreview}>
            <div aria-hidden="true" className={styles.journeyLine} />
            {journey.map((year) => (
              <button
                aria-label={`Xem Năm ${year.year} - ${year.title}`}
                className={`${styles.journeyNode} ${
                  year.status === "current" ? styles.journeyNodeCurrent : ""
                }`}
                key={year.year}
                onClick={() => onNavigate("journey")}
                type="button"
              >
                <span
                  className={`${styles.journeyDot} ${
                    year.status === "current"
                      ? styles.journeyDotCurrent
                      : year.status === "completed"
                        ? styles.journeyDotDone
                        : ""
                  }`}
                >
                  {year.status === "completed" ? (
                    <Icon name="check" size={13} />
                  ) : (
                    year.year
                  )}
                </span>
                <strong>Năm {year.year}</strong>
                <span>{year.title}</span>
                <small>
                  {year.status === "current"
                    ? "Đang tích lũy"
                    : year.status === "completed"
                      ? "Đã khởi tạo"
                      : "Mục tiêu dự kiến"}
                </small>
              </button>
            ))}
          </div>
          <div className={styles.currentYearNote}>
            <span className={styles.currentYearIcon}>
              <Icon name="target" size={17} />
            </span>
            <span>
              <strong>Năm {profile.currentYear} · {journey.find((year) => year.status === "current")?.title}</strong>
              <small>{journey.find((year) => year.status === "current")?.summary}</small>
            </span>
            <DemoLabel />
          </div>
        </section>

        <section aria-labelledby="profile-card-title" className={styles.profileMini}>
          <div className={styles.profileMiniTop}>
            <span aria-hidden="true" className={styles.avatarLarge}>
              {profile.initials}
            </span>
            <span className={styles.profileMiniBadge}>
              <Icon name="spark" size={13} />
              {profile.completion}% hoàn thiện
            </span>
          </div>
          <h2 id="profile-card-title">{profile.name}</h2>
          <p>{profile.careerGoal} · Sinh viên năm 2</p>
          <div className={styles.profileMiniSchool}>
            <Icon name="school" size={16} />
            <span>{profile.university}</span>
          </div>
          <button
            className={styles.profileMiniLink}
            onClick={() => onNavigate("profile")}
            type="button"
          >
            Xem hồ sơ cá nhân <Icon name="chevron" size={15} />
          </button>
          <DemoLabel />
        </section>
      </div>

      <section aria-labelledby="recent-activity-title" className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.eyebrow}>NHỮNG GÌ BẠN ĐÃ LÀM</p>
            <h2 id="recent-activity-title">Hoạt động gần đây</h2>
          </div>
          <button
            className={styles.textAction}
            onClick={() => onNavigate("journey")}
            type="button"
          >
            Tất cả hoạt động <Icon name="arrow" size={15} />
          </button>
        </div>
        <div className={styles.activityList}>
          {activities.slice(0, 3).map((activity, index) => (
            <ActivityRow
              activity={activity}
              compact={false}
              key={activity.id}
              isLast={index === 2}
            />
          ))}
        </div>
      </section>
    </>
  );
}

export function ProfileView() {
  const { profile } = studentDemo;
  return (
    <>
      <SectionHeading
        eyebrow="GÓC NHÌN CỦA BẠN"
        title="Hồ sơ cá nhân"
        description="Một hồ sơ nền rõ ràng giúp bạn kết nối những trải nghiệm học tập với mục tiêu nghề nghiệp."
        action={<DemoLabel />}
      />
      <div className={styles.profileLayout}>
        <section className={styles.profileHero}>
          <div className={styles.profileHeroTop}>
            <span aria-hidden="true" className={styles.avatarProfile}>
              {profile.initials}
            </span>
            <div>
              <p className={styles.eyebrow}>HỒ SƠ SINH VIÊN</p>
              <h2>{profile.name}</h2>
              <p className={styles.profileRole}>
                <Icon name="target" size={16} />
                Mục tiêu: {profile.careerGoal}
              </p>
            </div>
          </div>
          <p className={styles.profileIntro}>{profile.introduction}</p>
          <div className={styles.profileHeroFooter}>
            <span>
              <Icon name="lock" size={14} />
              Chỉ hiển thị trong bản demo
            </span>
            <span>{profile.updatedAt}</span>
          </div>
        </section>
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.eyebrow}>THÔNG TIN NỀN</p>
              <h2>Học vấn & định hướng</h2>
            </div>
            <DemoLabel />
          </div>
          <dl className={styles.profileFacts}>
            <ProfileFact icon="school" label="Trường đại học" value={profile.university} />
            <ProfileFact icon="profile" label="Khoa" value={profile.faculty} />
            <ProfileFact icon="code" label="Ngành học" value={profile.major} />
            <ProfileFact icon="calendar" label="Khóa học" value={profile.cohort} />
            <ProfileFact
              icon="journey"
              label="Năm học hiện tại"
              value={`Năm ${profile.currentYear} · ${studentDemo.journey.find((year) => year.status === "current")?.title}`}
            />
            <ProfileFact icon="target" label="Mục tiêu nghề nghiệp" value={profile.careerGoal} />
          </dl>
        </section>
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div>
              <p className={styles.eyebrow}>TIẾN ĐỘ HỒ SƠ</p>
              <h2>Bạn đang đi đúng hướng</h2>
            </div>
            <strong className={styles.completionValue}>{profile.completion}%</strong>
          </div>
          <div className={styles.progressTrackLarge}>
            <span style={{ width: `${profile.completion}%` }} />
          </div>
          <p className={styles.panelDescription}>
            Các mục còn lại trong bản demo chỉ mang tính gợi ý, chưa được lưu hoặc đồng bộ với tài khoản thật.
          </p>
          <div className={styles.profileChecklist}>
            {["Thông tin học vấn", "Mục tiêu nghề nghiệp", "Hoạt động đã ghi nhận"].map(
              (item) => (
                <span key={item}>
                  <Icon name="check" size={15} />
                  {item}
                </span>
              ),
            )}
          </div>
        </section>
      </div>
    </>
  );
}

export function JourneyView() {
  const [selectedYear, setSelectedYear] = useState(2);
  const selected = studentDemo.journey.find((item) => item.year === selectedYear);
  const selectedActivities = studentDemo.activities.filter(
    (activity) => activity.year === selectedYear,
  );

  if (!selected) return null;

  return (
    <>
      <SectionHeading
        eyebrow="HÀNH TRÌNH ĐẠI HỌC"
        title="Bốn năm, một hồ sơ nghề nghiệp"
        description="Theo dõi cách trải nghiệm, vai trò cá nhân và minh chứng cùng nhau tạo nên câu chuyện nghề nghiệp của bạn."
        action={<DemoLabel />}
      />
      <section className={styles.journeyIntro}>
        <div className={styles.journeyIntroIcon}>
          <Icon name="journey" size={22} />
        </div>
        <div>
          <strong>Ghi nhận từng chặng đường, không đợi đến năm cuối</strong>
          <p>
            Mỗi mốc là một cơ hội để nhìn lại điều đã học, điều đã đóng góp và bước tiếp theo.
          </p>
        </div>
        <span className={styles.journeyIntroCurrent}>
          Đang ở Năm {studentDemo.profile.currentYear}
        </span>
      </section>

      <section aria-label="Các cột mốc hành trình" className={styles.journeyStages}>
        <div aria-hidden="true" className={styles.stageConnector} />
        {studentDemo.journey.map((year) => (
          <button
            aria-pressed={selectedYear === year.year}
            className={`${styles.stageCard} ${
              selectedYear === year.year ? styles.stageCardSelected : ""
            } ${year.status === "current" ? styles.stageCardCurrent : ""}`}
            key={year.year}
            onClick={() => setSelectedYear(year.year)}
            type="button"
          >
            <div className={styles.stageCardTop}>
              <span
                className={`${styles.stageNumber} ${
                  year.status === "completed"
                    ? styles.stageNumberDone
                    : year.status === "current"
                      ? styles.stageNumberCurrent
                      : ""
                }`}
              >
                {year.status === "completed" ? (
                  <Icon name="check" size={17} />
                ) : (
                  `0${year.year}`
                )}
              </span>
              <span className={styles.stageState}>
                {year.status === "completed"
                  ? "Đã khởi tạo"
                  : year.status === "current"
                    ? "Hiện tại"
                    : "Dự kiến"}
              </span>
            </div>
            <p className={styles.stageYear}>NĂM {year.year}</p>
            <h2>{year.title}</h2>
            <p className={styles.stageSummary}>{year.summary}</p>
            <div className={styles.stageMilestones}>
              {year.milestones.slice(0, 3).map((milestone) => (
                <span key={milestone}>
                  <span aria-hidden="true" className={styles.milestoneBullet} />
                  {milestone}
                </span>
              ))}
              {year.milestones.length > 3 && (
                <small>+{year.milestones.length - 3} mốc khác</small>
              )}
            </div>
            <span className={styles.stageSelectHint}>
              {selectedYear === year.year ? "Đang xem chi tiết" : "Xem chi tiết"}
              <Icon name="chevron" size={14} />
            </span>
          </button>
        ))}
      </section>

      <section aria-labelledby="year-detail-title" className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.eyebrow}>
              NĂM {selected.year} · {selected.status === "upcoming" ? "MỤC TIÊU DỰ KIẾN" : selected.title.toUpperCase()}
            </p>
            <h2 id="year-detail-title">{selected.title}: các mốc trong năm</h2>
          </div>
          <DemoLabel />
        </div>
        <div className={styles.yearDetailGrid}>
          <div className={styles.yearMilestoneList}>
            {selected.milestones.map((milestone, index) => (
              <div className={styles.yearMilestone} key={milestone}>
                <span className={styles.yearMilestoneIcon}>
                  {selected.status === "completed" && index < 2 ? (
                    <Icon name="check" size={15} />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </span>
                <span>
                  <strong>{milestone}</strong>
                  <small>
                    {selected.status === "upcoming"
                      ? "Mục tiêu tham khảo"
                      : selected.status === "current"
                        ? "Tiếp tục bổ sung theo trải nghiệm thực tế"
                        : "Mốc khởi đầu trong bản demo"}
                  </small>
                </span>
              </div>
            ))}
          </div>
          <div className={styles.yearActivityPanel}>
            <div className={styles.yearActivityHeading}>
              <span>
                <Icon name="calendar" size={16} />
                Hoạt động trong năm
              </span>
              <DemoLabel />
            </div>
            {selectedActivities.length > 0 ? (
              selectedActivities.map((activity) => (
                <ActivityRow activity={activity} compact key={activity.id} />
              ))
            ) : (
              <div className={styles.yearEmpty}>
                <span className={styles.emptyIcon}>
                  <Icon name="spark" size={18} />
                </span>
                <strong>Chặng đường đang chờ bạn</strong>
                <p>
                  Đây là mốc dự kiến trong hành trình minh họa. CareerID chưa tự tạo hoạt động cho các năm tương lai.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function EvidenceView() {
  const [filter, setFilter] = useState<(typeof evidenceFilters)[number]>("Tất cả");
  const [query, setQuery] = useState("");
  const evidence = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("vi-VN");
    return studentDemo.evidence.filter((item) => {
      const matchesFilter = filter === "Tất cả" || item.category === filter;
      const matchesQuery =
        !normalizedQuery ||
        `${item.title} ${item.type} ${item.activityTitle}`
          .toLocaleLowerCase("vi-VN")
          .includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <>
      <SectionHeading
        eyebrow="NƠI LƯU GIỮ NHỮNG ĐIỀU BẠN ĐÃ LÀM"
        title="Kho minh chứng"
        description="Kết nối tài liệu, sản phẩm và liên kết với hoạt động liên quan để dễ tìm lại khi cần."
        action={<DemoLabel />}
      />
      <div className={styles.evidenceSummary}>
        <div className={styles.evidenceSummaryIcon}>
          <Icon name="evidence" size={20} />
        </div>
        <div>
          <strong>{studentDemo.stats.evidence} minh chứng minh họa</strong>
          <p>Dữ liệu chỉ hiển thị tại màn hình demo, không tải lên máy chủ.</p>
        </div>
        <span className={styles.privatePill}>
          <Icon name="lock" size={13} /> Riêng tư mặc định
        </span>
      </div>
      <section aria-label="Thư viện minh chứng" className={styles.panel}>
        <div className={styles.libraryToolbar}>
          <div aria-label="Lọc loại minh chứng" className={styles.filterList}>
            {evidenceFilters.map((item) => (
              <button
                aria-pressed={filter === item}
                className={`${styles.filterButton} ${
                  filter === item ? styles.filterButtonActive : ""
                }`}
                key={item}
                onClick={() => setFilter(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          <label className={styles.searchBox}>
            <Icon name="search" size={17} />
            <span className={styles.srOnly}>Tìm minh chứng</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm minh chứng..."
              type="search"
              value={query}
            />
          </label>
        </div>
        {evidence.length > 0 ? (
          <div className={styles.evidenceGrid}>
            {evidence.map((item) => (
              <EvidenceCard evidence={item} key={item.id} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>
              <Icon name="search" size={20} />
            </span>
            <strong>Chưa tìm thấy minh chứng phù hợp</strong>
            <p>Thử đổi từ khóa hoặc chọn một nhóm minh chứng khác.</p>
            <button
              className={styles.textAction}
              onClick={() => {
                setFilter("Tất cả");
                setQuery("");
              }}
              type="button"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
        <p className={styles.libraryFootnote}>
          Tất cả trạng thái trong bản này đều là tự khai báo hoặc chờ xác nhận. Không có minh chứng nào được gắn nhãn Verified.
        </p>
      </section>
    </>
  );
}

export function SkillsView() {
  return (
    <>
      <SectionHeading
        eyebrow="NĂNG LỰC ĐƯỢC BỒI ĐẮP QUA TRẢI NGHIỆM"
        title="Kỹ năng của bạn"
        description="Mỗi kỹ năng đều gắn với hoạt động cụ thể để thể hiện quá trình học và thực hành."
        action={<DemoLabel />}
      />
      <div className={styles.skillsIntro}>
        <span className={styles.skillsIntroIcon}>
          <Icon name="skills" size={20} />
        </span>
        <div>
          <strong>Mức độ do người học tự khai báo</strong>
          <p>
            Đây không phải kết quả kiểm tra hay chứng chỉ chuyên môn. Bạn có thể bổ sung bối cảnh và minh chứng phù hợp.
          </p>
        </div>
      </div>
      <div className={styles.skillGroupGrid}>
        {skillGroups.map((group) => {
          const skills = studentDemo.skills.filter((skill) => skill.group === group);
          const groupIcon: Record<(typeof skillGroups)[number], IconName> = {
            "Chuyên môn": "code",
            "Công cụ": "settings",
            "Kỹ năng mềm": "profile",
          };
          return (
            <section className={styles.skillGroup} key={group}>
              <div className={styles.skillGroupHeading}>
                <span className={styles.skillGroupIcon}>
                  <Icon name={groupIcon[group]} size={17} />
                </span>
                <div>
                  <h2>{group}</h2>
                  <p>{skills.length} kỹ năng minh họa</p>
                </div>
              </div>
              <div className={styles.skillList}>
                {skills.map((skill) => (
                  <article className={styles.skillCard} key={skill.name}>
                    <div className={styles.skillCardTop}>
                      <strong>{skill.name}</strong>
                      <span className={styles.selfReportedTag}>Tự khai báo</span>
                    </div>
                    <span className={styles.skillLevel}>{skill.level}</span>
                    <p className={styles.skillActivitiesLabel}>Gắn với hoạt động</p>
                    <div className={styles.skillActivityTags}>
                      {skill.activities.map((activity) => (
                        <span key={activity}>{activity}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

export function CareerView() {
  const { profile } = studentDemo;
  return (
    <>
      <SectionHeading
        eyebrow="MỘT NGUỒN DỮ LIỆU, NHIỀU CÁCH KỂ"
        title="CV & Portfolio"
        description="Từ dữ liệu bạn đã tích lũy, CareerID giúp bạn chọn lọc thông tin phù hợp với vị trí ứng tuyển."
        action={<DemoLabel>Chế độ xem trước</DemoLabel>}
      />
      <div className={styles.previewNotice}>
        <span className={styles.previewNoticeIcon}>
          <Icon name="spark" size={17} />
        </span>
        <p>
          Đây là bản xem trước minh họa. Chức năng chọn dữ liệu, tạo CV, tải PDF và xuất bản Portfolio chưa được triển khai.
        </p>
      </div>
      <div className={styles.careerLayout}>
        <section aria-label="Bản xem trước CV" className={styles.resumePaper}>
          <div className={styles.resumeHeader}>
            <div>
              <p className={styles.resumeEyebrow}>CAREERID · CV PREVIEW</p>
              <h2>{profile.name}</h2>
              <p>{profile.careerGoal} · Sinh viên năm {profile.currentYear}</p>
            </div>
            <span aria-hidden="true" className={styles.resumeAvatar}>
              {profile.initials}
            </span>
          </div>
          <div className={styles.resumeContact}>
            <span><Icon name="school" size={14} /> {profile.university}</span>
            <span><Icon name="mail" size={14} /> minh.anh@example.demo</span>
            <span><Icon name="globe" size={14} /> Portfolio chưa xuất bản</span>
          </div>
          <ResumeSection title="Mục tiêu nghề nghiệp">
            Mong muốn phát triển nền tảng web và tiếp tục học hỏi qua các dự án thực tế, đóng góp vào sản phẩm hữu ích cho người dùng.
          </ResumeSection>
          <ResumeSection title="Học vấn">
            <strong>{profile.university}</strong>
            <span>{profile.major} · {profile.cohort}</span>
          </ResumeSection>
          <ResumeSection title="Dự án tiêu biểu">
            {studentDemo.activities
              .filter((activity) => activity.id === "library-project" || activity.id === "portfolio-web")
              .map((activity) => (
                <div className={styles.resumeExperience} key={activity.id}>
                  <div className={styles.resumeExperienceTop}>
                    <strong>{activity.title}</strong>
                    <span>{activity.date}</span>
                  </div>
                  <small>{activity.role}</small>
                  <p>{activity.contribution}</p>
                </div>
              ))}
          </ResumeSection>
          <ResumeSection title="Kỹ năng">
            <div className={styles.resumeSkillList}>
              {studentDemo.skills.slice(0, 5).map((skill) => (
                <span key={skill.name}>{skill.name}</span>
              ))}
            </div>
            <small className={styles.resumeDisclaimer}>Mức độ tự khai báo trong dữ liệu demo</small>
          </ResumeSection>
          <ResumeSection title="Chứng chỉ & thành tích">
            {studentDemo.evidence
              .filter(
                (item) =>
                  item.category === "Chứng chỉ" || item.category === "Thành tích",
              )
              .map((item) => (
                <div className={styles.resumeExperience} key={item.id}>
                  <strong>{item.title}</strong>
                  <small>{item.date} · Tự khai báo, chưa xác nhận</small>
                </div>
              ))}
          </ResumeSection>
        </section>
        <aside className={styles.portfolioPanel}>
          <div className={styles.portfolioHeader}>
            <span className={styles.portfolioIcon}>
              <Icon name="globe" size={19} />
            </span>
            <div>
              <p className={styles.eyebrow}>PORTFOLIO</p>
              <h2>Không gian giới thiệu</h2>
            </div>
          </div>
          <div className={styles.portfolioPreview}>
            <span className={styles.portfolioPreviewBadge}>XEM TRƯỚC</span>
            <span aria-hidden="true" className={styles.portfolioPreviewAvatar}>
              MA
            </span>
            <strong>{profile.name}</strong>
            <span>{profile.careerGoal}</span>
            <div className={styles.portfolioPreviewLine} />
            <p>Hành trình học tập, dự án và kỹ năng đang được tích lũy.</p>
          </div>
          <div className={styles.qrDemo}>
            <div aria-hidden="true" className={styles.qrIllustration}>
              {Array.from({ length: 49 }, (_, index) => (
                <span
                  className={
                    (Math.floor(index / 7) + index * 3) % 4 === 0 ||
                    index < 9 ||
                    (index % 7 === 0 && index < 35)
                      ? styles.qrDark
                      : ""
                  }
                  key={index}
                />
              ))}
            </div>
            <span>
              <strong>Mã QR minh họa</strong>
              <small>Không dẫn tới trang công khai</small>
            </span>
          </div>
          <div className={styles.portfolioPrivacy}>
            <Icon name="lock" size={15} />
            Portfolio chỉ được chia sẻ khi người học chủ động chọn nội dung và xác nhận.
          </div>
        </aside>
      </div>
    </>
  );
}

export function SettingsView() {
  return (
    <>
      <SectionHeading
        eyebrow="QUYỀN RIÊNG TƯ & TRẢI NGHIỆM"
        title="Cài đặt"
        description="Xem trước các lựa chọn quản lý hồ sơ và quyền riêng tư của bạn."
        action={<DemoLabel />}
      />
      <section className={styles.settingsNotice}>
        <Icon name="shield" size={21} />
        <div>
          <strong>Các thiết lập ở đây chỉ để minh họa</strong>
          <p>
            Thay đổi trong khu demo không tác động đến hồ sơ, cookie xác thực hay dữ liệu trên máy chủ.
          </p>
        </div>
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <p className={styles.eyebrow}>TÀI KHOẢN DEMO</p>
            <h2>Thông tin cơ bản</h2>
          </div>
          <span className={styles.previewOnlyTag}>Chỉ xem trước</span>
        </div>
        <div className={styles.settingsRows}>
          <SettingRow icon="profile" title="Hồ sơ sinh viên" detail="Nguyễn Minh Anh · Sinh viên năm 2" />
          <SettingRow icon="lock" title="Quyền riêng tư mặc định" detail="Hồ sơ và minh chứng ở chế độ riêng tư" />
          <SettingRow icon="mail" title="Thông báo qua email" detail="Thiết lập chưa kết nối với backend" />
          <SettingRow icon="globe" title="Ngôn ngữ hiển thị" detail="Tiếng Việt" />
        </div>
      </section>
      <section className={styles.settingsInfo}>
        <span className={styles.settingsInfoIcon}>
          <Icon name="shield" size={17} />
        </span>
        <p>
          CareerID không công khai hồ sơ hoặc minh chứng nếu người học chưa chủ động chọn nội dung và xác nhận chia sẻ.
        </p>
      </section>
    </>
  );
}

function ProfileFact({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <div className={styles.profileFact}>
      <span className={styles.factIcon}><Icon name={icon} size={16} /></span>
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
  );
}

function ActivityRow({
  activity,
  compact,
  isLast = false,
}: {
  activity: (typeof studentDemo.activities)[number];
  compact: boolean;
  isLast?: boolean;
}) {
  return (
    <article className={`${styles.activityRow} ${compact ? styles.activityRowCompact : ""}`}>
      <span className={styles.activityTypeIcon}>
        <Icon
          name={
            activity.type.includes("Đồ án")
              ? "code"
              : activity.type.includes("câu lạc bộ")
                ? "profile"
                : "file"
          }
          size={17}
        />
      </span>
      <div className={styles.activityDetails}>
        <div className={styles.activityTitleRow}>
          <strong>{activity.title}</strong>
          <span className={styles.activityType}>{activity.type}</span>
        </div>
        <div className={styles.activityMeta}>
          <span><Icon name="calendar" size={13} /> {activity.date}</span>
          <span><Icon name="profile" size={13} /> {activity.role}</span>
        </div>
      </div>
      <span
        className={`${styles.evidenceStatus} ${
          activity.evidenceStatus === "pending"
            ? styles.evidenceStatusPending
            : styles.evidenceStatusSelf
        }`}
      >
        <Icon
          name={activity.evidenceStatus === "pending" ? "clock" : "file"}
          size={13}
        />
        {activity.evidenceStatus === "pending" ? "Chờ xác nhận" : "Tự khai báo"}
      </span>
      {!isLast && <span aria-hidden="true" className={styles.activityDivider} />}
    </article>
  );
}

function EvidenceCard({ evidence }: { evidence: DemoEvidence }) {
  return (
    <article className={styles.evidenceCard}>
      <div className={styles.evidenceCardTop}>
        <span className={styles.evidenceIcon}>
          <Icon name={evidence.icon} size={19} />
        </span>
        <span className={styles.evidenceType}>{evidence.type}</span>
        <span className={styles.evidenceLock}>
          <Icon name="lock" size={13} />
        </span>
      </div>
      <h3>{evidence.title}</h3>
      <p className={styles.evidenceRelated}>
        <Icon name="journey" size={13} />
        {evidence.activityTitle}
      </p>
      <div className={styles.evidenceCardFooter}>
        <span><Icon name="calendar" size={13} /> {evidence.date}</span>
        <span>{evidence.sharing}</span>
      </div>
      <div className={styles.evidenceStatusLine}>
        <span
          className={`${styles.evidenceStatus} ${
            evidence.status === "pending"
              ? styles.evidenceStatusPending
              : styles.evidenceStatusSelf
          }`}
        >
          <Icon name={evidence.status === "pending" ? "clock" : "check"} size={13} />
          {evidence.status === "pending" ? "Chờ xác nhận" : "Tự khai báo"}
        </span>
        <span className={styles.demoTinyLabel}>Minh họa</span>
      </div>
    </article>
  );
}

function ResumeSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.resumeSection}>
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  );
}

function SettingRow({
  icon,
  title,
  detail,
}: {
  icon: IconName;
  title: string;
  detail: string;
}) {
  return (
    <div className={styles.settingRow}>
      <span className={styles.settingIcon}><Icon name={icon} size={17} /></span>
      <span className={styles.settingCopy}>
        <strong>{title}</strong>
        <small>{detail}</small>
      </span>
      <span className={styles.previewOnlyTag}>Xem trước</span>
    </div>
  );
}
