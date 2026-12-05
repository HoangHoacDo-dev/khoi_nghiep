"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { resetPassword } from "@/lib/career-id-api";

export default function ResetPasswordPage() {
  const [email] = useState(() =>
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.search).get("email") ?? "",
  );
  const [token] = useState(() =>
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.search).get("token") ?? "",
  );
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email || !token) {
      setError("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const newPassword = String(formData.get("password") ?? "");
    setBusy(true);
    setError("");
    try {
      await resetPassword(email, token, newPassword);
      setDone(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Không thể đặt lại mật khẩu. Vui lòng thử lại.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-view">
      <section className="auth-panel" aria-labelledby="reset-title">
        <Link className="brand auth-brand" href="/">
          <span className="brand-mark">C</span>
          <span className="brand-name">CareerID</span>
        </Link>
        <p className="eyebrow">BẢO MẬT TÀI KHOẢN</p>
        <h1 id="reset-title">{done ? "Mật khẩu đã được cập nhật" : "Đặt mật khẩu mới"}</h1>
        {done ? (
          <>
            <p className="auth-description">Đăng nhập bằng mật khẩu mới để tiếp tục.</p>
            <Link className="button button-primary full-width auth-submit" href="/">
              Đến trang đăng nhập
            </Link>
          </>
        ) : (
          <>
            <p className="auth-description">Mật khẩu mới cần tối thiểu 8 ký tự.</p>
            <form className="auth-form" onSubmit={handleSubmit}>
              <label>
                Mật khẩu mới
                <input
                  autoComplete="new-password"
                  minLength={8}
                  name="password"
                  required
                  type="password"
                />
              </label>
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="button button-primary full-width auth-submit" disabled={busy} type="submit">
                {busy ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
