# Braun Project Change Log

All notable changes, API modifications, model updates, bug fixes, and new features in the **Braun** project are documented in this file.

> [!IMPORTANT]
> **Mandatory Rule (`AGENTS.md`)**: Every code modification must add an entry at the top of the **Chronological Changes** section below, and update the corresponding module page in `wiki/modules/` or `wiki/architecture/`.

---

## Entry Template

```markdown
### [YYYY-MM-DD] - Short Descriptive Title
- **Type**: `Feature` | `Fix` | `Refactor` | `API/Model` | `UI/UX` | `Config` | `Docs`
- **Module(s)**: e.g., `01-pms-front-office`, `05-maintenance`
- **Files Changed**:
  - `app/src/...`
- **Summary**:
  - What changed and why.
- **Wiki Pages Updated**:
  - `wiki/modules/...`
```

---

## Chronological Changes

### [2026-11-24] - Eliminated `basePath` Variables in Favor of Explicit Literal Endpoint Paths
- **Type**: `Refactor` | `API/Model`
- **Module(s)**: All Modules (`01` through `10`), [state-and-api](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md)
- **Files Changed**:
  - 71 backend API client files across `app/src/shared/apis/`, `app/src/shared/Accountingshared/`, `app/src/shared/HKshared/api/`, `app/src/shared/HRMshared/api/`, `app/src/shared/Laundryshared/api/`, and `app/src/shared/Purchaseshared/api/`.
  - [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md)
- **Summary**:
  - Removed all file-scoped route prefix constants (`basePath`, `BASE_PATH`, `PLANS_PATH`, `REQUESTS_PATH`, `corporatePackagesBasePath`).
  - Inlined explicit literal route strings directly into every `apiRequest` call across all 71 API modules, making every endpoint instantly searchable via global search (`Ctrl+Shift+F`) during debugging.
  - Added strict convention to [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md) banning route prefix variables in future contributions.
- **Wiki Pages Updated**:
  - [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md)

---

### [2026-11-24] - System-Wide Migration to Sonner Toasts
- **Type**: `Refactor` | `UI/UX`
- **Module(s)**: [routing-i18n-ui](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md), Core UI
- **Files Changed**:
  - [app/src/shared/ui/AppAlert.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/AppAlert.tsx)
  - [app/src/shared/ui/toastFeedback.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/toastFeedback.ts)
  - [app/src/shared/ui/SuccessAlertModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/SuccessAlertModal.tsx)
  - [app/src/main.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/main.tsx)
- **Summary**:
  - Replaced the disruptive full-screen centered alert modal (`AppAlert` `<Modal lockScroll>`) with modern, non-blocking Sonner toasts.
  - Implemented an adapter in `AppAlert.tsx` routing `appAlert.fire(...)` calls directly to `toast.error`, `toast.success`, `toast.warning`, and `toast.info` with integrated bilingual translation (`translateAppText`). Supported interactive confirmation buttons for prompts awaiting user confirmation.
  - Expanded `toastFeedback.ts` with strongly-typed helpers (`showSuccessToast`, `showErrorToast`, `showWarningToast`, `showInfoToast`, `showPromiseToast`, and direct `toast` re-export).
  - Converted `SuccessAlertModal.tsx` into an automated toast bridge, eliminating centered dialogs in reservation completion steps.
  - Configured `<Toaster />` in `main.tsx` with rounded styling, subtle borders, and smooth shadows.
- **Wiki Pages Updated**:
  - [wiki/architecture/routing-i18n-ui.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md)

---

### [2026-11-24] - Initialize Repository Knowledge Base (`/wiki`) & Root `AGENTS.md`
- **Type**: `Docs` | `Config`
- **Module(s)**: All (`01` through `10`) & Core Architecture
- **Files Changed**:
  - [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md)
  - [README.md](file:///c:/Users/VIP/Desktop/work/Braun/README.md)
  - [wiki/README.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md)
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)
  - `wiki/architecture/*.md` (4 architecture documents)
  - `wiki/modules/*.md` (10 domain module documents)
  - `wiki/decisions/ADR-001-wiki-and-agent-sync.md`
  - `wiki/guides/how-to-update-wiki.md`
- **Summary**:
  - Created a complete in-repository Knowledge Base (`/wiki`) mapping all 84 Redux slices, API clients, TypeScript models, routes, and pages across all 10 hospitality domains.
  - Added root `AGENTS.md` enforcing mandatory Wiki and Change Log updates after every code modification.

---

### [2026-11-24] - PMS Reservation Base Path & Guest Folio Endpoint Update (Working Tree)
- **Type**: `API/Model`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - [app/src/shared/apis/PmsReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/PmsReservation.ts)
- **Summary**:
  - Updated `basePath` in `PmsReservation.ts` from `'pms/reservations'` to `'/reservations'`.
  - Updated `getPmsReservationFolio(id)` endpoint path from `${basePath}/${id}/folio` to `${basePath}/${id}/guest-folio` to match the upstream backend route contract.
- **Wiki Pages Updated**:
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [Baseline History] - Recent Repository Milestones (Pre-Wiki Git Log Summary)
- **Type**: `Feature` | `Fix` | `Config`
- **Module(s)**: Multiple (`01-pms-front-office`, `05-maintenance`, `07-purchasing-suppliers`, `08-restaurant-pos`, `09-hrm`)
- **Recent Commits & Milestones**:
  - `c6d3f46` / `b839003` / `37332a5` / `508a528` / `81bded4`: Incremental feature additions across Purchasing, Restaurant POS, Maintenance, and Reservations.
  - `a722c51` (**PMS New Base URL**): Switched upstream backend URL in [api/[...path].js](file:///c:/Users/VIP/Desktop/work/Braun/api/%5B...path%5D.js) and [signalr.service.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/services/signalr.service.ts) to `https://pms.premiumasp.net`.
  - `cc4bd9f` (**Payroll Added**): Added HRM Payroll generation, snapshots, and batch processing workflows (`hrPayrollSlice`, `payrollApi.ts`, `payrollProcessingApi.ts`, `PayrollHRMPage.tsx`).
  - `a003cd4` (**Salary Increments**): Implemented HRM Salary Increments workflow (`SalaryIncrementsHRMPage.tsx`).
  - `79f4385` (**NotificationsTab & AddBonusModal**): Added Maintenance Notifications view and HRM employee bonus modal.
  - `2980a07` (**Assign Shifts**): Added HRM shift assignment calendar and employee assignment popups (`shiftAssignmentsSlice`, `ShiftManagementHRMPage.tsx`).
  - `adf1dcc` / `3ddbbd6` (**Complete German Translation Coverage**): Added comprehensive German (`de`) localization dictionaries, localized routes (`germanRoutes`), and domain translation boundaries.
