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
