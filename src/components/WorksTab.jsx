import React, { useState, useContext } from "react";
import { Folder } from "lucide-react";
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
      title: "Smart-Canteen-Corn",
      category: "fullstack",
      desc: "Smart Canteen is a full-stack web application designed to modernize cafeteria operations with a seamless online food ordering and management system. The platform features automated order cancellation using Node-Cron, where unpaid or uncollected orders are removed after 15 minutes, with reserved inventory instantly restored back to stock for accurate inventory management.",
      tech: ["React", "NodeJS", "Express", "MongoDB", "Node-Corn"],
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
      title: "Sportify-Clone-Microservice",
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
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
          Featured Projects
        </h3>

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
              className="px-3 py-1 text-xs font-semibold rounded-full border cursor-pointer transition-all duration-300"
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {filteredProjects.map((project, idx) => (
          <div
            key={idx}
            className="group relative border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
            style={{
              backgroundColor: darkMode ? "#1e293b" : "#e8dfd5",
              borderColor: darkMode ? "#334155" : "#c5bbb0",
            }}
          >
            {/* Top icon and links */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div
                  className="p-2.5 rounded-lg border transition-colors duration-500"
                  style={{
                    color: primaryColor,
                    backgroundColor: darkMode ? "#0f172a" : "#dfd7cc",
                    borderColor: darkMode ? "#334155" : "#c5bbb0",
                  }}
                >
                  <Folder size={20} />
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors p-1.5 rounded-md border border-transparent"
                    style={{}}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = darkMode
                        ? "#0f172a"
                        : "#dfd7cc";
                      e.currentTarget.style.borderColor = darkMode
                        ? "#334155"
                        : "#c5bbb0";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "";
                      e.currentTarget.style.borderColor = "transparent";
                    }}
                    title="Source Code"
                  >
                    <GitHub size={16} />
                  </a>
                </div>
              </div>

              {/* Title & Desc */}
              <div className="space-y-2">
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                  {project.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {project.desc}
                </p>
              </div>
            </div>

            {/* Tech tags */}
            <div
              className="flex flex-wrap gap-1.5 mt-5 pt-4"
              style={{
                borderTopWidth: "1px",
                borderTopStyle: "solid",
                borderTopColor: darkMode ? "#334155" : "#c5bbb0",
              }}
            >
              {project.tech.map((t, i) => (
                <span
                  key={i}
                  className="text-[10px] font-bold px-2 py-0.5 rounded border transition-all duration-300 text-[#475569] dark:text-[#94a3b8]"
                  style={{
                    backgroundColor: darkMode ? "#0f172a" : "#dfd7cc",
                    borderColor: darkMode ? "#334155" : "#c5bbb0",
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
                      : "#c5bbb0";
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
        ))}
      </div>
    </div>
  );
}
