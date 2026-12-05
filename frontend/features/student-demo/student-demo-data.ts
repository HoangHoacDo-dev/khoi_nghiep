export type SectionId =
  | "overview"
  | "profile"
  | "journey"
  | "evidence"
  | "skills"
  | "career"
  | "plans"
  | "settings";

export type Activity = {
  id: string;
  title: string;
  type: string;
  date: string;
  year: number;
  role: string;
  context: string;
  contribution: string;
  outcome: string;
  evidenceStatus: "self-reported" | "pending";
};

export const studentDemo = {
  asOf: "Thứ bảy, 05 tháng 12, 2026",
  profile: {
    name: "Nguyễn Minh Anh",
    shortName: "Minh Anh",
    initials: "MA",
    university: "Trường Đại học Nghệ An",
    faculty: "Khoa Công nghệ thông tin",
    major: "Công nghệ thông tin",
    cohort: "Khóa 2024–2028",
    currentYear: 2,
    careerGoal: "Web Developer",
    introduction:
      "Mình là sinh viên Công nghệ thông tin yêu thích xây dựng sản phẩm web hữu ích. Mình đang từng bước rèn nền tảng lập trình, làm việc nhóm và lưu lại quá trình học tập để hiểu rõ hơn về năng lực của bản thân.",
    completion: 72,
    updatedAt: "Cập nhật gần đây",
  },
  stats: {
    activities: 4,
    skills: 6,
    evidence: 7,
  },
  activities: [
    {
      id: "portfolio-web",
      title: "Dự án lập trình cá nhân",
      type: "Dự án cá nhân",
      date: "Tháng 10, 2026",
      year: 2,
      role: "Người phát triển giao diện",
      context: "Xây dựng website portfolio cá nhân để luyện tập HTML, CSS và JavaScript.",
      contribution: "Thiết kế bố cục responsive và triển khai các thành phần giao diện chính.",
      outcome: "Hoàn thành bản demo giao diện cá nhân.",
      evidenceStatus: "self-reported",
    },
    {
      id: "library-project",
      title: "Website quản lý thư viện",
      type: "Đồ án môn học",
      date: "Tháng 5, 2026",
      year: 2,
      role: "Thành viên nhóm · phụ trách giao diện",
      context: "Đồ án học phần xây dựng ứng dụng web cơ bản.",
      contribution: "Phối hợp thiết kế luồng giao diện và xây dựng trang danh sách sách.",
      outcome: "Hoàn thành bản trình bày đồ án trên lớp.",
      evidenceStatus: "pending",
    },
    {
      id: "it-club",
      title: "Tham gia hoạt động câu lạc bộ CNTT",
      type: "Hoạt động câu lạc bộ",
      date: "Tháng 3, 2026",
      year: 2,
      role: "Thành viên tham gia",
      context: "Sinh hoạt chia sẻ kiến thức và thực hành theo nhóm.",
      contribution: "Tham gia buổi chia sẻ về tư duy giải quyết vấn đề.",
      outcome: "Ghi lại nội dung học được để áp dụng vào bài tập.",
      evidenceStatus: "self-reported",
    },
    {
      id: "html-practice",
      title: "Bài thực hành HTML/CSS",
      type: "Bài thực hành",
      date: "Tháng 12, 2025",
      year: 1,
      role: "Thực hiện cá nhân",
      context: "Bài tập nhập môn phát triển giao diện web.",
      contribution: "Tạo trang giới thiệu cá nhân với cấu trúc HTML và định dạng CSS.",
      outcome: "Hoàn thành bài thực hành đầu tiên về giao diện web.",
      evidenceStatus: "self-reported",
    },
  ] satisfies Activity[],
  journey: [
    {
      year: 1,
      title: "Khởi tạo",
      status: "completed",
      summary: "Bắt đầu xây nền móng và làm quen với việc ghi nhận trải nghiệm.",
      milestones: [
        "Hồ sơ nền",
        "Mục tiêu nghề nghiệp",
        "Bài thực hành đầu tiên",
      ],
    },
    {
      year: 2,
      title: "Tích lũy",
      status: "current",
      summary: "Gắn hoạt động với vai trò cá nhân, kỹ năng và minh chứng.",
      milestones: [
        "Đồ án môn học",
        "Hoạt động câu lạc bộ",
        "Vai trò cá nhân",
        "Kỹ năng & minh chứng",
      ],
    },
    {
      year: 3,
      title: "Phát triển",
      status: "upcoming",
      summary: "Mở rộng chiều sâu chuyên môn qua dự án và trải nghiệm thực tế.",
      milestones: [
        "Dự án chuyên ngành",
        "Chứng chỉ",
        "Cuộc thi",
        "Thực tập",
      ],
    },
    {
      year: 4,
      title: "Ứng tuyển",
      status: "upcoming",
      summary: "Chọn lọc thành tựu và chuẩn bị hồ sơ theo mục tiêu ứng tuyển.",
      milestones: [
        "Lọc thành tựu",
        "Chọn minh chứng",
        "Tạo CV",
        "Hoàn thiện Portfolio",
      ],
    },
  ],
  evidence: [
    {
      id: "ev-library-report",
      title: "Báo cáo đồ án quản lý thư viện",
      type: "PDF",
      category: "Tài liệu",
      date: "Tháng 5, 2026",
      activityId: "library-project",
      activityTitle: "Website quản lý thư viện",
      sharing: "Riêng tư",
      status: "pending",
      icon: "file",
    },
    {
      id: "ev-library-ui",
      title: "Ảnh giao diện danh sách sách",
      type: "Ảnh",
      category: "Hình ảnh",
      date: "Tháng 5, 2026",
      activityId: "library-project",
      activityTitle: "Website quản lý thư viện",
      sharing: "Riêng tư",
      status: "self-reported",
      icon: "image",
    },
    {
      id: "ev-portfolio-link",
      title: "Mã nguồn portfolio cá nhân",
      type: "Liên kết GitHub",
      category: "Liên kết",
      date: "Tháng 10, 2026",
      activityId: "portfolio-web",
      activityTitle: "Dự án lập trình cá nhân",
      sharing: "Chưa chia sẻ",
      status: "self-reported",
      icon: "link",
    },
    {
      id: "ev-html-practice",
      title: "Sản phẩm thực hành HTML/CSS",
      type: "Sản phẩm thực hành",
      category: "Sản phẩm",
      date: "Tháng 12, 2025",
      activityId: "html-practice",
      activityTitle: "Bài thực hành HTML/CSS",
      sharing: "Riêng tư",
      status: "self-reported",
      icon: "code",
    },
    {
      id: "ev-club-note",
      title: "Ghi chú buổi sinh hoạt câu lạc bộ",
      type: "Ghi chú",
      category: "Tài liệu",
      date: "Tháng 3, 2026",
      activityId: "it-club",
      activityTitle: "Tham gia hoạt động câu lạc bộ CNTT",
      sharing: "Riêng tư",
      status: "self-reported",
      icon: "award",
    },
    {
      id: "ev-html-certificate",
      title: "Chứng nhận khóa học HTML cơ bản",
      type: "Chứng chỉ / chứng nhận",
      category: "Chứng chỉ",
      date: "Tháng 11, 2025",
      activityId: "html-practice",
      activityTitle: "Bài thực hành HTML/CSS",
      sharing: "Riêng tư",
      status: "self-reported",
      icon: "award",
    },
    {
      id: "ev-html-achievement",
      title: "Ghi nhận hoàn thành bài thực hành đầu tiên",
      type: "Thành tích",
      category: "Thành tích",
      date: "Tháng 12, 2025",
      activityId: "html-practice",
      activityTitle: "Bài thực hành HTML/CSS",
      sharing: "Riêng tư",
      status: "self-reported",
      icon: "award",
    },
  ],
  skills: [
    {
      name: "HTML",
      group: "Chuyên môn",
      level: "Cơ bản",
      activities: ["Bài thực hành HTML/CSS", "Dự án lập trình cá nhân"],
    },
    {
      name: "CSS",
      group: "Chuyên môn",
      level: "Cơ bản",
      activities: ["Bài thực hành HTML/CSS", "Dự án lập trình cá nhân"],
    },
    {
      name: "JavaScript",
      group: "Chuyên môn",
      level: "Đang học",
      activities: ["Dự án lập trình cá nhân"],
    },
    {
      name: "Git & GitHub",
      group: "Công cụ",
      level: "Cơ bản",
      activities: ["Dự án lập trình cá nhân"],
    },
    {
      name: "Làm việc nhóm",
      group: "Kỹ năng mềm",
      level: "Đang rèn luyện",
      activities: ["Website quản lý thư viện"],
    },
    {
      name: "Giao tiếp",
      group: "Kỹ năng mềm",
      level: "Đang rèn luyện",
      activities: ["Hoạt động câu lạc bộ CNTT"],
    },
  ],
} as const;

export type DemoEvidence = (typeof studentDemo.evidence)[number];

export const studentDemoPlans = {
  currentPlanId: "basic",
  priceDisclaimer:
    "Mức giá giả định trong đề án, chưa phải giá bán đã kiểm chứng.",
  plans: {
    basic: {
      name: "CareerID Basic",
      price: "Miễn phí",
      billing: "Không mất phí",
      description: "Các công cụ cốt lõi để tích lũy hồ sơ nghề nghiệp.",
    },
    plus: {
      name: "CareerID Plus",
      price: "99.000đ",
      billing: "/ năm",
      description: "Thêm không gian và công cụ chuẩn bị hồ sơ ứng tuyển.",
    },
  },
  features: [
    { id: "profile", label: "Hồ sơ cá nhân", tier: "basic" },
    { id: "timeline", label: "Dòng thời gian 4 năm", tier: "basic" },
    {
      id: "activities",
      label: "Ghi nhận hoạt động, dự án, thành tích",
      tier: "basic",
    },
    { id: "skills", label: "Quản lý kỹ năng cơ bản", tier: "basic" },
    { id: "evidence", label: "Lưu minh chứng cơ bản", tier: "basic" },
    { id: "export", label: "Xuất dữ liệu cơ bản", tier: "basic" },
    {
      id: "storage",
      label: "Mở rộng dung lượng lưu trữ",
      tier: "plus",
    },
    {
      id: "cv-versions",
      label: "Quản lý nhiều phiên bản CV",
      tier: "plus",
    },
    {
      id: "semester-review",
      label: "Tự rà soát hồ sơ theo học kỳ",
      tier: "plus",
    },
    { id: "portfolio", label: "Portfolio nâng cao", tier: "plus" },
    {
      id: "controlled-qr",
      label: "QR chia sẻ hồ sơ có kiểm soát",
      tier: "plus",
    },
  ],
} as const;
