import React, { useState, useEffect, useContext, useRef } from "react";
import { createPortal } from "react-dom";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { X, Mail, Send, ShieldCheck, CheckCircle2 } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

// Your own hCaptcha sitekey (set SITE_KEY in .env and Vercel Environment Variables)
const HCAPTCHA_SITEKEY = import.meta.env.SITE_KEY || "";

const RATE_LIMIT_KEY = "portfolio_cv_email_req_limit_v1";
const MAX_REQUESTS_PER_WINDOW = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const readTimestamps = () => {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed.filter(
      (ts) => typeof ts === "number" && Number.isFinite(ts) && now - ts < RATE_WINDOW_MS
    );
  } catch {
    return [];
  }
};

const writeTimestamps = (timestamps) => {
  try {
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(timestamps));
  } catch {
    // Ignore storage errors
  }
};

const getRemainingWaitSeconds = () => {
  const timestamps = readTimestamps();
  if (timestamps.length === 0) return 0;
  const now = Date.now();
  const last = Math.max(...timestamps);
  const cooldownRemaining = Math.max(0, COOLDOWN_MS - (now - last));
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = Math.min(...timestamps);
    const windowRemaining = Math.max(0, RATE_WINDOW_MS - (now - oldest));
    return Math.ceil(Math.max(cooldownRemaining, windowRemaining) / 1000);
  }
  return Math.ceil(cooldownRemaining / 1000);
};

const stripControlChars = (value) =>
  value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();

export default function RequestCvModal({ isOpen, onClose, onSwitchToContact }) {
  const { primaryColor, darkMode } = useContext(ThemeContext);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [botcheck, setBotcheck] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [error, setError] = useState(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSubmittedEmail("");
    setCaptchaToken("");
    setCooldownSeconds(getRemainingWaitSeconds());

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds(getRemainingWaitSeconds());
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Honeypot check
    if (botcheck) {
      setSubmittedEmail(stripControlChars(email) || "your email");
      return;
    }

    const cleanEmail = stripControlChars(email).toLowerCase();
    const cleanNote = stripControlChars(note).slice(0, 300);

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!captchaToken) {
      setError("Please complete the hCaptcha verification first.");
      return;
    }

    const waitSec = getRemainingWaitSeconds();
    if (waitSec > 0) {
      setCooldownSeconds(waitSec);
      setError(
        waitSec >= 60
          ? `Rate limit reached. Please wait about ${Math.ceil(waitSec / 60)} minute(s).`
          : `Please wait ${waitSec}s before sending another request.`
      );
      return;
    }

    const accessKey = import.meta.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey || accessKey === "your_access_key_here") {
      setError("The request service is currently unavailable. Please try again later.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const replySubject = "Subham Banerjee — Resume / CV";
    const greeting = cleanNote ? `Hello (${cleanNote}),` : "Hello,";
    const replyBody = [
      greeting,
      "",
      "Thank you for your interest in my profile! As requested via my portfolio, please find my resume attached (or reply here if you need anything else).",
      "",
      "Quick Links:",
      "- GitHub: https://github.com/tfxpanda0p",
      "- LinkedIn: https://www.linkedin.com/in/subham-banerjee0p/",
      "",
      "Best regards,",
      "Subham Banerjee",
      "subham12work@gmail.com",
    ].join("\n");

    const oneTapGmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(cleanEmail)}` +
      `&su=${encodeURIComponent(replySubject)}` +
      `&body=${encodeURIComponent(replyBody)}`;

    const formattedMessage = [
      "A visitor requested your CV via email.",
      `Requester Email: ${cleanEmail}`,
      cleanNote ? `Name / Company: ${cleanNote}` : null,
      "",
      "--- 1-TAP SEND RESUME (Opens Gmail pre-filled) ---",
      oneTapGmailUrl,
      "",
      "--- READY-TO-SEND EMAIL FORMAT ---",
      `To: ${cleanEmail}`,
      `Subject: ${replySubject}`,
      "",
      replyBody,
    ]
      .filter((line) => line !== null)
      .join("\n");

    try {
      // 1. Verify hCaptcha token server-side with your own HCAPTCHA_SECRET
      const verifyRes = await fetch("/api/verify-captcha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({ token: captchaToken }),
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok || !verifyData.success) {
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
        setError(verifyData.message || "hCaptcha verification failed. Please retry.");
        return;
      }

      // 2. Deliver the request directly from the browser to Web3Forms
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: "CV Request (Email Verification)",
          email: cleanEmail,
          replyto: cleanEmail,
          message: formattedMessage,
          subject: `CV Request via Email (${cleanEmail})`,
          from_name: "Subham Banerjee Portfolio",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        const updated = [...readTimestamps(), Date.now()];
        writeTimestamps(updated);
        setCooldownSeconds(getRemainingWaitSeconds());
        setSubmittedEmail(cleanEmail);
        setEmail("");
        setNote("");
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
      } else {
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
        setError(data.message || "Could not send your request. Please try again.");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        setError("Request timed out. Please check your connection and try again.");
      } else {
        setError("Network error. Please check your internet connection and try again.");
      }
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-cv-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl relative transition-colors duration-150"
        style={{
          backgroundColor: darkMode ? "#0f172a" : "#ffffff",
          borderColor: darkMode ? "#334155" : "#e2e8f0",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {submittedEmail ? (
          <div className="text-center space-y-4 py-2 animate-fade-in">
            <div
              className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white shadow-lg"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 8px 20px -4px ${primaryColor}`,
              }}
            >
              <CheckCircle2 size={28} />
            </div>
            <div className="space-y-2">
              <span
                className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                style={{
                  color: primaryColor,
                  borderColor: `${primaryColor}55`,
                  backgroundColor: `${primaryColor}14`,
                }}
              >
                Request Received • Pending Verification
              </span>
              <h3
                id="request-cv-modal-title"
                className="text-lg font-bold text-slate-800 dark:text-slate-100"
              >
                Check Your Email Soon!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Your CV request has been sent to Subham. After verification, the full resume will be delivered to{" "}
                <span className="font-bold text-slate-800 dark:text-slate-100 break-all">
                  {submittedEmail}
                </span>
                .
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Please also check your Spam or Promotions folder if you don&apos;t see it in your inbox.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-full py-2.5 rounded-lg text-white font-bold text-xs tracking-wider uppercase shadow-md transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `0 4px 15px -4px ${primaryColor}`,
                }}
              >
                Got It, Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedEmail("");
                  setError(null);
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer py-1"
              >
                Entered the wrong email? Submit again
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-6">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2 h-4 rounded-sm block"
                  style={{ backgroundColor: primaryColor }}
                />
                <h3
                  id="request-cv-modal-title"
                  className="text-lg font-bold text-slate-800 dark:text-slate-100"
                >
                  Request CV via Mail
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <span className="font-bold text-slate-700 dark:text-slate-200">Email required:</span>{" "}
                enter your email address below. Subham will verify your request and send the full resume to your inbox.
              </p>
            </div>

            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                name="botcheck"
                value={botcheck}
                onChange={(e) => setBotcheck(e.target.value)}
                autoComplete="off"
              />
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="req-cv-email"
                  className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1"
                >
                  <Mail size={11} style={{ color: primaryColor }} />
                  Your Email Address
                </label>
                <input
                  id="req-cv-email"
                  type="email"
                  required
                  autoFocus
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-colors duration-150 text-xs font-semibold shadow-inner"
                  style={{
                    borderColor: darkMode ? "rgba(51, 65, 85, 0.9)" : "#cbd5e1",
                    backgroundColor: darkMode ? "rgba(2, 6, 23, 0.6)" : "#f8fafc",
                    color: darkMode ? "#f8fafc" : "#1e293b",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = primaryColor;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = darkMode
                      ? "rgba(51, 65, 85, 0.9)"
                      : "#cbd5e1";
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="req-cv-note"
                  className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase"
                >
                  Name / Company (Optional)
                </label>
                <input
                  id="req-cv-note"
                  type="text"
                  maxLength={300}
                  placeholder="e.g., Recruiter at Acme Corp"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-colors duration-150 text-xs font-semibold shadow-inner"
                  style={{
                    borderColor: darkMode ? "rgba(51, 65, 85, 0.9)" : "#cbd5e1",
                    backgroundColor: darkMode ? "rgba(2, 6, 23, 0.6)" : "#f8fafc",
                    color: darkMode ? "#f8fafc" : "#1e293b",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = primaryColor;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = darkMode
                      ? "rgba(51, 65, 85, 0.9)"
                      : "#cbd5e1";
                  }}
                />
              </div>
            </div>

            <div className="flex justify-center overflow-x-auto">
              {HCAPTCHA_SITEKEY ? (
                <HCaptcha
                  ref={captchaRef}
                  sitekey={HCAPTCHA_SITEKEY}
                  reCaptchaCompat={false}
                  theme={darkMode ? "dark" : "light"}
                  onVerify={(token) => {
                    setCaptchaToken(token);
                    if (error) setError(null);
                  }}
                  onExpire={() => setCaptchaToken("")}
                  onError={() => setCaptchaToken("")}
                />
              ) : (
                <p className="text-[11px] font-semibold text-amber-500">
                  Captcha sitekey (SITE_KEY) is not configured.
                </p>
              )}
            </div>

            {error && (
              <div
                className="p-2.5 rounded-lg border text-[11px] font-semibold leading-relaxed"
                style={{
                  borderColor: "#ef4444",
                  backgroundColor: "rgba(239, 68, 68, 0.08)",
                  color: "#ef4444",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || cooldownSeconds > 0}
              className="w-full py-2.5 rounded-lg text-white font-bold text-xs tracking-wider uppercase transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 4px 15px -4px ${primaryColor}`,
              }}
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : cooldownSeconds > 0 ? (
                cooldownSeconds >= 60
                  ? `Rate Limited (${Math.ceil(cooldownSeconds / 60)}m)`
                  : `Wait ${cooldownSeconds}s`
              ) : (
                <>
                  <Send size={13} />
                  Send Request
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 pt-1">
              <ShieldCheck size={12} style={{ color: primaryColor }} />
              <span>Only sent to Subham for verification • 5 min rate limit.</span>
            </div>

            {onSwitchToContact && (
              <div className="text-center pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Prefer instant access instead?{" "}
                </span>
                <button
                  type="button"
                  onClick={onSwitchToContact}
                  className="text-[11px] font-bold hover:underline cursor-pointer"
                  style={{ color: primaryColor }}
                >
                  Download CV via Contact
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
