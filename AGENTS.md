# AGENTS.md — Braun Repository Guidelines & Mandatory Wiki Sync Rule

This file defines mandatory operating instructions for all AI coding agents and developers working in the **Braun** repository.

---

## 1. Mandatory Rule: Synchronize the `/wiki` Knowledge Base After Every Change

> **CRITICAL RULE**: Every time you create, modify, refactor, or fix any code in this project, you **MUST** update the `/wiki` Knowledge Base in the same task before finishing. **A task is NOT complete until the Wiki reflects the changes you worked on.**

### A. Pre-Change: Read the Wiki First
Before modifying any module, inspect:
1. [wiki/README.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md) — Master index and module routing map.
2. The target domain module page in `wiki/modules/` (or `wiki/architecture/`) to understand existing API contracts, Redux slices, data models, and routes.

### B. Post-Change: Update the Wiki Based on What You Worked On
Immediately after making your code edits, update the Wiki according to what changed:

1. **Always Prepend to `wiki/CHANGELOG.md`**:
   Add a dated entry at the top of the **Chronological Changes** section in [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md):
   ```markdown
   ### [YYYY-MM-DD] - Brief Summary of Change
   - **Type**: `Feature` | `Fix` | `Refactor` | `API/Model` | `UI/UX` | `Config`
   - **Module(s)**: `<module-wiki-file-name>`
   - **Files Changed**:
     - `app/src/...`
   - **Summary**:
     - Concise explanation of what changed and why.
   - **Wiki Pages Updated**:
     - `wiki/modules/...`
   ```

2. **Update the Relevant Module or Architecture Page**:
   - **API / Endpoint Changes** (`app/src/shared/apis/*` or `app/src/shared/*shared/api/*`): Update the **API Endpoints & Service Functions** section in the corresponding `wiki/modules/*.md` file (base paths, HTTP methods, endpoint URLs, function signatures).
   - **Model / DTO / Enum Changes** (`app/src/models/*` or `app/src/shared/Enums/*`): Update the **Data Models & Key Interfaces** section in the module's wiki page.
   - **Redux Slice / Store Changes** (`app/src/features/*` or `app/src/store/store.ts`): Update the **File Map** in `wiki/modules/*.md` and the slice registry table in [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md).
   - **Page / Component / Route Changes** (`app/src/pages/*`, `app/src/App.tsx`, `app/src/shared/lib/routes.ts`): Update the **File Map** and **Routes** in `wiki/modules/*.md` and [wiki/architecture/routing-i18n-ui.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md).
   - **SignalR / Proxy / Build Changes** (`app/src/services/signalr.service.ts`, `api/[...path].js`, `vercel.json`): Update [wiki/architecture/realtime-signalr.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/realtime-signalr.md) or [wiki/architecture/overview.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/overview.md).

---

## 2. Module-to-Wiki Mapping Reference

Use this table to identify which Wiki document to update when working on specific directories:

| Codebase Paths Touched | Wiki Document to Update |
| :--- | :--- |
| `pages/dashboard`, `pages/reservations`, `pages/roomPlan`, `pages/guests`, `pages/inHouseList`, `pages/roomAllocation`, `pages/complaints`, `pages/servicesRequests`, `apis/PmsReservation.ts`, `apis/LocalReservations.ts`, `apis/OptionalReservation.ts`, `apis/LocalAri.ts`, `apis/CashierShift.ts`, `apis/Ops.ts` | [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md) |
| `pages/salesRevenue` (Room Types, Rate Calendar, Pricing, Packages, Discounts), `pages/policies` (Early/Late Checkout, Extend Stay, Room Change), `apis/roomTypesApi.ts`, `apis/roomsApi.ts`, `apis/RatePlans.ts`, `apis/PerPersonPricing.ts`, `apis/GroupPricingRule.ts`, `apis/Packages.ts`, `apis/AdminMealPlan.ts`, `apis/AdditionalServices.ts`, `apis/reservationPoliciesApi.ts` | [wiki/modules/02-rooms-rates-pricing.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/02-rooms-rates-pricing.md) |
| `pages/salesRevenue` (Corporate Account/Contract, Group Contracts, Production Report), `pages/SalesAndRevenuePages`, `pages/groupReservations`, `apis/CorporateAccount.ts`, `apis/CorporateContract.ts`, `apis/CorporateReservation.ts`, `apis/corporateCancellationPoliciesApi.ts`, `apis/GroupContract.ts`, `apis/GroupReservations.ts` | [wiki/modules/03-corporate-groups-sales.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/03-corporate-groups-sales.md) |
| `pages/HKPages`, `pages/housekeeping`, `features/HKfeatures`, `features/housekeeping`, `models/HKmodels`, `shared/HKshared`, `apis/housekeepingApi.ts` | [wiki/modules/04-housekeeping.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/04-housekeeping.md) |
| `pages/maintenance`, `features/maintenance`, `models/Maintenance*.ts`, `models/PreventiveMaintenance.ts`, `apis/maintenance*.ts`, `apis/preventiveMaintenanceApi.ts`, `apis/notificationsApi.ts` | [wiki/modules/05-maintenance.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/05-maintenance.md) |
| `pages/laundry`, `features/Laundryfeatures`, `models/Laundrymodels`, `shared/Laundryshared` | [wiki/modules/06-laundry.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/06-laundry.md) |
| `pages/PurchasePages`, `features/Purchasefeatures`, `models/Purchasemodels`, `shared/Purchaseshared`, `prompts/*Purchasing*.md` | [wiki/modules/07-purchasing-suppliers.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/07-purchasing-suppliers.md) |
| `pages/POSPages`, `features/restaurant`, `models/Restaurant*.ts`, `apis/restaurant*.ts` | [wiki/modules/08-restaurant-pos.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/08-restaurant-pos.md) |
| `pages/HRMPages`, `features/HRMfeatures`, `models/HRMmodels`, `shared/HRMshared` | [wiki/modules/09-hrm.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/09-hrm.md) |
| `pages/AccountingPages`, `pages/reports`, `pages/auth`, `pages/systems`, `features/accounting`, `features/adminFinancialSettings`, `features/reports`, `features/auth`, `shared/Accountingshared`, `apis/AdminFinancialSettings.ts`, `apis/Reports.ts`, `apis/AuthAPi.ts` | [wiki/modules/10-accounting-admin-reports.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md) |
| `pages/nightAudit`, `features/nightAudit`, `widgets/layout/NightAuditLayout`, `models/NightAudit.ts`, `apis/nightAuditApi.ts` | [wiki/modules/11-night-audit.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md) |

---

## 3. Codebase Conventions

- **Explicit API Endpoints (No `basePath` / `BASE_PATH`)**: Never define file-scoped route prefix variables such as `basePath`, `BASE_PATH`, `PLANS_PATH`, or `corporatePackagesBasePath`. Always write out the full literal path directly inside every `apiRequest` call (e.g. `path: 'additional-services'`, `path: \`additional-services/\${id}\``). This ensures every endpoint can be located instantly via global search (`Ctrl+Shift+F`) during debugging.
- **API Calls**: Use `apiRequest<T>` and `unwrapApiResponse<T>` from `app/src/shared/apis/apiClient.ts`. Pass `signal?: AbortSignal` for cancellable requests.
- **Feedback & Notifications**: Use `showSuccessToast`, `showErrorToast`, `showWarningToast`, `showInfoToast` from `app/src/shared/ui/toastFeedback.ts` or `appAlert.fire(...)` (which bridges to Sonner). Reserve `ConfirmActionModal.tsx` strictly for explicit destructive confirmations.
- **State Management**: Register new Redux slices in `app/src/store/store.ts` and use typed `useAppDispatch` / `useAppSelector` from `app/src/store/hooks.ts`.
- **Bilingual Support (`en` / `de`)**: Register new routes in both `englishRoutes` and `germanRoutes` in `app/src/shared/lib/routes.ts` and ensure German translations are covered in `app/src/i18n.ts` or the domain's `locales/de.ts`.

---

## 4. Definition of Done (DoD) Checklist

Before reporting completion of any task to the user, verify:
- [ ] All requested code changes are implemented and verified.
- [ ] A new entry has been added to `wiki/CHANGELOG.md` describing the exact files and changes made.
- [ ] All affected module or architecture pages under `wiki/` have been updated to match the new code state.
