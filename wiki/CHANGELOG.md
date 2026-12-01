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

### [2026-12-01] - Keep Sales & Revenue Dept Sidebar When Viewing Corporate Contract Details
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: `03-corporate-groups-sales`
- **Files Changed**:
  - `app/src/pages/SalesAndRevenuePages/dashboard/SalesAndRevenueDashboardPage.tsx`
  - `app/src/pages/salesRevenue/CorporateAccountDetails.tsx`
  - `app/src/pages/salesRevenue/CorporateContractDetailsPage.tsx`
- **Summary**:
  - Updated `CorporateAccountDetails.tsx` to navigate to `routes.salesAndRevenue.corporateContractDetails` when opened from the Sales & Revenue Dept (`/sales-and-revenue/*`), instead of `routes.salesRevenue.corporateContractDetails` (which mounted `DashboardLayout` / Reservations sidebar).
  - Updated `SalesAndRevenueDashboardPage.tsx` `ActivePage()` to render `CorporateContractDetailsPage` for `routes.salesAndRevenue.corporateContractDetails`.
  - Updated `CorporateContractDetailsPage.tsx` back links (`Back to Corporate Account` / `Back to Corporate Accounts`) to preserve the active department route prefix (`/sales-and-revenue/corporate-account` vs `/sales-revenue/corporate-account`).
- **Wiki Pages Updated**:
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/CHANGELOG.md`

### [2026-12-01] - Sync Normal Reservations Redux Table After Creating Local Reservations
- **Type**: `Fix` | `API/Model`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/features/pms/pmsSlice.ts`
  - `app/src/widgets/reservations/NewReservationModal/NewReservationModal.tsx`
  - `app/src/pages/reservations/ReservationsPage.tsx`
- **Summary**:
  - Added Redux Toolkit `extraReducers` in `pmsSlice.ts` listening to `createLocalReservation.fulfilled`, `editLocalReservation.fulfilled`, `cancelLocalReservationThunk.fulfilled`, and `removeLocalReservation.fulfilled` (plus updating `reservationsTableRows` on `checkInPmsReservation.fulfilled`) so `state.pms.reservationsTableRows` and `state.pms.reservations` stay synchronized immediately in Redux.
  - Updated `NewReservationModal.tsx` to dispatch `braun:reservations-refresh` with the created/converted `checkInDate` and show the actual returned booking reference/ID in the confirmation dialog instead of a hardcoded placeholder.
  - Updated `ReservationsPage.tsx` `braun:reservations-refresh` listener to expand `checkInFrom`/`checkInTo` if needed so newly created reservations outside the current month filter appear in the Normal Reservations table immediately.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-01] - Fix Report Default Date Ranges on First Day of Month & Forecast Tabs
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportFilters.tsx`
- **Summary**:
  - Replaced single-day `getMonthStart()..getToday()` collision on the 1st of each month (e.g., `2026-12-01`..`2026-12-01`) with tab-aware defaults via `getDefaultDateRange(tab)`: forecast/pace tabs (`occupancy`, `pace`) default to `today`..`+30 days`, while historical tabs default to month-to-date or trailing 30 days on day 1 of a month.
  - Preserved user-selected dates once manually customized (`hasCustomDates`) and enforced `min`/`max` ordering and required non-empty date selection (`allowClear={false}`) in `ReportFilters.tsx`.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/CHANGELOG.md`

### [2026-12-01] - Restore Rich Charts & Tables in Reports Module Using Real Backend Endpoints
- **Type**: `Feature` | `UI/UX` | `API/Model`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/models/Report.ts`, `app/src/shared/apis/Reports.ts`, `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`, `app/src/pages/reports/utils/reportAggregations.ts` (new)
  - `app/src/pages/reports/components/KpiTrendCharts.tsx` (new), `app/src/pages/reports/components/KpiOverviewSection.tsx` (new), `app/src/pages/reports/components/KpiArrivalsAndExportSection.tsx` (new)
  - `app/src/pages/reports/components/RevenueAnalyticsTab.tsx`, `app/src/pages/reports/components/OccupancyForecastTab.tsx`, `app/src/pages/reports/components/PaceReportTab.tsx`
- **Summary**:
  - Added `getManagementDashboard` (`GET /api/reports/management/dashboard`) and `getManagementLos` (`GET /api/reports/management/los`) to `Reports.ts`, `Report.ts`, and `reportsSlice.ts`.
  - Restored full visual density across report tabs strictly from live backend endpoints:
    - **KPI Dashboard**: Added live 3-chart trend row (`Occupancy Trend`, `ADR Trend`, `Room Revenue Trend` via `management/dashboard`), `Room Status Overview` donut (`fetchRooms`), `Channel Performance` summary table (`reports/channel-performance`), and `Today's Arrivals & Check-ins` (`pms/reports/daily-checkins`).
    - **Revenue Analytics**: Added live `Room Revenue Trend` (`management/dashboard`), `Revenue by Booking Type` breakdown (`reports/production`), and `Revenue by Booking Channel` table (`reports/channel-performance`) alongside `Revenue Breakdown` pie.
    - **Occupancy & Forecast**: Added live `Avg. Length of Stay Trend` (`management/los`) and `Occupied vs Available Rooms` stacked chart (`management/dashboard`).
    - **Pace Report**: Added live `Weekly Booking Pace Comparison` bar chart (`weeklyPace` from `reports/pace`).
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/CHANGELOG.md`

### [2026-12-01] - Clean Dummy Data from Reports Module & Wire Production Report to Backend
- **Type**: `Refactor` | `UI/UX` | `API/Model`
- **Module(s)**: `10-accounting-admin-reports`, `03-corporate-groups-sales`
- **Files Changed**:
  - Reports (`app/src/pages/reports/`): `ReportsPage.tsx`, `components/ReportTabs.tsx`, `components/ReportExportActions.tsx` (new), `components/RevenueAnalyticsTab.tsx`, `components/OccupancyForecastTab.tsx`, `components/PaceReportTab.tsx`, `components/ChannelPerformanceTab.tsx`, `components/CancellationTab.tsx`
  - Deleted dummy report files: `app/src/pages/reports/dummyData.ts`, `app/src/pages/reports/components/ReportCharts.tsx`, `app/src/pages/reports/components/ReportStatuses.tsx`, `app/src/pages/reports/components/ReportExportOptions.tsx`
  - Shared Reports API/State/Models: `app/src/models/Report.ts`, `app/src/shared/apis/Reports.ts`, `app/src/features/reports/reportsSlice.ts`
  - Sales & Revenue Production Report: `app/src/pages/salesRevenue/ProductionReportPage.tsx`, `app/src/pages/salesRevenue/components/RevenueByBookingType.tsx`, `app/src/pages/salesRevenue/components/TopRevenueSources.tsx`, `app/src/pages/salesRevenue/popups/RevenueByBookingType/RevenueSourceDetailsPopup.tsx`
- **Summary**:
  - Removed all `dummyData.ts`-backed charts, tables, and fallback values from all 6 tabs of `ReportsPage.tsx` (`KPI Dashboard`, `Revenue Analytics`, `Occupancy & Forecast`, `Pace Report`, `Channel Performance`, `Cancellation & No Show`) so only live backend-fetched metrics and charts remain.
  - Replaced duplicate `'Preparing Excel/PDF export...'` stubs across all 6 tabs with a shared `ReportExportActions` bar notifying users that Excel/PDF export will be implemented later in the backend (`window.print()` kept for Print Report).
  - Fixed `getMonthStart()` and `getToday()` in `ReportsPage.tsx` to use local `YYYY-MM-DD` formatting instead of UTC `.toISOString()`.
  - Wired `ProductionReportPage.tsx`, `RevenueByBookingType.tsx`, and `TopRevenueSources.tsx` to `GET /api/reports/production` and `GET /api/reports/production/export`, and wired `RevenueSourceDetailsPopup.tsx` to `GET /api/local/reservations/unified`.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Refresh Treasury & Cash Drawers Visual System
- **Type**: `UI/UX`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx`
- **Summary**:
  - Reworked the Treasury workspace with a branded Accounting header, live operating-summary cards, elevated table containers, and solid active tab styling.
  - Applied a consistent action-color hierarchy: blue for primary actions and transfers, green for successful/enable actions, amber for reversible actions, and red for disabling or rejecting actions. Busy actions are disabled to prevent accidental repeat submissions.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Replace All Raw Date Inputs with Shared AppDatePicker
- **Type**: `UI/UX` | `Refactor`
- **Module(s)**: `01-pms-front-office`, `02-rooms-rates-pricing`, `03-corporate-groups-sales`, `04-housekeeping`, `05-maintenance`, `06-laundry`, `07-purchasing-suppliers`, `08-restaurant-pos`, `09-hrm`, `10-accounting-admin-reports`, `11-night-audit`, `architecture`
- **Files Changed**:
  - Shared UI: `app/src/shared/ui/AppDatePicker.tsx` (new), `app/src/pages/nightAudit/components/NightAuditDatePicker.tsx` (compatibility re-export)
  - Front Office / Reservations: `app/src/pages/dashboard/modals/SearchReservationModal.tsx`, `app/src/pages/guests/GuestsPage.tsx`, `app/src/pages/reservations/ReservationsPage.tsx`, `app/src/pages/reservations/pupops/extendStay/steps/ExtendStayStep1.tsx`, `app/src/pages/reservations/optionalReservations/OptionalReservationsTab.tsx`, `app/src/pages/inHouseList/InHouseListPage.tsx`, `app/src/pages/inHouseList/ExportInHouseListPopup.tsx`, `app/src/pages/roomAllocation/RoomAllocationPage.tsx`, `app/src/pages/roomPlan/popups/RoomPlanServiceBlockPopup.tsx`, `app/src/pages/roomPlan/popups/moveRoom/MoveRoomStep1Popup.tsx`, `app/src/pages/groupReservations/GroupReservationsPage.tsx`, `app/src/pages/servicesRequests/ServicesRequestsPage.tsx`, `app/src/widgets/reservations/CorporateReservationModal/CorporateReservationModal.tsx`, `app/src/widgets/reservations/ExtendStayModal/steps/ExtendStayStep1.tsx`, `app/src/widgets/reservations/ExtendStayModal/steps/ExtendStayStep2.tsx`, `app/src/widgets/reservations/GroupReservationModal/GroupReservationModal.tsx`, `app/src/widgets/reservations/NewReservationModal/steps/NewReservationStep2.tsx`, `app/src/widgets/reservations/OtaReservationModal/OtaReservationStep1.tsx`, `app/src/widgets/reservations/OtaReservationModal/OtaReservationStep2.tsx`
  - Sales / Pricing / Policies: `app/src/pages/salesRevenue/PricingPage.tsx`, `app/src/pages/salesRevenue/CorporateContractDetailsPage.tsx`, `app/src/pages/salesRevenue/popups/corporateAccount/CorporateContractDetailsPopup.tsx`, `app/src/pages/salesRevenue/popups/corporateAccount/RenewContractPopup.tsx`, `app/src/pages/salesRevenue/popups/groupContracts/CreateGroupContractPopup.tsx`, `app/src/pages/salesRevenue/popups/groupContracts/EditGroupContractPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/AddGroupPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/AddInclusionPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/AddLocalPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/AddOtaPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/AddPerPersonPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/BulkEditPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/EditGroupPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/pricing/EditPerPersonPricingPopup.tsx`, `app/src/pages/salesRevenue/popups/RevenueByBookingType/RevenueSourceDetailsPopup.tsx`, `app/src/pages/policies/components/ReservationPoliciesPage.tsx`
  - Housekeeping: `app/src/pages/HKPages/inventory/components/modals/ReorderRequestModal.tsx`, `app/src/pages/HKPages/purchases/components/EditHKPurchaseModal.tsx`, `app/src/pages/HKPages/purchases/components/HKPurchasesFilterBar.tsx`, `app/src/pages/HKPages/purchases/components/NewHKPurchaseModal.tsx`, `app/src/pages/HKPages/roomStatus/components/RoomStatusHKTab.tsx`
  - Maintenance: `app/src/pages/maintenance/AssetsEquipmentPage.tsx`, `app/src/pages/maintenance/PreventiveMaintenancePageContent.tsx`, `app/src/pages/maintenance/purchases/components/EditPurchaseRequestModal.tsx`, `app/src/pages/maintenance/purchases/components/NewPurchaseRequestModal.tsx`, `app/src/pages/maintenance/purchases/components/PurchasesFilterBar.tsx`
  - Laundry: `app/src/pages/laundry/components/RequestsSearchFilters.tsx`, `app/src/pages/laundry/inventory/components/LaundryPurchasesFilterBar.tsx`, `app/src/pages/laundry/inventory/components/modals/EditLaundryPurchaseModal.tsx`, `app/src/pages/laundry/inventory/components/modals/LaundryReorderRequestModal.tsx`, `app/src/pages/laundry/inventory/components/modals/NewLaundryPurchaseModal.tsx`
  - Purchasing: `app/src/pages/PurchasePages/advances/components/PurchasingAdvancesFilters.tsx`, `app/src/pages/PurchasePages/installments/components/PurchasingInstallmentsFilters.tsx`, `app/src/pages/PurchasePages/supplierPurchases/components/SupplierPurchasesFilters.tsx`, `app/src/pages/PurchasePages/transactions/components/PurchasingTransactionsFilters.tsx`, `app/src/pages/PurchasePages/transfers/components/PurchasingTransfersFilters.tsx`
  - POS: `app/src/pages/POSPages/restaurant/components/inventory/InventoryTab.tsx`, `app/src/pages/POSPages/restaurant/components/warehouse/WarehouseTab.tsx`
  - HRM: `app/src/pages/HRMPages/employees/components/modals/InitiateTerminationModal.tsx`, `app/src/pages/HRMPages/leaveManagement/components/LeaveManagementFilters.tsx`, `app/src/pages/HRMPages/leaveManagement/popups/ExtendLeavePopup.tsx`, `app/src/pages/HRMPages/leaveManagement/popups/NewLeaveRequestPopup.tsx`, `app/src/pages/HRMPages/salaryIncrements/components/modals/AddIncrementModal.tsx`, `app/src/pages/HRMPages/shiftManagement/components/AssignEmployeePopup.tsx`, `app/src/pages/HRMPages/shiftManagement/components/ShiftTransferPopup.tsx`, `app/src/pages/HRMPages/shiftManagement/components/WeekDatePicker.tsx`
  - Reports: `app/src/pages/reports/components/ReportFilters.tsx`
- **Summary**:
  - Replaced every raw `<input type="date">` in `app/src` with the shared, styled `AppDatePicker`, including the HRM week picker (previously a hidden native input + `showPicker()`).
  - Hardened `AppDatePicker` with `min`/`max` disabled-day logic, `disabled`, `name`/`required` hidden form input, `invalid` styling, clear control, and viewport-clamped portal rendering so calendars are never clipped by modal `overflow-hidden` containers; popovers flip above the trigger when needed and reposition on scroll/resize.
  - Wired date constraints through the migrated forms (check-in/check-out minimums, stay and pricing ranges, move-room dates), converted uncontrolled maintenance date fields to controlled state, and repaired broken setter names left by the earlier partial migration.
  - Verification: zero `type="date"` matches remain in `app/src`; TypeScript comparison shows **0 new errors** (169 baseline → 161, 8 pre-existing errors resolved); production Vite build succeeds (only the existing >500 kB chunk warning).
- **Wiki Pages Updated**:
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Standardize Treasury Tabs to System-Wide Tab Style
- **Type**: `UI/UX`
- **Module(s)**: [10-accounting-admin-reports](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md)
- **Files Changed**:
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx`
- **Summary**:
  - Replaced the custom pill-button tabs (rounded blue `bg-[#0B4EA2]` pills) in the Treasury page with the standard system tab bar: white card container with `border-b-[3px] border-[#0B4EA2]` active indicator and `flex-1` tab buttons, matching `PoliciesTabNav.tsx`, `ReportTabs.tsx`, and `InventoryTabs.tsx`.
  - Added icons to each tab button (`Landmark`, `ArrowLeftRight`, `Wallet`, `CalendarDays`).
- **Wiki Pages Updated**:
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Standardize Treasury & Cancel Night Audit Modals with Shared Modal & Top-Right Close Button
- **Type**: `UI/UX`
- **Module(s)**: [10-accounting-admin-reports](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md), [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx`
  - `app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx`
- **Summary**:
  - Replaced raw overlay `div`s with the shared `<Modal>` component (`app/src/shared/ui/Modal.tsx`) across all 6 Treasury modals and the Cancel Night Audit modal.
  - Added the standard `#0B4EA2` blue modal header with a top-right `X` close button, labeled form fields, and consistent footer styling matching the rest of the system (e.g. `OwnerModal.tsx`).
- **Wiki Pages Updated**:
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Move Treasury & Cash Drawers from Night Audit to Accounting
- **Type**: `Refactor` | `UI/UX`
- **Module(s)**: [10-accounting-admin-reports](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md), [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx` (moved from `app/src/pages/nightAudit/treasury/TreasuryManagementPage.tsx` and wrapped in `AccountingLayout`)
  - `app/src/shared/lib/routes.ts`
  - `app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx`
  - `app/src/widgets/layout/AccountingLayout/AccountingSidebar.tsx`
  - `app/src/App.tsx`
- **Summary**:
  - Moved the Treasury & Cash Drawers section out of Night Audit (`/night-audit/treasury` / `/nachtaudit/tresor`) and into the Accounting department (`/accounting/treasury` / `/buchhaltung/tresor`).
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Remove Manual Refresh Button from Treasury Management Page
- **Type**: `Fix`
- **Module(s)**: `11-night-audit`
- **Files Changed**:
  - `app/src/pages/nightAudit/treasury/TreasuryManagementPage.tsx`
- **Summary**:
  - Removed the manual Refresh button, `RefreshCw` icon import, and `reload` helper from `TreasuryManagementPage.tsx`. Data refreshes automatically via Redux Toolkit thunks on mount and after mutations.
- **Wiki Pages Updated**:
  - `wiki/CHANGELOG.md`

### [2026-11-30] - Full PMS Endpoints Audit, Night Audit History/Cancel, Stay/Finance/Folio APIs & Treasury Subsystem
- **Type**: `Feature` | `API/Model` | `UI/UX`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md), [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - `app/src/models/BusinessDate.ts`, `app/src/models/CashierShift.ts`, `app/src/models/ReservationFinance.ts`, `app/src/models/Treasury.ts`
  - `app/src/shared/apis/LocalReservations.ts`, `app/src/shared/apis/PmsReservation.ts`, `app/src/shared/apis/CashierShift.ts`, `app/src/shared/apis/nightAuditApi.ts`, `app/src/shared/apis/stayApi.ts`, `app/src/shared/apis/reservationFinanceApi.ts`, `app/src/shared/apis/treasuryApi.ts`
  - `app/src/features/localReservations/localReservationsSlice.ts`, `app/src/features/nightAudit/nightAuditSlice.ts`, `app/src/features/treasury/treasurySlice.ts`, `app/src/store/store.ts`
  - `app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx`, `app/src/pages/nightAudit/treasury/TreasuryManagementPage.tsx`, `app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx`
  - `app/src/shared/lib/routes.ts`, `app/src/App.tsx`
- **Summary**:
  - Verified all 84 endpoints in `docs/PMS_Endpoints_Report_AR.md` against live Swagger (`/swagger/v1/swagger.json`).
  - Added `cancelLocalReservation`, `assignPmsReservationMealPlan`, `saveReservationGuarantee`, `getCashierShiftsHistory`, `getCashierTransfers`, and `getBusinessDateHistory`.
  - Added Night Audit `by-date`, `history`, and `cancel` APIs + thunks and wired **Cancel Audit** modal and **Audit & Business Date History** tabs into `NightAuditDashboardPage`.
  - Created `stayApi.ts` (`arrivals`, `in-house`, `due-out`, `stayovers`, `departures`, `unassign-room`, `move-room`, `extend`, `early-check-out`) and `reservationFinanceApi.ts` (charges, void, deposits/allocate/void, discounts, refunds, folios/windows/transfer-to-ar/reopen).
  - Built the **Treasury & Cash Drawers** subsystem (`Treasury.ts`, `treasuryApi.ts`, `treasurySlice.ts`, `TreasuryManagementPage.tsx`, route `/night-audit/treasury` / `/nachtaudit/tresor`) covering all 15 `TreasuryController` endpoints.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`, `wiki/modules/11-night-audit.md`

### [2026-11-30] - Align Local Reservation Create Schema & UI with Updated Endpoint
- **Type**: `API/Model` | `UI/UX`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - `app/src/models/LocalReservation.ts`
  - `app/src/widgets/reservations/NewReservationModal/NewReservationModal.tsx`
  - `app/src/widgets/reservations/NewReservationModal/steps/step4/Step4PaymentForm.tsx`
- **Summary**:
  - Removed `pricePerNight` from `roomRequests[]`, `price` from `selectedServices[]` and `selectedMealPlans[]`, and top-level `discountPercentage`, `paymentMethod`, and `guarantee` from `CreateLocalReservationRequest` and the local reservation payload builder, matching the updated `POST /api/local/reservations` contract where financials are auto-calculated.
  - Updated Step 4 of `NewReservationModal` (`Step4PaymentForm.tsx`) to display the Reservation Financial Summary without `Guarantee & Payment Card`, `Payment Method`, or `Currency` inputs, defaulting `currency` to `'USD'` in the create payload.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`

### [2026-09-27] - Fixed Check In Today Modal Not Displaying Paginated API Response
- **Type**: `Fix`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - [app/src/shared/apis/PmsReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/PmsReservation.ts)
- **Summary**:
  - Fixed `getPmsReservations` function to properly handle paginated API responses from `/local/reservations/by-date` endpoint. The endpoint returns data in an `{items: [...], totalCount, pageNumber, ...}` structure, but the function was treating it as a direct array, causing Check In Today modal to show no data despite successful API calls with results.
  - Updated response unwrapping logic to extract the `items` array from paginated responses before mapping guest names and channel info.
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)
  - [wiki/modules/01-pms-front-office.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)

---

### [2026-11-29] - Replaced Reservation Dash Fallback with Stay Type & Payment Status
- **Type**: `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx)
- **Summary**:
  - Replaced the `—` fallback when `reservationNumber` is `null` with `<sourceType> Stay` (or `groupName` / `corporateAccountName`) and `<reservationType> • <paymentStatus>`.
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Prevented Double-Submission & Synced CloseShiftAuditModal State
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx)
  - [app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx)
  - [app/src/pages/nightAudit/noShows/ProcessNoShowsModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/ProcessNoShowsModal.tsx)
- **Summary**:
  - Added synchronous `isClosingShift` lock and `if (submitting) return` guards so rapid double-clicks cannot trigger duplicate `closeShift` requests, disabled the close/cancel controls while loading, and synced `CloseShiftAuditModal` inputs (`actualCashAmount`, `varianceReason`, `notes`) whenever a shift is selected.
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Removed Raw Backend GUID Displays from Night Audit UI
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
  - [app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx)
  - [app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx)
  - [app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx)
  - [app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx)
- **Summary**:
  - Removed all truncated raw GUIDs (`shiftId`, `corporateContractId`, `reservationId`, `corporateAccountId`) from user-facing Night Audit tables and replaced them with human-readable labels (`<ShiftType> Shift` + currency, `Corporate Block #<n>`, `—`, `Corporate Account`).
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Added All 9 Cashier Movement Types to RecordMovementModal
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx)
- **Summary**:
  - Updated `MOVEMENT_TYPES` in `RecordMovementModal.tsx` to include all 9 `CashierMovementType` enum values (`OpeningFloat`, `CashReceipt`, `CashRefund`, `PaidOut`, `CashDrop`, `DrawerTransferIn`, `DrawerTransferOut`, `CashAdjustment`, `CashRefundReceivedBack`).
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Fixed Night Audit Drawer & Modal Bottom Gap Caused by Parent `space-y-6` Margin
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/cashierReconciliation/ShiftAuditDrawer.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/ShiftAuditDrawer.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
  - [app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx)
  - [app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx)
- **Summary**:
  - Moved fixed overlays (`ShiftAuditDrawer`, `CloseShiftAuditModal`, `RecordMovementModal`, `StartNightAuditModal`, `CompleteNightAuditModal`, `ProcessNoShowsModal`) outside `<div className="space-y-6 py-6">` so Tailwind's `space-y-6` no longer injects `margin-top: 24px` onto `fixed inset-0` overlays, and updated `ShiftAuditDrawer` to `h-dvh` so the drawer always spans the full viewport height cleanly.
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Enforced Required Fields Across Night Audit Modals
- **Type**: `Fix` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/RecordMovementModal.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx)
  - [app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx)
  - [app/src/pages/nightAudit/noShows/ProcessNoShowsModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/ProcessNoShowsModal.tsx)
- **Summary**:
  - Made `Description *` and `Reference *` required in `RecordMovementModal.tsx` (matching the API requirement `"Cash movement description is required"`), and converted all remaining `(Optional)` text fields (`Closing Notes *`, `Auditor Notes *`, `External Reference *`) in Night Audit modals to required inputs.
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Added Night Audit Pages & Endpoints Summary Document
- **Type**: `Docs`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [docs/Night_Audit_Pages_And_Endpoints_Summary.md](file:///c:/Users/VIP/Desktop/work/Braun/docs/Night_Audit_Pages_And_Endpoints_Summary.md)
- **Summary**:
  - Created a concise page-by-page reference documenting what each of the 6 Night Audit subsystem pages (and global header/sidebar) does and listing every endpoint and service function used (system-focused wording).
- **Wiki Pages Updated**:
  - [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md)

---

### [2026-11-29] - Replaced Native Date Inputs with Custom Braun-Styled NightAuditDatePicker
- **Type**: `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/pages/nightAudit/components/NightAuditDatePicker.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/components/NightAuditDatePicker.tsx)
  - [app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/StartNightAuditModal.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
  - [app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx)
  - [app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx)
  - [app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx)
  - [app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx)
- **Summary**:
  - Built a custom Braun-themed popover calendar date picker (`NightAuditDatePicker.tsx`) with month/year selectors, formatted date display, active property Business Date highlighting, quick `Business Date` / `Today` / `Clear` actions, and smooth hover/focus styling.
  - Replaced all default browser `<input type="date">` controls across the Night Audit subsystem.
- **Wiki Pages Updated**:
  - [wiki/modules/11-night-audit.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)

---

### [2026-11-29] - Removed Manual Refresh Buttons in Night Audit in Favor of Automatic Redux State Updates
- **Type**: `UI/UX` | `Refactor`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
- **Files Changed**:
  - [app/src/features/nightAudit/nightAuditSlice.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/features/nightAudit/nightAuditSlice.ts)
  - [app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/dashboard/NightAuditDashboardPage.tsx)
  - [app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/cashierReconciliation/CashierReconciliationPage.tsx)
  - [app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/exceptions/PreAuditExceptionsPage.tsx)
  - [app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/noShows/NoShowsAuditPage.tsx)
  - [app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/corporateAllotments/CorporateAllotmentsAuditPage.tsx)
  - [app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/nightAudit/trialBalance/TrialBalanceAuditPage.tsx)
- **Summary**:
  - Removed all manual `Refresh` buttons from the 6 Night Audit subsystem pages so the UI stays clean and relies on reactive Redux Toolkit state.
  - Updated `nightAuditSlice.ts` mutation thunks (`startNightAuditThunk`, `completeNightAuditThunk`, `processNoShowsThunk`, `closeShiftInAuditThunk`, `recordShiftMovementThunk`, `releaseCorporateAllotmentsThunk`) to automatically synchronize all dependent Redux state after each API call.
- **Wiki Pages Updated**:
  - [wiki/modules/11-night-audit.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)

---

### [2026-11-29] - Added Standalone Night Audit Subsystem to Select System Hub
- **Type**: `Feature` | `API/Model` | `UI/UX`
- **Module(s)**: [11-night-audit](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md), [10-accounting-admin-reports](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/10-accounting-admin-reports.md)
- **Files Changed**:
  - [app/src/pages/systems/SystemSelectionPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/SystemSelectionPage.tsx)
  - [app/src/pages/systems/locales/de.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/systems/locales/de.ts)
  - [app/src/shared/lib/routes.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/lib/routes.ts)
  - [app/src/App.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/App.tsx)
  - [app/src/store/store.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/store/store.ts)
  - [app/src/models/BusinessDate.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/BusinessDate.ts)
  - [app/src/models/CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CashierShift.ts)
  - [app/src/models/NightAudit.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/NightAudit.ts)
  - [app/src/shared/apis/CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CashierShift.ts)
  - [app/src/shared/apis/nightAuditApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/nightAuditApi.ts)
  - [app/src/features/nightAudit/nightAuditSlice.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/features/nightAudit/nightAuditSlice.ts)
  - `app/src/widgets/layout/NightAuditLayout/*` (`NightAuditLayout.tsx`, `NightAuditSidebar.tsx`, `NightAuditHeader.tsx`)
  - `app/src/pages/nightAudit/*` (6 pages, 6 modals/drawers, EN/DE translation boundary, and UTC timestamp formatters)
- **Summary**:
  - Added the **Night Audit** card to `/systems` with matching visual design and bilingual EN/DE routes (`/night-audit/*` and `/nachtaudit/*`).
  - Built 6 backend-verified Night Audit pages: Audit Command Center (Start/Re-Validate/Complete with 5-step pipeline and manager override), Cashier Shift Reconciliation (inspect drawer movements, record cash movements, close open shifts blocking Night Audit), Pre-Audit Front Office Exceptions, No-Show Candidates & Dry-Run Processor, Corporate Allotment Release & Audit History, and Daily Trial Balance with `.xlsx` Excel export and AR Aging Rollup.
  - Updated `BusinessDate.lastClosedBusinessDate` to be nullable (`string | null`) and extended `CashierShift` APIs/models with shift summary, cash movements, and drawer transfers.
- **Wiki Pages Updated**:
  - [wiki/modules/11-night-audit.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/11-night-audit.md)
  - [wiki/README.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md)
  - [wiki/architecture/routing-i18n-ui.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/routing-i18n-ui.md)
  - [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md)

---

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
