# Module 03: Corporate, Groups & Sales

## 1. Overview & Business Purpose
The **Corporate, Groups & Sales** module handles B2B hospitality commercial operations: Corporate Accounts, Corporate Contracts (including package versions, credit limits, locked room allocations, and generated contract inventory), Corporate Reservations V2, Corporate Cancellation Policies, Group Contracts, Group Reservations (multi-room wizard & rooming lists), and Sales & Revenue analytics dashboards.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/sales-revenue`, `/sales-revenue/corporate-account`, `/sales-revenue/corporate-account/contract-details`, `/sales-revenue/group-contracts`, `/sales-revenue/production-report`, `/sales-and-revenue/*`, `/group-reservations`, `/group-reservations/:groupReservationId`, `/policies/corporate-cancellation` |
| **Pages** | [SalesRevenueDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/SalesRevenueDashboardPage.tsx), [CorporateAccountPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/CorporateAccountPage.tsx), [CorporateAccountDetails.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/CorporateAccountDetails.tsx), [CorporateContractDetailsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/CorporateContractDetailsPage.tsx), [GroupContractsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/GroupContractsPage.tsx), [ProductionReportPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/ProductionReportPage.tsx), [GroupReservationsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/groupReservations/GroupReservationsPage.tsx), [GroupReservationDetailsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/groupReservations/GroupReservationDetailsPage.tsx), [CorporateCancellationPoliciesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/policies/CorporateCancellationPoliciesPage.tsx), `app/src/pages/SalesAndRevenuePages/*` |
| **Popups & Modals** | `AddCorporateAccountPopup.tsx`, `EditCorporateAccountPopup.tsx`, `AddCorporateContractPopup.tsx`, `EditContractPopup.tsx`, `RenewContractPopup.tsx`, `CorporateContractDetailsPopup.tsx`, `CreateGroupContractPopup.tsx`, `EditGroupContractPopup.tsx`, `AddCorporateCancellationPolicyPopup.tsx`, `EditCorporateCancellationPolicyPopup.tsx`, `RevenueSourceDetailsPopup.tsx` |
| **Redux Slices** | `corporateAccountsSlice.ts`, `corporateContractSlice.ts`, `corporateCancellationPoliciesSlice.ts`, `GroupContractSlice.ts` |
| **API Modules** | [CorporateAccount.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CorporateAccount.ts), [CorporateContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CorporateContract.ts), [CorporateReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CorporateReservation.ts), [corporateCancellationPoliciesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/corporateCancellationPoliciesApi.ts), [GroupContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/GroupContract.ts), [GroupReservations.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/GroupReservations.ts), [Reports.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Reports.ts), [LocalReservations.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/LocalReservations.ts) |
| **Models** | [CorporateAccount.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CorporateAccount.ts), [CorporateContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CorporateContract.ts), [CorporateReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CorporateReservation.ts), [CorporateCancellationPolicy.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CorporateCancellationPolicy.ts), [GroupContract.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/GroupContract.ts), [GroupReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/GroupReservation.ts) |

---

## 3. Data Models & Key Interfaces

- **Corporate Accounts (`models/CorporateAccount.ts`)**:
  - `CorporateAccount`, `CorporateAccountContract`, `CorporateAccountContractPackage`, `CreateCorporateAccountRequest`, `UpdateCorporateAccountRequest`.
- **Corporate Contracts (`models/CorporateContract.ts`)**:
  - `CorporateContract`, `ContractType`, `ContractStatus`, `BillingCycle`, `RateCalculationMethod`.
  - **Contract Packages & Versions**: `CorporateContractPackage`, `CorporatePackageVersion`, `CorporatePackageRoomRate`, `CorporatePackageMealRate`, `CorporatePackageServiceRate`.
  - **Inventory & Financial Summaries**: `GenerateCorporateInventoryRequest/Response`, `CorporateInventoryRow`, `CorporateContractSummary` (`CorporateContractSummaryPricing`, `CorporateContractSummaryInventory`, `CorporateContractSummaryCommercialValue`, `CorporateContractSummaryConsumption`, `CorporateContractSummaryCredit`).
- **Corporate Reservations V2 (`models/CorporateReservation.ts`)**:
  - `CreateCorporateReservationV2Request`, `CreateCorporateReservationV2Response`, `CorporateReservationRoomRequest`, `CorporateReservationGuest`, `CorporateReservationGuarantee`.
- **Group Contracts & Group Reservations**:
  - `GroupContract` (`models/GroupContract.ts`)
  - `GroupReservationDraftValue` (`GroupWizardStep`, `GroupInfoDraft`, `GroupRoomRequestDraft`, `GroupPaymentDraft`), `CreateGroupReservationRequest`, `GroupReservationListItem`, `GroupChildReservation` (`models/GroupReservation.ts`).

---

## 4. API Endpoints & Service Functions

- **Corporate Accounts (`CorporateAccount.ts`, basePath: `'/local/corporate-accounts'`)**:
  - `getCorporateAccounts`, `getCorporateAccountById`, `createCorporateAccount`, `updateCorporateAccount`, `deleteCorporateAccount`.
- **Corporate Contracts (`CorporateContract.ts`, basePath: `'/corporate-contracts'`)**:
  - `getCorporateContractById`, `getCorporateContractsByAccountId`, `createCorporateContract`, `updateCorporateContract`.
  - Package & Inventory management: `getCorporateContractPackages`, `createCorporateContractPackage`, `removePackageFromCorporateContract`, `generateCorporatePackageInventory`, `getCorporateContractInventory`, `getCorporateContractSummary`.
- **Corporate Reservations (`CorporateReservation.ts`, basePath: `'/corporate-reservations/v2'`)**:
  - `createCorporateReservationV2`.
- **Corporate Cancellation Policies (`corporateCancellationPoliciesApi.ts`, basePath: `'/admin/corporate-cancellation-policies'`)**:
  - `getCorporateCancellationPolicies`, `getCorporateCancellationPolicyById`, `createCorporateCancellationPolicy`, `updateCorporateCancellationPolicy`, `activateCorporateCancellationPolicy`, `deactivateCorporateCancellationPolicy`.
- **Group Contracts (`GroupContract.ts`, basePath: `'local/group-contracts'`)**:
  - `getGroupContracts`, `createGroupContract`, `getGroupContractById`, `updateGroupContract`, `deleteGroupContract`, `releaseGroupContract`.
- **Group Reservations (`GroupReservations.ts`)**:
  - `createGroupReservation`, `getGroupReservations`, `getGroupReservationById`.
- **Production Report (`ProductionReportPage.tsx` via `Reports.ts`)**:
  - `getProductionReport` (`/reports/production`), `exportProductionReport` (`/reports/production/export`); `RevenueSourceDetailsPopup.tsx` fetches live reservations via `getUnifiedLocalReservations` (`/local/reservations/unified`).

---

## 5. Recent Changes

- **[2026-12-27] Group workflow cleanup**: Removed unsupported SweetAlert-style button color options from Sonner-backed `appAlert` calls and removed stale package-detail props/values. Existing group reservation and contract behavior is unchanged.
- **[2026-12-04]**: Completed remaining German corporate and group-sales copy for contract status wording and stay occupancy labels; backend values, sample contacts, and identifiers remain unchanged.

- **[2026-12-04]**: Added German text for corporate contract releases and package versions, generated inventory, group contract summaries, sales overviews, contract renewal, and related operational feedback.
- **[2026-12-04]**: Expanded German text for corporate-account and contract workspaces, package versions, generated room inventory, credit and consumption summaries, production reporting, and group-reservation validation. The translations are tailored for hotel PMS employees and retain all domain values and request payloads.
- **[2026-12-01]**: Fixed Sales & Revenue Dept sidebar switching to the PMS/Reservations sidebar when opening a corporate contract (`CorporateAccountDetails.tsx` now routes to `routes.salesAndRevenue.corporateContractDetails`, `SalesAndRevenueDashboardPage.tsx` renders `CorporateContractDetailsPage` for that route, and `CorporateContractDetailsPage.tsx` preserves `/sales-and-revenue` on back navigation).
