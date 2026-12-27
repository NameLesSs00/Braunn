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

### [2026-12-27] - Fix Batch Type and Runtime Validation Issues
- **Type**: `Fix`
- **Module(s)**: `03-corporate-groups-sales`, `05-maintenance`, `10-accounting-admin-reports`, `11-night-audit`
- **Files Changed**:
  - `app/src/features/maintenance/maintenanceUnitsSlice.ts`
  - `app/src/pages/maintenance/MaintenancePage.tsx`
  - `app/src/pages/maintenance/components/MaintenanceTable.tsx`
  - `app/src/pages/maintenance/components/PriorityBadge.tsx`
  - `app/src/pages/maintenance/components/RequestStatusBadge.tsx`
  - `app/src/pages/maintenance/locales/de.ts`
  - `app/src/pages/groupReservations/GroupReservationDetailsPage.tsx`
  - `app/src/pages/salesRevenue/CorporateContractDetailsPage.tsx`
  - `app/src/widgets/reservations/GroupReservationModal/GroupReservationModal.tsx`
  - `app/src/pages/reports/components/HotelDailySummaryReportTab.tsx`
  - `app/src/pages/reports/components/OccupancyForecastTab.tsx`
  - `app/src/pages/salesRevenue/PackageReportPanel.tsx`
  - `app/src/pages/nightAudit/reports/NightAuditReportsPage.tsx`
  - `app/src/shared/apis/Reports.test.ts`
- **Summary**:
  - Fixed strict TypeScript errors in changed report, maintenance, and group-reservation files.
  - Aligned maintenance tables and badges with the backend request model, removed duplicate German keys, and corrected unsupported alert options.
  - Fixed report summary rendering and made Vite's dev dependency scan start successfully.
- **Wiki Pages Updated**:
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/modules/05-maintenance.md`
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`

### [2026-12-27] - Fix Maintenance Units Thunk Parameter Syntax
- **Type**: `Fix`
- **Module(s)**: `05-maintenance`
- **Files Changed**:
  - `app/src/features/maintenance/maintenanceUnitsSlice.ts`
- **Summary**:
  - Changed the optional thunk argument to an explicit `T | undefined` parameter so Vite's dependency scanner can parse the module while preserving optional dispatch arguments.
- **Wiki Pages Updated**:
  - `wiki/modules/05-maintenance.md`

### [2026-12-27] - Add Hotel Daily Summary Report Tab
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportTabs.tsx`
  - `app/src/pages/reports/components/HotelDailySummaryReportTab.tsx`
  - `app/src/shared/apis/Reports.test.ts`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
- **Summary**:
  - Added the Hotel Daily Summary report to Reports with guide filters, summary/detail data, pagination, and Excel/PDF downloads.
  - Reused the existing API helpers and validated both export helper contracts.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-27] - Add Server Pagination to Occupancy Reports
- **Type**: `Fix`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/reports/components/OccupancyForecastTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
- **Summary**:
  - Added Previous/Next navigation to the guide-specific Occupancy report panel.
  - Use response page metadata to navigate server-side instead of trimming each returned result locally.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`

### [2026-12-25] - Add Package Reports to Pricing Workspace
- **Type**: `Feature`
- **Module(s)**: `02-rooms-rates-pricing`
- **Files Changed**:
  - `app/src/pages/salesRevenue/PricingPage.tsx`
  - `app/src/pages/salesRevenue/PackageReportPanel.tsx`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/shared/apis/Reports.test.ts`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added a Package Reports tab to the pricing workspace.
  - Wired active, changes, revenue, and utilization report kinds.
  - Added date/account filters, loading/error/empty states, summary cards, and dynamic detail rows.
- **Wiki Pages Updated**:
  - `wiki/modules/02-rooms-rates-pricing.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-25] - Wire Generic Occupancy Reports into Reports UI
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/reports/components/OccupancyForecastTab.tsx`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/shared/apis/Reports.test.ts`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added a generic Occupancy report panel to the existing Occupancy tab.
  - Wired ALOS, available rooms, by-room-type, forecast, monthly, occupied rooms, out-of-order, and room-nights-sold reports.
  - Added filters, loading/error/empty states, dynamic detail rows, and Excel/PDF download actions.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-22] - Complete Endpoint-Family API Coverage
- **Type**: `Feature`
- **Module(s)**: `01-pms-front-office`, `02-rooms-rates-pricing`, `05-maintenance`, `07-purchasing-suppliers`, `08-restaurant-pos`, `10-accounting-admin-reports`, `11-night-audit`
- **Files Changed**:
  - `app/src/shared/apis/Reports.ts`
  - `app/src/shared/apis/guestsApi.ts`
  - `app/src/shared/apis/nightAuditApi.ts`
  - `app/src/shared/apis/treasuryApi.ts`
  - `app/src/shared/apis/restaurantReportsApi.ts`
  - `app/src/shared/apis/maintenanceReportsApi.ts`
  - `app/src/shared/Purchaseshared/api/purchasingReportsApi.ts`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added reusable typed helper families for Cashier, Management, Revenue, Reservations, Guest, Occupancy, Package, Restaurant, Maintenance, Purchasing, and Treasury reports.
  - Live-tested JSON and binary exports across the guide route families.
  - Closed direct helper-candidate gaps in the endpoint matrix; remaining work is primarily UI call-site wiring and backend-blocked invoice routes.
- **Wiki Pages Updated**:
  - `wiki/architecture/state-and-api.md`
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`

### [2026-12-21] - Complete React Dependency and Callback Cleanup
- **Type**: `Fix`
- **Module(s)**: `Architecture`, `05-maintenance`, `06-laundry`, `07-purchasing-suppliers`, `11-night-audit`
- **Files Changed**:
  - `app/src/pages/PurchasePages/supplierPurchases/components/PurchaseDetailsDrawer.tsx`
  - `app/src/pages/groupReservations/GroupReservationDetailsPage.tsx`
  - `app/src/pages/laundry/inventory/components/modals/LaundryQuickWithdrawModal.tsx`
  - `app/src/pages/maintenance/AssetCategoriesPage.tsx`
  - `app/src/pages/maintenance/MaintenanceInventoryPage.tsx`
  - `app/src/pages/maintenance/MaintenancePage.tsx`
  - `app/src/pages/maintenance/NotificationsPage.tsx`
  - `app/src/pages/nightAudit/cashierReconciliation/CloseShiftAuditModal.tsx`
  - `app/src/pages/reservations/cancel/CancelReservationProcessPopup.tsx`
  - `app/src/pages/reservations/checkout/CheckOutProcessPopup.tsx`
  - `app/src/pages/salesRevenue/CorporateContractDetailsPage.tsx`
  - `app/src/pages/salesRevenue/popups/corporateAccount/CorporateContractDetailsPopup.tsx`
  - `app/src/pages/salesRevenue/popups/groupContracts/CreateGroupContractPopup.tsx`
  - `app/src/pages/servicesRequests/components/RequestServiceModal.tsx`
  - `app/src/widgets/layout/DashboardLayout/DashboardLayout.tsx`
  - `app/src/widgets/reservations/GroupReservationModal/GroupReservationModal.tsx`
- **Summary**:
  - Stabilized memo/effect dependencies and callback identities across purchasing, maintenance, reservations, services, and corporate package flows.
  - Removed all repository lint errors; the app now passes ESLint with zero findings.
- **Wiki Pages Updated**:
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-21] - Add PMS Invoice API Foundation and Coverage
- **Type**: `Feature`
- **Module(s)**: `01-pms-front-office`, `Architecture`
- **Files Changed**:
  - `app/package.json`
  - `app/src/shared/apis/apiClient.ts`
  - `app/src/shared/apis/apiClient.test.ts`
  - `app/src/shared/apis/invoicesApi.ts`
  - `app/src/shared/apis/invoicesApi.test.ts`
  - `app/src/shared/apis/corporateBillingApi.ts`
  - `app/src/shared/apis/corporateBillingApi.test.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/shared/apis/Reports.test.ts`
  - `app/src/shared/apis/housekeepingReportsApi.ts`
  - `app/src/shared/apis/housekeepingReportsApi.test.ts`
  - `app/src/shared/apis/nightAuditApi.ts`
  - `app/src/shared/apis/nightAuditApi.test.ts`
  - `app/src/models/Housekeeping.ts`
  - `app/src/pages/HKPages/reports/HousekeepingReportsPage.tsx`
  - `app/src/models/Invoice.ts`
  - `app/src/models/CorporateBilling.ts`
  - `app/src/pages/invoices/InvoicesPage.tsx`
  - `app/src/pages/AccountingPages/corporateBilling/CorporateBillingPage.tsx`
  - `app/src/shared/lib/routes.ts`
  - `app/src/App.tsx`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
- **Summary**:
  - Added Vitest contract tests for JSON envelopes, authorization, abort signals, 204 responses, and binary exports.
  - Added shared `apiRequestBinary` export handling with bearer auth, 401 redirect, server filenames, and fallback filenames.
  - Added typed invoice and folio statement services for invoice list/detail/issue/cancel and Excel/PDF exports.
  - Added bilingual route definitions and an `/invoices` Invoices & Folios workspace page.
  - Added typed corporate billing services and an accounting `/corporate-billing` workspace for list, preview, create, issue, and destructive void actions.
  - Added the guide-specific Hotel Daily Summary JSON and Excel/PDF export helpers, with a focused route contract test.
  - Added Housekeeping Clean, Dirty, Discrepancies, Out-of-Order, Productivity, and Room Status report tabs with JSON/Excel/PDF helpers.
  - Added Night Audit generic report JSON and Excel/PDF helpers for business-date revenue, daily summary, exceptions, history, payment reconciliation, room charges, tax summary, unposted charges, unsettled folios, and closing exports.
  - Added generic Night Audit report tabs with filters, paging-size controls, detail tables, retry/export actions, and live route wiring.
- **Wiki Pages Updated**:
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/modules/01-pms-front-office.md`

### [2026-12-21] - Stabilize App, Proxy, Localization, and Bundling
- **Type**: `Fix`
- **Module(s)**: `Architecture`, `01-pms-front-office`, `07-purchasing-suppliers`, `10-accounting-admin-reports`, `11-night-audit`
- **Files Changed**:
  - `app/eslint.config.js`
  - `app/vite.config.js`
  - `app/src/pages/PurchasePages/suppliers/SuppliersPurchasePage.tsx`
  - `app/src/pages/PMSPages/locales/de.ts`
  - `app/src/pages/salesRevenue/components/AnimatedCounter.tsx`
  - `app/src/pages/laundry/roomRequests/RoomRequestsPage.tsx`
  - `app/src/pages/reservations/optionalReservations/OptionalReservationDetailModal.tsx`
  - `app/src/pages/HRMPages/payroll/components/PayrollHistoryTab.tsx`
  - `app/src/pages/HRMPages/setting/tabs/DepartmentsTab.tsx`
  - `app/src/pages/reports/components/ChannelPerformanceTab.tsx`
  - `app/src/pages/salesRevenue/PricingPage.tsx`
  - `app/src/pages/salesRevenue/popups/groupContracts/CreateGroupContractPopup.tsx`
  - `api/[...path].js`
- **Summary**:
  - Split feature-gated and stateful supplier UI so React Hook order remains stable.
  - Removed duplicate locale keys and completed German locale parity for audited report strings.
  - Fixed state updates in memo/render paths, nested render-time components, impure render-time IDs, and memo dependencies.
  - Hardened API proxy origin handling and removed proxy error-detail leakage.
  - Added framework, chart, PDF, and SignalR production chunks.
- **Wiki Pages Updated**:
  - `wiki/architecture/overview.md`
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/modules/10-accounting-admin-reports.md`

### [2026-12-18] - Add Housekeeping Room Status Report
- **Type**: `Feature`
- **Module(s)**: `04-housekeeping`, `Architecture`
- **Files Changed**:
  - `app/src/models/Housekeeping.ts`
  - `app/src/shared/apis/housekeepingReportsApi.ts`
  - `app/src/features/housekeeping/housekeepingSlice.ts`
  - `app/src/pages/HKPages/reports/HousekeepingReportsPage.tsx`
  - `app/src/shared/lib/routes.ts`
  - `app/src/App.tsx`
  - `app/src/widgets/layout/HousekeepingSidebar/HousekeepingSidebar.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added the guide-documented Room Status report with supported filters, aggregate metrics, chart, discrepancy rows, and metadata-driven pagination in the Housekeeping workspace.
  - Live filters and pagination were not revalidated; productivity row schema and file exports remain pending contract review.
- **Wiki Pages Updated**:
  - `wiki/README.md`
  - `wiki/modules/04-housekeeping.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Adults & Children Guest Report Summary
- **Type**: `Feature`
- **Module(s)**: `01-pms-front-office`, `Architecture`
- **Files Changed**:
  - `app/src/models/Guest.ts`
  - `app/src/shared/apis/guestsApi.ts`
  - `app/src/features/guests/guestsSlice.ts`
  - `app/src/pages/guests/GuestsPage.tsx`
  - `app/src/pages/guests/AdultsChildrenReportTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added the guide-documented Adults & Children filters, aggregate report state, summary cards, and chart inside Guests > Reports.
  - Row details are intentionally excluded because the guide truncates their schema after identity/contact fields; live filtering and pagination remain unverified.
  - **NEEDS REVIEW** before release, including runtime schema and pagination checks for partially integrated reports.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Reservations Without Deposit Management Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Report.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportTabs.tsx`
  - `app/src/pages/reports/components/ManagementRecordReportTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added Reservations Without Deposit using the guide-confirmed shared Management row schema and filters.
  - Runtime response and pagination remain unverified.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Management Department Performance Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Report.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportTabs.tsx`
  - `app/src/pages/reports/components/ManagementRecordReportTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added the guide-mapped Department Performance report with documented filters, summary, category chart, and backend-metadata-driven paging.
  - Live response and pagination behavior remain unverified.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Treasury Safe Transfers, Statement, and Transactions Reports
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Treasury.ts`
  - `app/src/shared/apis/treasuryApi.ts`
  - `app/src/features/treasury/treasurySlice.ts`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportsTab.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportView.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added three Treasury report views using the guide-documented shared summary/account fields and common report filters.
  - Detail rows and backend pagination remain unverified because the current development credential is rejected.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Treasury Deposits and Withdrawals Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Treasury.ts`
  - `app/src/shared/apis/treasuryApi.ts`
  - `app/src/features/treasury/treasurySlice.ts`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportsTab.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportView.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added Deposits and Withdrawals as a third view in Treasury Reports with the documented filters, summary metrics, and account balances.
  - Current development credentials returned HTTP 401; detail rows and pagination still need runtime verification.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-17] - Add Treasury Daily Summary Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Treasury.ts`
  - `app/src/shared/apis/treasuryApi.ts`
  - `app/src/features/treasury/treasurySlice.ts`
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportsTab.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportView.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added Treasury Daily Summary as a second view in the subsystem Reports tab, with documented summary/account projection, filters, charts, and paging controls.
  - Current development credentials returned HTTP 401, so runtime response and pagination remain unverified.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Treasury Balances Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/models/Treasury.ts`
  - `app/src/shared/apis/treasuryApi.ts`
  - `app/src/features/treasury/treasurySlice.ts`
  - `app/src/pages/AccountingPages/treasury/TreasuryManagementPage.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportView.tsx`
  - `app/src/pages/AccountingPages/treasury/TreasuryReportsTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added the guide-mapped Treasury Balances report inside the existing Treasury workspace with documented filters, summary metrics, account balances, a chart, and paging controls.
  - Projected only documented summary/account fields into Redux; transaction rows and pagination behavior await verification with a current development credential.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Ignore Local Environment Files
- **Type**: `Config`
- **Module(s)**: `Repository Configuration`, `Architecture`
- **Files Changed**:
  - `.gitignore`
- **Summary**:
  - Ignore local `.env` files so development credentials are not accidentally added to version control.
- **Wiki Pages Updated**:
  - `wiki/architecture/overview.md`

### [2026-12-17] - Add Night Audit Closing Summary
- **Type**: `Feature`
- **Module(s)**: `11-night-audit`, `Architecture`
- **Files Changed**:
  - `app/src/models/NightAudit.ts`
  - `app/src/shared/apis/nightAuditApi.ts`
  - `app/src/features/nightAudit/nightAuditSlice.ts`
  - `app/src/pages/nightAudit/reports/NightAuditReportsPage.tsx`
  - `app/src/pages/nightAudit/reports/NightAuditClosingReportTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added the documented Night Audit Closing endpoint as a second view in the subsystem's Reports area.
  - Added typed summary/run data, Redux request state, documented filters and backend-driven pagination, and a revenue-by-audit-run chart.
  - Excluded the unverified `details` array from Redux; the development response returned no detail rows for the tested date range.
- **Wiki Pages Updated**:
  - `wiki/modules/11-night-audit.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Night Audit Cashier Reports
- **Type**: `Feature`
- **Module(s)**: `11-night-audit`, `Architecture`
- **Files Changed**:
  - `app/src/models/NightAudit.ts`
  - `app/src/shared/apis/nightAuditApi.ts`
  - `app/src/features/nightAudit/nightAuditSlice.ts`
  - `app/src/pages/nightAudit/reports/NightAuditReportsPage.tsx`
  - `app/src/shared/lib/routes.ts`
  - `app/src/App.tsx`
  - `app/src/widgets/layout/NightAuditLayout/NightAuditSidebar.tsx`
  - `app/src/widgets/layout/NightAuditLayout/NightAuditHeader.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added bilingual Night Audit Reports routes and a dedicated sidebar destination.
  - Integrated the Cashier Daily report endpoint with typed filters, Redux loading/error state, summary metrics, a cash-movement chart, shift totals, and employee collections.
  - Added backend-driven page and page-size controls after verifying that shift rows change across pages; employee totals remain aggregate across the full filter scope.
  - Kept transaction-row rendering and exports out of scope until the row schema and export contracts are verified.
- **Wiki Pages Updated**:
  - `wiki/modules/11-night-audit.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Organize Reports Within Their Subsystems
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`, `10-accounting-admin-reports`, `Architecture`
- **Files Changed**:
  - `app/src/pages/guests/GuestsPage.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
- **Summary**:
  - Made the guest statistics view a clearly named Reports tab within the Guests workspace.
  - Documented the direction that each subsystem owns its domain-specific Reports tab; the global Reports workspace remains for cross-functional analytics.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add the Daily Revenue Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/models/Report.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportTabs.tsx`
  - `app/src/pages/reports/components/DailyRevenueTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added typed access to `GET /reports/revenue/daily` and a dedicated Daily Revenue tab in the Reports subsystem.
  - The tab provides period, room-type, department, payment-method, corporate-account, and reservation filters; revenue/tax/payment summaries; and paginated revenue-by-period rows.
  - A read-only development-backend check returned HTTP 200 and confirmed the response shape without retaining report values. UI copy remains English; German localization is deferred.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-17] - Add Daily Guest Statistics
- **Type**: `Feature`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/models/Guest.ts`
  - `app/src/shared/apis/guestsApi.ts`
  - `app/src/features/guests/guestsSlice.ts`
  - `app/src/pages/guests/GuestsPage.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added typed access to `GET /reports/guests/daily` and a Daily Guest Report view alongside the existing guest directory.
  - The view includes guest-count summaries, daily demographics, nationality and room breakdowns, filtered guest stays, and paging. The API service strips identity numbers and contact details before report records enter Redux state.
  - A read-only development-backend check returned HTTP 200 and confirmed the response shape without recording report values. UI copy remains English; German localization is deferred.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-17] - Add the Daily Occupancy Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/models/Report.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/OccupancyForecastTab.tsx`
  - `docs/PMS_Reports_Invoices_Integration_Plan.md`
  - `docs/PMS_Reports_Invoices_Endpoint_Matrix.csv`
- **Summary**:
  - Added typed, cancellable access to `GET /reports/occupancy/daily` and a paginated daily occupancy, ADR, and RevPAR table with summary metrics in the existing Occupancy & Forecast view.
  - The report uses the selected date range and room type while preserving the existing occupancy forecast charts. UI copy remains English; German localization is deferred.
  - A read-only development-backend check returned HTTP 200 and confirmed the response shape without recording report values.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-17] - Add the Reservations Period Report
- **Type**: `Feature`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/models/Report.ts`
  - `app/src/shared/apis/Reports.ts`
  - `app/src/features/reports/reportsSlice.ts`
  - `app/src/pages/reports/ReportsPage.tsx`
  - `app/src/pages/reports/components/ReportTabs.tsx`
  - `app/src/pages/reports/components/ReservationsPeriodTab.tsx`
- **Summary**:
  - Added typed access to `GET /reports/reservations/period` and a Reservations tab with date/source/room filters, summary totals, paginated results, and loading/error/empty states.
  - Kept the initial UI copy in English; German localization is deferred to the planned localization phase.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/state-and-api.md`

### [2026-12-15] - Standardize the Braun Backend Host
- **Type**: `Config`
- **Module(s)**: `Architecture`, `SignalR`, `Shared API`
- **Files Changed**:
  - `api/[...path].js`
  - `app/api/[...path].js`
  - `app/vite.config.js`
  - `app/src/services/signalr.service.ts`
  - `app/src/shared/utils/resolveMediaUrl.ts`
  - `app/src/shared/HRMshared/utils/imageUrl.ts`
  - `app/src/pages/maintenance/MaintenanceRequestDetailsPage.tsx`
- **Summary**:
  - Replaced active backend and media host references with `https://brun-pms-backend.runasp.net`.
  - Updated the Vite development proxy, Vercel serverless proxies, SignalR NotificationHub endpoint, and media URL resolvers.
- **Wiki Pages Updated**:
  - `wiki/README.md`
  - `wiki/architecture/overview.md`
  - `wiki/architecture/realtime-signalr.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expanded German PMS and Domain Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`, `02-rooms-rates-pricing`, `04-housekeeping`, `05-maintenance`, `06-laundry`, `07-purchasing-suppliers`, `08-restaurant-pos`, `09-hrm`, `10-accounting-admin-reports`, `11-night-audit`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
  - `app/src/pages/PurchasePages/locales/de.ts`
  - `app/src/pages/HRMPages/locales/de.ts`
  - `app/src/pages/maintenance/locales/de.ts`
  - `app/src/pages/POSPages/restaurant/locales/de.ts`
  - `app/src/pages/laundry/locales/de.ts`
  - `app/src/pages/AccountingPages/locales/de.ts`
  - `app/src/pages/nightAudit/locales/de.ts`
- **Summary**:
  - Added professional de-DE copy for purchasing, PMS, room allocation, maintenance, laundry, restaurant POS, HRM, accounting, and night-audit workflows.
  - Reduced exact unmatched translation-audit candidates from 529 to 227 in the initial localization pass.
  - Preserved English locale content, routes, APIs, placeholders, variable names, currency/identifier values, and application behavior.
- **Wiki Pages Updated**:
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/modules/02-rooms-rates-pricing.md`
  - `wiki/modules/04-housekeeping.md`
  - `wiki/modules/05-maintenance.md`
  - `wiki/modules/06-laundry.md`
  - `wiki/modules/07-purchasing-suppliers.md`
  - `wiki/modules/08-restaurant-pos.md`
  - `wiki/modules/09-hrm.md`
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`

### [2026-12-04] - Filter and Complete Remaining German UI Copy
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`, `02-rooms-rates-pricing`, `03-corporate-groups-sales`
- **Files Changed**:
  - `app/scripts/audit-translations.mjs`
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Updated the translation audit to exclude mock-data files, technical identifiers, HTML entities, email addresses, and media types.
  - Added final German labels and examples for sales, reservation booking, payment/card, currency, and category copy.
  - The exact unmatched-key count was reduced from 529 to 14 candidates, then to 0 actionable UI strings after accounting for mock, technical, fragmented, address, name, date, ID, and example values.
- **Wiki Pages Updated**:
  - `wiki/CHANGELOG.md`
  - `wiki/architecture/routing-i18n-ui.md`

### [2026-12-04] - Complete German Night Audit and Admin Status Localization
- **Type**: `UI/UX`
- **Module(s)**: `10-accounting-admin-reports`, `11-night-audit`
- **Files Changed**:
  - `app/src/pages/nightAudit/locales/de.ts`
  - `app/src/pages/AccountingPages/locales/de.ts`
  - `app/src/pages/systems/locales/de.ts`
- **Summary**:
  - Added German text for Night Audit validation and reconciliation guidance, report labels, and system availability messaging.
  - Reduced exact unmatched UI strings from 558 to 529 while retaining audit codes, backend semantics, and system behavior.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German Reservation Widget Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German text for optional-reservation guidance and reservation-widget conversion, room-move, guest age, PDF, identification, and Front Office note prompts.
  - Reduced exact unmatched UI strings from 574 to 558 while preserving payment values, examples, codes, currencies, and backend event identifiers.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Shared and Accounting UI Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`, `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
  - `app/src/pages/AccountingPages/locales/de.ts`
- **Summary**:
  - Added German shared pagination, date-picker, and request-feedback text plus Accounting/Treasury owner, float-withdrawal, and dashboard wording.
  - Reduced exact unmatched UI strings from 588 to 574 while preserving APIs, enum values, identifiers, and sample cash-drawer records.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German Room Plan UI Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German Room Plan labels for service-block handling, maintenance status, move reasons, and accessible action names.
  - Reduced exact unmatched UI strings from 594 to 588 without changing room-plan behavior, values, or API contracts.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German Laundry Display Localization
- **Type**: `UI/UX`
- **Module(s)**: `06-laundry`
- **Files Changed**:
  - `app/src/pages/laundry/locales/de.ts`
- **Summary**:
  - Added German text for Laundry stock, totals, requisition counts, and pagination display fragments.
  - Reduced exact unmatched UI strings from 598 to 594; remaining Laundry matches are mock values and identifiers.
- **Wiki Pages Updated**:
  - `wiki/modules/06-laundry.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German HRM UI Fragment Localization
- **Type**: `UI/UX`
- **Module(s)**: `09-hrm`
- **Files Changed**:
  - `app/src/pages/HRMPages/locales/de.ts`
- **Summary**:
  - Added German UI text for attendance, payroll completion, pagination, and employee address guidance.
  - Reduced exact unmatched UI strings from 602 to 598 while retaining example names and mock HR records.
- **Wiki Pages Updated**:
  - `wiki/modules/09-hrm.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German Housekeeping Operational Localization
- **Type**: `UI/UX`
- **Module(s)**: `04-housekeeping`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text for Housekeeping assignment helpers, Lost & Found categories, stock labels, inventory actions, confirmations, and empty states.
  - Reduced exact unmatched UI strings from 617 to 602 while preserving mock staff names and demonstration inventory data.
- **Wiki Pages Updated**:
  - `wiki/modules/04-housekeeping.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Complete German Sales and Revenue UI Localization
- **Type**: `UI/UX`
- **Module(s)**: `02-rooms-rates-pricing`, `03-corporate-groups-sales`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text for pricing, room-type, seasonal rate calendar, occupancy, and contract-status messages.
  - Reduced exact unmatched UI strings from 639 to 617 while retaining currencies, codes, and sample data.
- **Wiki Pages Updated**:
  - `wiki/modules/02-rooms-rates-pricing.md`
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Maintenance Operational Prompts
- **Type**: `UI/UX`
- **Module(s)**: `05-maintenance`
- **Files Changed**:
  - `app/src/pages/maintenance/locales/de.ts`
- **Summary**:
  - Added German text for maintenance asset warnings, requisition instructions, stock indicators, loading states, and navigation labels.
  - Reduced exact unmatched UI strings from 649 to 639 without changing maintenance workflows, sample records, or API values.
- **Wiki Pages Updated**:
  - `wiki/modules/05-maintenance.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Cashier Shift Workflow Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text for cashier shift start and close, cash reconciliation, folio review, operational checks, and completion feedback.
  - Reduced exact unmatched UI strings from 687 to 649 without changing shift behavior, transaction data, or Redux identifiers.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Purchasing and Inventory Transfer Localization
- **Type**: `UI/UX`
- **Module(s)**: `07-purchasing-suppliers`
- **Files Changed**:
  - `app/src/pages/PurchasePages/locales/de.ts`
- **Summary**:
  - Added German UI text for supplier management, purchase orders, receiving, advances, invoice payments, installment plans, audit records, and inventory transfers.
  - Reduced exact unmatched UI strings from 805 to 687 without changing application behavior, backend data, codes, or sample records.
- **Wiki Pages Updated**:
  - `wiki/modules/07-purchasing-suppliers.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Restaurant POS Inventory Localization
- **Type**: `UI/UX`
- **Module(s)**: `08-restaurant-pos`
- **Files Changed**:
  - `app/src/pages/POSPages/restaurant/locales/de.ts`
- **Summary**:
  - Added German text for POS inventory, material requests, warehouse and restaurant management, stock transactions, and table labels.
  - Reduced exact unmatched UI strings from 890 to 805 without modifying POS data, business rules, or backend values.
- **Wiki Pages Updated**:
  - `wiki/modules/08-restaurant-pos.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Reservation Workflow Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text across reservation details, optional reservations, OTA/corporate/group flows, check-in and check-out, room moves, extensions, and payments.
  - Reduced exact unmatched UI strings from 1,050 to 890 while retaining sample data, identifiers, codes, and existing application behavior.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Front Office Workspace Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text for the dashboard, guests and companions, in-house exports, room plan and room moves, room allocation, complaints, and service requests.
  - Reduced exact unmatched UI strings from 1,173 to 1,050 without changing workflows, API data, example names, or identifiers.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Night Audit Financial Operations Localization
- **Type**: `UI/UX`
- **Module(s)**: `11-night-audit`
- **Files Changed**:
  - `app/src/pages/nightAudit/locales/de.ts`
- **Summary**:
  - Added German UI text for cashier reconciliation, cash movements, No-Show processing, corporate allotment releases, completion controls, pre-audit exceptions, and daily trial-balance / AR-aging reports.
  - Reduced exact unmatched UI strings from 1,298 to 1,173 while preserving Night Audit business logic, dates, and backend values.
- **Wiki Pages Updated**:
  - `wiki/modules/11-night-audit.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Extend German Rates, Package, and Contract Operations Localization
- **Type**: `UI/UX`
- **Module(s)**: `02-rooms-rates-pricing`, `03-corporate-groups-sales`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI copy for rate calendars, pricing overrides, OTA publishing, room types, package-version inventory, corporate contracts, group contract releases, and renewal workflows.
  - Reduced exact unmatched Sales & Revenue UI strings from 124 to 42 while retaining codes, currencies, examples, request payloads, and API behavior.
- **Wiki Pages Updated**:
  - `wiki/modules/02-rooms-rates-pricing.md`
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Reservation Creation and Check-in Localization
- **Type**: `UI/UX`
- **Module(s)**: `01-pms-front-office`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German UI text for reservation creation, conversion and OTA inputs, guarantees, guest identity checks, payment collection, group-booking fields, and check-in guidance.
  - Reduced exact unmatched Reservations UI strings from 324 to 230 while retaining example data, technical identifiers, payment codes, and backend option values.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Reports and Accounting Administration Localization
- **Type**: `UI/UX`
- **Module(s)**: `10-accounting-admin-reports`
- **Files Changed**:
  - `app/src/pages/AccountingPages/locales/de.ts`
- **Summary**:
  - Added German copy for report loading and empty states, revenue and occupancy analytics, owner and room administration, and remaining Treasury validation feedback.
  - Reduced exact unmatched UI strings from 1,594 to 1,481 while preserving accounting workflows, identifiers, API values, and report behavior.
- **Wiki Pages Updated**:
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Housekeeping Assignments and Replenishment Text
- **Type**: `UI/UX`
- **Module(s)**: `04-housekeeping`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German translations for Housekeeping room assignment, cleaning progress, staff reassignment, restocking, purchase requests, and Lost & Found administration.
  - Reduced exact unmatched Housekeeping UI strings from 80 to 40; mock names and sample inventory values were intentionally preserved.
- **Wiki Pages Updated**:
  - `wiki/modules/04-housekeeping.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Laundry Inventory and Purchase Localization
- **Type**: `UI/UX` | `Fix`
- **Module(s)**: `06-laundry`
- **Files Changed**:
  - `app/src/pages/laundry/locales/de.ts`
- **Summary**:
  - Added German translations for laundry inventory, stock, purchase requisitions, delivery dates, approvals, and workflow feedback.
  - Removed a duplicate Laundry locale key found by ESLint and reduced exact unmatched UI strings from 1,668 to 1,634.
- **Wiki Pages Updated**:
  - `wiki/modules/06-laundry.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Maintenance Purchase and Inventory Workflows
- **Type**: `UI/UX` | `Fix`
- **Module(s)**: `05-maintenance`
- **Files Changed**:
  - `app/src/pages/maintenance/locales/de.ts`
- **Summary**:
  - Added German localization for maintenance purchase requirements, spare parts, delivery dates, inventory, preventive plans, approval workflows, and operational status feedback.
  - Consolidated five duplicate Maintenance locale keys detected by ESLint; the translation audit's exact unmatched strings decreased from 1,722 to 1,668.
- **Wiki Pages Updated**:
  - `wiki/modules/05-maintenance.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German HRM Operations Localization
- **Type**: `UI/UX` | `Fix`
- **Module(s)**: `09-hrm`
- **Files Changed**:
  - `app/src/pages/HRMPages/locales/de.ts`
- **Summary**:
  - Added German translations for daily HR employee, shift, leave, salary, payroll, payment, and termination operations.
  - Removed four duplicate locale keys detected by ESLint and lowered the total exact unmatched UI strings from 1,787 to 1,722.
- **Wiki Pages Updated**:
  - `wiki/modules/09-hrm.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Sales, Rates, and Corporate Workflows
- **Type**: `UI/UX`
- **Module(s)**: `02-rooms-rates-pricing`, `03-corporate-groups-sales`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added professional German translations for pricing and rate-plan management, room inventory, corporate accounts and contracts, package versions, credit and consumption summaries, production reports, and group-reservation feedback.
  - Reduced unmatched Sales & Revenue exact UI strings from 246 to 124 without changing business rules, backend values, routes, or API requests.
- **Wiki Pages Updated**:
  - `wiki/modules/02-rooms-rates-pricing.md`
  - `wiki/modules/03-corporate-groups-sales.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Front Office Reservation Localization
- **Type**: `UI/UX` | `Config`
- **Module(s)**: `01-pms-front-office`, `architecture`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
  - `app/scripts/audit-translations.mjs`
- **Summary**:
  - Added professional German translations for the reservation lifecycle: search and status filters, corporate and group bookings, folio charges and payments, cancellation, check-in/check-out, optional-reservation expiry, extensions, and room changes.
  - Added the audit script's `--all` option to expose every unmatched text candidate for module-by-module localization; the exact unmatched count decreased from 2,022 to 1,913.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Expand German Housekeeping Operational Text
- **Type**: `UI/UX`
- **Module(s)**: `04-housekeeping`
- **Files Changed**:
  - `app/src/pages/PMSPages/locales/de.ts`
- **Summary**:
  - Added German translations for previously unmatched Housekeeping labels and feedback in cleaning assignments, lost-and-found handling, guest-service requests, and purchase-request operations.
  - Reduced the translation audit's exact unmatched UI strings from 2,048 to 2,022 while retaining all application behavior and backend values.
- **Wiki Pages Updated**:
  - `wiki/modules/04-housekeeping.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Add German Purchasing & Supplier Finance Localization
- **Type**: `UI/UX` | `Config`
- **Module(s)**: `07-purchasing-suppliers`, `architecture`
- **Files Changed**:
  - `app/src/i18n.ts`
  - `app/src/pages/PurchasePages/components/PurchaseTranslationBoundary.tsx`
  - `app/src/pages/PurchasePages/locales/de.ts`
  - `app/src/widgets/layout/PurchaseLayout/PurchaseLayout.tsx`
  - `app/scripts/audit-translations.mjs`
- **Summary**:
  - Added a Purchasing German namespace and layout-scoped translation boundary for the supplier, purchase-order, advance, payment, installment, and inventory-transfer workflows.
  - Added Purchasing to the translation audit, reducing the exact unmatched German UI strings from 2,186 to 2,048 without changing workflows, identifiers, or API values.
- **Wiki Pages Updated**:
  - `wiki/modules/07-purchasing-suppliers.md`
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/CHANGELOG.md`

### [2026-12-04] - Polish German PMS Localization and Add Accounting Coverage
- **Type**: `UI/UX` | `Config`
- **Module(s)**: `05-maintenance`, `08-restaurant-pos`, `10-accounting-admin-reports`, `11-night-audit`, `architecture`
- **Files Changed**:
  - `app/src/i18n.ts`
  - `app/src/pages/AccountingPages/components/AccountingTranslationBoundary.tsx`
  - `app/src/pages/AccountingPages/locales/de.ts`
  - `app/src/pages/nightAudit/locales/de.ts`
  - `app/src/pages/maintenance/locales/de.ts`
  - `app/src/pages/POSPages/restaurant/locales/de.ts`
  - `app/src/widgets/layout/AccountingLayout/AccountingLayout.tsx`
  - `app/scripts/audit-translations.mjs`
  - `.baoyu-skills/baoyu-translate/EXTEND.md`
- **Summary**:
  - Added a project-local German translation profile for hotel PMS employees and standardized terminology such as `Tagesabschluss`, `Geschäftstag`, `Tresor`, and `Kassenschublade`.
  - Added the Accounting namespace and translation boundary so the Treasury & Cash Drawers workspace can render professional German text without changing workflows; expanded Night Audit coverage for its current audit, history, cashier, and completion screens.
  - Corrected legacy ASCII fallback spellings and improved wording in Maintenance and Restaurant/POS German locale files.
- **Wiki Pages Updated**:
  - `wiki/architecture/routing-i18n-ui.md`
  - `wiki/modules/05-maintenance.md`
  - `wiki/modules/08-restaurant-pos.md`
  - `wiki/modules/10-accounting-admin-reports.md`
  - `wiki/modules/11-night-audit.md`
  - `wiki/CHANGELOG.md`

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
