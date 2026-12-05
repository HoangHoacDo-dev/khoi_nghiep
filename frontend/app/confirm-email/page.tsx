"use client";

import Link from "next/link";
import { useState } from "react";
import { confirmEmail } from "@/lib/career-id-api";

export default function ConfirmEmailPage() {
  const [status, setStatus] = useState<"ready" | "confirming" | "done">("ready");
  const [error, setError] = useState("");

  async function handleConfirm() {
    const query = new URLSearchParams(window.location.search);
    const userId = query.get("userId");
    const token = query.get("token");
    if (!userId || !token) {
      setError("Liên kết xác nhận không hợp lệ hoặc đã hết hạn.");
      return;
    }

    setStatus("confirming");
    setError("");
    try {
      await confirmEmail(userId, token);
      setStatus("done");
    } catch (requestError) {
      setStatus("ready");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Không thể xác nhận email. Vui lòng thử lại.",
      );
    }
  }

  return (
    <main className="auth-view">
      <section className="auth-panel" aria-labelledby="confirm-title">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">C</span>
          <span className="brand-name">CareerID</span>
        </Link>
        <p className="eyebrow">XÁC NHẬN TÀI KHOẢN</p>
        <h1 id="confirm-title">
          {status === "done" ? "Email đã được xác nhận" : "Xác nhận email của bạn"}
        </h1>
        <p className="auth-description">
          {status === "done"
            ? "Bạn có thể đăng nhập để bắt đầu lưu lại hành trình nghề nghiệp."
            : "Xác nhận địa chỉ email để kích hoạt tài khoản CareerID."}
        </p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {status === "done" ? (
          <Link className="button button-primary full-width auth-submit" href="/">
            Đăng nhập
          </Link>
        ) : (
          <button
            className="button button-primary full-width auth-submit"
            disabled={status === "confirming"}
            onClick={handleConfirm}
            type="button"
          >
            {status === "confirming" ? "Đang xác nhận…" : "Xác nhận email"}
          </button>
        )}
      </section>
    </main>
  );
}
