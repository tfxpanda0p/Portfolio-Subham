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

        <div className="space-y-4 text-slate-600 leading-relaxed text-[15px]">
          <h3 className="text-lg font-bold text-slate-800">
            Hi, I am Subham Banerjee
          </h3>

          <p>
            Backend Developer specializing in MERN and PERN stack development
            with hands-on experience in building scalable, secure, and
            high-performance backend systems. Skilled in developing REST APIs
            and GraphQL services using Node.js, Express.js, TypeScript, MongoDB,
            and PostgreSQL.
          </p>

          <p>
            Experienced in implementing Redis for caching and performance
            optimization, along with Docker for containerization and streamlined
            deployment workflows. Proficient in modern web technologies
            including JavaScript, React.js, Tailwind CSS, MySQL, MongoDB, and
            PostgreSQL, with strong knowledge of Git, GitHub, Postman, and VS
            Code.
          </p>

          <p>
            Self-taught, self-driven, and passionate about backend engineering,
            system design, and building production-grade applications. Dedicated
            to writing clean, maintainable code and continuously learning modern
            technologies to create efficient and impactful software solutions.
            Currently seeking an entry-level Backend Developer or Software
            Development role where I can contribute, grow, and work on
            challenging real-world projects.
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

        <div className="space-y-4 text-slate-600 leading-relaxed text-[15px]">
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
