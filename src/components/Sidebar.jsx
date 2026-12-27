import React, { useContext, useState, useEffect } from "react";
import { MapPin, Eye, Heart } from "lucide-react";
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

// Module-scoped promise to cache the first fetch across remounts (React StrictMode double-mount safe)
let liveStatsPromise = null;

const STATS_NAMESPACE = "subham_banerjee_portfolio_2026";
const COUNTER_V2_WORKSPACE = import.meta.env.VITE_COUNTERAPI_WORKSPACE;
const COUNTER_V2_KEY = import.meta.env.VITE_COUNTERAPI_KEY;
const ABACUS_BASE = `https://abacus.jasoncameron.dev`;

const readLocalStats = () => {
  const savedViews = parseInt(localStorage.getItem("live_views") || "0", 10);
  const savedLikes = parseInt(localStorage.getItem("live_likes") || "0", 10);
  return {
    views: Number.isFinite(savedViews) && savedViews >= 0 ? savedViews : 0,
    likes: Number.isFinite(savedLikes) && savedLikes >= 0 ? savedLikes : 0,
  };
};

const fetchCounterV2 = async (name, action = "") => {
  const url = action
    ? `https://api.counterapi.dev/v2/${COUNTER_V2_WORKSPACE}/${name}/${action}`
    : `https://api.counterapi.dev/v2/${COUNTER_V2_WORKSPACE}/${name}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${COUNTER_V2_KEY}` },
  });
  if (!res.ok) throw new Error(`CounterAPI v2 error: ${res.status}`);
  const json = await res.json();
  return json?.data?.up_count ?? json?.count ?? 0;
};

const fetchAbacus = async (name, action = "get") => {
  const url =
    action === "up"
      ? `${ABACUS_BASE}/hit/${STATS_NAMESPACE}/${name}`
      : action === "down"
        ? `${ABACUS_BASE}/update/${STATS_NAMESPACE}/${name}?amount=-1`
        : `${ABACUS_BASE}/get/${STATS_NAMESPACE}/${name}`;
  const res = await fetch(url);
  if (res.status === 404 && action === "get") return 0;
  if (!res.ok) throw new Error(`Abacus error: ${res.status}`);
  const json = await res.json();
  return typeof json?.value === "number" ? json.value : 0;
};

const callStatsEndpoint = async (name, action = "get") => {
  if (COUNTER_V2_WORKSPACE && COUNTER_V2_KEY) {
    return fetchCounterV2(name, action === "get" ? "" : action);
  }
  return fetchAbacus(name, action);
};

const getGlobalStats = () => {
  if (liveStatsPromise) return liveStatsPromise;

  liveStatsPromise = (async () => {
    const local = readLocalStats();
    const alreadyViewed = sessionStorage.getItem("live_viewed") === "true";

    try {
      const globalViews = await callStatsEndpoint("views", alreadyViewed ? "get" : "up");
      if (!alreadyViewed) sessionStorage.setItem("live_viewed", "true");
      const globalLikes = await callStatsEndpoint("likes", "get");
      return {
        views: Math.max(globalViews, local.views, 1),
        likes: Math.max(globalLikes, 0),
      };
    } catch {
      let currentViews = local.views;
      if (!alreadyViewed) {
        currentViews += 1;
        localStorage.setItem("live_views", currentViews.toString());
        sessionStorage.setItem("live_viewed", "true");
      }
      return { views: Math.max(currentViews, 1), likes: local.likes };
    }
  })();

  return liveStatsPromise;
};

export default function Sidebar({ setActiveTab, onOpenDownloadCv, onOpenRequestCv }) {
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

  const [views, setViews] = useState(() => {
    const saved = localStorage.getItem("live_views");
    return saved ? parseInt(saved, 10) : 0;
  });
  
  const [likes, setLikes] = useState(() => {
    const saved = localStorage.getItem("live_likes");
    return saved ? parseInt(saved, 10) : 0;
  });

  const [hasLiked, setHasLiked] = useState(false);

  useEffect(() => {
    const fetchGlobalStats = async () => {
      const stats = await getGlobalStats();
      
      const userHasLiked = localStorage.getItem("live_has_liked") === "true";
      setHasLiked(userHasLiked);

      // If this specific user has already liked it locally, make sure counts reflect at least 1 like
      const displayLikes = userHasLiked ? Math.max(stats.likes, 1) : stats.likes;
      
      setViews(stats.views);
      setLikes(displayLikes);
      
      localStorage.setItem("live_views", stats.views.toString());
      localStorage.setItem("live_likes", displayLikes.toString());
    };

    fetchGlobalStats();
  }, []);

  const handleLikeClick = () => {
    if (hasLiked) {
      const newLikes = Math.max(0, likes - 1);
      setLikes(newLikes);
      setHasLiked(false);
      localStorage.setItem("live_likes", newLikes.toString());
      localStorage.setItem("live_has_liked", "false");

      callStatsEndpoint("likes", "down").catch(() => {});
    } else {
      const newLikes = likes + 1;
      setLikes(newLikes);
      setHasLiked(true);
      localStorage.setItem("live_likes", newLikes.toString());
      localStorage.setItem("live_has_liked", "true");

      callStatsEndpoint("likes", "up").catch(() => {});
    }
  };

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
      className="w-full h-full rounded-2xl shadow-lg border overflow-hidden flex flex-col justify-between transition-colors duration-150"
      style={{
        backgroundColor: darkMode ? "rgba(15, 23, 42, 0.55)" : "#ffffff",
        borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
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

        {/* Large Technology Logo */}
        <div className="relative w-36 h-36 flex items-center justify-center rounded-full p-3 bg-slate-950/60 border border-slate-800 shadow-[0_0_25px_-5px_rgba(0,0,0,0.8)] z-10 transition-transform duration-500 hover:scale-105">
          <TransitionImage
            src={backgroundImage}
            alt={type}
            className="w-28 h-24 object-contain rounded-xl animate-float-soft transition-all duration-1000"
            style={{
              filter: type === 'postgresql'
                ? `drop-shadow(0 0 16px ${primaryColor}) drop-shadow(0 0 8px #5c93c4)`
                : `drop-shadow(0 0 12px ${primaryColor}) drop-shadow(0 0 4px ${primaryColor})`,
            }}
          />
        </div>
      </div>

      {/* 2. Interactive Technology Avatar */}
      <div className="relative z-20 flex justify-center -mt-9 mb-3 h-16">
        <div
          className="w-16 h-16 rounded-full border-2 flex items-center justify-center p-1 shadow-md hover:scale-110"
          style={{
            borderColor: primaryColor,
            backgroundColor: "#ffffff",
            transition:
              "border-color 600ms cubic-bezier(0.4,0,0.2,1), transform 300ms",
          }}
        >
          <TransitionImage
            src={smallLogo}
            alt="tech-badge"
            className="w-12 h-12 object-contain rounded-full"
          />
        </div>
      </div>

      {/* 3. Developer Profile Details */}
      <div className="px-6 flex-grow flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight">
          Subham Banerjee
        </h1>

        {/* Live Status Pill */}
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide mt-1.5 border"
          style={{
            backgroundColor: darkMode ? "rgba(16, 185, 129, 0.12)" : "rgba(16, 185, 129, 0.1)",
            borderColor: darkMode ? "rgba(16, 185, 129, 0.35)" : "rgba(16, 185, 129, 0.3)",
            color: darkMode ? "#34d399" : "#059669",
          }}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Open to Work
        </div>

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
              size: 24,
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
              rel="noopener noreferrer"
              className="text-slate-400 p-2.5 rounded-lg border transition-all duration-200 hover:-translate-y-1 flex items-center justify-center"
              style={{
                backgroundColor: darkMode ? "#0f172a" : "#f1f5f9",
                borderColor: darkMode ? "#1e293b" : "#e2e8f0",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = primaryColor;
                e.currentTarget.style.boxShadow = `0 0 12px ${primaryColor}44`;
                e.currentTarget.style.borderColor = primaryColor;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.borderColor = darkMode ? "#1e293b" : "#e2e8f0";
              }}
            >
              <Icon size={size} />
            </a>
          ))}
        </div>

        {/* Location Badge */}
        <div
          className="flex items-center justify-center rounded-full px-4 py-1.5 shadow-sm text-xs font-medium text-slate-600 mb-4 transition-colors duration-150"
          style={{
            backgroundColor: darkMode ? "rgba(2, 6, 23, 0.5)" : "#f1f5f9",
            borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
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

        {/* Stats Widget (Views & Likes) */}
        <div 
          className="flex items-center justify-center gap-5 mb-5 px-5 py-2 rounded-xl shadow-inner select-none transition-colors duration-150"
          style={{
            backgroundColor: darkMode ? "rgba(2, 6, 23, 0.3)" : "#f8fafc",
            borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
            borderWidth: "1px",
            borderStyle: "solid"
          }}
        >
          <div className="flex items-center gap-1.5">
            <Eye size={13} className="text-slate-400 dark:text-slate-500" />
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {views} Views
            </span>
          </div>
          <div className="w-[1px] h-3.5 bg-slate-300 dark:bg-slate-800" />
          <button 
            onClick={handleLikeClick}
            className="flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all duration-300 select-none cursor-pointer group outline-none"
          >
            <Heart 
              size={13} 
              className="transition-all duration-300"
              style={{
                color: hasLiked ? "#ef4444" : "#94a3b8",
                fill: hasLiked ? "#ef4444" : "transparent"
              }}
            />
            <span 
              className="text-xs font-bold transition-all duration-300"
              style={{ color: hasLiked ? (darkMode ? "#f8fafc" : "#1e293b") : (darkMode ? "#64748b" : "#475569") }}
            >
              {likes} Likes
            </span>
          </button>
        </div>

        {/* Skills Description & Interactive Grid */}
        <div
          className="w-full pt-5 pb-6 transition-colors duration-150"
          style={{
            borderTopWidth: "1px",
            borderTopStyle: "solid",
            borderTopColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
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
                    borderColor: isSelected ? primaryColor : (darkMode ? "rgba(30, 41, 59, 0.8)" : "#cbd5e1"),
                    color: isSelected ? "#ffffff" : (darkMode ? "#cbd5e1" : "#334155"),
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
        className="grid grid-cols-3 transition-colors duration-150"
        style={{
          borderTopWidth: "1px",
          borderTopStyle: "solid",
          borderTopColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
        }}
      >
        <button
          type="button"
          onClick={onOpenDownloadCv}
          title="Download CV (Contact number required)"
          className="group relative h-12 px-1 text-center text-[10px] sm:text-[11px] font-bold tracking-wider text-slate-600 hover:text-slate-800 transition-colors uppercase flex items-center justify-center leading-tight cursor-pointer overflow-hidden"
          style={{
            borderRightWidth: "1px",
            borderRightStyle: "solid",
            borderRightColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = darkMode ? "rgba(30, 41, 59, 0.4)" : "#f1f5f9")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          <span className="transition-transform duration-200 group-hover:-translate-y-1.5">
            Download CV
          </span>
          <span className="absolute bottom-1 left-0 right-0 text-[8px] font-semibold tracking-normal normal-case opacity-0 translate-y-1 group-hover:opacity-75 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
            via Contact
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenRequestCv}
          title="Request CV via Mail (Email required)"
          className="group relative h-12 px-1 text-center text-[10px] sm:text-[11px] font-bold tracking-wider text-slate-600 hover:text-slate-800 transition-colors uppercase flex items-center justify-center leading-tight cursor-pointer overflow-hidden"
          style={{
            borderRightWidth: "1px",
            borderRightStyle: "solid",
            borderRightColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = darkMode ? "rgba(30, 41, 59, 0.4)" : "#f1f5f9")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          <span className="transition-transform duration-200 group-hover:-translate-y-1.5">
            Request CV
          </span>
          <span className="absolute bottom-1 left-0 right-0 text-[8px] font-semibold tracking-normal normal-case opacity-0 translate-y-1 group-hover:opacity-75 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
            via Email
          </span>
        </button>
        <button
          onClick={() => setActiveTab("contact")}
          className="h-12 px-1 text-center text-[10px] sm:text-[11px] font-bold tracking-wider text-slate-600 hover:text-slate-800 transition-colors uppercase cursor-pointer flex items-center justify-center"
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = darkMode ? "rgba(30, 41, 59, 0.4)" : "#f1f5f9")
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
