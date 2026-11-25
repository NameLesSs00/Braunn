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

### [2026-11-24] - Redesigned Check-In Payment UI & Wired Real Folio Payment Submission
- **Type**: `Feature` | `Fix` | `UI/UX`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - [app/src/widgets/reservations/CheckInProcessModal/CheckInProcessModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/CheckInProcessModal/CheckInProcessModal.tsx)
  - [app/src/widgets/reservations/CheckInProcessModal/types.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/CheckInProcessModal/types.ts)
  - [app/src/pages/reservations/pupops/CheckInProcessPopup.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/reservations/pupops/CheckInProcessPopup.tsx)
- **Summary**:
  - Replaced the broken Step 2 `Additional Payment (Optional)` UI (which had duplicate `$` / `Paid amount` fields and lowercase method values) with a clean `Collect Payment (Optional)` card supporting Cash/Card/Online, Payment/Deposit type, optional reference, split payments, one-click `Pay Full Balance`, and live remaining balance calculation.
  - Wired `onSubmitPayments` in `CheckInProcessPopup.tsx` to post payments directly via `POST /reservations/{id}/finance/payments` (`createReservationPayment`), refresh the guest folio & local reservation state, and show Sonner toast feedback.
  - Mapped accurate folio charges, taxes, discounts, `paidAmount`, and `remainingBalance` into `CheckInProcessModal`, prevented double-charging on Back navigation, and fixed the modal's `useEffect` from overwriting real stay dates on the Digital Access Card.
- **Wiki Pages Updated**:
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [2026-11-24] - App-Wide Sonner Action Feedback, Room Allocation UX & Zero Native Alerts
- **Type**: `Feature` | `UI/UX` | `Refactor`
- **Module(s)**: All Modules (`01` through `10`), [state-and-api](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md), [routing-i18n-ui](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md), [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - [app/src/shared/ui/toastFeedback.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/toastFeedback.ts)
  - [app/src/shared/ui/AppAlert.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/AppAlert.tsx)
  - [app/src/store/mutationToastMiddleware.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/mutationToastMiddleware.ts)
  - [app/src/store/store.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/store.ts)
  - [app/src/shared/apis/apiClient.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/apiClient.ts)
  - [app/src/widgets/roomAllocation/AllocateRoomModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/roomAllocation/AllocateRoomModal.tsx)
  - [app/src/pages/roomAllocation/GroupRoomAllocationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/roomAllocation/GroupRoomAllocationPage.tsx)
  - Front Office & Policy popups (`CheckInProcessPopup.tsx`, `CheckOutProcessPopup.tsx`, `MoveRoomModal.tsx`, `ExtendStayPopup.tsx`, `CancelReservationProcessPopup.tsx`, `ReservationDetailsPopup.tsx`, `ViewComplaintModal.tsx`, `ReservationPoliciesPage.tsx`)
  - Housekeeping, Laundry & Reports (`AssignRoomModal.tsx`, `RoomCardHK.tsx`, `EditAssignmentModal.tsx`, `CleaningTasksHKPage.tsx`, `ReorderRequestModal.tsx`, `LaundryReorderRequestModal.tsx`, and 6 `pages/reports/components/*.tsx` files)
- **Summary**:
  - Built a 3-tier deduplicated Sonner feedback system: component manual toasts take priority (`toastFeedback.ts` + `withBatchFeedback`), backed by `mutationToastMiddleware.ts` for all Redux mutation thunks and `apiClient.ts` for direct `POST`/`PUT`/`PATCH`/`DELETE` calls.
  - Upgraded `AllocateRoomModal.tsx` with Sonner success/error feedback, batch suppression for multi-room assignment, and auto-advance to the next unassigned row upon room selection.
  - Wired interactive guest/room selection, filters, Auto Assign, and Confirm Allocation with Sonner feedback in `GroupRoomAllocationPage.tsx`.
  - Eliminated all 22 remaining native `window.alert()` calls and 1 `window.confirm()` call across PMS, Housekeeping, Laundry, and Reports.
- **Wiki Pages Updated**:
  - [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md)
  - [wiki/architecture/routing-i18n-ui.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md)
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [2026-11-24] - Converted Nights in Stay Details to Calculated View-Only Field
- **Type**: `UI/UX` | `Fix`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - [app/src/widgets/reservations/NewReservationModal/steps/NewReservationStep2.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/NewReservationModal/steps/NewReservationStep2.tsx)
- **Summary**:
  - Made the Nights input in the Stay Details step non-editable/view-only (`readOnly`, `tabIndex={-1}`).
  - Styled with a darker background (`bg-slate-100/90`), hidden text cursor/caret (`caret-transparent`), non-selectable text (`select-none`), and default cursor (`cursor-default`).
  - Nights continues to calculate automatically from the selected check-in and check-out dates.
- **Wiki Pages Updated**:
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [2026-11-24] - Enforced Future/Present Date Selection in Reservation Flows
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md), [03-corporate-groups-sales](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/03-corporate-groups-sales.md)
- **Files Changed**:
  - [app/src/widgets/reservations/NewReservationModal/steps/NewReservationStep2.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/NewReservationModal/steps/NewReservationStep2.tsx)
  - [app/src/widgets/reservations/NewReservationModal/NewReservationModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/NewReservationModal/NewReservationModal.tsx)
  - [app/src/widgets/reservations/CorporateReservationModal/CorporateReservationModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/CorporateReservationModal/CorporateReservationModal.tsx)
  - [app/src/widgets/reservations/OtaReservationModal/OtaReservationStep2.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/widgets/reservations/OtaReservationModal/OtaReservationStep2.tsx)
- **Summary**:
  - Disallowed selecting past dates in the Stay Details step of the Local Reservation flow (`NewReservationStep2.tsx`).
  - Added HTML5 `min={todayStr}` to the Check-in Date picker, and `min={checkInDate || todayStr}` to the Check-out Date picker (with auto-adjustment of check-out if check-in moves past it).
  - Added server/form validation in `NewReservationModal.tsx` ensuring Check-in and Check-out dates cannot precede today's date (`YYYY-MM-DD`).
  - Extended the same past-date guard to `CorporateReservationModal.tsx` and `OtaReservationStep2.tsx`.
- **Wiki Pages Updated**:
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [2026-11-24] - Streamlined Pricing Page Layout & Cleaned Up Local Pricing Table
- **Type**: `UI/UX` | `Refactor`
- **Module(s)**: [02-rooms-rates-pricing](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md)
- **Files Changed**:
  - [app/src/pages/salesRevenue/PricingPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/PricingPage.tsx)
- **Summary**:
  - Removed redundant "Modified By" column from the Local Pricing rates table and adjusted row colSpans.
  - Removed the static "Pricing Logic" breakdown and "Example Preview" right-hand sidebar cards.
  - Expanded the rates and pricing tables to 100% full container width, maximizing usable space.
- **Wiki Pages Updated**:
  - [wiki/modules/02-rooms-rates-pricing.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md)

---

### [2026-11-24] - Refined Bulk Edit Rates Popup (Single Room Select, Direct Visible Inputs & Clean English)
- **Type**: `Refactor` | `UI/UX`
- **Module(s)**: [02-rooms-rates-pricing](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md)
- **Files Changed**:
  - [app/src/pages/salesRevenue/popups/pricing/BulkEditPricingPopup.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/popups/pricing/BulkEditPricingPopup.tsx)
- **Summary**:
  - Simplified Room selection from multi-select checkboxes to a single Room Type dropdown selector, aligning 1-to-1 with the endpoint payload (`roomTypeId: string`).
  - Flattened "Advanced Pricing Options" (Extra Adult Price, Children Price, Tax Percentage) so they are directly visible input fields on the form without any dropdown or collapsible menu.
  - Eliminated mixed-language artifacts (removed Arabic currency symbols `﷼` / `د.إ` and dynamic translation hooks) in favor of uniform, clean English text.
  - Fixed outer modal border artifact by removing `border-slate-100` and adding `rounded-t-xl` to the blue header to ensure perfectly seamless rounded corners without gray/white border halos.
- **Wiki Pages Updated**:
  - [wiki/modules/02-rooms-rates-pricing.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md)

---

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
