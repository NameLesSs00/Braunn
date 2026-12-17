# Module 10: Accounting, Admin, Reports & Auth

## 1. Overview & Business Purpose
The **Accounting, Admin, Reports & Auth** module encompasses property ownership and revenue-sharing contracts (Owners & Room Management Contracts), global Admin Financial Settings (financial services and discount definitions), property-wide analytical Reports (KPI Dashboard, Revenue Analytics, Daily Revenue/Tax/Payments, Occupancy Forecast, Daily Occupancy/ADR/RevPAR, Reservations Period, Pace Report, Channel Performance, Cancellation & No-Show analytics), Authentication, the Multi-System Selection Portal (`/systems`), and the Treasury & Cash Drawers workspace for hotel safes, vaults, bank accounts, safe drops, and physical drawers.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/login`, `/systems`, `/accounting/dashboard`, `/accounting/room-management`, `/accounting/owners`, `/accounting/treasury` (German: `/buchhaltung/*`, `/buchhaltung/tresor`), `/reports` (`/berichte`) |
| **Pages** | [LoginPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/auth/LoginPage.tsx), [SystemSelectionPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/SystemSelectionPage.tsx), [ComingSoonPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/components/ComingSoonPage.tsx), [AccountingDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/dashboard/AccountingDashboardPage.tsx), [RoomManagementPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/roomManagement/RoomManagementPage.tsx), [OwnersPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/owners/OwnersPage.tsx), [TreasuryManagementPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx), [ReportsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/reports/ReportsPage.tsx) |
| **Components, Tabs & Localization** | `OwnersTable.tsx`, `OwnerModal.tsx`, `RoomManagementTable.tsx`, `ReportCards.tsx`, `ReportTabs.tsx`, `ReportFilters.tsx`, `ReportExportActions.tsx`, `KpiTrendCharts.tsx`, `KpiOverviewSection.tsx`, `KpiArrivalsAndExportSection.tsx`, `RevenueAnalyticsTab.tsx`, `DailyRevenueTab.tsx`, `OccupancyForecastTab.tsx`, `PaceReportTab.tsx`, `ChannelPerformanceTab.tsx`, `CancellationTab.tsx`, `ReservationsPeriodTab.tsx`, `reportAggregations.ts`, `AccountingTranslationBoundary.tsx`, `locales/de.ts` |
| **Redux Slices** | `authSlice.ts`, `ownersSlice.ts`, `roomManagementContractsSlice.ts`, `financialSettingsSlice.ts`, `reportsSlice.ts` (including Reservations Period, Daily Occupancy, and Daily Revenue report state), [treasurySlice.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/features/treasury/treasurySlice.ts) |
| **API Modules** | [AuthAPi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AuthAPi.ts), [ownersApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Accountingshared/ownersApi.ts), [roomManagementContractsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Accountingshared/roomManagementContractsApi.ts), [AdminFinancialSettings.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AdminFinancialSettings.ts), [Reports.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Reports.ts), [treasuryApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/treasuryApi.ts) |
| **Models** | [owner.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Accounting/owner.ts), [roomManagementContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Accounting/roomManagementContract.ts), [FinancialSettings.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/FinancialSettings.ts), [Report.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Report.ts), [Treasury.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Treasury.ts) |

---

## 3. Data Models & Key Interfaces

- **Accounting (`models/Accounting/owner.ts` & `roomManagementContract.ts`)**:
  - `Owner`, `CreateOwnerRequest`, `UpdateOwnerRequest`.
  - `RoomManagementContract`, `CreateRoomManagementContractRequest`, `UpdateRoomManagementContractRequest`.
- **Financial Settings (`models/FinancialSettings.ts`)**:
  - `FinancialService`, `FinancialDiscount`, `CreateDiscountPayload`, `UpdateDiscountPayload`.
- **Reports (`models/Report.ts`)**:
  - `DailyCheckinsData`, `FinancialSummaryData`, `KpiDashboardData`, `RevenueAnalyticsData`, `OccupancyForecastData`, `PaceReportData`, `ChannelPerformanceData`, `CancellationReportData`, `ProductionReportData`, `ProductionReportRow`, `ProductionReportParams`, `ManagementDashboardData`, `DailyRoomNightSummary`, `LosReportData`, `LosDailyPoint`, `ManagementReportParams`.
  - Reservations Period report: `ReservationsPeriodReport`, `ReservationsPeriodSummary`, `ReservationPeriodRow`, `ReservationsPeriodParams`.
  - Daily Occupancy report: `DailyOccupancyReport`, `DailyOccupancySummary`, `DailyOccupancyRow`, `DailyOccupancyReportParams`.
  - Daily Revenue report: `DailyRevenueReport`, `DailyRevenueSummary`, `DailyRevenuePeriodRow`, `DailyRevenueReportParams`.
- **Treasury (`models/Treasury.ts`)**:
  - `TreasuryAccountDto`, `TreasuryTransactionDto`, `TreasuryDailySnapshotDto`, `CashDrawerDto`, and their create, reconciliation, transfer, deposit, withdrawal, and safe-drop request DTOs.

---

## 4. API Endpoints & Service Functions

- **Authentication (`AuthAPi.ts`)**:
  - `authenticate(payload)` (`/authenticate`), `adminLogin(payload)` (`/auth/admin-login`), `rtAuth(payload)` (`/rt/auth`).
- **Owners (`ownersApi.ts`, basePath: `'/owners'`)**:
  - `getOwners`, `getOwnerById`, `createOwner`, `updateOwner`, `deactivateOwner`, `deleteOwner`.
- **Room Management Contracts (`roomManagementContractsApi.ts`, path: `'/api/pms/room-management-contracts'`)**:
  - `getRoomManagementContractById`, `getManagementContractsByRoomId`, `getActiveManagementContractByRoomId`, `createRoomManagementContract`, `updateRoomManagementContract`.
- **Admin Financial Settings (`AdminFinancialSettings.ts`, basePath: `'/admin/financial-settings'`)**:
  - `getFinancialServices`, `createFinancialService`, `getFinancialDiscounts`, `createFinancialDiscount`, `updateFinancialDiscount`, `toggleFinancialDiscount`.
- **Reports (`Reports.ts`)**:
  - `getDailyCheckinsReport` (`pms/reports/daily-checkins`), `getFinancialSummaryReport` (`pms/reports/financial-summary`), `getKpiDashboard` (`reports/kpi-dashboard`), `getRevenueAnalytics` (`reports/revenue-analytics`), `getOccupancyForecast` (`reports/occupancy-forecast`), `getPaceReport` (`reports/pace`), `getChannelPerformance` (`reports/channel-performance`), `getCancellationReport` (`reports/cancellation-no-show`), `getProductionReport` (`reports/production`), `exportProductionReport` (`reports/production/export`), `getManagementDashboard` (`reports/management/dashboard`), `getManagementLos` (`reports/management/los`).
  - `getReservationsPeriodReport` (`reports/reservations/period`) supports the guide's date, status, room, guest, source, paging, and sorting query parameters.
  - `getDailyOccupancyReport` (`reports/occupancy/daily`) supports date/business-date, room type, block type, and paging query parameters; the UI currently applies date, room type, and paging filters.
  - `getDailyRevenueReport` (`reports/revenue/daily`) supports date/business-date, department, room type, payment method, corporate account, reservation number, and paging query parameters.
- **Treasury (`treasuryApi.ts`)**:
  - Accounts: `getTreasuryAccounts`, `getTreasuryAccountById`, `createTreasuryAccount`, `updateTreasuryAccount`, `toggleTreasuryAccountActive`, `reconcileTreasuryAccount`.
  - Operations: `getTreasuryTransactions`, `verifySafeDrop`, `rejectSafeDrop`, `createTreasuryTransfer`, `createTreasuryBankDeposit`, `createTreasuryWithdrawal`, `reverseTreasuryTransaction`, `getTreasuryDailySnapshots`.
  - Cash drawers: `getCashDrawers`, `createCashDrawer`, `toggleCashDrawerActive`.

---

## 5. Recent Changes
- **[2026-12-17] Daily Revenue report**: Added a dedicated Daily Revenue tab for `GET /reports/revenue/daily`, with typed filtering, summary metrics for net/gross revenue, tax, payments and balances, and a paginated revenue-by-period table. Live response shape was verified; German localization is deferred.
- **[2026-12-17] Daily Occupancy report**: Added a typed `GET /reports/occupancy/daily` workflow to the Occupancy & Forecast view. Summary cards and a paginated daily table show inventory, occupied/available rooms, occupancy, room revenue, ADR, and RevPAR. Existing forecast charts remain unchanged. Live response shape was verified; German localization remains deferred.
- **[2026-12-17] Reservations Period report**: Added a typed `GET /reports/reservations/period` service, Redux loading/error/data state, and a Reservations tab in the existing Reports workspace. It uses the shared date, room-type, and source filters and presents summary totals with paginated reservation rows. Initial UI copy remains English; German localization is deferred to the later localization phase.
- **[2026-12-04]**: Added German treasury and accounting follow-up labels for safe drawers, account types, and example terminal names without changing financial values or endpoints.

- **[2026-12-04] Reports and systems localization follow-up**: Added German text for the revenue share label, relative-period wording, and the contracted-module availability message. No report or system behavior changed.
- **[2026-12-04] Accounting dashboard and Treasury localization follow-up**: Added German wording for owner creation, float withdrawal, and Accounting dashboard placeholders/descriptions. Treasury account-type values and sample cash-drawer records remain unchanged.
- **[2026-12-04] Reports and Accounting administration localization**: Expanded the Accounting German dictionary for report loading/empty states, revenue and occupancy insights, owner and room administration, and Treasury validation feedback. Terms such as `Tresor`, `Kassenschublade`, `Buchsaldo`, and `Buchungsstand` remain consistent across financial workflows; no business behavior changed.
- **[2026-12-04] German Accounting localization**: Added the `accounting` i18next namespace, professional German terminology for Treasury & Cash Drawers, and `AccountingTranslationBoundary` around `AccountingLayout`. The translation boundary localizes rendered text and supported attributes only; it does not change Accounting workflows or API behavior.
- **[2026-12-01] Report date range fix (`ReportsPage.tsx`, `ReportFilters.tsx`)**: Fixed same-day default collision on the 1st of the month (`2026-12-01`..`2026-12-01`) by setting forecast/pace tabs (`occupancy`, `pace`) to `today..+30 days`, historical tabs to trailing 30 days on day 1 (or MTD afterwards), and enforcing `min`/`max` ordering with `allowClear={false}` on `AppDatePicker`.
- **[2026-12-01] Reports visual restoration (live backend endpoints)**: Restored charts and tables in `KPI Dashboard`, `Revenue Analytics`, `Occupancy & Forecast`, and `Pace Report` using real backend endpoints (`reports/management/dashboard`, `reports/management/los`, `pms/reports/daily-checkins`, `reports/channel-performance`, `reports/production`, `rooms`, and `weeklyPace`).
- **[2026-12-01] Reports cleanup (backend-only UI)**: Removed all `dummyData.ts` widgets (`ReportCharts`, `ReportStatuses`, `recentReservations`, dummy revenue trend / rate plan / market segment, dummy ALOS / LOS / booking window, dummy pace charts) and standardized `ReportExportActions` to show a backend-pending info message for unbacked Excel/PDF exports.
- **[2026-11-30] Treasury workspace visual refresh**: Updated `TreasuryManagementPage.tsx` with a branded system header, operational summary cards, high-contrast colored tabs, and consistently colored action buttons. Blue indicates primary navigation and transfers, green confirms safe-drop and enable actions, amber marks reversible/attention actions, and red identifies disable/reject actions.
