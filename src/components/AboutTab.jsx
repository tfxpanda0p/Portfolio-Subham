import React, { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function AboutTab() {
  const { primaryColor } = useContext(ThemeContext);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* About Me Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          About Me
          <span
            className="inline-block w-8 h-1 rounded transition-all duration-500"
            style={{ backgroundColor: primaryColor }}
          />
        </h2>

        <div className="space-y-3 text-slate-600 leading-relaxed text-[15px]">
          <h3 className="text-lg font-bold text-slate-800">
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

      {/* Philosophy of Programming Section */}
      <section className="space-y-4 pt-4 border-t border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          My philosophy of programming
          <span
            className="inline-block w-8 h-1 rounded transition-all duration-500"
            style={{ backgroundColor: primaryColor }}
          />
        </h2>

        <div className="space-y-3 text-slate-600 leading-relaxed text-[15px]">
          <p>
            I have a deep understanding of how JavaScript works. I strongly
            believe that having a solid understanding of core technologies
            allows developers to master any framework efficiently. Experienced
            in writing high-quality, scalable, and maintainable template code
            for robust systems with a strong focus on performance, clean
            architecture, and reusability.
          </p>
        </div>
      </section>
    </div>
  );
}
