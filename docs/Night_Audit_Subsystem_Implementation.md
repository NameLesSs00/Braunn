# Night Audit Subsystem — Implementation Summary

**Date**: 2026-11-29  
**Target Subsystem**: Standalone **Night Audit** module added to the **Select System** hub (`/systems`)  
**Backend Verified Against**: `https://pms.premiumasp.net` (live API probe conducted prior to implementation)

---

## 1. What Was Built

A complete, standalone **Night Audit** subsystem matching the exact visual architecture of Braun's existing modules (`Laundry`, `Maintenance`, `Housekeeping`, `HRM`, `Purchase`) has been added to `/systems` and wired directly to the verified backend endpoints.

### A. System Selection Hub & Bilingual Routing
- Added the **Night Audit** card to [SystemSelectionPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/SystemSelectionPage.tsx) (`MoonStar` icon, sky-blue accent tone, direct live navigation to `/night-audit/dashboard` without a Coming Soon gate).
- Added German translations in [app/src/pages/systems/locales/de.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/locales/de.ts) for `Night Audit` (plus `Purchase`, `Accounting`, and `Sales & Revenue`).
- Registered full bilingual routes in [app/src/shared/lib/routes.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/lib/routes.ts) and mounted them with automatic cross-language alias redirects in [app/src/App.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/App.tsx):
  - English: `/night-audit/dashboard`, `/night-audit/cashier-reconciliation`, `/night-audit/exceptions`, `/night-audit/no-shows`, `/night-audit/corporate-allotments`, `/night-audit/trial-balance`
  - German: `/nachtaudit/uebersicht`, `/nachtaudit/kassenabstimmung`, `/nachtaudit/ausnahmen`, `/nachtaudit/no-shows`, `/nachtaudit/kontingente`, `/nachtaudit/rohbilanz`

### B. Dedicated Layout Shell & Translation Boundary
- **Layout**: [NightAuditLayout.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditLayout.tsx)
- **Sidebar**: [NightAuditSidebar.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx) — Braun two-tone `44px` `#0B4EA2` icon rail, active `#EEF4FF` indicator pill with pointer arrow, and bottom **`Back to System Selection`** button.
- **Header**: [NightAuditHeader.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditHeader.tsx) — displays the active **Business Date** and **Last Closed Date** pill live from Redux, notification bell, and Night Auditor shift/profile menu.
- **Localization & Formatters**: [NightAuditTranslationBoundary.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/components/NightAuditTranslationBoundary.tsx), [de.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/locales/de.ts), and [nightAuditFormatters.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/utils/nightAuditFormatters.ts) (handles the backend's space-separated UTC timestamps like `"2026-11-24 10:06:42"` safely across all browsers).

### C. 6 Backend-Driven Pages & Modals
1. **Audit Command Center** ([NightAuditDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx), `StartNightAuditModal.tsx`, `CompleteNightAuditModal.tsx`)
   - Loads `GET /business-date/current` and `GET /night-audit/current`.
   - Context-aware lifecycle actions: **Start Night Audit** (`POST /night-audit/start`), **Re-Validate Audit** (`POST /night-audit/{id}/validate`), and **Complete & Roll Business Date** (`POST /night-audit/{id}/complete` with `autoProcessNoShows`, `managerOverride`, `overrideReason`, and explicit rollover confirmation).
   - Displays all 4 financial/occupancy KPI cards, the live 5-step validation pipeline (`ValidateOpenCashierShifts`, `ValidateArrivalsDeparturesBalances`, `RoomAssignments`, `CorporateAllotmentScan`, `AvailabilityConsistency`) with 1-click **"Resolve →"** navigation, and active warnings.
2. **Cashier Shift Reconciliation** ([CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx), `ShiftAuditDrawer.tsx`, `CloseShiftAuditModal.tsx`, `RecordMovementModal.tsx`)
   - Directly solves the backend's hard gate blocking Night Audit completion while any cashier shift remains open.
   - Powered by `GET /reports/cashier-audit`, `GET /cashier/shifts/{shiftId}/summary`, `POST /cashier/shifts/{shiftId}/movements`, and `POST /cashier/shifts/{shiftId}/close` (supporting `varianceReason`). Closing a shift automatically re-validates an active Night Audit.
3. **Pre-Audit Front Office Exceptions** ([PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx))
   - Drill-down tabs for **In-House Balances**, **Due-Out Not Checked Out**, **Pending Arrivals**, and **Unassigned Arrivals** via `/frontoffice/in-house`, `/frontoffice/due-out`, `/frontoffice/arrivals`, and `/frontoffice/unassigned-arrivals`.
4. **No-Show Candidates & Dry-Run Processor** ([NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx), `ProcessNoShowsModal.tsx`)
   - Lists eligible candidates (`GET /no-shows/candidates`), displays monthly management analytics (`GET /reports/management/no-shows`), supports non-destructive **Dry-Run Simulation** (`POST /no-shows/process` with `dryRun: true`), and commits live processing (`dryRun: false` with `forceManualApprovalOverride`, `reason`, `externalReference`).
5. **Corporate Allotment Release** ([CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx))
   - Triggers cut-off allotment release scans (`POST /corporate/night-audit/release-allotments`) and displays filterable historical release audit logs (`GET /corporate/night-audit/release-audits`).
6. **Daily Trial Balance & AR Aging Rollup** ([TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx))
   - Displays balance status (`isBalanced`, `totalDebits`, `totalCredits`, `totalArTransfers`, `netVariance`), Department Charges, Payment Methods, Debit Lines, Credit Lines, Corporate AR Aging buckets (`GET /reports/ar-aging-rollup`), and authenticated one-click **Excel (.xlsx) Export** (`GET /reports/trial-balance/export`).

### D. Models, Explicit APIs & Redux Store
- Created [app/src/models/NightAudit.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/NightAudit.ts); updated [BusinessDate.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/BusinessDate.ts) (`lastClosedBusinessDate: string | null`) and [CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CashierShift.ts).
- Created [app/src/shared/apis/nightAuditApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/nightAuditApi.ts) and extended [app/src/shared/apis/CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CashierShift.ts) using **explicit literal endpoint paths** (zero `basePath` variables) and `unwrapApiResponse<T>`.
- Created [app/src/features/nightAudit/nightAuditSlice.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/features/nightAudit/nightAuditSlice.ts) and registered `nightAudit` in [app/src/store/store.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/store.ts).

---

## 2. Verification & Documentation Sync

- **TypeScript (`tsc --noEmit`)**: **0 errors** across every new and modified Night Audit, CashierShift, BusinessDate, Route, Store, and System Selection file.
- **Production Build (`npm run build`)**: Passed cleanly (`✓ 3985 modules transformed`, `✓ built in 7.63s`).
- **Wiki Knowledge Base Synced**:
  - Created [wiki/modules/11-night-audit.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
  - Updated [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md), [wiki/README.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md), [wiki/architecture/routing-i18n-ui.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md), [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md), and [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md).
