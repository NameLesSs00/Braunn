# Architecture Overview

This document describes the high-level architecture, technology stack, directory organization, build configuration, and API proxy layer of the **Braun** project.

---

## 1. Technology Stack

| Layer | Technology | Version / Notes |
| :--- | :--- | :--- |
| **UI Framework** | React + TypeScript | React `19.2.x`, TypeScript `5.9.x` |
| **Build Tool** | Vite | Vite `8.x` (root) / `5.x` (`app/`), `@originjs/vite-plugin-federation` |
| **State Management** | Redux Toolkit + React-Redux | `@reduxjs/toolkit ^2.9.0`, `react-redux ^9.2.0` (84 slices) |
| **Routing** | React Router DOM | `react-router-dom ^7.13.1` with bilingual route aliases (`en` / `de`) |
| **Styling** | Tailwind CSS v4 | `@tailwindcss/postcss ^4.2.1`, `@tailwindcss/cli ^4.2.1` |
| **Real-Time** | Microsoft SignalR | `@microsoft/signalr ^10.0.0` |
| **Internationalization** | i18next + Custom Translation Boundary | `i18next ^26.3.6`, `react-i18next ^17.0.11`, `i18n-iso-countries`, DOM translation boundaries |
| **Charts & Visualization** | Recharts + Motion | `recharts ^3.8.0`, `motion ^12.38.0` |
| **PDF & Export** | jsPDF + AutoTable | `jspdf ^4.2.1`, `jspdf-autotable ^5.0.7` |
| **Icons & Feedback** | Lucide React, React Icons, Sonner | `lucide-react`, `react-icons`, `sonner` toast notifications |
| **Deployment** | Vercel | Static SPA output (`app/dist`) + Serverless API Proxy (`api/[...path].js`) |

---

## 1.1 Production Build and API Proxy

- The Vite production build separates framework, Recharts, PDF/export, and SignalR dependencies into named vendor chunks.
- [api/[...path].js](../../api/[...path].js) forwards same-origin `/api/*` traffic to the upstream PMS backend.
- Optional `ALLOWED_ORIGIN` configuration restricts browser cross-origin access; cross-origin requests are rejected when the configured origin does not match.
- Proxy failures return a generic `502` response and do not expose the upstream target or internal error detail.

---

## 2. Repository Directory Structure

```text
Braun/
├── AGENTS.md                   # Mandatory rules for AI agents & developers (Wiki sync rule)
├── .gitignore                  # Excludes local environment files such as .env
├── README.md                   # Repository landing page
├── package.json                # Root workspace wrapper scripts (delegates to cd app && npm ...)
├── vercel.json                 # Vercel deployment & /api/* rewrite configuration
├── api/
│   └── [...path].js            # Vercel serverless catch-all proxy to upstream ASP.NET backend
├── prompts/                    # Domain specification & API reference prompts (Purchasing, Laundry, Maintenance)
├── wiki/                       # Project Knowledge Base & Change Log
└── app/                        # Main Frontend SPA Package
    ├── package.json            # App dependencies & scripts (dev, build, lint, audit:translations)
    ├── scripts/                # Utility scripts (e.g., audit-translations.mjs)
    └── src/
        ├── App.tsx             # Root router & layout mounting
        ├── main.tsx            # React DOM bootstrap, Redux Provider, i18n init
        ├── i18n.ts             # i18next configuration & locale dictionaries
        ├── assets/             # Static images, SVGs, and media
        ├── components/         # Reusable cross-page components
        ├── config/             # appConfig.ts (APP_LANGUAGE) & features.ts (feature flags)
        ├── context/            # React contexts
        ├── features/           # Redux Toolkit slices & async thunks (grouped by domain)
        ├── hooks/              # Custom React hooks
        ├── models/             # TypeScript interfaces, DTOs, and domain models
        ├── pages/              # Route page components, domain modals, popups, and local tabs
        ├── services/           # Singleton services (signalr.service.ts)
        ├── shared/             # API clients, domain shared modules (*shared), Enums, UI primitives, utils
        ├── store/              # Redux store configuration (store.ts) and typed hooks (hooks.ts)
        └── widgets/            # Layout shells (DashboardLayout, HousekeepingLayout, HRMLayout, etc.)
```

---

## 3. Build & Deployment Pipeline

### Root vs. App Scripts
The root [package.json](file:///c:/Users/VIP/Desktop/work/Braun/package.json) proxies standard npm lifecycle commands into `app/`:
- `npm run dev` / `npm start` → `cd app && npm run dev` (starts Vite dev server)
- `npm run build` → `cd app && npm run build` (runs `npx vite build`, outputs to `app/dist`)
- `npm run lint` → `cd app && npm run lint` (runs ESLint across `app/`)
- `npm run audit:translations` (inside `app/`) → runs `node scripts/audit-translations.mjs`

### Vercel Serverless API Proxy (`api/[...path].js`)
In production on Vercel, the browser runs over HTTPS while communicating with `/api/*`.
- [vercel.json](file:///c:/Users/VIP/Desktop/work/Braun/vercel.json) routes `/api/(.*)` to `/api/[...path].js?path=$1` and falls back all SPA routes to `/index.html`.
- [api/[...path].js](file:///c:/Users/VIP/Desktop/work/Braun/api/%5B...path%5D.js) forwards requests to `BACKEND_BASE_URL` (defaults to `https://brun-pms-backend.runasp.net`).
- **Automatic `/api` Prefix Retry**: Because some backend ASP.NET controllers are mounted under `/api/<controller>` while others are mounted at root `/<controller>`, `getCandidatePaths(path)` in `api/[...path].js` first attempts the stripped path (`<cleanPath>`) and, if the upstream returns `404`, automatically retries once with `api/<cleanPath>`.
- Adds `X-Proxy-Target` response header and permissive CORS headers (`Access-Control-Allow-Origin: *`).
