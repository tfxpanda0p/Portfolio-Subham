import React, { useState, useContext, useRef, useEffect } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { Send, Terminal as TerminalIcon, Mail, Phone, Clock, ShieldCheck } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

// Your own hCaptcha sitekey (set SITE_KEY in .env and Vercel Environment Variables)
const HCAPTCHA_SITEKEY = import.meta.env.SITE_KEY || "";

// Client-side rate limiting config (defense-in-depth alongside Web3Forms server checks)
const RATE_LIMIT_KEY = "portfolio_contact_rate_limit_v1";
const MAX_SUBMISSIONS_PER_WINDOW = 3;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 30 * 1000; // 60 seconds between submissions
const MAX_TERMINAL_HISTORY = 100;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const readSubmissionTimestamps = () => {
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

const writeSubmissionTimestamps = (timestamps) => {
  try {
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(timestamps));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
};

const getRemainingWaitSeconds = () => {
  const timestamps = readSubmissionTimestamps();
  if (timestamps.length === 0) return 0;
  const now = Date.now();
  const last = Math.max(...timestamps);
  const cooldownRemaining = Math.max(0, COOLDOWN_MS - (now - last));
  if (timestamps.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    const oldest = Math.min(...timestamps);
    const windowRemaining = Math.max(0, RATE_WINDOW_MS - (now - oldest));
    return Math.ceil(Math.max(cooldownRemaining, windowRemaining) / 1000);
  }
  return Math.ceil(cooldownRemaining / 1000);
};

const stripControlChars = (value) =>
  value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();

export default function ContactTab() {
  const { primaryColor, darkMode } = useContext(ThemeContext);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    botcheck: "", // Honeypot field to filter spam bots
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(() => getRemainingWaitSeconds());
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaRef = useRef(null);

  // Live countdown timer for client-side rate limit
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds(getRemainingWaitSeconds());
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Terminal states
  const [terminalHistory, setTerminalHistory] = useState([
    { text: "SUBHAM-OS [Version 2.4.0]", type: "system" },
    { text: "System status: ONLINE. Core modules loaded.", type: "system" },
    { text: "Type 'help' to view available commands.", type: "info" },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isMatrixMode, setIsMatrixMode] = useState(false);

  const terminalBodyRef = useRef(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    // Scroll terminal body directly to the bottom when history changes (keeps outer window scroll completely stable!)
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTo({
        top: terminalBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [terminalHistory]);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Spambot honeypot filter
    if (formData.botcheck) {
      // Fail silently to the bot
      setIsSuccess(true);
      setFormData({ name: "", email: "", message: "", botcheck: "" });
      return;
    }

    // Rate limit check (per-device cooldown + hourly sliding window)
    const waitSec = getRemainingWaitSeconds();
    if (waitSec > 0) {
      setCooldownSeconds(waitSec);
      const mins = Math.ceil(waitSec / 60);
      setSubmitError(
        waitSec >= 60
          ? `Rate limit reached. Please wait about ${mins} minute${mins === 1 ? "" : "s"} before sending another message.`
          : `Please wait ${waitSec}s before sending another message.`
      );
      return;
    }

    // Validate and sanitize user inputs
    const cleanName = stripControlChars(formData.name);
    const cleanEmail = stripControlChars(formData.email).toLowerCase();
    const cleanMessage = formData.message.replace(/\u0000/g, "").trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setSubmitError("Please enter a valid name (2–100 characters).");
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      setSubmitError("Please enter a valid email address.");
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      setSubmitError("Message must be between 10 and 2000 characters.");
      return;
    }

    if (!captchaToken) {
      setSubmitError("Please complete the hCaptcha verification before sending.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const accessKey = import.meta.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey || accessKey === "your_access_key_here") {
      setIsSubmitting(false);
      setSubmitError(
        "The contact service is currently unavailable. Please try again later.",
      );
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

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
        setSubmitError(
          verifyData.message || "hCaptcha verification failed. Please retry."
        );
        return;
      }

      // 2. Deliver the message directly from the browser to Web3Forms
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: cleanName,
          email: cleanEmail,
          replyto: cleanEmail,
          message: cleanMessage,
          subject: `Portfolio Message from ${cleanName}`,
          from_name: "Subham Banerjee Portfolio",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        const updatedTimestamps = [...readSubmissionTimestamps(), Date.now()];
        writeSubmissionTimestamps(updatedTimestamps);
        setCooldownSeconds(getRemainingWaitSeconds());
        setIsSuccess(true);
        setFormData({ name: "", email: "", message: "", botcheck: "" });
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
        // Auto reset success message after 5 seconds
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
        setSubmitError(
          data.message || "Failed to deliver the message. Please try again.",
        );
      }
    } catch (err) {
      if (err.name === "AbortError") {
        setSubmitError("Request timed out. Please check your connection and try again.");
      } else {
        setSubmitError(
          "Network error: Could not contact the email server. Please check your internet connection.",
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  // Run terminal commands
  const handleTerminalSubmit = (e) => {
    e.preventDefault();
    const safeInput = inputVal.slice(0, 120);
    const cmd = safeInput.trim().toLowerCase();
    if (!cmd) return;

    const newHistory = [
      ...terminalHistory,
      { text: `subham-user@portfolio:~$ ${safeInput}`, type: "input" },
    ];
    setInputVal("");

    const addLines = (lines) => {
      setTerminalHistory([...newHistory, ...lines].slice(-MAX_TERMINAL_HISTORY));
    };

    switch (cmd) {
      case "help":
        addLines([
          { text: "Available commands:", type: "system" },
          {
            text: "  about      - Learn more about Subham Banerjee",
            type: "info",
          },
          { text: "  skills     - Display tech stack expertise", type: "info" },
          {
            text: "  contact    - Retrieve contact methods & social handles",
            type: "info",
          },
          {
            text: "  matrix     - Trigger a digital rain visual override",
            type: "info",
          },
          { text: "  clear      - Clear console logs", type: "info" },
          {
            text: "  sudo hack  - Perform a secure terminal simulation",
            type: "info",
          },
        ]);
        break;
      case "about":
        addLines([
          { text: "Profile: Subham Banerjee", type: "system" },
          {
            text: "Role: Backend Developer specializing in scalable MERN/PERN stack applications and microservices architectures.",
            type: "info",
          },
          {
            text: "Education: Pursuing MCA (2026-2028) at Narula Institute of Technology | BCA (2022-2025) from Raiganj University.",
            type: "info",
          },
          {
            text: "Currently exploring CI/CD pipelines, Docker, Kubernetes, and modern cloud-native deployment workflows.",
            type: "info",
          },
        ]);
        break;
      case "skills":
        addLines([
          { text: "Primary Technologies:", type: "system" },
          {
            text: "  Frontend: React, HTML5, CSS, JavaScript",
            type: "info",
          },
          {
            text: "  Backend:  Node.js, TypeScript, Express, Core Java",
            type: "info",
          },
          { text: "  Database: MongoDB, PostgreSQL", type: "info" },
          { text: "  DevOps:   Docker, Redis ", type: "info" },
        ]);
        break;
      case "contact":
        addLines([
          { text: "Contact Information:", type: "system" },
          { text: "  Email:    subham12work@gmail.com", type: "info" },
          { text: "  GitHub:   https://github.com/tfxpanda0p", type: "info" },
          {
            text: "  LinkedIn: https://www.linkedin.com/in/subham-banerjee0p/",
            type: "info",
          },
        ]);
        break;
      case "clear":
        setTerminalHistory([]);
        break;
      case "matrix":
        setIsMatrixMode(true);
        addLines([
          { text: "ACCESSING NEURAL NETWORK... STAND BY...", type: "warning" },
        ]);
        setTimeout(() => {
          setIsMatrixMode(false);
          setTerminalHistory((prev) => [
            ...prev,
            {
              text: "Matrix mode terminated. Connection secured.",
              type: "system",
            },
          ]);
        }, 6000);
        break;
      case "sudo hack":
        addLines([
          { text: "INITIALIZING COMPROMISE SEQUENCE...", type: "warning" },
          { text: "Connecting to port 8080... OK", type: "info" },
          { text: "Injecting shell payload... OK", type: "info" },
          {
            text: "Bypassing firewall defense matrices... SUCCESS",
            type: "info",
          },
          {
            text: "ROOT ACCESS GRANTED: Welcome, Administrator.",
            type: "warning",
          },
        ]);
        break;
      default:
        addLines([
          {
            text: `Command not found: '${cmd}'. Type 'help' for options.`,
            type: "error",
          },
        ]);
    }
  };

  return (
    <div className={`grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in text-slate-700 ${
      isSuccess ? "items-start" : "items-stretch"
    }`}>
      {/* 1. Cohesive Premium Contact Card */}
      <div
        className="rounded-2xl p-6 shadow-xl flex flex-col justify-between transition-colors duration-150 border border-slate-300/40"
        style={{
          backgroundColor: darkMode ? "rgba(15, 23, 42, 0.45)" : "#f8fafc",
          borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
          boxShadow: darkMode 
            ? `0 15px 35px -5px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05), 0 0 15px -3px ${primaryColor}15`
            : `0 15px 35px -5px rgba(0, 0, 0, 0.08), inset 0 1px 0 0 rgba(255, 255, 255, 0.6)`,
        }}
      >
        {/* Header Block */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span 
              className="w-2 h-4 rounded-sm block"
              style={{ backgroundColor: primaryColor }}
            />
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
              Get in touch
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            Have a question, collaboration idea, or project to discuss? Feel free to transmit a secure message directly to my inbox!
          </p>
        </div>

        {isSuccess ? (
          <div
            className="flex-grow flex flex-col items-center justify-center p-8 text-center rounded-xl border animate-pulse my-4"
            style={{
              borderColor: primaryColor,
              backgroundColor: darkMode ? "rgba(2, 6, 23, 0.3)" : `${primaryColor}08`,
            }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mb-4 text-white shadow-lg animate-bounce"
              style={{ 
                backgroundColor: primaryColor,
                boxShadow: `0 8px 20px -4px ${primaryColor}` 
              }}
            >
              ✓
            </div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Message Transmitted!
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed max-w-[280px]">
              Thank you! Subham has received your message and will review it shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="flex-grow flex flex-col justify-between gap-4 mt-5">
            {/* Honeypot field to filter spambots */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                name="botcheck"
                value={formData.botcheck}
                onChange={handleFormChange}
                autoComplete="off"
              />
            </div>

            {/* Inputs Block */}
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 rounded-lg border focus:outline-none transition-all duration-300 text-xs font-semibold shadow-inner focus:ring-1"
                  style={{
                    borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1",
                    backgroundColor: darkMode ? "rgba(2, 6, 23, 0.5)" : "#ffffff",
                    color: darkMode ? "#f8fafc" : "#1e293b",
                    "--tw-ring-color": primaryColor,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = primaryColor;
                    e.target.style.boxShadow = `0 0 10px -2px ${primaryColor}44`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1";
                    e.target.style.boxShadow = "";
                  }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                  Your Email
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 rounded-lg border focus:outline-none transition-all duration-300 text-xs font-semibold shadow-inner focus:ring-1"
                  style={{
                    borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1",
                    backgroundColor: darkMode ? "rgba(2, 6, 23, 0.5)" : "#ffffff",
                    color: darkMode ? "#f8fafc" : "#1e293b",
                    "--tw-ring-color": primaryColor,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = primaryColor;
                    e.target.style.boxShadow = `0 0 10px -2px ${primaryColor}44`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1";
                    e.target.style.boxShadow = "";
                  }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                  Message
                </label>
                <textarea
                  name="message"
                  rows="3"
                  required
                  maxLength={2000}
                  value={formData.message}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 rounded-lg border focus:outline-none transition-all duration-300 text-xs font-semibold resize-none shadow-inner focus:ring-1"
                  style={{
                    borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1",
                    backgroundColor: darkMode ? "rgba(2, 6, 23, 0.5)" : "#ffffff",
                    color: darkMode ? "#f8fafc" : "#1e293b",
                    "--tw-ring-color": primaryColor,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = primaryColor;
                    e.target.style.boxShadow = `0 0 10px -2px ${primaryColor}44`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1";
                    e.target.style.boxShadow = "";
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
                    if (submitError) setSubmitError(null);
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

            {submitError && (
              <div
                className="p-3 rounded-lg border text-[11px] font-semibold leading-relaxed animate-fade-in flex flex-col gap-1 shadow-sm"
                style={{
                  borderColor: "#ef4444",
                  backgroundColor: "rgba(239, 68, 68, 0.08)",
                  color: "#ef4444",
                }}
              >
                <div className="flex items-center gap-1 font-bold">
                  <span>⚠️</span> Error Transmitting Message
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-medium text-[10px]">{submitError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || cooldownSeconds > 0}
              className="w-full py-2.5 rounded-lg text-white font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 4px 15px -4px ${primaryColor}`,
              }}
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : cooldownSeconds > 0 ? (
                <>
                  <Clock size={12} />
                  {cooldownSeconds >= 60
                    ? `Rate Limited (${Math.ceil(cooldownSeconds / 60)}m)`
                    : `Wait ${cooldownSeconds}s`}
                </>
              ) : (
                <>
                  <Send size={12} />
                  Transmit Message
                </>
              )}
            </button>
          </form>
        )}

        {/* Cohesive Metadata / Contact Channels Strip - Fills the bottom beautifully! */}
        {!isSuccess && (
          <div 
            className="flex items-center justify-center gap-8 border-t mt-4 pt-3.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 select-none"
            style={{
              borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
            }}
          >
            <div className="flex items-center gap-1.5">
              <Clock size={12} style={{ color: primaryColor }} />
              <span>Response &lt; 2 hrs</span>
            </div>
            <div className="w-[1px] h-3 bg-slate-300 dark:bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={12} style={{ color: primaryColor }} />
              <span>Secure SMTP</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Cohesive Interactive "DEV-OS" Terminal Simulator */}
      <div 
        className="rounded-2xl p-5 shadow-2xl flex flex-col justify-between overflow-hidden h-[380px] xl:min-h-[535px] min-h-[380px] border relative transition-colors duration-150"
        style={{
          backgroundColor: "rgba(3, 7, 18, 0.95)",
          borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
          boxShadow: darkMode 
            ? `0 15px 35px -5px rgba(0, 0, 0, 0.65), 0 0 20px -5px ${primaryColor}10`
            : "0 15px 35px -5px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Terminal Header */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-900 font-mono text-[10px] select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-2 text-slate-500 font-bold flex items-center gap-1">
              <TerminalIcon size={12} />
              subham-dev-shell
            </span>
          </div>
          <span 
            className="text-[9px] px-2 py-0.5 rounded font-extrabold tracking-wider border"
            style={{ 
              borderColor: `${primaryColor}33`, 
              color: primaryColor,
              backgroundColor: `${primaryColor}0d` 
            }}
          >
            ACTIVE SHELL
          </span>
        </div>

        {/* Matrix Code Stream overlay */}
        {isMatrixMode ? (
          <div className="flex-grow font-mono text-xs text-green-500 overflow-hidden relative flex flex-col justify-around py-4 opacity-85 select-none">
            {[...Array(9)].map((_, idx) => (
              <div
                key={idx}
                className="whitespace-nowrap overflow-hidden animate-pulse tracking-widest text-center"
                style={{
                  animationDelay: `${idx * 150}ms`,
                  animationDuration: "800ms",
                }}
              >
                {Math.random() > 0.5
                  ? "100110101100100101100110001011"
                  : "011010011000110101101100100101"}
              </div>
            ))}
            <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
          </div>
        ) : (
          /* Normal Terminal History Logs */
          <div 
            ref={terminalBodyRef}
            className="flex-grow overflow-y-auto py-3.5 font-mono text-[11px] space-y-1.5 pr-1 select-text scrollbar-thin scrollbar-thumb-slate-800"
          >
            {terminalHistory.map((item, idx) => (
              <div key={idx} className="leading-relaxed">
                {item.type === "input" && (
                  <span className="text-slate-400 font-bold">{item.text}</span>
                )}
                {item.type === "system" && (
                  <span
                    className="font-semibold"
                    style={{ color: primaryColor }}
                  >
                    {item.text}
                  </span>
                )}
                {item.type === "info" && (
                  <span className="text-slate-300">{item.text}</span>
                )}
                {item.type === "warning" && (
                  <span className="text-yellow-500 font-bold">{item.text}</span>
                )}
                {item.type === "error" && (
                  <span className="text-red-500 font-bold">{item.text}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Command Entry Form */}
        {!isMatrixMode && (
          <form
            onSubmit={handleTerminalSubmit}
            className="flex items-center gap-1.5 border-t border-slate-900/60 pt-3 select-none"
          >
            <span className="font-mono text-[10px] text-slate-500 font-bold">
              subham-user@portfolio:~$
            </span>
            <input
              type="text"
              maxLength={120}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="type commands..."
              className="flex-grow bg-transparent focus:outline-none border-none text-slate-200 font-mono text-xs"
              style={{ caretColor: primaryColor }}
            />
          </form>
        )}
      </div>
    </div>
  );
}
