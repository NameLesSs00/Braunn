# Module 05: Maintenance

## 1. Overview & Business Purpose
The **Maintenance** module coordinates property engineering, repair requests, work orders, technician assignments and reassignment history, scheduled preventive maintenance plans, asset categories, equipment/inventory items, stock withdrawals (`issues`), departmental purchase orders, and real-time SignalR maintenance notifications.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/maintenance/dashboard`, `/maintenance/requests`, `/maintenance/requests/:id`, `/maintenance/preventive`, `/maintenance/new-request`, `/maintenance/work-orders`, `/maintenance/inventory`, `/maintenance/purchases`, `/maintenance/categories`, `/maintenance/assets`, `/maintenance/notifications` (German: `/wartung/*`) |
| **Layout** | `app/src/widgets/layout/MaintenanceLayout/MaintenanceLayout.tsx` |
| **Pages** | [MaintenanceDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/MaintenanceDashboardPage.tsx), [MaintenancePage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/MaintenancePage.tsx), [MaintenanceRequestDetailsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/MaintenanceRequestDetailsPage.tsx), [NewMaintenanceRequestPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/NewMaintenanceRequestPage.tsx), [WorkOrderDashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/WorkOrderDashboardPage.tsx), [PreventiveMaintenancePageContent.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/PreventiveMaintenancePageContent.tsx), [MaintenanceInventoryPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/MaintenanceInventoryPage.tsx), [MaintenancePurchasesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/MaintenancePurchasesPage.tsx), [AssetCategoriesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/AssetCategoriesPage.tsx), [AssetsEquipmentPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/AssetsEquipmentPage.tsx), [NotificationsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/maintenance/NotificationsPage.tsx) |
| **Components & Modals** | `EmployeeAssignModal.tsx`, `RequestDetails.tsx`, `AssignmentNotes.tsx`, `WorkOrderCard.tsx`, `MaintenancePurchasesView.tsx`, `NewPurchaseRequestModal.tsx`, `EditPurchaseRequestModal.tsx`, `PurchaseDetailsModal.tsx`, `SearchableMaintenanceItemPicker.tsx` |
| **Redux Slices** | `maintenanceRequestsSlice.ts`, `preventiveMaintenanceSlice.ts`, `maintenanceItemsSlice.ts`, `maintenanceCategoriesSlice.ts`, `maintenanceUnitsSlice.ts`, `maintenanceIssuesSlice.ts`, `maintenancePurchasesSlice.ts`, `notificationsSlice.ts` |
| **API Modules** | [maintenanceRequestsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenanceRequestsApi.ts), [preventiveMaintenanceApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/preventiveMaintenanceApi.ts), [maintenanceItemsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenanceItemsApi.ts), [maintenanceCategoriesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenanceCategoriesApi.ts), [maintenanceUnitsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenanceUnitsApi.ts), [maintenanceIssuesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenanceIssuesApi.ts), [maintenancePurchasesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/maintenancePurchasesApi.ts), [notificationsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/notificationsApi.ts), [signalr.service.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/services/signalr.service.ts) |
| **Models & Specs** | [MaintenanceRequest.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenanceRequest.ts), [PreventiveMaintenance.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/PreventiveMaintenance.ts), [MaintenanceItem.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenanceItem.ts), [MaintenanceCategory.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenanceCategory.ts), [MaintenanceUnit.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenanceUnit.ts), [MaintenanceIssue.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenanceIssue.ts), [MaintenancePurchase.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MaintenancePurchase.ts), [prompts/MaintenancePurchases.md](file:///c:/Users/VIP/Desktop/work/Braun/prompts/MaintenancePurchases.md) |

---

## 3. Data Models & Key Interfaces

- **Maintenance Requests (`models/MaintenanceRequest.ts`)**:
  - `MaintenanceRequestListItem`, `MaintenanceRequestDetails`, `CreateMaintenanceRequest`, `MaintenanceSource`, `PriorityLevel`, `MaintenanceRequestImage`, `AssignEmployeeRequest`, `ReassignEmployeeRequest`, `ReassignHistoryItem`.
- **Preventive Maintenance (`models/PreventiveMaintenance.ts`)**:
  - `PreventiveMaintenancePlan`, `PreventiveMaintenanceRequest`, `PreventiveMaintenancePlanPayload`, `PreventiveMaintenanceAssignPayload`.
- **Inventory & Equipment (`MaintenanceItem.ts`, `MaintenanceCategory.ts`, `MaintenanceUnit.ts`, `MaintenanceIssue.ts`)**:
  - `MaintenanceItem` (`MaintenanceItemType`), `MaintenanceCategory`, `MaintenanceUnit`, `MaintenanceIssue`.
- **Maintenance Purchases (`models/MaintenancePurchase.ts`)**:
  - `MaintenancePurchase`, `MaintenancePurchaseSummary`, `MaintenancePurchaseDetail`, `MaintenancePurchaseItem`, `PurchaseStatus`, `PurchasePriority`, `PurchaseStatusAction`.

---

## 4. API Endpoints & Real-Time Events

- **Maintenance Requests (`maintenanceRequestsApi.ts`)**:
  - `fetchRequests`, `fetchRequestById`, `createRequest`, `uploadImages(requestId, files)`, `assignEmployee`, `reassignEmployee`, `startRequest`, `completeRequest`, `fetchReassignHistory`.
- **Preventive Maintenance (`preventiveMaintenanceApi.ts`)**:
  - Plans: `fetchPlans`, `createPlan`, `updatePlan`, `activatePlan`, `cancelPlan`.
  - Requests: `fetchRequests`, `startRequest`, `completeRequest`, `assignRequest`, `reassignRequest`.
- **Inventory & Purchases**:
  - `maintenanceItemsApi.ts` (`basePath: 'maintenance/Items'`): `getMaintenanceItems`, `getMaintenanceItemById`, `createMaintenanceItem`, `updateMaintenanceItem`, `deleteMaintenanceItem`.
  - `maintenanceCategoriesApi.ts` & `maintenanceUnitsApi.ts`: `getAll`, `getById`, `create`, `update`, `delete`.
  - `maintenanceIssuesApi.ts` (`basePath: 'issues'`): `getMaintenanceIssues`, `getMaintenanceIssueById`, `createMaintenanceIssue`, `updateMaintenanceIssue`, `deleteMaintenanceIssue`.
  - `maintenancePurchasesApi.ts` (`basePath: 'maintenance-purchases'`): `getMaintenancePurchases`, `getMaintenancePurchaseById`, `createMaintenancePurchase`, `updateMaintenancePurchase`, `deleteMaintenancePurchase`, `updateMaintenancePurchaseStatus`.
- **Notifications & Real-Time SignalR**:
  - `notificationsApi.ts`: `getNotifications`, `getNotificationById`.
  - `signalRService`: Listens for `PreventiveMaintenanceRequestCreated`, `PreventiveMaintenanceNotification`, and `MaintenanceRequestCreated` on `/api/hubs/notifications`.

---

## 5. Recent Changes
- **[2026-12-27] Maintenance request type alignment**: The maintenance table/cards now consume `MaintenanceRequestListItem` directly, and status/priority badges cover the backend's status strings and priority levels.
- **[2026-12-27] Maintenance units thunk parse fix**: Made the query argument explicitly accept `undefined` before the required thunk API parameter, preserving optional query behavior while allowing Vite's dependency scanner to parse the slice.
- **[2026-12-04]**: Expanded German maintenance copy for elevator incidents, fixture faults, TV faults, door-lock issues, and maintenance placeholder guidance.
- **[2026-12-04]**: Added German maintenance copy for work-order summaries, equipment issues, repair descriptions, requisitions, and image-operation feedback.

- **[2026-12-04]**: Expanded German maintenance UI coverage for asset attention and reassignment warnings, purchase-requisition guidance, stock indicators, loading states, and list navigation. Sample work-order and asset records remain unchanged.
- **[2026-12-04] Maintenance purchase and inventory localization**: Added professional German translations for maintenance purchase requirements, spare-part selection, deliveries, approval workflows, status feedback, preventive plans, inventory limits, and related empty/loading states. Consolidated duplicate locale entries found by linting; no workflow or API behavior changed.
- **[2026-12-04] German locale polish**: Replaced legacy ASCII substitutions in `pages/maintenance/locales/de.ts` with correct German umlauts and refined form/action wording. No application behavior changed.
