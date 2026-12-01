# Module 01: PMS & Front Office

## 1. Overview & Business Purpose
The **PMS & Front Office** module powers daily hotel reception and property management operations: reservation lifecycle management (PMS, Local, Optional, and OTA/RateTiger reservations), guest folios and payments, check-in/check-out workflows, policy evaluations (early/late checkout, extend stay, room change, cancellation), interactive room plan, room allocation, cashier shifts, local ARI (Availability, Rates & Inventory), guest profiles, front office complaints, and service requests.

---

## 2. File Map

| Layer | Files |
| :--- | :--- |
| **Routes** | `/dashboard`, `/reservations`, `/room-plan`, `/guests`, `/in-house-list`, `/room-allocation`, `/room-allocation/group`, `/room-allocation/:id`, `/complaints`, `/services-requests` |
| **Pages** | [DashboardPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/dashboard/DashboardPage.tsx), [ReservationsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/reservations/ReservationsPage.tsx), [RoomPlanPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/roomPlan/RoomPlanPage.tsx), [GuestsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/guests/GuestsPage.tsx), [InHouseListPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/inHouseList/InHouseListPage.tsx), [RoomAllocationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/roomAllocation/RoomAllocationPage.tsx), [RoomAllocationDetailsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/roomAllocation/RoomAllocationDetailsPage.tsx), [GroupRoomAllocationPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/roomAllocation/GroupRoomAllocationPage.tsx), [ComplaintsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/complaints/ComplaintsPage.tsx), [ServicesRequestsPage.tsx](file:///c:/Users/VIP/Desktop/work/Braun/app/src/pages/servicesRequests/ServicesRequestsPage.tsx) |
| **Key Popups & Wizards** | `NewReservationModal` (`NewReservationStep1..4`, Stay Details date picker with past-date restriction `min={today}`), `CorporateReservationModal.tsx`, `OtaReservationModal.tsx`, `GroupReservationModal.tsx`, `AllocateRoomModal.tsx` (Sonner feedback + batch suppression + auto-advance to next unassigned row), `GroupRoomAllocationPage.tsx`, `CheckInProcessPopup.tsx` (wired to `POST /reservations/{id}/finance/payments` with redesigned split-payment Step 2 UI and live folio refresh), `CheckOutProcessPopup.tsx` (`Step1Verification`, `Step2Payment`, `Step3Confirm`, `EarlyCheckoutEvaluationStep`, `LateCheckoutEvaluationStep`), `CancelReservationProcessPopup.tsx`, `ExtendStayPopup.tsx` (`ExtendStayStep1..3`), `MoveRoomPopup.tsx`, `ReservationDetailsPopup.tsx`, `OptionalReservationsTab.tsx`, `OptionalReservationDetailModal.tsx`, `RoomPlanDetailsPopup.tsx`, `MoveRoomStep1Popup.tsx`, `MoveRoomStep2Popup.tsx`, `GuestDetailsPopup.tsx`, `NewComplaintModal.tsx`, `ViewComplaintModal.tsx`, `NewRequestModal.tsx`, `RequestServiceModal.tsx` |
| **Redux Slices** | `reservationsSlice.ts`, `draftSlice.ts`, `otaReservationDraftSlice.ts`, `optionalReservationsSlice.ts`, `localReservationsSlice.ts`, `pmsSlice.ts`, `pmsRoomsSlice.ts`, `roomPlanSlice.ts`, `guestsSlice.ts`, `shiftSlice.ts`, `opsSlice.ts`, `requestsSlice.ts`, `frontOfficeComplaintsSlice.ts`, `dashboardSlice.ts`, `localAriSlice.ts` |
| **API Modules** | [PmsReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/PmsReservation.ts), [reservationsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/reservationsApi.ts), [LocalReservations.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/LocalReservations.ts), [OptionalReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/OptionalReservation.ts), [stayApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/stayApi.ts), [reservationFinanceApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/reservationFinanceApi.ts), [RoomPlan.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/RoomPlan.ts), [guestsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/guestsApi.ts), [CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/CashierShift.ts), [Ops.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Ops.ts), [DailyDashboard.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/DailyDashboard.ts), [FrontOfficeApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/FrontOfficeApi.ts), [frontOfficeComplaintsApi.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/frontOfficeComplaintsApi.ts), [Requests.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/Requests.ts), [LocalAri.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/apis/LocalAri.ts) |
| **Models** | [PmsReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/PmsReservation.ts), [Reservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Reservation.ts), [LocalReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/LocalReservation.ts), [OptionalReservation.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/OptionalReservation.ts), [RoomPlan.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/RoomPlan.ts), [Guest.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Guest.ts), [CashierShift.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/CashierShift.ts), [BusinessDate.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/BusinessDate.ts), [DailyDashboard.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/DailyDashboard.ts), [FrontOfficeComplaint.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/FrontOfficeComplaint.ts), [Request.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/Request.ts), [LocalAri.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/models/LocalAri.ts) |

---

## 3. Data Models & Key Interfaces

- **PMS Reservation & Folio (`models/PmsReservation.ts`)**:
  - `PmsReservation`, `PmsReservationDetails`, `PmsReservationRoom`, `PmsGuest`, `PmsFinance`, `PmsCheckInByDate`, `PmsInHouseReservation`.
  - **Guest Folio**: `PmsReservationFolio` (`FolioCharge`, `FolioPayment`, `FolioTotals`, `FolioRateRateLine`, `FolioService`, `FolioMealPlan`, `FolioDiscount`, `FolioGuarantee`).
  - **Policy Evaluation Models**: `EvaluateLateCheckoutRequest/Response`, `EvaluateEarlyCheckoutRequest/Response`, `EvaluateExtendStayRequest/Response`, `EvaluateRoomChangeRequest/Response`, `CancelReservationRequest/Result`.
- **Local & RateTiger Reservations (`models/LocalReservation.ts`)**:
  - `LocalReservation`, `CreateLocalReservationRequest`, `UpdateLocalReservationRequest`, `RateTigerPayload` (`HotelReservation`, `RoomStay`, `ResGlobalInfo`), `UnifiedReservationsQueryParams/Response`.
- **Optional Reservations (`models/OptionalReservation.ts`)**:
  - Tentative/provisional holds with expiry dates (`OptionalReservation`, `ExtendExpiryRequest`, `ConvertOptionalReservationRequest`, `ConversionPreviewResponse`).
- **Room Plan (`models/RoomPlan.ts`)**:
  - Calendar grid entities: `RoomPlanResponse`, `RoomPlanRoom`, `RoomPlanBlock`, `RoomPlanDay`, `RoomPlanSummary`, status types (`RoomPlanReservationStatus`, `RoomPlanPaymentStatus`, `RoomPlanRoomStatus`, `RoomPlanBookingType`).
- **Local ARI (`models/LocalAri.ts`)**:
  - `LocalARIRate`, `LocalARIAvailability`, `LocalARIRateHistory`, `ChildPolicy`, `ARIRatePlan`, `ARIUpdateRatesPayload`.
- **Cashier Shift & Complaints**:
  - `CashierShift` (`ShiftType`, `ShiftStatus`, `OpenShiftPayload`, `CloseShiftPayload`), `FrontOfficeComplaintReadDto` (`ComplaintCategory`, `ComplaintPriority`, `ComplaintStatus`), `RequestItem` (`RequestStatus`).

---

## 4. API Endpoints & Service Functions

### PMS Reservations (`app/src/shared/apis/PmsReservation.ts`)
- **Base Path**: `'/reservations'` *(Updated on 2026-11-24 from `'pms/reservations'`)*
- `getPmsReservations(params)` → `GET /local/reservations/by-date?startDate={...}&endDate={...}` *(Returns paginated response with `items` array; fixed 2026-09-27 to properly extract items)*
- `getPmsReservationById(id)` → `GET /reservations/${id}`
- `getPmsReservationFolio(id)` → `GET /reservations/${id}/guest-folio` *(Updated on 2026-11-24 from `/${id}/folio`)*
- `createReservationPayment(id, payload)` → payment creation on reservation
- Policy & Stay Modification Operations:
  - `getActiveCancellationPolicies()`, `evaluateCancellationPolicy(payload)`, `cancelPmsReservation(id, payload)`
  - `evaluateLateCheckout(payload)`, `completeLateCheckout(reservationRoomId, payload)`
  - `evaluateEarlyCheckout(payload)`, `completeEarlyCheckout(reservationRoomId, payload)`
  - `evaluateExtendStay(payload)`, `executeExtendStay(reservationId, payload)`
  - `evaluateRoomChange(payload)`, `changeReservationRoom(reservationRoomId, payload)`
- Check-in / Check-out & Services:
  - `checkInPmsReservation(params)`, `checkOutPmsReservation(params)`, `checkOutReservationRoom(reservationRoomId, payload)`
  - `getPmsCheckInsByDate(date)`, `getPmsInHouseReservations()`, `addPmsReservationService(id, params)`

### Local & Optional Reservations
- **Local Reservations (`LocalReservations.ts`, explicit literal paths `/local/reservations/*`)**:
  - `createLocalReservation` (`POST /local/reservations`): Creates a local reservation with guest details (`firstName`, `lastName`, `email`, `phone`, `nationalId`, `address`, `streetName`, `countryCode`), `roomRequests` (`roomTypeId`, `roomQuantity`, `adults`, `children`, `childAges`, `ratePlanCode`), `selectedServices` (`additionalServiceId`, `serviceDate`), `selectedMealPlans` (`mealPlanId`, `serviceDateStart`, `numberOfDays`), `companions`, `specialRequests`, and `comments`. Financials (`BaseRoomAmount` -> `GrossTotalPrice` -> `NetRemainingBalance`) and `BookingReference` are auto-calculated by the system; `pricePerNight`, `price`, `discountPercentage`, `paymentMethod`, and `guarantee` are no longer sent in the create payload.
  - `getLocalReservationById`, `updateLocalReservation`, `deleteLocalReservation`, `getUnifiedLocalReservations`.
- **Optional Reservations (`OptionalReservation.ts`, basePath: `'optional-reservations'`)**:
  - `getOptionalReservationsList`, `getOptionalReservationById`, `createOptionalReservation`, `updateOptionalReservation`, `deleteOptionalReservation`, `extendOptionalReservationExpiry`, `previewOptionalReservationConversion`, `convertOptionalReservation`.

### Front Office Operations, Room Plan, Guests & ARI
- **Room Plan (`RoomPlan.ts`, basePath: `'frontoffice/room-plan'`)**: `getRoomPlan(params)`.
- **Ops (`Ops.ts`, basePath: `'pms/ops'`)**: `assignRoom`, `assignReservationRoom`, `earlyCheckOut`, `checkInReservationRoom`.
- **Cashier Shift (`CashierShift.ts`)**: `getCurrentBusinessDate`, `getCurrentShift`, `openShift`, `closeShift`.
- **Guests (`guestsApi.ts`, basePath: `'/guests'`)**: `getGuests`, `getGuestById`, `getGuestByNationalId`, `searchGuests`, `getGuestByPhoneNumber`, `createGuest`, `updateGuest`, `deleteGuest`.
- **Local ARI (`LocalAri.ts`, basePath: `'/local/ari'`)**: `getLocalARIRates`, `saveLocalARIRates`, `saveLocalARIAvailability`, `getLocalARIAvailability`, `updateLocalARISingleDayRate`, `createLocalARIRestrictions`, `getLocalARIRatesHistory`, `generateARIRequestId`, `getARIRatePlans`, `updateARIRates`, `getARIRates`.
- **Complaints & Requests**: `frontOfficeComplaintsApi` (`fetchComplaints`, `fetchComplaintById`, `createComplaint`, `updateComplaintStatus`) and `Requests.ts` (`basePath: 'request'`, `getRequests`, `createRequest`, `updateRequest`, `deleteRequest`, `setRequestPending/Progress/Success`).

---

## 5. Recent Changes
- **[2026-12-01]**: Synced `pmsSlice.ts` (`reservationsTableRows` & `reservations`) via Redux Toolkit `extraReducers` on `createLocalReservation.fulfilled`, `editLocalReservation.fulfilled`, `cancelLocalReservationThunk.fulfilled`, `removeLocalReservation.fulfilled`, and `checkInPmsReservation.fulfilled`, and wired `NewReservationModal.tsx` to dispatch `braun:reservations-refresh` (with `ReservationsPage.tsx` expanding its date range if needed) so newly created reservations appear immediately in the Normal Reservations table.
- **[2026-11-30]**: Added `stayApi.ts` (`StayController` lists and room actions), `reservationFinanceApi.ts` (charges, void, deposit allocations, discounts, refunds, folios/windows/transfer-to-ar/reopen), `cancelLocalReservation`, `assignPmsReservationMealPlan`, and `saveReservationGuarantee`.
- **[2026-11-30]**: Updated `CreateLocalReservationRequest` in `LocalReservation.ts`, `NewReservationModal.tsx`, and `Step4PaymentForm.tsx` to match the updated `POST /api/local/reservations` schema (removed `pricePerNight`, `price` on services/meal plans, `discountPercentage`, `paymentMethod`, and `guarantee`; simplified Step 4 to Reservation Financial Summary with `currency` defaulted to `USD`).
- **[2026-09-27]**: Fixed `getPmsReservations` in `PmsReservation.ts` to properly handle paginated API responses (`{items: [...], totalCount, ...}`) from `/local/reservations/by-date` endpoint, resolving issue where Check In Today modal displayed no data despite successful API calls.
- **[2026-11-24]**: Updated `PmsReservation.ts` `basePath` to `'/reservations'` and `getPmsReservationFolio` path to `${basePath}/${id}/guest-folio`.
