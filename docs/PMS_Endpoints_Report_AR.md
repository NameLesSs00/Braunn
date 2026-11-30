# Detailed Endpoints Report — `PMS.ReservationService`

> **Life Cycle & Check-In • Reservations • Night Audit • Cash & Treasury**
>
> - **Date**: 2026-11-30
> - **Source**: Actual Controller Source Code

---

## 1. Stay Life Cycle & Check-In / Check-Out

| Method | Route | Controller | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/reservations/{reservationRoomId}/assign-room` | `StayLifecycleController` | `[Authorize]` | Assign a physical room (`RoomId`) to a `ReservationRoom` with availability and room status checks. |
| `POST` | `/api/reservations/{reservationRoomId}/check-in` | `StayLifecycleController` | `[Authorize]` | Perform room Check-In and update room status to `CheckedIn`. |
| `POST` | `/api/reservations/{reservationRoomId}/change-room` | `StayLifecycleController` | `Admin, Manager, Receptionist, FrontOffice` | Change/upgrade/downgrade a room during the stay and apply the room-change policy. |
| `POST` | `/api/reservations/{reservationRoomId}/early-checkout` | `StayLifecycleController` | `Admin, Manager, Receptionist, FrontOffice` | Early checkout applying `EarlyCheckoutPolicy` with optional manager override. |
| `POST` | `/api/reservations/{reservationRoomId}/late-checkout` | `StayLifecycleController` | `Admin, Manager, Receptionist, FrontOffice` | Late checkout and calculation of late fees according to `LateCheckoutPolicy`. |
| `POST` | `/api/stay/reservation-rooms/{reservationRoomId}/check-out` | `StayController` | `[Authorize]` | Standard Check-Out with balance settlement verification (`Zero-Balance Gate`) and departure time check. |
| `POST` | `/api/stay/reservation-rooms/{reservationRoomId}/early-check-out` | `StayController` | `[Authorize]` | Alternative route for early check-out via `StayController`. |
| `POST` | `/api/stay/reservation-rooms/{reservationRoomId}/extend` | `StayController` | `[Authorize]` | Extend the stay for a specific `ReservationRoom`. |
| `POST` | `/api/stay/reservation-rooms/{reservationRoomId}/move-room` | `StayController` | `[Authorize]` | Move a guest from one room to another via `StayController`. |
| `POST` | `/api/stay/reservation-rooms/{reservationRoomId}/unassign-room` | `StayController` | `[Authorize]` | Unassign the physical room before Check-In. |
| `GET` | `/api/stay/arrivals` | `StayController` | `[Authorize]` | List of expected arrivals for the current operational day. |
| `GET` | `/api/stay/in-house` | `StayController` | `[Authorize]` | List of currently in-house guests (`In-House`). |
| `GET` | `/api/stay/due-out` | `StayController` | `[Authorize]` | List of guests expected to depart today (`Due-Out`). |
| `GET` | `/api/stay/stayovers` | `StayController` | `[Authorize]` | List of continuing stayover guests (`Stayovers`). |
| `GET` | `/api/stay/departures` | `StayController` | `[Authorize]` | List of recorded departures. |
| `POST` | `/api/reservations/check-in` | `PmsReservationController` | `Admin` | Reservation-level Check-In (general/admin route). |
| `POST` | `/api/reservations/check-out` | `PmsReservationController` | `Admin` | Reservation-level Check-Out (general/admin route). |
| `POST` | `/api/reservations/extend-stay` | `PmsReservationController` | `Admin` | Reservation-level stay extension. |
| `POST` | `/api/reservations/{reservationId}/extend-stay` | `ExtendStayExecutionController` | `ReservationPolicyEvaluation` | Extend stay with `ExtendPolicy` evaluation. |
| `POST` | `/api/reservations/{reservationId}/cancel` | `ReservationCancellationController` | `ReservationPolicyEvaluation` | Cancel reservation and apply `CancellationPolicy` / cancellation fees. |

---

## 2. Reservations, Services & Charges

| Method | Route | Controller | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/local/reservations` | `LocalReservationsController` | `Admin` | Create a local front-desk reservation (prices are automatically calculated server-side via the `Pricing Engine`). |
| `POST` | `/api/local/reservations/from-rt-payload` | `LocalReservationsController` | `Admin` | Create a local reservation using `RateTiger payload` format. |
| `GET` | `/api/local/reservations/{id}` | `LocalReservationsController` | `Admin` | Retrieve the list of local reservations or details for a specific reservation. |
| `PUT` / `DEL` | `/api/local/reservations/{id}` | `LocalReservationsController` | `Admin` | Update a local reservation or soft-delete it (`Soft Delete`). |
| `POST` | `/api/local/reservations/{id}/cancel` | `LocalReservationsController` | `Admin` | Cancel a local reservation. |
| `GET` | `/api/local/reservations/cancelled` / `by-date` / `vip` / `unified` | `LocalReservationsController` | `Admin` | Filter reservations by cancelled status, date, `VIP`, or unified view. |
| `GET` | `/api/local/reservations/corporate/{corporateAccountId}` | `LocalReservationsController` | `Admin` | List reservations for a specific corporate account. |
| `GET` | `/api/local/reservations/group/{groupContractId}` | `LocalReservationsController` | `Admin` | List reservations for a specific group contract. |
| `GET` | `/api/local/reservations/combined` | `ReservationsController` | Global setting | Combined view of local and online reservations. |
| `GET` | `/api/reservations/{id}` / `in-house` / `check-ins/by-date` | `PmsReservationController` | `Admin` | Fetch reservations, in-house guests, and arrivals by date. |
| `POST` | `/api/reservations/{id}/add-service` | `PmsReservationController` | `Admin` | Add an `AdditionalService` to a reservation at its official price. |
| `POST` | `/api/reservations/{id}/assign-meal-plan` | `PmsReservationController` | `Admin` | Assign a `MealPlan` to a reservation at its official price. |
| `GET` | `/api/reservations/{reservationId}/guest-folio` | `PmsReservationController` | `Admin` | View the guest folio summary. |
| `POST` | `/api/reservations/{reservationId}/guarantee` | `ReservationGuaranteeController` | `FrontOfficeOrFinanceAccess` | Record or update a reservation guarantee. |
| `POST` | `/api/reservations/{reservationId}/charges` | `ReservationChargesController` | `FrontOfficeOrFinanceAccess` | Post manual charges via `PostingEngineService` while verifying the open business date. |
| `GET` | `/api/reservations/{reservationId}/charges/summary` | `ReservationChargesController` | `FrontOfficeOrFinanceAccess` | View charge line items and summary on the reservation. |
| `POST` | `/api/reservations/charges/{chargeId}/void` | `ReservationChargesController` | `FrontOfficeOrFinanceAccess` | Void a posted charge while logging the reason and user. |
| `POST` / `GET` | `/api/corporate/reservations` (and `V2`) | `CorporateReservationsController` / `V2` | Per controller policy | Create and manage corporate reservations and allotment consumption. |
| `POST` / `GET` | `/api/group-reservations` (and `drafts`, `pickup`, `payments`) | `GroupReservationsController` | `Admin, Manager, Receptionist, FrontOffice` | Manage group reservations, drafts, blocks, and payments. |
| `POST` / `GET` | `/api/optional-reservations` | `OptionalReservationController` | `Admin, Manager, Receptionist, FrontOffice` | Manage tentative (`Optional`) reservations and convert them to confirmed reservations. |

---

## 3. Night Audit & Business Date

| Method | Route | Controller | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/business-date/current` | `BusinessDateController` | `Admin, Manager, Finance, Cashier, FrontDesk, FrontOffice, Receptionist` | Get the current operational business date, its status (`Open` / `Closed`), and the last closed date. |
| `GET` | `/api/business-date/history` | `BusinessDateController` | Same roles as above | History of business dates (`PropertyBusinessDateHistory`) with open/close timestamps, users, and `Night Audit` links. |
| `POST` | `/api/night-audit/start` | `NightAuditController` | `ManagerAccess` (`Admin`, `Manager`) | Start a Night Audit run for the current business date and perform initial validation. |
| `GET` | `/api/night-audit/current` | `NightAuditController` | `ManagerAccess` | Get the latest `Night Audit` run, its steps, and current status. |
| `POST` | `/api/night-audit/{id}/validate` | `NightAuditController` | `ManagerAccess` | Re-validate preconditions (open shifts, arrivals/departures, availability, balances). |
| `POST` | `/api/night-audit/{id}/complete` | `NightAuditController` | `ManagerAccess` | Complete the Night Audit: post room/meal/service charges, take treasury snapshot, close the business date, and roll forward to the next day. |
| `GET` | `/api/night-audit/{id}/summary` | `NightAuditController` | `ManagerAccess` | View the financial and operational summary (revenues, collections, cash variances, steps). |
| `GET` | `/api/night-audit/by-date/{businessDate}` | `NightAuditController` | `ManagerAccess` | Get the `Night Audit` record for a specific business date. |
| `GET` | `/api/night-audit/history` | `NightAuditController` | `ManagerAccess` | Paginated Night Audit run history with date and status filtering. |
| `POST` | `/api/night-audit/{id}/cancel` | `NightAuditController` | `ManagerAccess` | Cancel an incomplete `Night Audit` run with a logged reason. |
| `POST` | `/api/corporate/night-audit/release-allotments` | `CorporateNightAuditController` | `ManagerAccess` | Execute due corporate allotment releases (`Allotment Release`). |
| `GET` | `/api/corporate/night-audit/release-audits` | `CorporateNightAuditController` | `ManagerAccess` | Audit log for corporate allotment releases. |

---

## 4. Cash, Cashier Shifts, Treasury & Payments

### A) Cashier Shifts & Drawer Movements (`CashierShiftsController`)

| Method | Route | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/cashier/shifts/open` | `CashierShiftAccess` (`Admin`, `Manager`, `Finance`, `Cashier`, `Receptionist`, `FrontDesk`, `FrontOffice`, `Restaurant`) | Open a new cashier shift with an opening `Float` and link it to a cash drawer. |
| `GET` | `/api/cashier/shifts/current` | `CashierShiftAccess` | Get the cashier's currently open shift with real-time `ExpectedCashAmount` updates. |
| `POST` | `/api/cashier/shifts/{shiftId}/close` | `CashierShiftAccess` | Close the shift with physical count; rejects negative values and pending transfers, and requires `VarianceReason` when a variance exists. |
| `GET` | `/api/cashier/shifts/{shiftId}/summary` | `CashierShiftAccess` | Shift summary (cash, cards, refunds, treasury deposits, variance). |
| `POST` | `/api/cashier/shifts/{shiftId}/movements` | `CashierShiftAccess` | Record a cash movement (`CashDrop`, `PaidOut`, `CashAdjustment`) while verifying sufficient cash. |
| `POST` | `/api/cashier/shifts/transfers` | `CashierShiftAccess` | Create a cash transfer request between two drawers in `Pending` status. |
| `POST` | `/api/cashier/shifts/transfers/{transferGroupId}/confirm` | `CashierShiftAccess` | Confirm receipt of a drawer-to-drawer cash transfer and update both shifts' balances. |
| `GET` | `/api/cashier/shifts` | `ReportsAccess` (`Admin`, `Manager`, `Finance`) | Browse cashier shift history with date, status, and cashier filters. |
| `GET` | `/api/cashier/shifts/transfers` | `ReportsAccess` | Browse drawer-to-drawer cash transfer history. |

### B) Treasury, Cash Drawers & Banks (`TreasuryController`)

| Method | Route | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/Treasury/accounts` | `FinanceAccess` (`Admin`, `Finance`, `Cashier`, `Manager`) | Create a treasury account (`HotelSafe`, `MainVault`, `BankAccount`) in a specific currency. |
| `GET` | `/api/Treasury/accounts` / `{id}` | `FinanceAccess` | List treasury accounts or view details of a specific account. |
| `PUT` | `/api/Treasury/accounts/{id}` | `FinanceAccess` | Update treasury account details (name, account number, bank name). |
| `PATCH` | `/api/Treasury/accounts/{id}/toggle-active` | `FinanceAccess` | Activate/deactivate a treasury account (blocked if pending transactions exist). |
| `POST` | `/api/Treasury/accounts/{id}/reconcile` | `SupervisorOrFinanceAccess` (`Admin`, `Manager`, `Supervisor`, `Finance`) | Physical count reconciliation for a treasury account and posting an adjustment entry for `VarianceAmount`. |
| `GET` | `/api/Treasury/transactions` | `FinanceAccess` | Treasury transaction ledger with type, status, account, and business date filters. |
| `POST` | `/api/Treasury/safe-drops/{movementId}/verify` | `SupervisorOrFinanceAccess` | Verify a `Safe Drop` (dual-control prevents a cashier from verifying their own drop) and record `DeclaredAmount` and `DiscrepancyAmount`. |
| `POST` | `/api/Treasury/safe-drops/{movementId}/reject` | `SupervisorOrFinanceAccess` | Reject a `Safe Drop` and update its status to `Cancelled` with `RejectionReason`. |
| `POST` | `/api/Treasury/transfers` | `FinanceAccess` | Transfer funds between treasury accounts in the same currency with `IdempotencyKey` support. |
| `POST` | `/api/Treasury/bank-deposits` | `FinanceAccess` | Bank deposit from a safe/main vault to a `BankAccount`. |
| `POST` | `/api/Treasury/withdrawals` | `FinanceAccess` | Withdraw/disburse float (`SafeFloatProvision`) from treasury with `IdempotencyKey`. |
| `POST` | `/api/Treasury/transactions/{id}/reverse` | `SupervisorOrFinanceAccess` | Reverse a completed treasury transaction and restore balances with a logged reason. |
| `GET` | `/api/Treasury/daily-snapshots/{businessDate}` | `FinanceAccess` | Fetch the daily treasury balance snapshot for a specific business date. |
| `POST` / `GET` | `/api/Treasury/cash-drawers` | `FinanceAccess` / `FrontOfficeOrFinanceAccess` | Create and list physical cash drawers (`CashDrawers`). |
| `PATCH` | `/api/Treasury/cash-drawers/{id}/toggle-active` | `FinanceAccess` | Activate/deactivate a cash drawer (blocked while a shift is open). |

### C) Reservation Payments, Deposits, Refunds & Folios (`FinanceController` / `ReservationRefundsController` / `FoliosController`)

| Method | Route | Controller | Permissions | Role & Functionality |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/reservations/{id}/finance` | `FinanceController` | `FrontOfficeOrFinanceAccess` | View reservation financial summary (total, paid, remaining). |
| `POST` | `/api/reservations/{id}/finance/payments` | `FinanceController` | `FrontOfficeOrFinanceAccess` | Record a payment or deposit and link cash payments to the open cashier shift. |
| `GET` | `/api/reservations/{id}/finance/deposits` | `FinanceController` | `FrontOfficeOrFinanceAccess` | List recorded deposits on the reservation and their unallocated balances. |
| `POST` | `/api/reservations/{id}/finance/deposits/allocate` | `FinanceController` | `FrontOfficeOrFinanceAccess` | Allocate a deposit to settle a `FolioWindow`. |
| `POST` | `/api/reservations/{id}/finance/deposits/allocations/{allocationId}/void` | `FinanceController` | `FrontOfficeOrFinanceAccess` | Void a deposit allocation and return it to the unallocated balance. |
| `POST` | `/api/reservations/{id}/finance/discounts` | `FinanceController` | `FrontOfficeOrFinanceAccess` | Apply a financial discount to the reservation. |
| `POST` / `GET` | `/api/reservations/{reservationId}/refunds` | `ReservationRefundsController` | `Admin, Manager, Finance, Cashier` | Execute and view payment refunds while checking drawer cash sufficiency. |
| `GET` / `POST` | `/api/reservations/{reservationId}/folio` / `/api/folios/{id}/...` | `FoliosController` | `FrontOfficeOrFinanceAccess` (and `SupervisorOrFinanceAccess` for `reopen`) | Manage folios, windows, routing rules, charge splitting/transfers, `transfer-to-ar`, and reopening. |

---

## Review Notes

1. **Parallel Stay Lifecycle Routes**: Two parallel route groups exist for room-level operations (`StayLifecycleController` under `/api/reservations/{reservationRoomId}/*` and `StayController` under `/api/stay/reservation-rooms/{reservationRoomId}/*`).
2. **Server-Side Pricing on Local Reservation Creation**: `POST /api/local/reservations` automatically calculates all pricing via the `Pricing Engine` (which aligns with omitting `pricePerNight`, `price`, `discountPercentage`, `paymentMethod`, and `guarantee` from the create payload), while payments, deposits, discounts, and guarantees are handled separately via `FinanceController` and `ReservationGuaranteeController` (`POST /api/reservations/{id}/finance/payments`, `discounts`, `guarantee`).
3. **Dual Control & Shift Closing Rules**:
   - `Safe Drop` verification requires `SupervisorOrFinanceAccess` and blocks self-approval by the cashier.
   - Shift closing rejects negative amounts and pending transfers, and requires a `VarianceReason` whenever there is a cash variance.
   - Deactivating a cash drawer is blocked while a shift is open on it.
