import React, { useState, useContext, useRef, useEffect } from "react";
import { Send, Terminal as TerminalIcon } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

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

  // Terminal states
  const [terminalHistory, setTerminalHistory] = useState([
    { text: "SUBHAM-OS [Version 2.4.0]", type: "system" },
    { text: "System status: ONLINE. Core modules loaded.", type: "system" },
    { text: "Type 'help' to view available commands.", type: "info" },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isMatrixMode, setIsMatrixMode] = useState(false);

  const terminalBottomRef = useRef(null);

  useEffect(() => {
    // Scroll terminal to bottom when history changes
    if (terminalBottomRef.current) {
      terminalBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalHistory]);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    // Spambot honeypot filter
    if (formData.botcheck) {
      // Fail silently to the bot
      setIsSuccess(true);
      setFormData({ name: "", email: "", message: "", botcheck: "" });
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

    if (!accessKey || accessKey === "your_access_key_here") {
      setIsSubmitting(false);
      setSubmitError(
        "Web3Forms API access key is missing or not configured in your .env file.",
      );
      return;
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject: `Portfolio Message from ${formData.name}`,
          from_name: "Subham Banerjee Portfolio",
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setFormData({ name: "", email: "", message: "", botcheck: "" });
        // Auto reset success message after 5 seconds
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        setSubmitError(
          data.message || "Failed to deliver the message. Please try again.",
        );
      }
    } catch (err) {
      setSubmitError(
        "Network error: Could not contact the email server. Please check your internet connection.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Run terminal commands
  const handleTerminalSubmit = (e) => {
    e.preventDefault();
    const cmd = inputVal.trim().toLowerCase();
    if (!cmd) return;

    const newHistory = [
      ...terminalHistory,
      { text: `subham-user@portfolio:~$ ${inputVal}`, type: "input" },
    ];
    setInputVal("");

    const addLines = (lines) => {
      setTerminalHistory([...newHistory, ...lines]);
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
          { text: "  Phone:    +91 6294171591", type: "info" },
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
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in text-slate-700">
      {/* 1. Classic Premium Contact Form */}
      <div
        className="space-y-6 rounded-2xl p-6 shadow-sm flex flex-col justify-between transition-all duration-500"
        style={{
          backgroundColor: darkMode ? "rgba(15, 23, 42, 0.45)" : "#e8dfd5",
          borderWidth: "1px",
          borderStyle: "solid",
          borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#c5bbb0",
        }}
      >
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-slate-800">Get in touch</h3>
          <p className="text-xs text-slate-500 font-medium">
            Have a question or want to work together? Feel free to drop a
            message, or use the interactive DEV-OS terminal console to explore!
          </p>
        </div>

        {isSuccess ? (
          <div
            className="flex-grow flex flex-col items-center justify-center p-6 text-center rounded-xl border animate-pulse"
            style={{
              borderColor: primaryColor,
              backgroundColor: `${primaryColor}08`,
            }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-4 text-white"
              style={{ backgroundColor: primaryColor }}
            >
              ✓
            </div>
            <h4 className="text-base font-bold text-slate-800">
              Message Transmitted!
            </h4>
            <p className="text-xs text-slate-500 mt-2">
              Thank you, Subham will get back to you shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4 mt-4">
            {/* Honeypot field (hidden from screen readers & users) to filter spambots */}
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                name="botcheck"
                value={formData.botcheck}
                onChange={handleFormChange}
                autoComplete="off"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">
                Your Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleFormChange}
                className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-all duration-300 text-sm font-semibold"
                style={{
                  borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#c5bbb0",
                  backgroundColor: darkMode
                    ? "rgba(15, 23, 42, 0.7)"
                    : "#dfd7cc",
                  color: darkMode ? "#f8fafc" : "#334155",
                }}
                onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                onBlur={(e) => (e.target.style.borderColor = "")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">
                Your Email
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleFormChange}
                className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-all duration-300 text-sm font-semibold"
                style={{
                  borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#c5bbb0",
                  backgroundColor: darkMode
                    ? "rgba(15, 23, 42, 0.7)"
                    : "#dfd7cc",
                  color: darkMode ? "#f8fafc" : "#334155",
                }}
                onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                onBlur={(e) => (e.target.style.borderColor = "")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">
                Message
              </label>
              <textarea
                name="message"
                rows="4"
                required
                value={formData.message}
                onChange={handleFormChange}
                className="w-full px-4 py-2.5 rounded-lg border focus:outline-none transition-all duration-300 text-sm font-semibold resize-none"
                style={{
                  borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#c5bbb0",
                  backgroundColor: darkMode
                    ? "rgba(15, 23, 42, 0.7)"
                    : "#dfd7cc",
                  color: darkMode ? "#f8fafc" : "#334155",
                }}
                onFocus={(e) => (e.target.style.borderColor = primaryColor)}
                onBlur={(e) => (e.target.style.borderColor = "")}
              />
            </div>

            {submitError && (
              <div
                className="p-3.5 rounded-lg border text-xs font-semibold leading-relaxed animate-fade-in flex flex-col gap-1.5"
                style={{
                  borderColor: "#ef4444",
                  backgroundColor: "rgba(239, 68, 68, 0.08)",
                  color: "#b91c1c",
                }}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="text-sm">⚠️</span> Error Transmitting Message
                </div>
                <p className="text-slate-600 font-medium">{submitError}</p>
                {submitError.includes("key is missing") && (
                  <div className="mt-1 text-[11px] text-slate-500 font-normal leading-normal border-t border-red-200/50 pt-1.5">
                    To fix this, go to{" "}
                    <a
                      href="https://web3forms.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold hover:text-red-700"
                    >
                      web3forms.com
                    </a>
                    , request a free key, and paste it into your local{" "}
                    <code className="bg-slate-200/50 px-1 py-0.5 rounded font-mono font-bold text-slate-700">
                      .env
                    </code>{" "}
                    file under{" "}
                    <code className="bg-slate-200/50 px-1 py-0.5 rounded font-mono font-bold text-slate-700">
                      VITE_WEB3FORMS_ACCESS_KEY
                    </code>
                    .
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-lg text-white font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 4px 15px -4px ${primaryColor}`,
              }}
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={14} />
                  Transmit Message
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* 2. Interactive "DEV-OS" Terminal Simulator ("MUST TRY") */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col justify-between overflow-hidden h-[380px] xl:h-auto min-h-[380px]">
        {/* Terminal Header */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-900 font-mono text-xs select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <span className="ml-2 text-slate-500 font-bold flex items-center gap-1">
              <TerminalIcon size={12} />
              subham-dev-shell
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-500 font-bold uppercase tracking-wider">
            MUST TRY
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
          <div className="flex-grow overflow-y-auto py-3 font-mono text-xs space-y-1.5 pr-1 select-text scrollbar-thin scrollbar-thumb-slate-800">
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
            <div ref={terminalBottomRef} />
          </div>
        )}

        {/* Command Entry Form */}
        {!isMatrixMode && (
          <form
            onSubmit={handleTerminalSubmit}
            className="flex items-center gap-1.5 border-t border-slate-900 pt-3 select-none"
          >
            <span className="font-mono text-xs text-slate-500 font-bold font-sans">
              subham-user@portfolio:~$
            </span>
            <input
              type="text"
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
