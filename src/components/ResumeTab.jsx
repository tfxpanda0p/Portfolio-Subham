import React, { useContext, useState, useEffect } from "react";
import { GraduationCap, FileText, Eye, EyeOff, ShieldCheck, Download, Mail } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";
import resumePreview from "../assets/resume/resume-preview.png";

export default function ResumeTab({ onOpenDownloadCv, onOpenRequestCv }) {
  const { primaryColor, darkMode } = useContext(ThemeContext);
  const [animateProgress, setAnimateProgress] = useState(false);
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimateProgress(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const education = [
    {
      degree: "Master of Computer Applications (MCA)",
      school: "Narula Institute of Technology",
      period: "2026 - 2028 (Pursuing)",
      desc: "Currently pursuing Masters (MCA) with a focus on advanced software engineering, distributed systems, database design, and modern backend architectures.",
    },
    {
      degree: "Bachelor of Computer Applications (BCA)",
      school: "Raiganj University",
      period: "2022 - 2025",
      desc: "Acquired strong competencies in software development, database administration, web systems, and system architectures. Developed robust, fully functional database systems and modern full-stack web layouts.",
    },
  ];

  const skillMetrics = [
    { name: "NodeJS & Backend Architecture", level: 98 },
    { name: "React & Frontend (HTML/CSS/JS)", level: 85 },
    { name: "Database Engineering (MongoDB & PostgreSQL)", level: 92 },
    { name: "System Scaling & Caching (Redis/Docker)", level: 80 },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-slate-700 dark:text-slate-300">
      {/* 1. Interactive Protected Resume Preview Section */}
      <div
        className="stagger-item border rounded-2xl p-5 shadow-sm space-y-4 transition-all duration-300"
        style={{
          "--stagger": 0,
          backgroundColor: darkMode ? "rgba(15, 23, 42, 0.55)" : "#f8fafc",
          borderColor: darkMode ? "rgba(30, 41, 59, 0.9)" : "#e2e8f0",
        }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FileText size={18} style={{ color: primaryColor }} />
              Resume / CV
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5 flex items-center gap-1">
              <ShieldCheck size={12} style={{ color: primaryColor }} />
              Preview mode with contact details permanently blurred for privacy.
            </p>
          </div>

          <button
            onClick={() => setShowPdf(!showPdf)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 select-none"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 6px 18px -4px ${primaryColor}99`,
            }}
          >
            {showPdf ? (
              <>
                <EyeOff size={14} />
                Hide Resume
              </>
            ) : (
              <>
                <Eye size={14} />
                Show Resume
              </>
            )}
          </button>
        </div>

        {/* Redacted Resume Preview Image */}
        {showPdf && (
          <div className="relative border border-slate-200/80 dark:border-slate-700/80 rounded-xl overflow-y-auto shadow-inner bg-slate-900 animate-fade-in h-[380px] sm:h-[480px] p-2 sm:p-3">
            <img
              src={resumePreview}
              alt="Subham Banerjee Resume (contact details blurred for privacy)"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="w-full h-auto rounded-lg shadow-md select-none bg-white"
            />
          </div>
        )}

        {/* Quick Actions for Full Resume */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={onOpenDownloadCv}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer transition-all duration-200 hover:opacity-95 active:scale-[0.98]"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 6px 16px -6px ${primaryColor}`,
            }}
          >
            <Download size={14} />
            Download CV (via Contact)
          </button>
          <button
            type="button"
            onClick={onOpenRequestCv}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border cursor-pointer transition-all duration-200 active:scale-[0.98]"
            style={{
              color: primaryColor,
              borderColor: `${primaryColor}66`,
              backgroundColor: darkMode ? "rgba(15, 23, 42, 0.7)" : "#ffffff",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${primaryColor}14`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = darkMode ? "rgba(15, 23, 42, 0.7)" : "#ffffff";
            }}
          >
            <Mail size={14} />
            Request CV (via Email)
          </button>
        </div>
      </div>

      {/* 2. Education Section Timeline */}
      <div className="space-y-5 stagger-item" style={{ "--stagger": 1 }}>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <GraduationCap size={20} style={{ color: primaryColor }} />
          Education
        </h3>

        <div
          className="relative pl-6 border-l-2 space-y-6"
          style={{ borderColor: darkMode ? "rgba(51, 65, 85, 0.8)" : "#e2e8f0" }}
        >
          {education.map((edu, idx) => (
            <div key={idx} className="relative group">
              {/* Animated timeline node */}
              <div
                className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-2 transition-all duration-500 group-hover:scale-125"
                style={{
                  backgroundColor: darkMode ? "#0f172a" : "#ffffff",
                  borderColor: primaryColor,
                  boxShadow: `0 0 12px ${primaryColor}99`,
                }}
              />
              <span
                className="text-xs font-bold px-2.5 py-0.5 rounded-full border inline-block"
                style={{
                  color: primaryColor,
                  borderColor: `${primaryColor}55`,
                  backgroundColor: `${primaryColor}12`,
                }}
              >
                {edu.period}
              </span>
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 mt-2">
                {edu.degree}
              </h4>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {edu.school}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {edu.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Technical Skill Metrics */}
      <div
        className="border-t pt-6 space-y-5 stagger-item"
        style={{
          "--stagger": 2,
          borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
        }}
      >
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Professional Skill Metrics
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {skillMetrics.map((skill, idx) => (
            <div key={idx} className="space-y-1.5 group">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                <span>{skill.name}</span>
                <span style={{ color: primaryColor }}>{skill.level}%</span>
              </div>
              <div
                className="h-2.5 w-full rounded-full overflow-hidden border"
                style={{
                  backgroundColor: darkMode ? "rgba(2, 6, 23, 0.65)" : "#f1f5f9",
                  borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
                }}
              >
                <div
                  className="h-full rounded-full relative overflow-hidden progress-shimmer transition-all duration-[1400ms] ease-out"
                  style={{
                    width: animateProgress ? `${skill.level}%` : "0%",
                    transitionDelay: `${idx * 120}ms`,
                    backgroundColor: primaryColor,
                    boxShadow: `0 0 12px ${primaryColor}bb`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
