# Braun Repository Wiki & Knowledge Base

Welcome to the central Knowledge Base for the **Braun** Hospitality & Enterprise Property Management System (PMS).

> [!IMPORTANT]
> **Mandatory Sync Rule (`AGENTS.md`)**
> Every code change in this repository **must** be accompanied by an update to [CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md) and the affected module or architecture page below. See [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md) and [How to Update the Wiki](file:///c:/Users/VIP/Desktop/work/Braun/wiki/guides/how-to-update-wiki.md).

---

## Quick Navigation

| Section | Document | Description |
| :--- | :--- | :--- |
| **Change History** | [CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md) | Chronological log of all code changes, API updates, features, and fixes |
| **Agent Rules** | [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md) | Mandatory workflow rules for AI agents and developers working on Braun |
| **Maintenance Guide** | [how-to-update-wiki.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/guides/how-to-update-wiki.md) | Templates and checklist for keeping the Wiki synchronized |
| **Release Workflow** | [release-workflow.md](../docs/release-workflow.md) | Repeatable EN and DE repository release sequence, validation gates, and return-to-English steps |
| **Architecture Decisions** | [ADR-001](file:///c:/Users/VIP/Desktop/work/Braun/wiki/decisions/ADR-001-wiki-and-agent-sync.md) | Architecture Decision Record for In-Repo Wiki & Mandatory Agent Sync |

---

## 1. System Architecture

| Document | Scope |
| :--- | :--- |
| [Architecture Overview](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/overview.md) | Tech stack (React 19, Vite, Redux Toolkit, Tailwind 4), monorepo layout, Vercel serverless proxy (`api/[...path].js`) |
| [State Management & API Layer](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md) | Redux store (`store.ts` with 85 slices), `apiClient.ts` envelope unwrapping, authentication & 401 handling |
| [Real-Time SignalR Service](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/realtime-signalr.md) | `signalr.service.ts` connection lifecycle, hub URLs, automatic reconnect, and preventive maintenance notifications |
| [Routing, i18n & Shared UI](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md) | Bilingual routing (`en` / `de`), layout wrappers, translation boundaries, feature flags, and shared UI primitives |

---

## 2. Functional Domain Modules

The application is organized into **11 core functional domains**, accessible after login via the System Selection Hub (`/systems`):

| # | Module Wiki Page | Primary Routes (`EN` / `DE`) | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| **01** | [PMS & Front Office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md) | `/dashboard`, `/reservations`, `/room-plan`, `/guests`, `/in-house-list`, `/room-allocation`, `/complaints`, `/services-requests` | Reservations (PMS, Local, Optional, OTA drafts), Folios, Check-in/Check-out, Room Plan, Cashier Shifts, Local ARI, Guests, Front Office Complaints & Requests |
| **02** | [Rooms, Rates & Pricing](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md) | `/sales-revenue/room-types`, `/sales-revenue/rate-calendar`, `/sales-revenue/pricing`, `/policies/*` | Room Types, Physical Rooms, Rate Plans, Per-Person & Group Pricing Rules, Packages, Meal Plans, Additional Services, Reservation Policies |
| **03** | [Corporate, Groups & Sales](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/03-corporate-groups-sales.md) | `/sales-revenue/*`, `/sales-and-revenue/*`, `/group-reservations/*` | Corporate Accounts, Corporate Contracts & Package Versions, Corporate Reservations V2, Corporate Cancellation Policies, Group Contracts & Group Reservations |
| **04** | [Housekeeping (HK)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/04-housekeeping.md) | `/HK/*` (`/haushaltsplan/*`), `/housekeeping` | HK Dashboard, Room Status & Reports, Cleaning Tasks & Reception Assignments, Guest Requests, Lost & Found, HK Inventory (Units, Categories, Items, Issues) & HK Purchases |
| **05** | [Maintenance](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/05-maintenance.md) | `/maintenance/*` (`/wartung/*`) | Maintenance Requests & Work Orders, Employee Assignment/Reassignment, Preventive Maintenance Plans, Asset Categories, Equipment/Items, Issues, Purchases & Live Notifications |
| **06** | [Laundry](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/06-laundry.md) | `/laundry/*` (`/waescherei/*`) | Laundry Overview, Room Requests, Laundry Types, Inventory (Units, Categories, Items), Stock Issues/Withdrawals, and Laundry Purchase Requests |
| **07** | [Purchasing & Supplier Finance](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/07-purchasing-suppliers.md) | `/purchase/*` (`/einkauf/*`) | Suppliers, Supplier Purchase Orders, Invoice Payments (Cash/Advance/Mixed), Advances, Installment Plans, Financial Transactions, and Main Inventory Transfers |
| **08** | [Restaurant & POS](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/08-restaurant-pos.md) | `/POS/*` (`/restaurant-kasse/*`) | Cashier POS (Menu, Orders, Table Reservation, Guest Meals), Chef Kitchen View, and Admin POS (Restaurants, Warehouses, Units, Materials & Conversions, Products, Meals, Coupons, Inventory, Material Requests) |
| **09** | [Human Resources (HRM)](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/09-hrm.md) | `/HRM/*` (`/personalwesen/*`) | HR Dashboard, Employees, Departments, Positions, Shifts & Shift Assignments, Attendance, Leave Management & Balances, Salary Increments, Bonuses, Deductions, Terminations & Payroll Processing |
| **10** | [Accounting, Admin & Reports](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md) | `/accounting/*` (`/buchhaltung/*`), `/reports`, `/login`, `/systems` | Property Owners, Room Management Contracts, Financial Settings (Services & Discounts), Analytics Reports (KPI, Revenue, Occupancy Forecast, Pace, Channel, Cancellations), Authentication & System Selection |
| **11** | [Night Audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md) | `/night-audit/*` (`/nachtaudit/*`) | End-of-Day Night Audit Lifecycle (Start/Validate/Complete), Cashier Shift Reconciliation & Closure, Pre-Audit Front Office Exceptions, No-Show Dry-Run & Processing, Corporate Allotment Releases, Daily Trial Balance (`.xlsx` Export) & AR Aging Rollup |

---

## 3. High-Level System Map

```mermaid
flowchart TB
    subgraph Client["React 19 + Vite SPA (app/src)"]
        Router["App.tsx (Bilingual Router EN/DE)"]
        Layouts["Layouts: Dashboard | HK | Maintenance | Laundry | HRM | POS"]
        Pages["Domain Pages (app/src/pages/*)"]
        Slices["Redux Toolkit Store (84 Slices in app/src/features/*)"]
        APIs["API Layer (app/src/shared/apis/* & *shared/api/*)"]
        SignalR["SignalR Client (app/src/services/signalr.service.ts)"]
    end

    subgraph Edge["Vercel Edge / Dev Proxy"]
        Proxy["Serverless Proxy (api/[...path].js)"]
    end

    subgraph Backend["Upstream ASP.NET Core PMS Backend"]
        REST["REST Controllers (https://brun-pms-backend.runasp.net)"]
        Hub["SignalR NotificationHub (/api/hubs/notifications)"]
    end

    Router --> Layouts --> Pages
    Pages --> Slices --> APIs
    APIs -->|"HTTP /api/*"| Proxy -->|"Forward + /api fallback"| REST
    SignalR <-->|"WebSockets (JWT Bearer)"| Hub
```
