# Module 08: Restaurant & POS

## 1. Overview & Business Purpose
The **Restaurant & POS (Point of Sale)** module provides a multi-role hospitality F&B platform supporting **Cashier POS** (Menu ordering, Live Orders, Table Reservations, Guest Meal entitlement verification), **Chef / Kitchen Display View**, and **Admin POS Management** (Restaurants, Warehouses, Measurement Units, Raw Materials & Unit Conversions, Recipes/Products, Meal Periods, Discount Coupons, Warehouse Inventory & Transactions, and Material Requests to Purchasing).

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | Cashier: `/POS/menu`, `/POS/orders`, `/POS/table-reservation`, `/POS/guest-meals`<br>Admin: `/POS/admin`, `/POS/admin/live-orders`, `/POS/admin/reservations-meals`, `/POS/admin/menu-management`, `/POS/admin/inventory`, `/POS/admin/reports`, `/POS/admin/settings/units`, `/POS/admin/settings/materials`, `/POS/admin/settings/meals`, `/POS/admin/products`, `/POS/admin/warehouse`, `/POS/admin/coupons/list`, `/POS/admin/coupons/sales` (German: `/restaurant-kasse/*`) |
| **Pages & Views** | [RestaurantPOSPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/POSPages/restaurant/RestaurantPOSPage.tsx), [CashierPOSView.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/POSPages/restaurant/components/CashierPOSView.tsx), [ChefKitchenView.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/POSPages/restaurant/components/ChefKitchenView.tsx), [AdminPOSView.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/POSPages/restaurant/components/AdminPOSView.tsx), [AdminPOSNewTabs.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/POSPages/restaurant/components/AdminPOSNewTabs.tsx) |
| **Admin Tabs** | `SettingsUnitsTab.tsx`, `SettingsMaterialsTab.tsx`, `SettingsMealsTab.tsx`, `ProductsTab.tsx`, `WarehouseTab.tsx`, `InventoryTab.tsx`, `CouponsListTab.tsx`, `RoleSwitcher.tsx`, `PosHeaderProfile.tsx` |
| **Redux Slices** | `restaurantUnitsSlice.ts`, `restaurantMaterialsSlice.ts`, `restaurantProductsSlice.ts`, `restaurantMealsSlice.ts`, `restaurantCouponsSlice.ts`, `restaurantRestaurantsSlice.ts`, `restaurantWarehousesSlice.ts`, `restaurantInventorySlice.ts`, `restaurantMaterialRequestsSlice.ts` |
| **API Modules** | [restaurantRestaurantsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantRestaurantsApi.ts), [restaurantWarehousesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantWarehousesApi.ts), [restaurantUnitsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantUnitsApi.ts), [restaurantMaterialsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantMaterialsApi.ts), [restaurantMaterialRequestsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantMaterialRequestsApi.ts), [restaurantProductsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantProductsApi.ts), [restaurantMealsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantMealsApi.ts), [restaurantCouponsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantCouponsApi.ts), [restaurantInventoryApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/restaurantInventoryApi.ts) |
| **Models** | [RestaurantAdmin.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantAdmin.ts), [RestaurantUnit.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantUnit.ts), [RestaurantMaterial.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantMaterial.ts), [RestaurantMaterialRequest.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantMaterialRequest.ts), [RestaurantProduct.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantProduct.ts), [RestaurantMeal.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantMeal.ts), [RestaurantCoupon.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantCoupon.ts), [RestaurantInventory.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RestaurantInventory.ts) |

---

## 3. Data Models & Key Interfaces

- **Restaurants & Warehouses (`models/RestaurantAdmin.ts`)**:
  - `RestaurantAdmin`, `RestaurantWarehouse`, `WarehouseDetails`, `WarehouseMaterialStock`, `WarehouseTransaction`.
- **Units & Materials (`models/RestaurantUnit.ts`, `models/RestaurantMaterial.ts`)**:
  - `RestaurantUnit`, `RestaurantMaterial`, `RestaurantMaterialConversion` (unit conversion factors for recipe costing and stock deduction).
- **Products, Meals & Coupons**:
  - `RestaurantProduct`, `RestaurantProductMaterial` (bill of materials per product)
  - `RestaurantMeal`, `RestaurantMealType`
  - `RestaurantCoupon`, `RestaurantDayOfWeek`
- **Inventory & Material Requests (`RestaurantInventory.ts`, `RestaurantMaterialRequest.ts`)**:
  - `RestaurantInventoryItem`, `RestaurantInventoryTransaction`, `MaterialRequest`, `MaterialRequestItem`.

---

## 4. API Endpoints & Service Functions

- **Restaurants (`restaurantRestaurantsApi.ts`, basePath: `'restaurant/Restaurants'`)**:
  - `GET /restaurant/Restaurants`, `GET /${id}`, `PUT /${id}`, `PUT /${id}/warehouse`, `PATCH /${id}/activate`, `PATCH /${id}/deactivate`.
- **Warehouses (`restaurantWarehousesApi.ts`, basePath: `'restaurant/Warehouses'`)**:
  - `GET /${id}`, `PUT /${id}`, `GET /details`, `GET /details/${id}`, `GET /by-restaurant/${restaurantId}`, `PATCH /${id}/activate`, `PATCH /${id}/deactivate`, `GET /${id}/transactions`.
- **Units (`restaurantUnitsApi.ts`)**:
  - `getAll`, `getById`, `create`, `update`, `activate`, `deactivate`.
- **Materials & Conversions (`restaurantMaterialsApi.ts`, basePath: `'restaurant/Materials'`)**:
  - Material CRUD + `activate`/`deactivate`, plus conversion endpoints (`POST /${materialId}/conversions`, `GET /${materialId}/conversions`, `POST /conversions`, `GET /conversions/${id}`, `PUT /conversions/${id}`, `DELETE /conversions/${id}`).
- **Products, Meals, Coupons, Inventory & Material Requests**:
  - `restaurantProductsApi.ts` (`basePath: 'restaurant/Products'`): CRUD + `activate`/`deactivate`.
  - `restaurantMealsApi.ts` (`basePath: 'restaurant/meals'`): CRUD.
  - `restaurantCouponsApi.ts` (`basePath: 'restaurant/coupons'`): CRUD + `GET /by-meal/${mealId}`.
  - `restaurantInventoryApi.ts` (`basePath: 'restaurant/inventory'`): `GET /`, `GET /${id}`, `GET /transactions`, `GET /transactions/${id}`.
  - `restaurantMaterialRequestsApi.ts` (`basePath: 'restaurant/material-requests'`): `POST /`, `GET /`, `GET /${id}`, `PUT /${id}`, `POST /${id}/cancel`.

---

## 5. Recent Changes
- **[2026-12-04]**: Added German restaurant POS copy for pagination, order totals, meals, staff names, and inventory follow-up labels. Menu and backend values remain unchanged.

- **[2026-12-04]**: Extended the Restaurant/POS German dictionary with operational UI text for restaurant inventory, material requirements, warehouse management, restaurant locations, stock history, coupons, table labels, and POS transaction actions. User-facing labels are localized while example dates, items, and other sample data remain unchanged.
- **[2026-12-04] German locale polish**: Corrected legacy ASCII substitutions and refined the German wording for POS conversion, meal, coupon, and sales-endpoint messages in `pages/POSPages/restaurant/locales/de.ts`.
