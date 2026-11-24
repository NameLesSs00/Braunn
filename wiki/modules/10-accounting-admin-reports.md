# Module 10: Accounting, Admin, Reports & Auth

## 1. Overview & Business Purpose
The **Accounting, Admin, Reports & Auth** module encompasses property ownership and revenue-sharing contracts (Owners & Room Management Contracts), global Admin Financial Settings (financial services and discount definitions), property-wide analytical Reports (KPI Dashboard, Revenue Analytics, Occupancy Forecast, Pace Report, Channel Performance, Cancellation & No-Show analytics), Authentication, and the Multi-System Selection Portal (`/systems`).

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/login`, `/systems`, `/accounting/dashboard`, `/accounting/room-management`, `/accounting/owners` (German: `/buchhaltung/*`), `/reports` (`/berichte`) |
| **Pages** | [LoginPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/auth/LoginPage.tsx), [SystemSelectionPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/SystemSelectionPage.tsx), [ComingSoonPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/components/ComingSoonPage.tsx), [AccountingDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/dashboard/AccountingDashboardPage.tsx), [RoomManagementPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/roomManagement/RoomManagementPage.tsx), [OwnersPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/AccountingPages/owners/OwnersPage.tsx), [ReportsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/reports/ReportsPage.tsx) |
| **Components & Tabs** | `OwnersTable.tsx`, `OwnerModal.tsx`, `RoomManagementTable.tsx`, `RevenueAnalyticsTab.tsx`, `OccupancyForecastTab.tsx`, `PaceReportTab.tsx`, `ChannelPerformanceTab.tsx`, `CancellationTab.tsx`, `ReportCharts.tsx`, `ReportExportOptions.tsx` |
| **Redux Slices** | `authSlice.ts`, `ownersSlice.ts`, `roomManagementContractsSlice.ts`, `financialSettingsSlice.ts`, `reportsSlice.ts` |
| **API Modules** | [AuthAPi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AuthAPi.ts), [ownersApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Accountingshared/ownersApi.ts), [roomManagementContractsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Accountingshared/roomManagementContractsApi.ts), [AdminFinancialSettings.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AdminFinancialSettings.ts), [Reports.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Reports.ts) |
| **Models** | [owner.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Accounting/owner.ts), [roomManagementContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Accounting/roomManagementContract.ts), [FinancialSettings.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/FinancialSettings.ts), [Report.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Report.ts) |

---

## 3. Data Models & Key Interfaces

- **Accounting (`models/Accounting/owner.ts` & `roomManagementContract.ts`)**:
  - `Owner`, `CreateOwnerRequest`, `UpdateOwnerRequest`.
  - `RoomManagementContract`, `CreateRoomManagementContractRequest`, `UpdateRoomManagementContractRequest`.
- **Financial Settings (`models/FinancialSettings.ts`)**:
  - `FinancialService`, `FinancialDiscount`, `CreateDiscountPayload`, `UpdateDiscountPayload`.
- **Reports (`models/Report.ts`)**:
  - `DailyCheckinsData`, `FinancialSummaryData`, `KpiDashboardData`, `RevenueAnalyticsData`, `OccupancyForecastData`, `PaceReportData`, `ChannelPerformanceData`, `CancellationReportData`.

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
- **Reports (`Reports.ts`, basePath: `'pms/reports'`)**:
  - `getDailyCheckinsReport`, `getFinancialSummaryReport`, `getKpiDashboard`, `getRevenueAnalytics`, `getOccupancyForecast`, `getPaceReport`, `getChannelPerformance`, `getCancellationReport`.
