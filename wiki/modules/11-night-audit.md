# Module 11: Night Audit Subsystem

## 1. Overview & Business Purpose
The **Night Audit** subsystem is a standalone operational module launched from the **Select System** hub (`/systems`). It orchestrates the hotel's end-of-day financial and operational rollover against the ASP.NET Core PMS backend: starting/validating/completing the daily Night Audit, reconciling and closing open cashier shifts (required hard gate before audit completion), reviewing cashier reports, resolving front office pre-audit exceptions (overdue departures, unsettled in-house balances, pending & unassigned arrivals), simulating and processing No-Shows, releasing expired corporate allotments, and reviewing/exporting the Daily Trial Balance (`.xlsx`) and Property AR Aging Rollup.

German localization uses the term **Tagesabschluss** for Night Audit and provides de-DE status, checklist, reconciliation, and No-Show copy without translating IDs, API values, or audit codes.

### Additional Report Contracts
- `nightAuditApi.ts` now includes typed JSON and Excel/PDF helpers for business-date revenue, daily summary, exceptions, history, payment reconciliation, room charges, tax summary, unposted charges, unsettled folios, and closing exports.
- Generic Night Audit report metadata is rendered as text so unknown response values cannot be passed directly as React children.
- Existing Cashier Daily and Closing Summary UI remains unchanged.
- Live JSON routes now returned HTTP 200 with the valid test credential; representative Excel/PDF downloads returned valid ZIP/PDF files.
- Guest invoice and corporate mutation coverage remains separate from this report family.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes (EN / DE)** | `/night-audit/dashboard` (`/nachtaudit/uebersicht`), `/night-audit/reports` (`/nachtaudit/berichte`), `/night-audit/cashier-reconciliation` (`/nachtaudit/kassenabstimmung`), `/night-audit/exceptions` (`/nachtaudit/ausnahmen`), `/night-audit/no-shows` (`/nachtaudit/no-shows`), `/night-audit/corporate-allotments` (`/nachtaudit/kontingente`), `/night-audit/trial-balance` (`/nachtaudit/rohbilanz`) |
| **Layout & Shell** | [NightAuditLayout.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditLayout.tsx), [NightAuditSidebar.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx), [NightAuditHeader.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditHeader.tsx) |
| **Pages** | [NightAuditDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx), [NightAuditReportsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/reports/NightAuditReportsPage.tsx), [NightAuditClosingReportTab.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/reports/NightAuditClosingReportTab.tsx), [CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx), [PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx), [NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx), [CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx), [TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx) |
| **Modals & Drawers** | `StartNightAuditModal.tsx`, `CompleteNightAuditModal.tsx`, `ShiftAuditDrawer.tsx`, `CloseShiftAuditModal.tsx`, `RecordMovementModal.tsx`, `ProcessNoShowsModal.tsx` |
| **Localization & Utils** | [NightAuditTranslationBoundary.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/components/NightAuditTranslationBoundary.tsx), [NightAuditDatePicker.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/components/NightAuditDatePicker.tsx), [de.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/locales/de.ts), [nightAuditFormatters.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/utils/nightAuditFormatters.ts) |
| **Redux Slice** | [nightAuditSlice.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/features/nightAudit/nightAuditSlice.ts) (`nightAudit` in `store.ts`) |
| **API Modules** | [nightAuditApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/nightAuditApi.ts), [CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CashierShift.ts) |
| **Models** | [NightAudit.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/NightAudit.ts), [CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CashierShift.ts), [BusinessDate.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/BusinessDate.ts) |

**Localization**: `pages/nightAudit/locales/de.ts` is registered as the `nightAudit` i18next namespace and provides the German terminology used by `NightAuditTranslationBoundary`, including the current dashboard, audit-history, cashier-reconciliation, and completion-flow messages.

**2026-12-04 follow-up**: Expanded the dictionary for shift cash reconciliation, No-Show eligibility and processing, corporate allotment release, pre-audit exceptions, completion overrides, and daily trial-balance / AR-aging reports. The operational terms retain the established `Tagesabschluss`, `Geschäftstag`, and `Kassenschublade` terminology.

**2026-12-04 checklist follow-up**: Added German guidance for backend validation, cashier and AR-aging status, readiness checks, corporate allotment release, and business-date rollover. Audit references and backend meanings remain unchanged.

---

## 3. Data Models & Key Interfaces

- **Core Night Audit (`models/NightAudit.ts`)**:
  - `NightAuditStatus` (`'Started' | 'Validated' | 'Completed' | 'Failed'`), `NightAuditStepStatus` (`'Pending' | 'Passed' | 'Warning' | 'Blocked' | 'Completed' | 'Failed'`).
  - `NightAuditSummary`, `NightAuditStep`, `StartNightAuditRequest`, `CompleteNightAuditRequest`.
- **No-Shows & Corporate Allotments (`models/NightAudit.ts`)**:
  - `NoShowCandidate`, `ProcessNoShowRequest`, `ProcessNoShowResponse`, `NoShowAnalytics`.
  - `AllotmentReleaseItem`, `AllotmentReleaseResult`, `AllotmentReleaseAudit`.
- **Financial & Cashier Reconciliation (`models/NightAudit.ts` & `models/CashierShift.ts`)**:
  - `PropertyCashierAuditReport`, `CashierAuditShiftDetail`, `CashierShiftSummary`, `CashierShiftMovement`, `CashierMovementType`, `RecordCashierMovementPayload`, `CloseShiftPayload` (with `varianceReason`).
  - `CashierDailyReportResponse`, `CashierDailyReportSummary`, `CashierDailyReportShift`, `CashierDailyEmployeeCollection`, and `CashierDailyReportQuery` for the paginated guide report; transaction row details remain unrendered until their response schema is verified.
  - `NightAuditClosingReportResponse`, `NightAuditClosingAuditRun`, and `NightAuditClosingReportQuery` for the paginated closing summary; unverified `details` rows are excluded from Redux.
  - `DailyTrialBalanceReport` (`debitLines`, `creditLines`, `arTransferLines`, `departmentCharges`, `paymentMethods`), `PropertyArAgingRollup`.
  - `FrontOfficeStayItem` (`FrontOfficeStayDto` for pre-audit exception views).
- **Business Date (`models/BusinessDate.ts`)**:
  - `BusinessDate` with nullable `lastClosedBusinessDate: string | null`.

---

## 4. API Endpoints & Service Functions

All paths are written as explicit string literals (no `basePath` variable):

### Night Audit API (`app/src/shared/apis/nightAuditApi.ts`)
- `getCurrentNightAudit(signal)` → `GET /night-audit/current`
- `getNightAuditSummary(id, signal)` → `GET /night-audit/${id}/summary`
- `startNightAudit(payload, signal)` → `POST /night-audit/start`
- `validateNightAudit(id, signal)` → `POST /night-audit/${id}/validate`
- `completeNightAudit(id, payload, signal)` → `POST /night-audit/${id}/complete`
- `getNoShowCandidates(businessDate, signal)` → `GET /no-shows/candidates`
- `processNoShows(payload, signal)` → `POST /no-shows/process`
- `getNoShowAnalytics(params, signal)` → `GET /reports/management/no-shows`
- `releaseCorporateAllotments(businessDate, signal)` → `POST /corporate/night-audit/release-allotments`
- `getCorporateAllotmentReleaseAudits(params, signal)` → `GET /corporate/night-audit/release-audits`
- `getCashierAuditReport(businessDate, signal)` → `GET /reports/cashier-audit`
- `getCashierDailyReport(params, signal)` → `GET /reports/cashier/daily` (filters: date range/business date, employee, shift, treasury account, audit run, and paging)
- `getNightAuditClosingReport(params, signal)` → `GET /reports/night-audit/closing` (same documented filters and paging)
- `getDailyTrialBalance(params, signal)` → `GET /reports/trial-balance`
- `downloadDailyTrialBalanceExcel(params, signal)` → `GET /reports/trial-balance/export` (`.xlsx` binary download)
- `getArAgingRollup(params, signal)` → `GET /reports/ar-aging-rollup`
- `getPreAuditArrivals(date, signal)` → `GET /frontoffice/arrivals`
- `getPreAuditDueOut(date, signal)` → `GET /frontoffice/due-out`
- `getPreAuditInHouse(date, signal)` → `GET /frontoffice/in-house`
- `getPreAuditUnassignedArrivals(date, signal)` → `GET /frontoffice/unassigned-arrivals`

The Night Audit sidebar includes a dedicated **Reports** destination with **Cashier Daily** and **Closing Summary** views. Cashier Daily shows verified summary metrics, a cash-movement bar chart, paginated shift totals, and employee collection totals across the complete filter scope. Closing Summary shows execution status, financial totals, a revenue-by-audit-run chart, and paginated audit runs. Both API services project only verified fields into Redux; unknown transaction/detail rows and the separate Excel/PDF export endpoints are not yet integrated. In the Cashier Daily development response, `summary.transactionCount` and `totalCount` were both `2` while `transactions` was empty; backend clarification is needed if transaction-level rows are part of the intended contract. The Closing Summary `details` array was empty for the verified date range.

### Extended Cashier Shift API (`app/src/shared/apis/CashierShift.ts`)
- `getShiftSummary(shiftId, signal)` → `GET /cashier/shifts/${shiftId}/summary`
- `recordShiftMovement(shiftId, payload, signal)` → `POST /cashier/shifts/${shiftId}/movements`
- `initiateDrawerTransfer(payload, signal)` → `POST /cashier/shifts/transfers`
- `confirmDrawerTransfer(transferGroupId, signal)` → `POST /cashier/shifts/transfers/${transferGroupId}/confirm`
