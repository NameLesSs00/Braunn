# State Management & API Layer

This document details how **Braun** manages application state via Redux Toolkit and communicates with the backend REST API.

---

## 1. HTTP Client Architecture (`apiClient.ts`)

The primary HTTP client lives at [app/src/shared/apis/apiClient.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/apiClient.ts) (with a secondary store helper at `app/src/store/apiClient.ts`).

### Base URL Resolution
```ts
export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  (import.meta.env.DEV ? '/api' : '/api')
```
All relative API paths are joined onto `API_BASE_URL` (`/api`), which is proxied by Vite during local development and by [api/[...path].js](file:///c:/Users/VIP/Desktop/work/Braun/api/%5B...path%5D.js) on Vercel.

### Authentication & Public Path Whitelist
- `apiRequest<T>({ method, path, body, signal })` retrieves the JWT token via `getAccessToken()` from [authUtils.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/utils/authUtils.ts).
- **Public paths** that do not require a token:
  - `/authenticate`
  - `/auth/admin-login`
  - `/rt/auth`
  - `/login`
- If no token is present on a non-public path, or if the upstream returns HTTP `401 Unauthorized`, `apiRequest` calls `clearAuth()` and redirects the browser to `/login`.
- Supports both JSON bodies (`Content-Type: application/json`) and multipart file uploads (`FormData`, where browser sets the boundary automatically).
- **Automatic Mutation Feedback Safety Net**: For non-read `POST`, `PUT`, `PATCH`, and `DELETE` requests (excluding auth and evaluation/preview endpoints), `apiRequest` schedules a fallback Sonner success or error toast (`scheduleAutoSuccessToast` / `scheduleAutoErrorToast`), which is automatically superseded if Redux middleware or the calling component fires a more specific toast.

### Response Envelope Unwrapping (`unwrapApiResponse<T>`)
The ASP.NET backend often wraps payloads in a standard envelope (`{ isSuccess, message, data, errors }` or PascalCase `{ IsSuccess, Message, Data, Errors }`).
- `unwrapApiResponse<T>(value)`:
  - Checks `isSuccess ?? IsSuccess`. If `false`, aggregates `message` and `errors` into a thrown `Error`.
  - Extracts and returns `value.data ?? value.Data`, or falls back to returning `value as T` directly for endpoints that return raw DTOs or arrays.

### Binary Downloads
- `apiRequestBinary<T>` uses the same bearer-token and 401 redirect behavior for Excel/PDF exports.
- It reads `Content-Disposition` for server filenames, falls back to a caller-provided filename, and returns a browser `Blob`.
- The shared implementation is used by invoice/folio and Trial Balance exports.
- Generic report families now cover Cashier, Management, Revenue, Reservations,
  Guest, Occupancy, Package, Restaurant, Maintenance, Purchasing, and Treasury
  report routes. These families use explicit route literals and typed
  `apiRequest`/`apiRequestBinary` calls.
- The Reports > Occupancy UI consumes `getOccupancyReport` and
  `exportOccupancyReport` directly for guide-specific occupancy report kinds.
- The Pricing > Package Reports tab consumes `getPackageReport` for active,
  changes, revenue, and utilization report kinds.
- The Reports > Hotel Daily Summary tab consumes the dedicated Management
  summary and Excel/PDF export helpers in `Reports.ts`.

---

## 2. API File Organization & Explicit Endpoint Convention

> [!IMPORTANT]
> **Explicit Endpoint Paths (No `basePath`)**:
> As mandated by [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md), all API files write out full literal endpoint strings directly in every `apiRequest` call (e.g. `path: 'additional-services'`, `path: \`additional-services/\${id}\``, `path: '/reservations'`). Route prefix variables (`basePath`, `BASE_PATH`) are strictly prohibited to ensure every backend route can be found immediately using global text search.

API modules are located in two places depending on domain evolution:

1. **Central Shared APIs (`app/src/shared/apis/*.ts`)**:
   - PMS Reservations (`PmsReservation.ts`, `reservationsApi.ts`, `LocalReservations.ts`, `OptionalReservation.ts`)
   - Front Office & Ops (`RoomPlan.ts`, `Ops.ts`, `CashierShift.ts`, `DailyDashboard.ts`, `FrontOfficeApi.ts`, `frontOfficeComplaintsApi.ts`, `Requests.ts`)
   - Pricing & Inventory (`LocalAri.ts`, `RatePlans.ts`, `PerPersonPricing.ts`, `GroupPricingRule.ts`, `Packages.ts`, `AdminMealPlan.ts`, `AdditionalServices.ts`, `roomsApi.ts`, `pmsRoomsApi.ts`, `roomTypesApi.ts`)
   - Corporate & Groups (`CorporateAccount.ts`, `CorporateContract.ts`, `CorporateReservation.ts`, `corporateCancellationPoliciesApi.ts`, `GroupContract.ts`, `GroupReservations.ts`, `reservationPoliciesApi.ts`)
   - Maintenance (`maintenanceRequestsApi.ts`, `preventiveMaintenanceApi.ts`, `maintenanceItemsApi.ts`, `maintenanceCategoriesApi.ts`, `maintenanceUnitsApi.ts`, `maintenanceIssuesApi.ts`, `maintenancePurchasesApi.ts`, `notificationsApi.ts`)
   - Restaurant (`restaurantRestaurantsApi.ts`, `restaurantWarehousesApi.ts`, `restaurantUnitsApi.ts`, `restaurantMaterialsApi.ts`, `restaurantMaterialRequestsApi.ts`, `restaurantProductsApi.ts`, `restaurantMealsApi.ts`, `restaurantCouponsApi.ts`, `restaurantInventoryApi.ts`)
   - Auth, Guests, Reports, Night Audit & Financial (`AuthAPi.ts`, `guestsApi.ts`, `Reports.ts`, `nightAuditApi.ts`, `AdminFinancialSettings.ts`, `housekeepingApi.ts`, `housekeepingReportsApi.ts`). `guestsApi.ts` includes the typed, cancellable `GET /reports/guests/daily` service; `housekeepingReportsApi.ts` includes the typed, cancellable Housekeeping Room Status service. Each report's data and request state lives in its existing domain Redux key.
   - The Reports API includes typed, cancellable report services for `GET /reports/reservations/period`, `GET /reports/occupancy/daily`, and `GET /reports/revenue/daily`, wired to the existing reports Redux slice and their dedicated Reports workspace tabs/views.

2. **Domain-Scoped Shared Folders (`app/src/shared/*shared/`)**:
   - **Accounting**: `app/src/shared/Accountingshared/` (`ownersApi.ts`, `roomManagementContractsApi.ts`)
   - **Housekeeping (HK)**: `app/src/shared/HKshared/api/` (`hkmInventoryCategoriesApi.ts`, `hkmInventoryItemsApi.ts`, `hkmInventoryUnitsApi.ts`, `hkmIssuesApi.ts`, `hkmPurchasesApi.ts`, `hkmReceptionAssignmentsApi.ts`, `lostAndFoundApi.ts`, `lostFoundCategoriesApi.ts`)
   - **HRM**: `app/src/shared/HRMshared/api/` (`departmentsApi.ts`, `positionsApi.ts`, `shiftsApi.ts`, `shiftAssignmentsApi.ts`, `hrEmployeesApi.ts`, `hrManagementApi.ts`, `leavesApi.ts`, `bonusesApi.ts`, `deductionsApi.ts`, `terminationsApi.ts`, `payrollApi.ts`, `payrollProcessingApi.ts`)
   - **Laundry**: `app/src/shared/Laundryshared/api/` (`laundryInventoryCategoriesApi.ts`, `laundryInventoryItemsApi.ts`, `laundryInventoryUnitsApi.ts`, `laundryIssuesApi.ts`, `laundryPurchasesApi.ts`, `laundryTypesApi.ts`)
   - **Purchasing**: `app/src/shared/Purchaseshared/api/` (`suppliersApi.ts`, `supplierPurchasesApi.ts`, `purchasingAdvancesApi.ts`, `purchasingPaymentsApi.ts`, `purchasingInstallmentsApi.ts`, `supplierFinanceApi.ts`, `inventoryTransfersApi.ts`)

---

## 3. Redux Toolkit Store (`app/src/store/store.ts`)

The global Redux store ([store.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/store.ts)) combines **85 feature slices** from `app/src/features/` and attaches `mutationToastMiddleware` ([mutationToastMiddleware.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/mutationToastMiddleware.ts)) to automatically surface Sonner feedback for any fulfilled or rejected mutation thunk when not manually handled by the UI. Typed hooks (`useAppDispatch`, `useAppSelector`) are exported from [hooks.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/hooks.ts).

### Store Slices by Domain

| Domain | Registered Store Keys in `RootState` |
| :--- | :--- |
| **PMS & Front Office** | `reservations`, `reservationDraft`, `otaReservationDraft`, `optionalReservations`, `localReservations`, `pms`, `pmsRooms`, `roomPlan`, `guests`, `shift`, `ops`, `requests`, `frontOfficeComplaints`, `dashboard`, `notifications`, `localAri` |
| **Rooms, Rates & Pricing** | `roomTypes`, `rooms`, `ratePlans`, `perPersonPricing`, `groupPricing`, `packages`, `mealPlans`, `additionalServices` |
| **Corporate & Groups** | `corporateAccounts`, `corporateContract`, `corporateCancellationPolicies`, `groupContract` |
| **Housekeeping (HK)** | `housekeeping`, `hkmInventoryUnits`, `hkmInventoryCategories`, `hkmInventoryItems`, `hkmIssues`, `hkmPurchases`, `hkmReceptionAssignments`, `lostFoundCategories`, `lostAndFound` |
| **Maintenance** | `maintenanceItems`, `maintenanceIssues`, `maintenancePurchases`, `maintenanceCategories`, `maintenanceUnits`, `maintenanceRequests`, `preventiveMaintenance` |
| **Laundry** | `laundryInventoryItems`, `laundryInventoryCategories`, `laundryInventoryUnits`, `laundryTypes`, `laundryIssues`, `laundryPurchases` |
| **Purchasing** | `suppliers`, `supplierPurchases`, `purchasingAdvances`, `purchasingPayments`, `purchasingInstallments`, `supplierFinance`, `inventoryTransfers` |
| **Restaurant & POS** | `restaurantUnits`, `restaurantMaterials`, `restaurantProducts`, `restaurantMeals`, `restaurantCoupons`, `restaurantRestaurants`, `restaurantWarehouses`, `restaurantInventory`, `restaurantMaterialRequests` |
| **HRM** | `departments`, `hrShifts`, `shiftAssignments`, `positions`, `hrEmployees`, `bonuses`, `deductions`, `hrLeaves`, `hrPayroll`, `hrTerminations`, `hrManagement` |
| **Accounting, Admin & Auth** | `auth`, `owners`, `roomManagementContracts`, `financialSettings`, `reports` |
| **Night Audit** | `nightAudit` |

The existing `reports` Redux key also stores Reservations Period, Daily
Occupancy, Daily Revenue, Department Performance, and Reservations Without
Deposit report data, request status, and errors in `reportsSlice.ts`; this adds
no new store slice. Both Management report requests use request-ID guards to
ignore stale responses.
The existing `housekeeping` Redux key also stores the projected Room Status
report, request status, and isolated error/request ID in
`housekeepingSlice.ts`; its API helper is
`getHousekeepingRoomStatusReport` in `housekeepingReportsApi.ts`. The report
retains only documented summary and room-row fields; productivity rows are
omitted pending schema verification.
The existing `guests` Redux key also stores Daily Guest Report and Adults &
Children summary data, request statuses, and isolated errors/request IDs in
`guestsSlice.ts`; this adds no new store slice. The Adults & Children service
projects only documented metadata and aggregates, excluding its incomplete
identity/contact detail rows from Redux.
The existing `nightAudit` Redux key also stores Cashier Daily and Night Audit
Closing report responses, request statuses, and isolated errors/request IDs in
`nightAuditSlice.ts`; their API helpers are `getCashierDailyReport` and
`getNightAuditClosingReport` in `nightAuditApi.ts`.
The existing `treasury` Redux key also stores the projected Treasury Balances,
Daily Summary, and Deposits and Withdrawals reports, request statuses, and
isolated errors/request IDs in `treasurySlice.ts`; their API helpers are
`getTreasuryBalancesReport`, `getTreasuryDailySummaryReport`, and
`getTreasuryDepositsWithdrawalsReport`, `getTreasurySafeTransfersReport`,
`getTreasuryStatementReport`, and `getTreasuryTransactionsReport` in
`treasuryApi.ts`. Safe Transfers, Statement, and Transactions use the
guide-documented shared summary/account projection. Transaction/detail rows are
omitted pending schema verification, and pagination awaits live validation.
