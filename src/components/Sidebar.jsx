import React, { useContext, useState, useEffect } from "react";
import { MapPin } from "lucide-react";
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

const LinkedIn = ({ size = 20, ...props }) => (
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
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

const LeetCode = ({ size = 24, ...props }) => (
  <svg
    viewBox="0 0 256 256"
    width={size}
    height={size}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    {/* Left angle (currentColor) */}
    <path
      d="M140 36L70 106C61 115 61 129 70 138L140 208"
      stroke="currentColor"
      strokeWidth="28"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Top stroke */}
    <path
      d="M145 70L186 111"
      stroke="currentColor"
      strokeWidth="28"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Middle bar */}
    <rect x="98" y="114" width="92" height="28" rx="14" fill="currentColor" />

    {/* Bottom stroke */}
    <path
      d="M145 186L186 145"
      stroke="currentColor"
      strokeWidth="28"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Instagram = ({ size = 20, ...props }) => (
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
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const TransitionImage = ({ src, alt, className, style, ...props }) => {
  const [displaySrc, setDisplaySrc] = useState(src);
  const [opacity, setOpacity] = useState(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (src !== displaySrc) {
      setOpacity(0);
      setScale(0.9);
      const timer = setTimeout(() => {
        setDisplaySrc(src);
        setOpacity(1);
        setScale(1);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [src, displaySrc]);

  return (
    <div
      style={{
        opacity: opacity,
        transform: `scale(${scale})`,
        transition:
          "opacity 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 250ms cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={displaySrc}
        alt={alt}
        className={className}
        style={style}
        {...props}
      />
    </div>
  );
};

export default function Sidebar({ setActiveTab }) {
  const {
    type,
    backgroundImage,
    smallLogo,
    primaryColor,
    changeTheme,
    stopThemeChangeTimer,
    startThemeChangeTimer,
    darkMode,
  } = useContext(ThemeContext);

  // Resolve the resume PDF dynamically so it never gets hardcoded
  const resumeFiles = import.meta.glob("../assets/resume/*.pdf", {
    eager: true,
    query: "?url",
    import: "default",
  });
  const resumePath = Object.values(resumeFiles)[0] || "";

  // Typewriter cycling titles
  const titles = [
    "Backend Developer",
    "MERN Stack Developer",
    "PERN Stack Developer",
  ];
  const [typedText, setTypedText] = useState("");
  const [titleIndex, setTitleIndex] = useState(0);

  useEffect(() => {
    let charIndex = 0;
    let isDeleting = false;
    let timer;

    const tick = () => {
      const currentTitle = titles[titleIndex];
      if (!isDeleting) {
        setTypedText(currentTitle.substring(0, charIndex + 1));
        charIndex++;
        if (charIndex === currentTitle.length) {
          timer = setTimeout(() => {
            isDeleting = true;
            tick();
          }, 3000);
          return;
        }
      } else {
        setTypedText(currentTitle.substring(0, charIndex - 1));
        charIndex--;
        if (charIndex === 0) {
          isDeleting = false;
          setTitleIndex((prev) => (prev + 1) % titles.length);
          return;
        }
      }

      const speed = isDeleting ? 40 : 120;
      timer = setTimeout(tick, speed);
    };

    tick();

    return () => clearTimeout(timer);
  }, [titleIndex]);

  // Skill tags matching the UI (exactly one theme per skill, resolving the multi-select bug)
  const skills = [
    { name: "JavaScript", themeKey: "javascript" },
    { name: "Node", themeKey: "node" },
    { name: "TypeScript", themeKey: "typescript" },
    { name: "MongoDB", themeKey: "mongodb" },
    { name: "PostgreSQL", themeKey: "postgresql" },
    { name: "Redis", themeKey: "redis" },
    { name: "Docker", themeKey: "docker" },
    { name: "React", themeKey: "react" },
  ];

  return (
    <div
      className="w-full lg:w-[370px] rounded-2xl shadow-xl overflow-hidden flex flex-col transition-all duration-500"
      style={{
        backgroundColor: "#e8dfd5",
        borderColor: "#c5bbb0",
        borderWidth: "1px",
        borderStyle: "solid",
      }}
    >
      {/* 1. Angled Header Banner */}
      <div
        className="relative h-37 bg-slate-900 flex items-center justify-center overflow-hidden transition-all duration-1000"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)",
        }}
      >
        {/* Banner glowing neon background — smooth hue-rotate cycle */}
        <div
          className="absolute inset-0 opacity-55 animate-aurora"
          style={{
            background: `radial-gradient(ellipse at 25% 55%, #f43f5e 0%, transparent 50%),
                         radial-gradient(ellipse at 75% 45%, #06b6d4 0%, transparent 50%),
                         radial-gradient(ellipse at 50% 20%, #a855f7 0%, transparent 45%)`,
          }}
        />
        {/* Drifting secondary blob for depth */}
        <div
          className="absolute inset-0 opacity-30 animate-blob-drift"
          style={{
            filter: "blur(56px)",
            background: `radial-gradient(ellipse at 50% 80%, #10b981 0%, transparent 55%),
                         radial-gradient(ellipse at 20% 30%, #f59e0b 0%, transparent 50%)`,
          }}
        />

        {/* Large Rotating Technology Logo */}
        <div className="relative w-36 h-36 flex items-center justify-center rounded-full p-2 bg-slate-950/60 border border-slate-800 shadow-[0_0_25px_-5px_rgba(0,0,0,0.8)] z-10 transition-transform duration-500 hover:scale-105">
          <TransitionImage
            src={backgroundImage}
            alt={type}
            className="w-28 h-28 object-contain animate-spin-slow transition-all duration-1000"
            style={{
              filter: `drop-shadow(0 0 8px ${primaryColor})`,
            }}
          />
        </div>
      </div>

      {/* 2. Interactive Technology Avatar */}
      <div className="relative z-20 flex justify-center -mt-8 mb-3 h-14">
        <div
          className="w-14 h-14 rounded-full border-2 flex items-center justify-center p-1 shadow-md hover:scale-110"
          style={{
            borderColor: primaryColor,
            backgroundColor: "#e8dfd5",
            transition:
              "border-color 600ms cubic-bezier(0.4,0,0.2,1), transform 300ms",
          }}
        >
          <TransitionImage
            src={smallLogo}
            alt="tech-badge"
            className="w-10 h-10 object-contain rounded-full"
          />
        </div>
      </div>

      {/* 3. Developer Profile Details */}
      <div className="px-6 flex-grow flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">
          Subham Banerjee
        </h1>

        {/* Typist Title */}
        <div className="h-6 flex items-center mt-1">
          <span
            className="text-sm font-semibold tracking-wide"
            style={{
              color: primaryColor,
              transition: "color 600ms cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            {typedText}
          </span>
          <span
            className="inline-block w-1.5 h-4 ml-0.5 animate-blink"
            style={{
              backgroundColor: primaryColor,
              transition: "background-color 600ms cubic-bezier(0.4,0,0.2,1)",
            }}
          ></span>
        </div>

        {/* Social Icons with Glow Effects */}
        <div className="flex items-center justify-center gap-4 my-4">
          {[
            { Icon: GitHub, link: "https://github.com/tfxpanda0p", size: 24 },
            {
              Icon: LinkedIn,
              link: "https://www.linkedin.com/in/subham-banerjee0p/",
              size: 24,
            },
            {
              Icon: LeetCode,
              link: "https://leetcode.com/u/tfxpanda0p/",
              size: 32,
            },
            {
              Icon: Instagram,
              link: "https://www.instagram.com/_subham0p_/",
              size: 24,
            },
          ].map(({ Icon, link, size }, i) => (
            <a
              key={i}
              href={link}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 p-2.5 rounded-lg border transition-all duration-300 hover:text-slate-800 dark:hover:text-slate-100 hover:-translate-y-1 flex items-center justify-center"
              style={{
                backgroundColor: darkMode ? "#0f172a" : "#dfd7cc",
                borderColor: darkMode ? "#1e293b" : "#c5bbb0",
                "--hover-glow": primaryColor,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = primaryColor;
                e.currentTarget.style.boxShadow = `0 0 12px ${primaryColor}44`;
                e.currentTarget.style.borderColor = primaryColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "";
                e.currentTarget.style.boxShadow = "";
                e.currentTarget.style.borderColor = "";
              }}
            >
              <Icon size={size} />
            </a>
          ))}
        </div>

        {/* Location Badge */}
        <div
          className="flex items-center justify-center rounded-full px-4 py-1.5 shadow-sm text-xs font-medium text-slate-600 mb-5"
          style={{
            backgroundColor: "#dfd7cc",
            borderColor: "#c5bbb0",
            borderWidth: "1px",
            borderStyle: "solid",
          }}
        >
          <span
            className="text-white px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase mr-2 tracking-wider"
            style={{ backgroundColor: primaryColor }}
          >
            Location:
          </span>
          <MapPin size={12} className="inline mr-1 text-slate-400" />
          Kolkata, India
        </div>

        {/* Skills Description & Interactive Grid */}
        <div
          className="w-full pt-5 pb-6"
          style={{
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: "#c5bbb0",
          }}
        >
          <p className="text-xs font-bold text-slate-600 tracking-wide uppercase mb-3">
            Try to Click/Move cursor below on skills
          </p>

          <div className="flex flex-wrap justify-center gap-2">
            {skills.map((skill, idx) => {
              const isSelected = type === skill.themeKey;
              return (
                <button
                  key={idx}
                  onMouseEnter={() => {
                    stopThemeChangeTimer();
                    changeTheme(skill.themeKey);
                  }}
                  onMouseLeave={() => {
                    startThemeChangeTimer();
                  }}
                  onClick={() => {
                    changeTheme(skill.themeKey);
                  }}
                  className="px-3.5 py-1.5 rounded-lg border text-xs font-bold tracking-wide cursor-pointer select-none"
                  style={{
                    borderColor: isSelected ? primaryColor : "#c5bbb0",
                    color: isSelected ? "#ffffff" : "#334155",
                    backgroundColor: isSelected ? primaryColor : "transparent",
                    boxShadow: isSelected
                      ? `0 4px 15px -4px ${primaryColor}`
                      : "none",
                    transform: isSelected ? "scale(1.05)" : "scale(1)",
                    transition:
                      "border-color 600ms cubic-bezier(0.4,0,0.2,1), color 600ms cubic-bezier(0.4,0,0.2,1), background-color 600ms cubic-bezier(0.4,0,0.2,1), box-shadow 600ms cubic-bezier(0.4,0,0.2,1), transform 200ms cubic-bezier(0.4,0,0.2,1)",
                  }}
                >
                  {skill.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Footer CV & Contact Actions */}
      <div
        className="grid grid-cols-2"
        style={{
          borderTopWidth: "1px",
          borderTopStyle: "solid",
          borderTopColor: "#c5bbb0",
        }}
      >
        <a
          href="https://drive.google.com/file/d/1KgynGUdk7buu0WkL68Ky3gRILWLFZDBS/view?usp=drive_link"
          target="_blank"
          rel="noopener noreferrer"
          className="py-4 text-center text-xs font-bold tracking-wider text-slate-600 hover:text-slate-800 transition-colors uppercase flex items-center justify-center"
          style={{
            borderRightWidth: "1px",
            borderRightStyle: "solid",
            borderRightColor: "#c5bbb0",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#dfd7cc")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          Download CV
        </a>
        <button
          onClick={() => setActiveTab("contact")}
          className="py-4 text-center text-xs font-bold tracking-wider text-slate-600 hover:text-slate-800 transition-colors uppercase cursor-pointer flex items-center justify-center"
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#dfd7cc")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          Contact Me
        </button>
      </div>
    </div>
  );
}
