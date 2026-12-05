"use client";

import { useState } from "react";
import { Icon, type IconName } from "./Icon";
import {
  studentDemo,
  type SectionId,
} from "./student-demo-data";
import ServicePlansView from "./ServicePlansView";
import {
  CareerView,
  EvidenceView,
  JourneyView,
  OverviewView,
  ProfileView,
  SettingsView,
  SkillsView,
} from "./StudentPortalViews";
import styles from "./student-portal.module.css";

const navigation: { id: SectionId; label: string; icon: IconName }[] = [
  { id: "overview", label: "Tổng quan", icon: "overview" },
  { id: "profile", label: "Hồ sơ cá nhân", icon: "profile" },
  { id: "journey", label: "Hành trình 4 năm", icon: "journey" },
  { id: "evidence", label: "Kho minh chứng", icon: "evidence" },
  { id: "skills", label: "Kỹ năng", icon: "skills" },
  { id: "career", label: "CV & Portfolio", icon: "career" },
  { id: "plans", label: "Gói dịch vụ", icon: "spark" },
  { id: "settings", label: "Cài đặt", icon: "settings" },
];

const titles: Record<SectionId, string> = {
  overview: "Tổng quan",
  profile: "Hồ sơ cá nhân",
  journey: "Hành trình 4 năm",
  evidence: "Kho minh chứng",
  skills: "Kỹ năng",
  career: "CV & Portfolio",
  plans: "Gói dịch vụ",
  settings: "Cài đặt",
};

export default function StudentPortal() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrandRow}>
          <a
            aria-label="CareerID Student Portal"
            className={styles.brand}
            href="#student-portal"
            onClick={() => setActiveSection("overview")}
          >
            <span className={styles.brandMark}>C</span>
            <span className={styles.brandName}>CareerID</span>
          </a>
          <span className={styles.studentTag}>Sinh viên</span>
        </div>

        <p className={styles.navCaption}>KHÔNG GIAN CỦA BẠN</p>
        <nav aria-label="Điều hướng Student Portal" className={styles.navigation}>
          {navigation.map((item) => (
            <button
              aria-current={activeSection === item.id ? "page" : undefined}
              className={`${styles.navItem} ${
                activeSection === item.id ? styles.navItemActive : ""
              }`}
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.id === "journey" && (
                <span className={styles.navHint}>Năm {studentDemo.profile.currentYear}</span>
              )}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.privacyNote}>
            <span className={styles.privacyIcon}>
              <Icon name="lock" size={16} />
            </span>
            <span>
              <strong>Hồ sơ của bạn</strong>
              <small>Dữ liệu demo, riêng tư</small>
            </span>
          </div>
          <div className={styles.account}>
            <span aria-hidden="true" className={styles.avatarSmall}>
              MA
            </span>
            <span className={styles.accountCopy}>
              <strong>{studentDemo.profile.name}</strong>
              <small>Sinh viên · Năm {studentDemo.profile.currentYear}</small>
            </span>
            <Icon className={styles.accountIcon} name="chevron" size={16} />
          </div>
        </div>
      </aside>

      <main className={styles.main} id="student-portal">
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>Student Portal</span>
            <Icon name="chevron" size={14} />
            <strong>{titles[activeSection]}</strong>
          </div>
          <div className={styles.topbarRight}>
            <span className={styles.yearPill}>
              <span aria-hidden="true" className={styles.statusDot} />
              Năm học thứ {studentDemo.profile.currentYear}
            </span>
            <span aria-hidden="true" className={styles.avatarTop}>
              MA
            </span>
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.demoBanner} role="note">
            <span className={styles.demoBannerIcon}>
              <Icon name="spark" size={15} />
            </span>
            <span>BẢN TRÌNH DIỄN CAREERID – DỮ LIỆU MINH HỌA</span>
            <span className={styles.demoBannerRight}>Chỉ dùng để xem trước</span>
          </div>

          {activeSection === "overview" && (
            <OverviewView onNavigate={setActiveSection} />
          )}
          {activeSection === "profile" && <ProfileView />}
          {activeSection === "journey" && <JourneyView />}
          {activeSection === "evidence" && <EvidenceView />}
          {activeSection === "skills" && <SkillsView />}
          {activeSection === "career" && <CareerView />}
          {activeSection === "plans" && <ServicePlansView />}
          {activeSection === "settings" && <SettingsView />}

          <footer className={styles.footer}>
            <span>CareerID · Hồ sơ nghề nghiệp tích lũy cùng bạn</span>
            <span>
              <Icon name="shield" size={14} />
              Dữ liệu minh họa, không lưu vào hệ thống
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
