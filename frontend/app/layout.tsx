import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareerID | Hồ sơ nghề nghiệp",
  description: "Không gian lưu giữ hành trình học tập, kỹ năng và trải nghiệm nghề nghiệp của bạn.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
