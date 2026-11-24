# Braun — Hospitality & Enterprise Property Management Platform

**Braun** is a full-featured, bilingual (`EN` / `DE`) hospitality management single-page application built with **React 19**, **TypeScript**, **Vite**, **Redux Toolkit**, **Tailwind CSS v4**, and **Microsoft SignalR**.

---

## Knowledge Base & Repository Wiki

All architectural documentation, domain module mappings, API contracts, data models, and chronological change logs are maintained in the in-repository Wiki:

- **[Wiki Home & Master Index (`wiki/README.md`)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md)**
- **[Project Change Log (`wiki/CHANGELOG.md`)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)**
- **[Agent & Developer Rules (`AGENTS.md`)](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md)** *(Mandatory post-change Wiki sync rules)*
- **[How to Update the Wiki (`wiki/guides/how-to-update-wiki.md`)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/guides/how-to-update-wiki.md)**

### Architecture Documentation
- [Architecture Overview](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/overview.md) — Tech stack, repo structure, build & Vercel serverless proxy (`api/[...path].js`)
- [State Management & API Layer](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md) — 84 Redux Toolkit slices & `apiClient.ts` conventions
- [Real-Time SignalR Service](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/realtime-signalr.md) — WebSocket notifications hub & automatic reconnect
- [Routing, i18n & Shared UI](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md) — Bilingual EN/DE routing, layout shells & translation boundaries

### Domain Modules
1. [01 - PMS & Front Office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
2. [02 - Rooms, Rates & Pricing](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md)
3. [03 - Corporate, Groups & Sales](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/03-corporate-groups-sales.md)
4. [04 - Housekeeping (HK)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/04-housekeeping.md)
5. [05 - Maintenance](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/05-maintenance.md)
6. [06 - Laundry](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/06-laundry.md)
7. [07 - Purchasing & Supplier Finance](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/07-purchasing-suppliers.md)
8. [08 - Restaurant & POS](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/08-restaurant-pos.md)
9. [09 - Human Resources (HRM)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/09-hrm.md)
10. [10 - Accounting, Admin, Reports & Auth](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md)

---

## Getting Started

```bash
# Start development server (runs cd app && npm run dev)
npm run dev

# Build production bundle (outputs to app/dist)
npm run build

# Run ESLint checks
npm run lint
```
