import React, { useContext, useState, useEffect } from "react";
import { GraduationCap, FileText, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";
import resumePreview from "../assets/resume/resume-preview.png";

export default function ResumeTab() {
  const { primaryColor } = useContext(ThemeContext);
  const [animateProgress, setAnimateProgress] = useState(false);
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    // Trigger progress bar loading animation after mount
    const timer = setTimeout(() => setAnimateProgress(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const education = [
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
    <div className="space-y-8 animate-fade-in text-slate-700">
      {/* 1. Interactive Resume PDF Toggle Section */}
      <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FileText size={18} style={{ color: primaryColor }} />
              Resume / CV
            </h3>
            <p className="text-[11px] text-slate-500 font-semibold mt-0.5 flex items-center gap-1">
              <ShieldCheck size={12} style={{ color: primaryColor }} />
              Preview mode with contact details permanently blurred for privacy.
            </p>
          </div>

          <button
            onClick={() => setShowPdf(!showPdf)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer transition-all duration-300 hover:scale-105 select-none"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 4px 15px -3px ${primaryColor}77`,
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
          <div className="relative border border-slate-200/80 rounded-xl overflow-y-auto shadow-inner bg-slate-900 animate-fade-in h-[480px] p-2 sm:p-3">
            <img
              src={resumePreview}
              alt="Subham Banerjee Resume (contact details blurred for privacy)"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="w-full h-auto rounded-lg shadow-md select-none bg-white"
            />
          </div>
        )}
      </div>

      {/* 2. Education Section Timeline */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <GraduationCap
            size={20}
            className="text-slate-600"
            style={{ color: primaryColor }}
          />
          Education
        </h3>

        <div className="relative pl-6 border-l-2 border-slate-100 space-y-6">
          {education.map((edu, idx) => (
            <div key={idx} className="relative group">
              {/* Timeline node */}
              <div
                className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-white border-2 transition-all duration-500 group-hover:scale-125"
                style={{
                  borderColor: primaryColor,
                  boxShadow: `0 0 10px ${primaryColor}77`,
                }}
              />
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-50 border border-slate-100 text-slate-500">
                {edu.period}
              </span>
              <h4 className="text-base font-bold text-slate-800 mt-2">
                {edu.degree}
              </h4>
              <p className="text-xs font-semibold text-slate-500">
                {edu.school}
              </p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {edu.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Technical Skill Metrics */}
      <div className="border-t border-slate-100 pt-6 space-y-5">
        <h3 className="text-lg font-bold text-slate-800">
          Professional Skill Metrics
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {skillMetrics.map((skill, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>{skill.name}</span>
                <span style={{ color: primaryColor }}>{skill.level}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-[1500ms] ease-out"
                  style={{
                    width: animateProgress ? `${skill.level}%` : "0%",
                    backgroundColor: primaryColor,
                    boxShadow: `0 0 10px ${primaryColor}aa`,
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
