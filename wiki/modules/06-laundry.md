# Module 06: Laundry

## 1. Overview & Business Purpose
The **Laundry** module manages hotel laundry operations: daily laundry overview and KPIs, guest/room laundry service requests, laundry service types, laundry departmental inventory (Units, Categories, Items), stock withdrawals (`issues`), and laundry purchase requests.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/laundry/overview`, `/laundry/room-requests`, `/laundry/inventory`, `/laundry/purchases`, `/laundry/settings` (German: `/waescherei/*`) |
| **Layout** | `app/src/widgets/layout/LaundryLayout/LaundryLayout.tsx` |
| **Pages** | [LaundryOverviewPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/laundry/overview/LaundryOverviewPage.tsx), [RoomRequestsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/laundry/roomRequests/RoomRequestsPage.tsx), [InventoryLaundryPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/laundry/inventory/InventoryLaundryPage.tsx), [LaundryPurchasesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/laundry/purchases/LaundryPurchasesPage.tsx), [SettingsLaundryPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/laundry/settings/SettingsLaundryPage.tsx) |
| **Components & Modals** | `LaundryPurchasesView.tsx`, `LaundryPurchasesTable.tsx`, `NewLaundryPurchaseModal.tsx`, `EditLaundryPurchaseModal.tsx`, `LaundryPurchaseDetailsModal.tsx`, `LaundryQuickWithdrawModal.tsx`, `LaundryReorderRequestModal.tsx`, `SearchableLaundryItemPicker.tsx`, `LaundryTypesTable.tsx`, `LaundryCategoriesTable.tsx`, `LaundryUnitsTable.tsx`, `LaundryItemsTable.tsx` |
| **Redux Slices** | `laundryInventoryItemsSlice.ts`, `laundryInventoryCategoriesSlice.ts`, `laundryInventoryUnitsSlice.ts`, `laundryTypesSlice.ts`, `laundryIssuesSlice.ts`, `laundryPurchasesSlice.ts` |
| **API Modules** | `app/src/shared/Laundryshared/api/*`: [laundryInventoryCategoriesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryInventoryCategoriesApi.ts), [laundryInventoryItemsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryInventoryItemsApi.ts), [laundryInventoryUnitsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryInventoryUnitsApi.ts), [laundryIssuesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryIssuesApi.ts), [laundryPurchasesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryPurchasesApi.ts), [laundryTypesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Laundryshared/api/laundryTypesApi.ts) |
| **Models & Specs** | `app/src/models/Laundrymodels/*`: `LaundryInventoryCategory.ts`, `LaundryInventoryItem.ts`, `LaundryInventoryUnit.ts`, `LaundryIssue.ts`, `LaundryPurchase.ts`, `LaundryType.ts`, and [prompts/LaundryPurchase.md](file:///c:/Users/VIP/Desktop/work/Braun/prompts/LaundryPurchase.md) |

---

## 3. Data Models & Key Interfaces

- **Laundry Types (`models/Laundrymodels/LaundryType.ts`)**:
  - `LaundryTypeReadDto`, `LaundryTypeCreateDto`, `LaundryTypeUpdateDto`.
- **Laundry Inventory & Issues**:
  - `LaundryInventoryUnitReadDto`, `LaundryInventoryCategoryReadDto`, `LaundryInventoryItemReadDto` (`LaundryItemStatus`, `LaundryMaintenanceStatus`), `LaundryIssueReadDto`.
- **Laundry Purchases (`models/Laundrymodels/LaundryPurchase.ts`)**:
  - `LaundryPurchaseReadDto`, `LaundryPurchaseCreateDto`, `LaundryPurchaseUpdateDto`, `LaundryPurchaseItemDto`, `LaundryPurchaseStatus`, `LaundryPurchasePriority`, `LaundryPurchaseAction`.

---

## 4. API Endpoints & Service Functions

- **Laundry Types (`laundryTypesApi.ts`, basePath: `'laundry/types'`)**:
  - `getLaundryTypes`, `getLaundryTypeById`, `createLaundryType`, `updateLaundryType`, `deleteLaundryType`.
- **Laundry Inventory (`laundry/inventory/units`, `laundry/inventory/categories`, `laundry/inventory/items`)**:
  - Full CRUD for units (`getLaundryInventoryUnits`, `createLaundryInventoryUnit`, etc.), categories (`getLaundryInventoryCategories`, etc.), and items (`getLaundryInventoryItems`, etc.).
- **Laundry Issues (`laundryIssuesApi.ts`, basePath: `'laundry/issues'`)**:
  - `getLaundryIssues`, `getLaundryIssueById`, `createLaundryIssue`, `updateLaundryIssue`, `deleteLaundryIssue`.
- **Laundry Purchases (`laundryPurchasesApi.ts`, basePath: `'laundry/purchases'`)**:
  - `getLaundryPurchases`, `getLaundryPurchaseById`, `createLaundryPurchase`, `updateLaundryPurchase`, `deleteLaundryPurchase`, `changeLaundryPurchaseStatus`.

---

## 5. Recent Changes
- **[2026-12-04]**: Localized remaining laundry purchase and inventory copy in de-DE, while preserving supplier names, identifiers, codes, and stock values.

- **[2026-12-04]**: Completed German Laundry display fragments for stock, totals, requisition counts, and pagination. The remaining audit matches in this module are mock consumable names, dates, and identifiers.
- **[2026-12-04] Laundry purchase and inventory localization**: Added professional German text for laundry inventory, item selection, stock status, purchase requisitions, delivery dates, approvals, workflow progress, and empty/loading states. Removed one duplicate locale key detected by linting; application behavior remains unchanged.
