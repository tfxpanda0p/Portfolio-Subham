import React, { useState, useEffect, useContext } from "react";
import { createPortal } from "react-dom";
import { X, Download, Phone, ShieldCheck, CheckCircle2 } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

const CV_URL =
  "https://drive.google.com/file/d/1KgynGUdk7buu0WkL68Ky3gRILWLFZDBS/view?usp=drive_link";

const RATE_LIMIT_KEY = "portfolio_cv_request_rate_limit_v1";
const MAX_REQUESTS_PER_WINDOW = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 1000; // 60 seconds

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

const normalizePhone = (value) => value.replace(/[\s\-().]/g, "").trim();

const isValidPhone = (value) => /^\+?\d{7,15}$/.test(normalizePhone(value));

export default function DownloadCvModal({ isOpen, onClose }) {
  const { primaryColor, darkMode } = useContext(ThemeContext);
  const [phone, setPhone] = useState("");
  const [botcheck, setBotcheck] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setCooldownSeconds(getRemainingWaitSeconds());

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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
      setIsUnlocked(true);
      return;
    }

    const cleanPhone = normalizePhone(phone);
    if (!isValidPhone(cleanPhone)) {
      setError("Please enter a valid contact number (7–15 digits, optional + country code).");
      return;
    }

    const waitSec = getRemainingWaitSeconds();
    if (waitSec > 0) {
      setCooldownSeconds(waitSec);
      setError(
        waitSec >= 60
          ? `Rate limit reached. Please wait about ${Math.ceil(waitSec / 60)} minute(s).`
          : `Please wait ${waitSec}s before requesting again.`
      );
      return;
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey || accessKey === "your_access_key_here") {
      setError("The download service is currently unavailable. Please try again later.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: "CV Download Request",
          phone: cleanPhone,
          message: `A visitor requested to download your CV. Contact number: ${cleanPhone}`,
          subject: `CV Download Request (${cleanPhone})`,
          from_name: "Subham Banerjee Portfolio",
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const updated = [...readTimestamps(), Date.now()];
        writeTimestamps(updated);
        setCooldownSeconds(getRemainingWaitSeconds());
        setIsUnlocked(true);
        setPhone("");
        window.open(CV_URL, "_blank", "noopener,noreferrer");
      } else {
        setError(data.message || "Could not verify your request. Please try again.");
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
      aria-labelledby="download-cv-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-2xl relative transition-colors duration-300"
        style={{
          backgroundColor: darkMode ? "#0f172a" : "#e8dfd5",
          borderColor: darkMode ? "#334155" : "#c5bbb0",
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

        {isUnlocked ? (
          <div className="text-center space-y-4 py-2">
            <div
              className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white shadow-lg"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 8px 20px -4px ${primaryColor}`,
              }}
            >
              <CheckCircle2 size={28} />
            </div>
            <div className="space-y-1">
              <h3
                id="download-cv-modal-title"
                className="text-lg font-bold text-slate-800 dark:text-slate-100"
              >
                CV Unlocked
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Thank you! Your download should open in a new tab. If it was blocked by your browser, click below.
              </p>
            </div>
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-white font-bold text-xs tracking-wider uppercase shadow-md transition-all hover:opacity-95 active:scale-[0.98]"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 4px 15px -4px ${primaryColor}`,
              }}
            >
              <Download size={14} />
              Open CV
            </a>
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
                  id="download-cv-modal-title"
                  className="text-lg font-bold text-slate-800 dark:text-slate-100"
                >
                  Download CV
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Please enter your contact number to unlock and download Subham&apos;s CV.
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

            <div className="space-y-1.5">
              <label
                htmlFor="visitor-contact-number"
                className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1"
              >
                <Phone size={11} style={{ color: primaryColor }} />
                Your Contact Number
              </label>
              <input
                id="visitor-contact-number"
                type="tel"
                inputMode="tel"
                required
                autoFocus
                maxLength={20}
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-all duration-300 text-xs font-semibold shadow-inner"
                style={{
                  borderColor: darkMode ? "rgba(51, 65, 85, 0.9)" : "rgba(197, 187, 176, 0.9)",
                  backgroundColor: darkMode ? "rgba(2, 6, 23, 0.6)" : "rgba(223, 215, 204, 0.5)",
                  color: darkMode ? "#f8fafc" : "#1e293b",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = primaryColor;
                  e.target.style.boxShadow = `0 0 10px -2px ${primaryColor}44`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = darkMode
                    ? "rgba(51, 65, 85, 0.9)"
                    : "rgba(197, 187, 176, 0.9)";
                  e.target.style.boxShadow = "";
                }}
              />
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
              className="w-full py-2.5 rounded-lg text-white font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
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
                  <Download size={13} />
                  Continue to Download
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 pt-1">
              <ShieldCheck size={12} style={{ color: primaryColor }} />
              <span>Your number is only sent to Subham for verification.</span>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
