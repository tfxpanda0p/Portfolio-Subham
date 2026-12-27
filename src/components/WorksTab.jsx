import React, { useState, useContext } from "react";
import { Folder, ArrowUpRight } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

const GitHub = ({ size = 20, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

export default function WorksTab() {
  const { primaryColor, darkMode } = useContext(ThemeContext);
  const [filter, setFilter] = useState("all");

  const projects = [
    {
      title: "Social-Media-Microservice",
      category: "backend",
      desc: "Scalable social media backend built with microservices architecture and API Gateway pattern. Implements RBAC authentication, Redis-powered rate limiting, containerized deployment, and modular service communication for high performance and fault isolation.",
      tech: ["NodeJS", "ExpressJS", "MongoDB", "Redis", "Docker"],
      github: "https://github.com/tfxpanda0p/Social-Media-Microservice",
    },
    {
      title: "Smart-Canteen-Cron",
      category: "fullstack",
      desc: "Smart Canteen is a full-stack web application designed to modernize cafeteria operations with a seamless online food ordering and management system. The platform features automated order cancellation using Node-Cron, where unpaid or uncollected orders are removed after 15 minutes, with reserved inventory instantly restored back to stock for accurate inventory management.",
      tech: ["React", "NodeJS", "Express", "MongoDB", "Node-Cron"],
      github: "https://github.com/tfxpanda0p/SmartCanteenCorn",
    },
    {
      title: "Local-Share",
      category: "self-project",
      desc: "Local-Share is a high-speed local network file and message sharing application built with Node.js, Express.js, Socket.IO, and Multer, enabling secure real-time communication and seamless file transfers between desktop and mobile devices over the same Wi-Fi network. The platform features QR-based device pairing, encrypted local connections, and optimized peer-to-peer style transfers without requiring internet connectivity or external servers.",
      tech: ["NodeJS", "ExpressJS", "Socket.IO", "Multer", "QRCode"],
      github: "https://github.com/tfxpanda0p/Local-Share-",
    },
    {
      title: "Automated Resume & Cold Email Sender",
      category: "self-project",
      desc: "An automated CLI-based email outreach application built with TypeScript, Node.js, Nodemailer, and MongoDB for streamlining bulk job applications and cold emailing workflows. The system integrates Gmail SMTP for secure email delivery, MX record validation for domain verification, dynamic resume attachments, and MongoDB logging to track successful and failed email dispatches while preventing duplicate outreach.",
      tech: ["TypeScript", "NodeJS", "Nodemailer", "MongoDB", "SMTP"],
      github:
        "https://github.com/tfxpanda0p/Automated-Resume-Cold-Email-Sender",
    },
    {
      title: "Finance Data Processing & Access Control Backend API",
      category: "backend",
      desc: "A premium, secure Node.js/Express backend designed for financial dashboard applications. This system prioritizes Role-Based Access Control (RBAC), Advanced Security, and Real-time Data Analytics.",
      tech: ["NodeJS", "Express", "MongoDB", "JWT"],
      github:
        "https://github.com/tfxpanda0p/Finance-Data-Processing-and-Access-Control-Backend-Api",
    },
    {
      title: "Spotify-Clone-Microservice",
      category: "fullstack",
      desc: "Spotify Clone is a scalable microservices-based music streaming application built with TypeScript for robust backend development, React.js for a responsive and interactive frontend, MongoDB and PostgreSQL for efficient data management, Redis for caching and faster API performance, and Cloudinary for secure media storage and optimized image handling. The platform is designed with distributed services to manage authentication, music streaming, playlists, and user interactions while ensuring scalability, maintainability, and high-performance system architecture.",
      tech: ["TypeScript", "NodeJS", "PostgreSQL", "MongoDB", "Redis", "React"],
      github: "https://github.com/tfxpanda0p/Sportify-Clone-Microservice.com",
    },
  ];

  const filteredProjects =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="space-y-6 animate-fade-in text-slate-700 dark:text-slate-300">
      {/* Tab Header & Filter Pills */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Featured Projects
          </h3>
          <span
            className="text-[11px] font-extrabold px-2 py-0.5 rounded-full border"
            style={{
              color: primaryColor,
              borderColor: `${primaryColor}55`,
              backgroundColor: `${primaryColor}14`,
            }}
          >
            {filteredProjects.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "All Projects", value: "all" },
            { label: "Full Stack", value: "fullstack" },
            { label: "Back End", value: "backend" },
            { label: "Self-Project", value: "self-project" },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => setFilter(item.value)}
              className="px-3 py-1 text-xs font-semibold rounded-full border cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95"
              style={{
                borderColor:
                  filter === item.value
                    ? primaryColor
                    : darkMode
                      ? "#334155"
                      : "#e2e8f0",
                color:
                  filter === item.value
                    ? "#ffffff"
                    : darkMode
                      ? "#94a3b8"
                      : "#475569",
                backgroundColor:
                  filter === item.value ? primaryColor : "transparent",
                boxShadow:
                  filter === item.value
                    ? `0 2px 10px -2px ${primaryColor}`
                    : "none",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div key={filter} className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
        {filteredProjects.map((project, idx) => {
          const categoryLabel =
            project.category === "backend"
              ? "Back End"
              : project.category === "fullstack"
                ? "Full Stack"
                : "Self-Project";
          return (
          <div
            key={project.title}
            className="stagger-item ui-card group relative border rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
            style={{
              "--stagger": idx,
              backgroundColor: darkMode ? "rgba(30, 41, 59, 0.72)" : "#ffffff",
              borderColor: darkMode ? "#334155" : "#e2e8f0",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = primaryColor;
              e.currentTarget.style.boxShadow = darkMode
                ? `0 16px 32px -12px rgba(0,0,0,0.7), 0 0 18px -8px ${primaryColor}55`
                : `0 14px 28px -12px rgba(0,0,0,0.18), 0 0 16px -8px ${primaryColor}55`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = darkMode ? "#334155" : "#e2e8f0";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            {/* Visual Thumbnail Header Strip */}
            <div
              className="px-5 py-3 flex items-center justify-between border-b"
              style={{
                background: darkMode
                  ? `linear-gradient(120deg, ${primaryColor}1f 0%, rgba(15, 23, 42, 0.7) 100%)`
                  : `linear-gradient(120deg, ${primaryColor}18 0%, #f8fafc 100%)`,
                borderColor: darkMode ? "rgba(51, 65, 85, 0.7)" : "#e2e8f0",
              }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="p-2 rounded-lg border transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3"
                  style={{
                    color: primaryColor,
                    backgroundColor: darkMode ? "#0f172a" : "#ffffff",
                    borderColor: `${primaryColor}44`,
                  }}
                >
                  <Folder size={16} />
                </div>
                <span
                  className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                  style={{
                    color: primaryColor,
                    borderColor: `${primaryColor}44`,
                    backgroundColor: darkMode ? "rgba(15, 23, 42, 0.7)" : "#ffffff",
                  }}
                >
                  {categoryLabel}
                </span>
              </div>

              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition-all duration-200 px-2.5 py-1 rounded-md border text-[10px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: darkMode ? "#0f172a" : "#ffffff",
                  borderColor: darkMode ? "#334155" : "#e2e8f0",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = primaryColor;
                  e.currentTarget.style.color = primaryColor;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = darkMode ? "#334155" : "#e2e8f0";
                  e.currentTarget.style.color = "";
                }}
                title="View GitHub Repository"
              >
                <GitHub size={13} />
                <span>GitHub</span>
                <ArrowUpRight size={12} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            <div className="p-5 flex-grow flex flex-col justify-between">
            {/* Title & Desc */}
            <div className="space-y-2">
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {project.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {project.desc}
                </p>
              </div>

            {/* Tech tags */}
            <div
              className="flex flex-wrap gap-1.5 mt-5 pt-4"
              style={{
                borderTopWidth: "1px",
                borderTopStyle: "solid",
                borderTopColor: darkMode ? "#334155" : "#e2e8f0",
              }}
            >
              {project.tech.map((t, i) => (
                <span
                  key={i}
                  className="text-[10px] font-bold px-2 py-0.5 rounded border transition-all duration-300 text-[#475569] dark:text-[#94a3b8]"
                  style={{
                    backgroundColor: darkMode ? "#0f172a" : "#f1f5f9",
                    borderColor: darkMode ? "#334155" : "#e2e8f0",
                    color: darkMode ? "#94a3b8" : "#475569",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = primaryColor;
                    e.currentTarget.style.color = primaryColor;
                    e.currentTarget.style.boxShadow = `0 0 6px ${primaryColor}33`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = darkMode
                      ? "#334155"
                      : "#e2e8f0";
                    e.currentTarget.style.color = darkMode
                      ? "#94a3b8"
                      : "#475569";
                    e.currentTarget.style.boxShadow = "";
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
