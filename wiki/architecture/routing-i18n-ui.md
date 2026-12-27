# Routing, Internationalization (i18n) & Shared UI

This document covers the routing architecture, bilingual English/German URL and text localization system, layout wrappers, and feature flags.

---

## 1. Bilingual Routing System (`routes.ts` & `App.tsx`)

Defined in [app/src/shared/lib/routes.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/lib/routes.ts) and mounted in [app/src/App.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/App.tsx):

- **Language Configuration**: Controlled by `APP_LANGUAGE` (`'en' | 'de'`) in [app/src/config/appConfig.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/config/appConfig.ts).
- **Dual Route Trees**:
  - `englishRoutes`: Canonical English paths (e.g., `/reservations`, `/maintenance/dashboard`, `/HRM/Employees`, `/POS/menu`, `/HK/Dashboard`, `/purchase/suppliers`, `/accounting/owners`).
  - `germanRoutes`: Localized German paths (e.g., `/reservierungen`, `/wartung/uebersicht`, `/personalwesen/mitarbeiter`, `/restaurant-kasse/speisekarte`, `/haushaltsplan/uebersicht`, `/einkauf/uebersicht`, `/buchhaltung/eigentuemer`).
- **Automatic Aliasing**:
  - `routes` resolves to the active language's route map, while `alternateRoutes` resolves to the other language.
  - `App.tsx` generates `<Navigate to={to} replace />` redirect routes for all `alternateRoutes` across PMS, POS, Laundry, HRM, HK, Maintenance, and Night Audit so links or bookmarks in either language always resolve cleanly.
- **Translation Parity**: The German dictionaries now include all strings detected by `app/scripts/audit-translations.mjs`; the audit is run with `npm run audit:translations`.
- **Invoices Route**: English `/invoices` and German `/rechnungen` map to the authenticated Invoices & Folios workspace.
- **Corporate Billing Route**: English `/accounting/corporate-billing` and German `/buchhaltung/firmenrechnungen` map to the authenticated Accounting corporate invoice workspace.

---

## 2. Layout Wrappers & Route Guards

All authenticated routes are wrapped in [AuthGuard.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/AuthGuard.tsx), which verifies authentication state before rendering child routes.

| Layout Widget | File Path | Wrapped Module Routes |
| :--- | :--- | :--- |
| **DashboardLayout** | `app/src/widgets/layout/DashboardLayout/DashboardLayout.tsx` | PMS Front Office (`/dashboard`, `/reservations`, `/room-plan`, `/guests`, `/in-house-list`, `/room-allocation`, `/complaints`, `/services-requests`, `/sales-revenue/*`, `/policies/*`, `/reports`) |
| **MaintenanceLayout** | `app/src/widgets/layout/MaintenanceLayout/MaintenanceLayout.tsx` | Maintenance (`/maintenance/*`) |
| **LaundryLayout** | `app/src/widgets/layout/LaundryLayout/LaundryLayout.tsx` | Laundry (`/laundry/*`) |
| **HousekeepingLayout** | `app/src/widgets/layout/HousekeepingLayout/HousekeepingLayout.tsx` | Housekeeping (`/HK/*`) |
| **HRMLayout** | `app/src/widgets/layout/HRMLayout/HRMLayout.tsx` | Human Resources (`/HRM/*`) |
| **NightAuditLayout** | `app/src/widgets/layout/NightAuditLayout/NightAuditLayout.tsx` | Night Audit (`/night-audit/*`, German: `/nachtaudit/*`) |
| **Self-Contained Module Layouts** | Inside `RestaurantPOSPage`, `PurchasePages`, `AccountingPages`, `SalesAndRevenuePages` | `/POS/*`, `/purchase/*`, `/accounting/*`, `/sales-and-revenue/*` |

### Subsystem-Owned Reports

Each subsystem should expose its own **Reports** tab inside its operational
workspace rather than routing domain-specific reports into one monolithic
global page. The `/reports` workspace remains the home for cross-functional
analytics; reports for Guests, Night Audit, Treasury, Housekeeping,
Maintenance, Purchasing, and Restaurant belong in their respective subsystem
workspaces. The Housekeeping layout exposes `/HK/Reports` (German:
`/haushaltsplan/berichte`) for the Room Status report. The `/guests` workspace
exposes Daily Guest Statistics and Adults &
Children summary views in its Reports tab; Adults & Children detail rows remain
withheld until the API guide documents their complete schema. Treasury Reports,
with Balances, Daily Summary, Deposits & Withdrawals, Safe
Transfers, Statement, and Transactions views, are available inside the
existing `/accounting/treasury` workspace. Night Audit
exposes `/night-audit/reports` (German:
`/nachtaudit/berichte`) in its own sidebar, with Cashier Daily and Closing
Summary views. The cross-functional `/reports` workspace contains Department
Performance and Reservations Without Deposit views under Management. Integrate
the remaining subsystem tabs incrementally with their endpoint groups.

---

## 3. Internationalization (i18n) & Translation Boundaries

Braun supports full **English (`en`)** and **German (`de`)** localization through two complementary mechanisms:
1. **`i18next` & Namespace Dictionaries**:
   - Configured in `app/src/i18n.ts` and domain `locales/de.ts` files (including `AccountingPages/locales/de.ts`, `HRMPages/locales/de.ts`, `laundry/locales/de.ts`, `maintenance/locales/de.ts`, `nightAudit/locales/de.ts`, `PMSPages/locales/de.ts`, `POSPages/restaurant/locales/de.ts`, `PurchasePages/locales/de.ts`, and `systems/locales/de.ts`).
2. **Translation Boundary Components & `appTranslation.ts`**:
   - Helper utilities in [appTranslation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/lib/appTranslation.ts) and [dateLocalization.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/lib/dateLocalization.ts) provide exact, case-insensitive, and pattern-based translation lookup.
   - Domain boundary wrappers (`AccountingTranslationBoundary`, `PMSTranslationBoundary`, `HKTranslationBoundary`, `HRMTranslationBoundary`, `LaundryTranslationBoundary`, `MaintenanceTranslationBoundary`, `PosTranslationBoundary`, `PurchaseTranslationBoundary`, `AuthTranslationBoundary`, `SystemTranslationBoundary`) ensure all rendered UI text and dynamic labels are localized consistently. `AccountingTranslationBoundary` wraps `AccountingLayout`, while `PurchaseTranslationBoundary` wraps `PurchaseLayout`, enabling their operational workspaces to use their respective German namespaces.
   - Translation completeness can be audited via `npm run audit:translations` (`app/scripts/audit-translations.mjs`), which scans every registered German domain dictionary, including Accounting, Night Audit, and Purchasing. Add `-- --all` to list every unmatched candidate when prioritizing a domain. Shared pagination, date-picker, and generic request-feedback wording is also covered through the global `pms` dictionary.
   - German copy is maintained in de-DE form for hotel/PMS staff, with consistent terminology for reservations, guests, rooms, Housekeeping, purchasing, cash drawers, and the Night Audit as the Tagesabschluss. Proper nouns, currencies, API values, codes, placeholders, JSX identifiers, and mock/demo values remain unchanged.

---

## 4. Feature Flags & Shared UI Primitives

- **Feature Flags ([app/src/config/features.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/config/features.ts))**:
  - `features.enableNewModulesUI` (`boolean`): Controls whether newly developed module screens or client "Coming Soon" screens ([ComingSoonPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/components/ComingSoonPage.tsx)) are displayed from `/systems`.
- **Feedback & Notification System (Sonner Standards)**:
  - **Primary Notification Layer**: Powered by **Sonner** (`<Toaster richColors closeButton position="top-right" />` in [main.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/main.tsx)).
  - **`toastFeedback.ts` ([app/src/shared/ui/toastFeedback.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/toastFeedback.ts))**: Standard helper module providing `showSuccessToast`, `showErrorToast`, `showWarningToast`, `showInfoToast`, `showPromiseToast`, and `withBatchFeedback` with automatic translation support, identical-message deduplication, and manual-priority coordination over `mutationToastMiddleware` / `apiClient` fallback toasts.
  - **`AppAlert.tsx` ([app/src/shared/ui/AppAlert.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/AppAlert.tsx))**: Backward-compatible bridge converting legacy `appAlert.fire(...)` calls into lightweight Sonner toasts and interactive toast action buttons for confirmation queries.
  - **`SuccessAlertModal.tsx`**: Deprecated modal wrapper that automatically forwards status alerts to Sonner toasts.
  - **`ConfirmActionModal.tsx` ([app/src/shared/ui/ConfirmActionModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/ConfirmActionModal.tsx))**: Dedicated, purposeful confirmation dialog reserved exclusively for explicit user confirmation before destructive actions (deletions, terminations).
- **Shared UI Components (`app/src/shared/ui/`)**:
  - `AppDatePicker.tsx`: system-wide styled date picker (see Section 5 below).
  - `AuthGuard.tsx`, `ConfirmActionModal.tsx`, `IconImage.tsx`, `Modal.tsx`.
  - `NightAuditDatePicker.tsx` (`app/src/pages/nightAudit/components/`): compatibility re-export of `AppDatePicker`; existing Night Audit imports keep working with the shared implementation.
- **Shared Utilities (`app/src/shared/utils/`)**:
  - `authUtils.ts` (token storage & clearing), `resolveMediaUrl.ts` (backend image/file URL normalization), `sound.ts` (notification audio alerts).

---

## 5. Standardized Date Selection (`AppDatePicker`)

[AppDatePicker.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/ui/AppDatePicker.tsx) is the single date-selection primitive used across Braun. All raw `<input type="date">` elements in `app/src` were replaced with it, including the HRM week picker that previously relied on a hidden native input plus `showPicker()`.

**Public API**

| Prop | Type | Purpose |
| :--- | :--- | :--- |
| `value` | `string` | Selected date in `YYYY-MM-DD` format (empty string = no selection). |
| `onChange` | `(value: string) => void` | Receives the new `YYYY-MM-DD` value, or `''` when cleared. |
| `label` | `string?` | Optional small caption shown above the date text. |
| `placeholder` | `string?` | Placeholder when no date is selected (default: `Select date`). |
| `businessDate` | `string? \| null` | Highlights the hotel business date in the grid and exposes a **Business Date** shortcut. |
| `allowClear` | `boolean?` | Shows clear controls in the trigger and popover footer. |
| `align` | `'left' \| 'right'?` | Horizontal anchoring of the popover relative to the trigger (default: `right`). |
| `size` | `'sm' \| 'md'?` | Compact filter-bar or standard form-field sizing. |
| `className` | `string?` | Width/layout utility classes for the trigger wrapper. |
| `min` / `max` | `string?` | Inclusive `YYYY-MM-DD` bounds; out-of-range days are disabled. |
| `disabled` | `boolean?` | Disables the trigger and every calendar day. |
| `name` / `required` | `string?` / `boolean?` | Emits a hidden named input so legacy `FormData` submission still receives the value. |
| `invalid` | `boolean?` | Applies the shared rose/error border styling. |

**Rendering & interaction**

- The calendar is rendered with `createPortal` into `document.body` and positioned with `position: fixed`, so it is never clipped by modal bodies using `overflow-hidden`.
- Position is clamped to the viewport and flips above the trigger when there is insufficient space below; it is recalculated on window resize and on scroll (capture phase for nested scroll containers).
- Outside clicks and `Escape` close the popover; month/year selects, quick shortcuts, clear, and disabled-day handling work identically inside modals and regular pages.
- `NightAuditDatePicker` is a thin re-export, so existing Night Audit pages automatically inherit the shared behavior.
