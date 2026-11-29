# Night Audit Subsystem — Pages & Endpoints Summary

This document summarizes what each page in the **Night Audit** subsystem does and lists the exact endpoints and service functions it uses.

> **API Prefix**: All endpoints in `apiRequest` / `fetch` are prefixed with `API_BASE_URL` (`/api`).

---

## Global Shell (Active Across All Night Audit Pages)

| Component | Purpose | Endpoints Used |
| :--- | :--- | :--- |
| [NightAuditHeader.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditHeader.tsx) | Displays the current page title, a live **Business Date** & **Last Closed Date** badge, notifications bell, and Night Auditor shift/profile menu (`Switch system`, `Start shift`, `Close shift`, `Logout`). | `GET /api/business-date/current` (`getCurrentBusinessDate`)<br>`GET /api/cashier/shifts/current` (`getCurrentShift`)<br>`POST /api/cashier/shifts/open` (`openShift`)<br>`POST /api/cashier/shifts/{shiftId}/close` (`closeShift`) |
| [NightAuditSidebar.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx) | Left navigation rail linking all 6 Night Audit pages plus a **Back to System Selection** (`/systems`) button. | — |

---

## Page-by-Page Breakdown

### 1. Audit Command Center (Overview & Run Audit)
- **Routes**: `/night-audit/dashboard` (EN) • `/nachtaudit/uebersicht` (DE)
- **Page File**: [NightAuditDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx)
- **Modals**: [StartNightAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx), [CompleteNightAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/CompleteNightAuditModal.tsx)
- **What It Does**:
  - Displays the active business date, last closed date, and current Night Audit status (`Not Started`, `Started`, `Validated`, `Completed`, `Failed`).
  - Shows 4 KPI cards: **Total Revenue** (room + service), **Net Collections & Outstanding Balance**, **Room Charge Postings** (posted / skipped / failed), and **House Count** (in-house / arrivals / departures).
  - Renders the **5-step Validation Pipeline** (`ValidateOpenCashierShifts`, `ValidateArrivalsDeparturesBalances`, `RoomAssignments`, `CorporateAllotmentScan`, `AvailabilityConsistency`) with status badges and 1-click **"Resolve →"** navigation links to the corresponding sub-page.
  - Lists all **Active Warnings** and provides **Start Night Audit**, **Re-Validate Audit**, and **Complete & Roll Business Date** (with `autoProcessNoShows` and `managerOverride` + reason options).
- **Endpoints Used**:
  - `GET /api/business-date/current` — `getCurrentBusinessDate()`
  - `GET /api/night-audit/current` — `getCurrentNightAudit()`
  - `POST /api/night-audit/start` — `startNightAudit(payload)`
  - `POST /api/night-audit/{id}/validate` — `validateNightAudit(id)`
  - `POST /api/night-audit/{id}/complete` — `completeNightAudit(id, payload)` (automatically refreshes business date, current shift, cashier audit, and trial balance in Redux)

---

### 2. Cashier Shift Reconciliation
- **Routes**: `/night-audit/cashier-reconciliation` (EN) • `/nachtaudit/kassenabstimmung` (DE)
- **Page File**: [CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
- **Drawers & Modals**: [ShiftAuditDrawer.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/ShiftAuditDrawer.tsx), [CloseShiftAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx), [RecordMovementModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx)
- **What It Does**:
  - Resolves the system validation rule that blocks Night Audit completion while any cashier shift remains open.
  - Allows filtering by business date (`NightAuditDatePicker`) and shift status (`All`, `Open Shifts`, `Closed Shifts`, `With Variance`).
  - Shows 5 summary KPIs: **Shifts (Open / Closed)**, **Opening Float**, **Total Payments**, **Expected vs Actual Cash**, and **Total Variance**.
  - Lets auditors inspect any shift's movements, payments, and transactions in a slide-over drawer, record cash movements (`CashDrop`, `PaidOut`, `CashAdjustment`, etc.), and close open shifts with counted cash and variance reasons (automatically re-validating any active Night Audit upon closure).
- **Endpoints Used**:
  - `GET /api/reports/cashier-audit?businessDate=...` — `getCashierAuditReport(businessDate)`
  - `GET /api/cashier/shifts/{shiftId}/summary` — `getShiftSummary(shiftId)`
  - `POST /api/cashier/shifts/{shiftId}/movements` — `recordShiftMovement(shiftId, payload)`
  - `POST /api/cashier/shifts/{shiftId}/close` — `closeShift(shiftId, payload)`
  - `POST /api/night-audit/{id}/validate` — `validateNightAudit(id)` *(triggered automatically after closing an open shift)*

---

### 3. Pre-Audit Front Office Exceptions
- **Routes**: `/night-audit/exceptions` (EN) • `/nachtaudit/ausnahmen` (DE)
- **Page File**: [PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx)
- **What It Does**:
  - Provides 4 searchable exception tabs for the selected business date:
    1. **In-House Balances**: Checked-in guests with an unsettled balance (`balance > 0`).
    2. **Due-Out Not Checked Out**: Departures expected on the business date that have not checked out.
    3. **Pending Arrivals**: Expected arrivals that have not yet checked in.
    4. **Unassigned Arrivals**: Active arrivals without a physical room assigned.
  - Each row includes a quick deep-link (**Open PMS** → `/reservations` or **Allocate Room** → `/room-allocation`).
- **Endpoints Used**:
  - `GET /api/frontoffice/in-house?Date=...` — `getPreAuditInHouse(date)`
  - `GET /api/frontoffice/due-out?Date=...` — `getPreAuditDueOut(date)`
  - `GET /api/frontoffice/arrivals?Date=...` — `getPreAuditArrivals(date)`
  - `GET /api/frontoffice/unassigned-arrivals?Date=...` — `getPreAuditUnassignedArrivals(date)`

---

### 4. No-Show Candidates & Processing
- **Routes**: `/night-audit/no-shows` (EN) • `/nachtaudit/no-shows` (DE)
- **Page File**: [NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx)
- **Modal**: [ProcessNoShowsModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/ProcessNoShowsModal.tsx)
- **What It Does**:
  - Lists eligible no-show reservations for the selected business date along with estimated penalties, manual-approval flags, and warnings.
  - Displays 4 KPI cards including **Eligible Candidates**, **Last Simulation / Run**, **Estimated Total Penalties**, and **MTD No-Show Rate**.
  - Supports running a non-destructive **Dry-Run Simulation** (`dryRun: true`) to preview penalty charges before committing **Process No-Shows** (`dryRun: false` with `forceManualApprovalOverride`, `reason`, and `externalReference`).
- **Endpoints Used**:
  - `GET /api/no-shows/candidates?businessDate=...` — `getNoShowCandidates(businessDate)`
  - `GET /api/reports/management/no-shows?StartDate=...&EndDateExclusive=...` — `getNoShowAnalytics(params)`
  - `POST /api/no-shows/process` — `processNoShows(payload)` (used for both Dry-Run and Live processing)

---

### 5. Corporate Allotment Release
- **Routes**: `/night-audit/corporate-allotments` (EN) • `/nachtaudit/kontingente` (DE)
- **Page File**: [CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx)
- **What It Does**:
  - Triggers a cut-off release scan for expired/unpicked corporate contract room allocations on a selected **Release Date** and displays a summary banner (`scannedAllocations`, `releasedAllocations`, `totalReleasedRooms`).
  - Displays the historical **Allotment Release Audit History** table filterable by `From date` and `To date`.
- **Endpoints Used**:
  - `POST /api/corporate/night-audit/release-allotments?businessDate=...` — `releaseCorporateAllotments(businessDate)`
  - `GET /api/corporate/night-audit/release-audits?fromDate=...&toDate=...` — `getCorporateAllotmentReleaseAudits(params)`

---

### 6. Daily Trial Balance & AR Aging Rollup
- **Routes**: `/night-audit/trial-balance` (EN) • `/nachtaudit/rohbilanz` (DE)
- **Page File**: [TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx)
- **What It Does**:
  - Displays the Daily Trial Balance integrity banner (`Balanced` vs `Unbalanced`) and 4 totals KPIs (**Total Debits**, **Total Credits**, **AR Transfers**, **Net Variance**).
  - Organizes detailed financial data into 4 tabs:
    1. **Summary**: Department Charges breakdown & Payment Methods breakdown.
    2. **Debit Lines**: Individual posted charge lines (`serviceDate`, `department`, `category`, `description`, `amount`, `taxAmount`, `totalAmount`).
    3. **Credit Lines**: Individual payment/credit transactions (`processedAtUtc`, `creditType`, `paymentMethod`, `description`, `amount`).
    4. **AR Aging Rollup**: Property-wide corporate Accounts Receivable aging buckets (`Current`, `1–30`, `31–60`, `61–90`, `91+`, `Total AR`) and per-account breakdown.
  - Provides one-click **Export Excel (.xlsx)** download of the Daily Trial Balance.
- **Endpoints Used**:
  - `GET /api/reports/trial-balance?businessDate=...` — `getDailyTrialBalance(params)`
  - `GET /api/reports/ar-aging-rollup?asOfDate=...` — `getArAgingRollup(params)`
  - `GET /api/reports/trial-balance/export?businessDate=...` — `downloadDailyTrialBalanceExcel(params)` (binary `.xlsx` download)
