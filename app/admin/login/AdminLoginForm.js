"use client";

import { useEffect, useState } from "react";

const RESEND_SECONDS = 60;

async function callApi(payload) {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  return { ok: res.ok && data.success, data };
}

export default function AdminLoginForm() {
  const [step, setStep] = useState("email"); // "email" | "code"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  /* resend countdown */
  useEffect(() => {
    if (step !== "code") return undefined;

    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [step]);

  const resendLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  async function sendCode(e) {
    e?.preventDefault();
    if (busy) return;

    if (!email.trim()) {
      setError("Enter your email.");
      return;
    }

    setBusy(true);
    setError("");
    setInfo("");

    try {
      const { ok, data } = await callApi({ action: "send", email });

      if (!ok) {
        setError(data.message || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }

      setCode("");
      setStep("code");
      setInfo(`We sent a 6-digit code to ${data.email || email.trim()}.`);
      setResendAt(Date.now() + RESEND_SECONDS * 1000);
      setNow(Date.now());
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setBusy(false);
  }

  async function verifyCode(e) {
    e.preventDefault();
    if (busy) return;

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const { ok, data } = await callApi({ action: "verify", email, code });

      if (!ok) {
        setError(data.message || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }

      // Full load: naya cookie ke saath server layout dobara chale
      window.location.href = "/admin";
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  function changeEmail() {
    if (busy) return;
    setStep("email");
    setCode("");
    setError("");
    setInfo("");
  }

  return (
    <div className="al-page">
      <form
        className="al-card"
        onSubmit={step === "email" ? sendCode : verifyCode}
        noValidate
      >
        <div className="al-brand">
          <span className="al-brand-title">LinkStorx</span>
          <span className="al-brand-sub">Admin Panel</span>
        </div>

        <h1 className="al-title">Admin login</h1>

        {step === "email" ? (
          <>
            <p className="al-subtitle">Enter the admin email. We&apos;ll send you a code.</p>

            <label className="al-field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                disabled={busy}
              />
            </label>
          </>
        ) : (
          <>
            <p className="al-subtitle">{info}</p>

            <label className="al-field">
              <span>Verification code</span>
              <input
                className="al-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                autoComplete="one-time-code"
                placeholder="000000"
                autoFocus
                disabled={busy}
              />
            </label>
          </>
        )}

        {error && (
          <p className="al-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="al-submit" disabled={busy}>
          {step === "email"
            ? busy
              ? "Sending code…"
              : "Send code"
            : busy
              ? "Verifying…"
              : "Verify & sign in"}
        </button>

        {step === "code" && (
          <div className="al-links">
            <button type="button" className="al-link" onClick={changeEmail} disabled={busy}>
              Change email
            </button>

            <button
              type="button"
              className="al-link"
              onClick={sendCode}
              disabled={busy || resendLeft > 0}
            >
              {resendLeft > 0 ? `Resend code in ${resendLeft}s` : "Resend code"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}