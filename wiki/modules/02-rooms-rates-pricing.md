# Module 02: Rooms, Rates & Pricing

## 1. Overview & Business Purpose
The **Rooms, Rates & Pricing** module manages the property's physical inventory (Room Types, Rooms, Room Views), rate structures (Rate Plans, Rate Calendar, Seasonal & Per-Person/Group Pricing), bundled inclusions (Packages, Meal Plans, Additional Services), and guest stay policies (Early Checkout, Late Checkout, Room Change, Extend Stay, and Cancellation policies).

### Package Report Panel
- Pricing > Package Reports exposes active packages, package changes, package
  revenue, and package utilization.
- Filters include date range and corporate account ID.
- The panel uses typed `getPackageReport` calls with loading, error, empty,
  summary, and dynamic detail-row states.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/sales-revenue/room-types`, `/sales-revenue/rate-calendar`, `/sales-revenue/pricing`, `/sales-revenue/discounts`, `/sales-revenue/packages`, `/policies/early-checkout`, `/policies/late-checkout`, `/policies/room-change`, `/policies/extend-stay` |
| **Pages** | [RoomTypesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/RoomTypesPage.tsx), [RateCalendarPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/RateCalendarPage.tsx), [PricingPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/PricingPage.tsx), [PackagesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/PackagesPage.tsx), [DiscountsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/DiscountsPage.tsx), [EarlyCheckoutPoliciesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/policies/EarlyCheckoutPoliciesPage.tsx), [LateCheckoutPoliciesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/policies/LateCheckoutPoliciesPage.tsx), [RoomChangePoliciesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/policies/RoomChangePoliciesPage.tsx), [ExtendStayPoliciesPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/policies/ExtendStayPoliciesPage.tsx) |
| **Popups & Components** | `AddRoomTypePopup.tsx`, `EditRoomTypePopup.tsx`, `ViewRoomTypePopup.tsx`, `AddPerPersonPricingPopup.tsx`, `EditPerPersonPricingPopup.tsx`, `AddPerRoomPricingPopup.tsx`, `EditPerRoomPricingPopup.tsx`, `AddGroupPricingPopup.tsx`, `EditGroupPricingPopup.tsx`, `AddInclusionPricingPopup.tsx`, `EditInclusionPricingPopup.tsx`, `InclusionDetailsPopup.tsx`, `AddLocalPricingPopup.tsx`, `AddOtaPricingPopup.tsx`, [BulkEditPricingPopup.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/salesRevenue/popups/pricing/BulkEditPricingPopup.tsx) (Dynamic rate override tool for single room type custom date ranges via `POST /api/local/ari/rates` with direct extra adult/child/tax inputs), `AddSeasonalPricingPopup.tsx`, `CopyWeekRatesPopup.tsx`, `EditRatePopup.tsx`, `ReservationPoliciesPage.tsx`, `PoliciesTabNav.tsx` |
| **Redux Slices** | `roomTypesSlice.ts`, `roomsSlice.ts`, `pmsRoomsSlice.ts`, `ratePlansSlice.ts`, `localAriSlice.ts`, `perPersonPricingSlice.ts`, `groupPricingSlice.ts`, `packagesSlice.ts`, `mealPlansSlice.ts`, `additionalServicesSlice.ts` |
| **API Modules** | [roomTypesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/roomTypesApi.ts), [roomsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/roomsApi.ts), [pmsRoomsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/pmsRoomsApi.ts), [LocalAri.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/LocalAri.ts), [RatePlans.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/RatePlans.ts), [PerPersonPricing.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/PerPersonPricing.ts), [GroupPricingRule.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/GroupPricingRule.ts), [Packages.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Packages.ts), [AdminMealPlan.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AdminMealPlan.ts), [AdditionalServices.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/AdditionalServices.ts), [reservationPoliciesApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/reservationPoliciesApi.ts) |
| **Models & Enums** | [RoomType.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RoomType.ts), [Room.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Room.ts), [PmsRoom.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/PmsRoom.ts), [RatePlan.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RatePlan.ts), [Package.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Package.ts), [MealPlan.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/MealPlan.ts), [AdditionalService.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/AdditionalService.ts), [ReservationPolicy.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/ReservationPolicy.ts), [roomViewEnum.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/Enums/roomViewEnum.ts) |

---

## 3. Data Models & Key Interfaces

- **Room Types & Rooms**:
  - `RoomType`, `CreateRoomTypeRequest`, `UpdateRoomTypeRequest` (`models/RoomType.ts`)
  - `Room` (`RoomOwnershipType`, `RoomManagementType`, `RoomAvailability` in `models/Room.ts`)
  - `PmsRoom` (`HousekeepingStatus`, `RoomStatus` in `models/PmsRoom.ts`)
  - `RoomViewEnum` (`shared/Enums/roomViewEnum.ts`)
- **Rates & Packages**:
  - `RatePlan`, `GetRatePlansParams`, `CreateRatePlanPayload`, `UpdateRatePlanPayload` (`models/RatePlan.ts`)
  - `Package`, `PackageRoomRate`, `PackageMealRate`, `PackageServiceRate` (`models/Package.ts`)
  - `MealPlan`, `CreateMealPlanRequest` (`models/MealPlan.ts`)
  - `AdditionalService`, `CreateAdditionalServiceRequest`, `UpdateAdditionalServiceRequest` (`models/AdditionalService.ts`)
- **Reservation Policies (`models/ReservationPolicy.ts`)**:
  - `ReservationPolicyType`, `ReservationPolicy<T>`, `CancellationPolicySettings`, `EarlyCheckoutPolicySettings`, `LateCheckoutPolicySettings`, `ExtendStayPolicySettings`, `RoomChangePolicySettings`.

---

## 4. API Endpoints & Service Functions

- **Room Types (`roomTypesApi.ts`, basePath: `'/RoomTypes'`)**:
  - `getRoomTypes`, `getRoomTypeById`, `createRoomType`, `updateRoomType`, `deleteRoomType`.
- **Rooms (`roomsApi.ts`, basePath: `'/rooms'` & `pmsRoomsApi.ts`)**:
  - `getRooms`, `getRoomsAvailability(params)`, `pmsRoomsApi.getAll`.
- **Rate Plans & Local ARI Rates (`RatePlans.ts` & `LocalAri.ts`)**:
  - `RatePlans.ts`: `getRatePlans`, `createRatePlan`, `getRatePlanById`, `updateRatePlan`, `getRatePlanByCode`, `activateRatePlan`, `deactivateRatePlan`.
  - `LocalAri.ts` (`LocalAriController`): `fetchLocalARIRates` (`GET /api/local/ari/rates`), `createLocalARIRate` (`POST /api/local/ari/rates` - Handles initial Rates Setup and Special Rate Overrides by date range, room type, and rate plan code).
- **Pricing Rules (`PerPersonPricing.ts` & `GroupPricingRule.ts`)**:
  - Full CRUD for per-person pricing rules (`getPerPersonPricing`, `createPerPersonPricing`, `updatePerPersonPricing`, `deletePerPersonPricing`) and group pricing rules (`getGroupPricingRules`, `createGroupPricingRule`, `updateGroupPricingRule`, `deleteGroupPricingRule`).
- **Packages, Meal Plans & Additional Services**:
  - `Packages.ts`: `getPackages`, `getPackageById`, `createPackage`, `updatePackage`, `deletePackage`.
  - `AdminMealPlan.ts` (`basePath: 'admin/meal-plans'`): `getMealPlans`, `getMealPlanById`, `createMealPlan`, `updateMealPlan`, `toggleMealPlan`.
  - `AdditionalServices.ts` (`basePath: 'additional-services'`): `getAdditionalServices`, `getAdditionalServiceById`, `createAdditionalService`, `updateAdditionalService`, `deleteAdditionalService`.
- **Reservation Policies (`reservationPoliciesApi.ts`, basePath: `'admin/reservation-policies'`)**:
  - `getReservationPolicies`, `getReservationPolicyById`, plus dedicated `create*` and `update*` functions for `CancellationPolicy`, `EarlyCheckoutPolicy`, `LateCheckoutPolicy`, `ExtendStayPolicy`, and `RoomChangePolicy`.

---

## 5. Recent Changes
- **[2026-12-04]**: Added German PMS copy for sales and rate follow-up labels, including occupancy, room pricing, pricing-period examples, and room-type guidance. No pricing logic or API values changed.

- **[2026-12-04]**: Completed remaining German UI copy for rate and pricing workflows, including occupancy, base and children pricing, bulk editing, room-type actions, seasonal labels, and rate-calendar week selectors. Currency codes and sample values remain unchanged.

- **[2026-12-04]**: Added German copy for rate configuration, OTA rate publishing, package-version validation, room-type management, rate calendars, pricing overrides, and reservation policy feedback. Codes, currencies, and other operational values remain unchanged.
- **[2026-12-04]**: Expanded German operational copy for room types, rates, pricing overrides, packages, and pricing validation. This includes rate-plan loading and empty states, bulk price changes, inventory availability, child-pricing messages, and policy terminology; no API contract or pricing behavior changed.
