# 🌟 Subham Banerjee | Interactive Full-Stack Developer Portfolio

A premium, highly interactive, and visually stunning developer portfolio built to showcase modern software engineering capabilities. The project features a glassmorphic design system, a dynamic technology-themed layout engine, custom micro-animations, and live document integration.

---

## 🚀 Live Demo & Key Highlights

- **Dynamic Theme Engine:** Adapts instantly based on user interaction or automatic interval cycling.
- **High-Fidelity Visuals:** Dark mode optimized glassmorphic card container with seamless neon gradient transitions.
- **Live Resume Integration:** Fully embeddable online CV powered by Google Drive for real-time document viewing.

---

## 🛠️ Technology Stack & Dependencies

The project is built using modern front-end technologies optimized for performance, clean architecture, and fluid user experiences:

### Core Frameworks & Libraries
*   **React 19:** Functional components, hooks, and Context API for streamlined state management.
*   **Vite 8:** Lightning-fast HMR (Hot Module Replacement) and optimized tree-shaken production builds.
*   **RxJS 7:** Powers the reactive interval timers and seamless stream switching for theme-changing events.
*   **Lucide React:** High-quality, modern SVG icon set with customized properties.

### Styling & Aesthetics
*   **Tailwind CSS 4 & PostCSS:** Standard utility-first classes combined with custom glassmorphism effects.
*   **Custom CSS Properties (Variables):** Smooth linear interpolations for transitions between various tech-stack color themes.

---

## 🎨 Theme Configuration & Customization

The interactive theme engine is managed via `ThemeContext.jsx` and configures unique color schemes for each of the primary skills:

| Tech Stack | Primary Color | Gradient Theme | Associated Assets |
| :--- | :--- | :--- | :--- |
| **JavaScript** | `#F7E018` | Gold to Slate Dark | `js.png`, `js` (small-logo) |
| **Node.js** | `#80BD01` | Lime to Slate Dark | `node.png`, `nodejs` (small-logo) |
| **TypeScript** | `#3178C6` | Azure to Dark Navy | `typescript.png`, `typescript` (small-logo) |
| **MongoDB** | `#00ED64` | Emerald to Pitch Black | `mongodb.jpg`, `mongodb` (small-logo) |
| **PostgreSQL** | `#336791` | Indigo to Ocean Navy | `postgresql.jpg`, `postgres` (small-logo) |
| **Redis** | `#DC382D` | Crimson to Charcoal | `redis.png`, `redis` (small-logo) |
| **Docker** | `#0DB7ED` | Cyan to Deep Slate | `Docker.jpg`, `docker` (small-logo) |
| **React** | `#61dafb` | Neon Cyan to Onyx | `React.jpg`, `react` (small-logo) |

---

## 📂 Project Directory Structure

```filepath
Subham/
├── dist/                      # Fully optimized production-ready bundle
│   ├── assets/                # Minified, hashed, and tree-shaken CSS, JS, and image assets
│   └── index.html             # Entry HTML document pointing to build assets
├── public/                    # Static assets copied directly to build output (kept 100% clean)
├── src/                       # Application source folder
│   ├── assets/                # Project graphics, logos, and PDFs
│   │   └── small-logo/        # Clean vector technology icons
│   ├── components/            # Reusable UI component files
│   │   ├── AboutTab.jsx       # Personal overview and bio layout
│   │   ├── Background.jsx     # Ambient background gradients
│   │   ├── ResumeTab.jsx      # Interactive work timeline and Google Drive CV previewer
│   │   ├── Sidebar.jsx        # Glassmorphic developer panel (Typewriter, Skills Grid, Social Links)
│   │   └── WorksTab.jsx       # Showcased projects and portfolio cards
│   ├── context/               # Global state contexts
│   │   └── ThemeContext.jsx   # Reactive RxJS-based theme switcher
│   ├── App.jsx                # Layout wrapper and entry configuration
│   ├── main.jsx               # React DOM bootstrap file
│   └── index.css              # Styling sheet and tailwind directives
├── package.json               # Package scripts, development and production dependencies
├── tailwind.config.js         # Configuration settings for Tailwind CSS styles
└── vite.config.js             # Compilation configuration and react plugin entry
```

---

## ⚙️ How to Run & Build

To set up the portfolio locally, execute the following commands in your terminal:

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server (Hot Reloading)
```bash
npm run dev
```

### 3. Compile Production Build
Compiles, minifies, hashes, and compiles the source code into the `dist/` directory:
```bash
npm run build
```

### 4. Locally Preview Production Build
```bash
npm run preview
```

---

## 🧹 Optimization & Repository Cleanup

This repository has been fully audited and optimized prior to hosting/deployment:
*   **Asset Tree-Shaking:** Any unused placeholder images, graphics, and duplicate vector SVGs have been safely removed to reduce clone and load times.
*   **Hashed Cash-Busting:** Every asset in `dist/assets` is automatically compiled with a unique content-hash to prevent browser caching issues during hot updates.
