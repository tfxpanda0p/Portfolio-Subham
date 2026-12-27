import React, { useContext } from "react";
import { Server, Database, Layers, Sparkles } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";

export default function AboutTab() {
  const { primaryColor, darkMode } = useContext(ThemeContext);

  const highlights = [
    { label: "Projects Built", value: "6+" },
    { label: "Core Stack", value: "MERN / PERN" },
    { label: "Architecture", value: "Microservices" },
    { label: "Pursuing", value: "MCA" },
  ];

  const focusAreas = [
    {
      title: "Backend Systems",
      desc: "REST APIs, GraphQL, RBAC security, API Gateways, and scalable microservices in Node.js & TypeScript.",
      Icon: Server,
    },
    {
      title: "Data & Caching",
      desc: "Schema design, aggregation pipelines, and low-latency caching with MongoDB, PostgreSQL & Redis.",
      Icon: Database,
    },
    {
      title: "Cloud & Containers",
      desc: "Dockerized workflows, rate limiting, load balancing, and clean production-ready deployments.",
      Icon: Layers,
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* About Me Section */}
      <section className="space-y-4 stagger-item" style={{ "--stagger": 0 }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            About Me
            <span
              className="inline-block w-8 h-1 rounded-full transition-all duration-500"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 0 10px ${primaryColor}88`,
              }}
            />
          </h2>
          <span
            className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
            style={{
              color: primaryColor,
              borderColor: `${primaryColor}55`,
              backgroundColor: `${primaryColor}12`,
            }}
          >
            <Sparkles size={11} />
            Open to Backend Roles
          </span>
        </div>

        <div className="space-y-2.5 text-slate-600 dark:text-slate-300 leading-relaxed text-[14px]">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Hi, I am Subham Banerjee
          </h3>

          <p>
            Backend Developer specializing in MERN and PERN stack development
            with hands-on experience building scalable, secure, and
            high-performance backend systems. Skilled in JavaScript, Node.js,
            Express.js, TypeScript, REST APIs, GraphQL, MongoDB, and PostgreSQL.
          </p>

          <p>
            Strong understanding of microservices architecture, MVC design
            patterns, API Gateway, Redis caching, rate limiting, load balancing,
            and Docker-based containerization. Experienced with Git, GitHub,
            Postman, and modern development workflows.
          </p>

          <p>
            Self-taught and passionate about backend engineering, system design,
            and building production-grade applications with clean and
            maintainable code. Seeking an entry-level Backend Developer or
            Software Development role to contribute to impactful real-world
            projects while continuously growing as a developer.
          </p>
        </div>
      </section>

      {/* Dynamic Highlights Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 stagger-item" style={{ "--stagger": 1 }}>
        {highlights.map((item, idx) => (
          <div
            key={idx}
            className="ui-card rounded-xl p-3.5 border text-center"
            style={{
              backgroundColor: darkMode ? "rgba(15, 23, 42, 0.55)" : "#f8fafc",
              borderColor: darkMode ? "rgba(30, 41, 59, 0.9)" : "#e2e8f0",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = primaryColor;
              e.currentTarget.style.boxShadow = `0 10px 24px -10px ${primaryColor}55`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = darkMode ? "rgba(30, 41, 59, 0.9)" : "#e2e8f0";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            <div
              className="text-base sm:text-lg font-extrabold tracking-tight"
              style={{ color: primaryColor }}
            >
              {item.value}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
              {item.label}
            </div>
          </div>
        ))}
      </section>

      {/* Core Focus Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 stagger-item" style={{ "--stagger": 2 }}>
        {focusAreas.map(({ title, desc, Icon }, idx) => (
          <div
            key={idx}
            className="ui-card rounded-xl p-4 border flex flex-col gap-2.5 group"
            style={{
              backgroundColor: darkMode ? "rgba(15, 23, 42, 0.5)" : "#ffffff",
              borderColor: darkMode ? "rgba(30, 41, 59, 0.9)" : "#e2e8f0",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = primaryColor;
              e.currentTarget.style.boxShadow = `0 12px 26px -12px ${primaryColor}55`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = darkMode ? "rgba(30, 41, 59, 0.9)" : "#e2e8f0";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            <div
              className="w-9 h-9 rounded-lg border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
              style={{
                color: primaryColor,
                backgroundColor: darkMode ? "rgba(2, 6, 23, 0.6)" : "#f1f5f9",
                borderColor: `${primaryColor}44`,
              }}
            >
              <Icon size={17} />
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {desc}
            </p>
          </div>
        ))}
      </section>

      {/* Philosophy of Programming Section */}
      <section
        className="space-y-3 pt-4 border-t stagger-item"
        style={{
          "--stagger": 3,
          borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
        }}
      >
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
          My philosophy of programming
          <span
            className="inline-block w-8 h-1 rounded-full transition-all duration-500"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 0 10px ${primaryColor}88`,
            }}
          />
        </h2>

        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[14.5px]">
          I have a deep understanding of how JavaScript works. I strongly
          believe that having a solid understanding of core technologies allows
          developers to master any framework efficiently. Experienced in writing
          high-quality, scalable, and maintainable template code for robust
          systems with a strong focus on performance, clean architecture, and
          reusability.
        </p>
      </section>
    </div>
  );
}
