import type { Metadata } from "next";
import StudentPortal from "../../../features/student-demo/StudentPortal";

export const metadata: Metadata = {
  title: "Student Portal Demo | CareerID",
  description:
    "Bản trình diễn Student Portal CareerID với dữ liệu minh họa xuyên suốt hành trình đại học.",
};

export default function StudentDemoPage() {
  return <StudentPortal />;
}
