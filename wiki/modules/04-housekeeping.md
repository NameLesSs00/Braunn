# Module 04: Housekeeping (HK)

## 1. Overview & Business Purpose
The **Housekeeping (HK)** module manages room cleanliness statuses, daily cleaning task assignments (`ReceptionAssignments`), guest housekeeping requests, Lost & Found item tracking and claiming, and HK departmental inventory (Units, Categories, Items, Stock Issues/Withdrawals, and Purchase Requests).

### Report Workflows
- `HK/Reports` exposes Room Status, Clean, Dirty, Discrepancies, Out-of-Order, and Productivity views.
- Shared report params support date range, business date, room type, floor, employee, page, and page size.
- Each report supports JSON load plus Excel/PDF download; live backend response and file verification remain pending the current credential.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/HK/Dashboard`, `/HK/RoomStatus`, `/HK/Reports`, `/HK/CleaningTasks`, `/HK/GuestRequests`, `/HK/FoundsAndLost`, `/HK/Inventory`, `/HK/Purchases`, `/HK/Settings` (German: `/haushaltsplan/*`), plus PMS view `/housekeeping` |
| **Layout** | `app/src/widgets/layout/HousekeepingLayout/HousekeepingLayout.tsx` |
| **Pages** | [DashboardHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/dashboard/DashboardHKPage.tsx), [RoomStatusHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/roomStatus/RoomStatusHKPage.tsx), [HousekeepingReportsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/reports/HousekeepingReportsPage.tsx), [CleaningTasksHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/cleaningTasks/CleaningTasksHKPage.tsx), [GuestRequestsHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/guestRequests/GuestRequestsHKPage.tsx), [FoundsAndLostHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/foundsAndLost/FoundsAndLostHKPage.tsx), [InventoryHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/inventory/InventoryHKPage.tsx), [PurchasesHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/purchases/PurchasesHKPage.tsx), [SettingsHKPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/HKPages/settings/SettingsHKPage.tsx), [HousekeepingPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/housekeeping/HousekeepingPage.tsx) |
| **Redux Slices** | `housekeepingSlice.ts` (room directory, status mutations, and Room Status report state), `hkmInventoryUnitsSlice.ts`, `hkmInventoryCategoriesSlice.ts`, `hkmInventoryItemsSlice.ts`, `hkmIssuesSlice.ts`, `hkmPurchasesSlice.ts`, `hkmReceptionAssignmentsSlice.ts`, `lostFoundCategoriesSlice.ts`, `lostAndFoundSlice.ts` |
| **API Modules** | [housekeepingApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/housekeepingApi.ts), [housekeepingReportsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/housekeepingReportsApi.ts), and `app/src/shared/HKshared/api/*`: [hkmInventoryCategoriesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmInventoryCategoriesApi.ts), [hkmInventoryItemsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmInventoryItemsApi.ts), [hkmInventoryUnitsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmInventoryUnitsApi.ts), [hkmIssuesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmIssuesApi.ts), [hkmPurchasesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmPurchasesApi.ts), [hkmReceptionAssignmentsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/hkmReceptionAssignmentsApi.ts), [lostAndFoundApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/lostAndFoundApi.ts), [lostFoundCategoriesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/HKshared/api/lostFoundCategoriesApi.ts) |
| **Models** | [Housekeeping.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Housekeeping.ts), and `app/src/models/HKmodels/*`: `HkmInventoryCategory.ts`, `HkmInventoryItem.ts`, `HkmInventoryUnit.ts`, `HkmIssue.ts`, `HkmLostFoundCategory.ts`, `HkmPurchase.ts`, `HkmReceptionAssignment.ts`, `LostAndFound.ts` |

---

## 3. Data Models & Key Interfaces

- **Room Housekeeping Status (`models/Housekeeping.ts`)**:
  - `HousekeepingRoom`, `GetHousekeepingRoomsParams`, `ChangeHousekeepingStatusRequest`, `HousekeepingRoomStatusReport`, `HousekeepingRoomStatusReportRoom`, and `HousekeepingRoomStatusReportParams`.
- **Reception Assignments (`models/HKmodels/HkmReceptionAssignment.ts`)**:
  - `HkmReceptionAssignmentReadDto`, `HkmReceptionAssignmentCreateDto`, `HkmReceptionAssignmentUpdateDto`.
- **HK Inventory & Issues**:
  - `HkmInventoryUnitReadDto`, `HkmInventoryCategoryReadDto`, `HkmInventoryItemReadDto` (`HkmInventoryItemStatus`), `HkmIssueReadDto`.
- **HK Purchases (`models/HKmodels/HkmPurchase.ts`)**:
  - `HkmPurchaseReadDto`, `HkmPurchaseItem`, `HkmPurchaseStatus`, `HkmPurchasePriority`, `HkmPurchaseStatusAction`.
- **Lost & Found (`models/HKmodels/LostAndFound.ts` & `HkmLostFoundCategory.ts`)**:
  - `LostAndFoundReadDto`, `LostAndFoundCreateDto`, `LostFoundCategoryReadDto`.

---

## 4. API Endpoints & Service Functions

- **PMS Housekeeping (`housekeepingApi.ts`, basePath: `'pms/Housekeeping'`)**:
  - `getHousekeepingRooms`, `changeHousekeepingStatus`.
- **Housekeeping Reports (`housekeepingReportsApi.ts`)**:
  - `getHousekeepingRoomStatusReport` → `GET /reports/housekeeping/room-status`, with documented date, business-date, room-type, floor, employee, and pagination query fields. The service projects report metadata, aggregate counts, and documented room rows; the productivity array is excluded because its row schema is not documented.
- **Reception Assignments (`hkmReceptionAssignmentsApi.ts`, basePath: `'hkm/reception-assignments'`)**:
  - `getHkmReceptionAssignments`, `createHkmReceptionAssignment`, `getHkmReceptionAssignmentById`, `updateHkmReceptionAssignment`, `deleteHkmReceptionAssignment`, `setHkmReceptionAssignmentProgress`, `completeHkmReceptionAssignment`.
- **HK Inventory (`hkm/inventory/units`, `hkm/inventory/categories`, `hkm/inventory/items`, `hkm/issues`)**:
  - Full CRUD for units, categories, items, and stock issues/withdrawals.
- **HK Purchases (`hkmPurchasesApi.ts`, basePath: `'hkm/purchases'`)**:
  - `getHkmPurchases`, `getHkmPurchaseById`, `createHkmPurchase`, `updateHkmPurchase`, `deleteHkmPurchase`, `updateHkmPurchaseStatus`, `markPurchaseAsReceived`.
- **Lost & Found (`lostAndFoundApi.ts`, basePath: `'lost-found'` & `lostFoundCategoriesApi.ts`, basePath: `'lost-found-categories'`)**:
  - `getLostAndFound`, `createLostAndFound`, `getLostAndFoundById`, `updateLostAndFound`, `deleteLostAndFound`, `claimLostItem(id, employeeId)`, `claimFoundItem(id, guestId)`, plus category CRUD.

---

## 5. Recent Changes
- **[2026-12-18] Housekeeping Room Status Report**: Added a Reports route inside the Housekeeping workspace with documented filters, room-status summary cards and chart, discrepancy table, and response-metadata-driven page controls. The endpoint had an earlier HTTP 200 probe; live filters/pagination were not revalidated. Productivity rows and exports remain out of scope until their contracts are verified.
- **[2026-12-04]**: Expanded German Housekeeping copy for inventory, requisitions, lost-and-found categories, assignment details, and status feedback. Operational values and mock identifiers remain unchanged.

- **[2026-12-04]**: Completed remaining German Housekeeping operational copy for cleaning-task assignment helpers, Lost & Found categories, stock labels, inventory actions, confirmation text, and empty states. Demonstration staff names and mock inventory remain unchanged.

### [2026-12-04] Housekeeping German localization expansion

- Expanded the German text available to the existing `HKTranslationBoundary` for room-cleaning assignments, lost-and-found records, guest-service requests, and purchase requests.
- Preserved route paths, internal status values, API contracts, and Housekeeping workflows; only visible English labels and messages are localized.

### [2026-12-04] Housekeeping assignment and replenishment follow-up

- Added German wording for room assignment feedback, cleaning progress, staff reassignment, stock replenishment, purchase-request editing, search, and Lost & Found category administration.
- Exact unmatched Housekeeping UI text decreased from 80 to 40; mock names and sample inventory values remain intentionally untouched.
