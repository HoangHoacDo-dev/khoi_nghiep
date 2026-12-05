"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { studentDemoPlans } from "./student-demo-data";
import styles from "./student-portal.module.css";

const basicFeatures = studentDemoPlans.features.filter(
  (feature) => feature.tier === "basic",
);
const plusFeatures = studentDemoPlans.features.filter(
  (feature) => feature.tier === "plus",
);

export default function ServicePlansView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const plusCardRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const explorePlus = () => {
    plusCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  return (
    <>
      <div className={`${styles.sectionHeading} ${styles.planSectionHeading}`}>
        <div>
          <p className={styles.eyebrow}>GÓI DỊCH VỤ</p>
          <h1 id="service-plans-title">Chọn trải nghiệm phù hợp</h1>
          <p className={styles.headingDescription}>
            Bắt đầu miễn phí với các công cụ cốt lõi; Plus là lựa chọn mở rộng
            được giới thiệu trong đề án.
          </p>
        </div>
        <button
          className={styles.outlineAction}
          onClick={explorePlus}
          type="button"
        >
          <Icon name="spark" size={16} />
          Khám phá Plus
          <Icon name="arrow" size={15} />
        </button>
      </div>

      <section aria-label="Gói hiện tại trong bản trình diễn" className={styles.planStatus}>
        <span className={styles.planStatusIcon}>
          <Icon name="check" size={17} />
        </span>
        <span className={styles.planStatusCopy}>
          <strong>Gói hiện tại: CareerID Basic</strong>
          <small>Trạng thái minh họa, không lấy từ tài khoản hay hệ thống thanh toán.</small>
        </span>
        <span className={styles.demoLabel}>Bản trình diễn – dữ liệu minh họa</span>
      </section>

      <section aria-label="Các gói CareerID" className={styles.planGrid}>
        <article
          aria-labelledby="basic-plan-title"
          className={styles.planCard}
        >
          <div className={styles.planNameRow}>
            <div>
              <p className={styles.planEyebrow}>BẮT ĐẦU</p>
              <h2 id="basic-plan-title">{studentDemoPlans.plans.basic.name}</h2>
            </div>
            {studentDemoPlans.currentPlanId === "basic" && (
              <span className={styles.currentPlanBadge}>ĐANG DÙNG</span>
            )}
          </div>
          <p className={styles.planDescription}>
            {studentDemoPlans.plans.basic.description}
          </p>
          <div className={styles.planPriceRow}>
            <strong>{studentDemoPlans.plans.basic.price}</strong>
            <span>{studentDemoPlans.plans.basic.billing}</span>
          </div>
          <p className={styles.planFeatureIntro}>
            Các quyền lợi cốt lõi luôn sẵn có:
          </p>
          <ul className={styles.planFeatureList}>
            {basicFeatures.map((feature) => (
              <li key={feature.id}>
                <span className={styles.planFeatureIcon}>
                  <Icon name="check" size={14} />
                </span>
                {feature.label}
              </li>
            ))}
          </ul>
          <button
            aria-current="true"
            className={`${styles.planAction} ${styles.planActionCurrent}`}
            disabled
            type="button"
          >
            Gói hiện tại
          </button>
        </article>

        <article
          aria-labelledby="plus-plan-title"
          className={`${styles.planCard} ${styles.planCardPlus}`}
          id="plus-plan"
          ref={plusCardRef}
        >
          <span className={styles.planFeaturedTag}>
            <Icon name="spark" size={13} />
            GÓI MỞ RỘNG · BẢN XEM TRƯỚC
          </span>
          <div className={styles.planNameRow}>
            <div>
              <p className={styles.planEyebrow}>MỞ RỘNG HÀNH TRÌNH</p>
              <h2 id="plus-plan-title">{studentDemoPlans.plans.plus.name}</h2>
            </div>
          </div>
          <p className={styles.planDescription}>
            {studentDemoPlans.plans.plus.description}
          </p>
          <div className={styles.planPriceRow}>
            <strong>{studentDemoPlans.plans.plus.price}</strong>
            <span>{studentDemoPlans.plans.plus.billing}</span>
          </div>
          <p className={styles.planPriceDisclaimer}>
            {studentDemoPlans.priceDisclaimer}
          </p>
          <p className={styles.planFeatureIntro}>
            Bao gồm Basic, cộng thêm các tiện ích dự kiến:
          </p>
          <ul className={styles.planFeatureList}>
            {plusFeatures.map((feature) => (
              <li key={feature.id}>
                <span className={styles.planFeatureIconPlus}>
                  <Icon name="spark" size={14} />
                </span>
                {feature.label}
              </li>
            ))}
          </ul>
          <button
            className={`${styles.planAction} ${styles.planActionPlus}`}
            onClick={() => setDialogOpen(true)}
            type="button"
          >
            Trải nghiệm Plus
            <Icon name="arrow" size={16} />
          </button>
        </article>
      </section>

      <section aria-labelledby="plan-comparison-title" className={styles.planCompare}>
        <div className={styles.planSectionTitle}>
          <div>
            <p className={styles.eyebrow}>ĐỐI CHIẾU QUYỀN LỢI</p>
            <h2 id="plan-comparison-title">Basic và Plus có gì khác?</h2>
          </div>
          <span className={styles.demoLabel}>Thông tin minh họa</span>
        </div>
        <div
          aria-label="Bảng so sánh gói dịch vụ; có thể cuộn ngang trên màn hình nhỏ"
          className={styles.planTableScroll}
          role="region"
          tabIndex={0}
        >
          <table className={styles.planTable}>
            <thead>
              <tr>
                <th scope="col">Quyền lợi</th>
                <th scope="col">CareerID Basic</th>
                <th scope="col">CareerID Plus</th>
              </tr>
            </thead>
            <tbody>
              {studentDemoPlans.features.map((feature) => (
                <tr key={feature.id}>
                  <th scope="row">{feature.label}</th>
                  <td>
                    {feature.tier === "basic" ? (
                      <span className={styles.planIncluded}>
                        <Icon name="check" size={14} />
                        Bao gồm
                      </span>
                    ) : (
                      <span aria-label="Chưa bao gồm" className={styles.planNotIncluded}>
                        Chưa bao gồm
                      </span>
                    )}
                  </td>
                  <td>
                    <span
                      className={
                        feature.tier === "plus"
                          ? styles.planPreviewStatus
                          : styles.planIncluded
                      }
                    >
                      <Icon
                        name={feature.tier === "plus" ? "spark" : "check"}
                        size={14}
                      />
                      {feature.tier === "plus" ? "Bản xem trước" : "Bao gồm"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="plan-terms-title" className={styles.planTerms}>
        <div className={styles.planSectionTitle}>
          <div>
            <p className={styles.eyebrow}>QUYỀN LỢI & ĐIỀU KIỆN</p>
            <h2 id="plan-terms-title">Dữ liệu và hồ sơ vẫn thuộc về bạn</h2>
          </div>
        </div>
        <div className={styles.planTermsGrid}>
          <article>
            <Icon name="profile" size={18} />
            <h3>Không bắt buộc mua Plus</h3>
            <p>
              Bạn vẫn dùng được các chức năng hồ sơ cốt lõi khi chọn Basic hoặc
              không mua gói trả phí.
            </p>
          </article>
          <article>
            <Icon name="shield" size={18} />
            <h3>Không khóa dữ liệu</h3>
            <p>
              Nếu Plus hết hạn, dữ liệu không bị xóa hay khóa; các chức năng cốt
              lõi vẫn được duy trì.
            </p>
          </article>
          <article>
            <Icon name="file" size={18} />
            <h3>Luôn có xuất dữ liệu cơ bản</h3>
            <p>
              Quyền xuất dữ liệu cơ bản không phụ thuộc việc thanh toán hoặc duy
              trì tài khoản Plus.
            </p>
          </article>
        </div>
        <p className={styles.planDisclaimer}>
          Đây là bản trình diễn với dữ liệu minh họa. Mức giá là giả định trong
          đề án, chưa được kiểm chứng; Plus chưa kết nối thanh toán và các tiện
          ích Plus chưa được triển khai thành chức năng thật.
        </p>
      </section>

      <dialog
        aria-labelledby="plus-dialog-title"
        className={styles.planDialog}
        onCancel={(event) => {
          event.preventDefault();
          setDialogOpen(false);
        }}
        onClose={() => setDialogOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setDialogOpen(false);
          }
        }}
        ref={dialogRef}
      >
        <div className={styles.planDialogHeader}>
          <span className={styles.planDialogIcon}>
            <Icon name="spark" size={20} />
          </span>
          <button
            aria-label="Đóng hộp thoại"
            autoFocus
            className={styles.planDialogClose}
            onClick={() => setDialogOpen(false)}
            type="button"
          >
            ×
          </button>
        </div>
        <p className={styles.eyebrow}>MÔ PHỎNG TRẢI NGHIỆM</p>
        <h2 id="plus-dialog-title">Tìm hiểu CareerID Plus</h2>
        <p className={styles.planDialogCopy}>
          Đây chỉ là hộp thoại xác nhận trong bản demo. Không có giao dịch hoặc
          đăng ký nào được thực hiện.
        </p>
        <div className={styles.planDialogNotice}>
          <Icon name="shield" size={17} />
          <span>
            Gói hiện tại vẫn là Basic. Hộp thoại này không kết nối cổng thanh
            toán, không đổi gói và không ghi dữ liệu.
          </span>
        </div>
        <button
          className={`${styles.planAction} ${styles.planActionPlus}`}
          onClick={() => setDialogOpen(false)}
          type="button"
        >
          Đã hiểu, tiếp tục xem demo
        </button>
      </dialog>
    </>
  );
}
