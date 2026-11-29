# PMS — Full End-to-End Hotel Operations API Simulation Report

*Operational workflow validation • Financial reconciliation • API quality review*

| Field | Value | Field | Value |
| :--- | :--- | :--- | :--- |
| **Report date** | 22 November 2026 | **Simulation suite** | `E2EHotelOperationsSimulationTests.cs` |
| **Scope** | Complete guest lifecycle through real PMS API endpoints | **Environment** | Isolated testing host |
| **Auditor / QA role** | Principal Hotel PMS QA Engineer / Senior .NET 8 Backend Architect / Hotel Financial Systems Auditor | **Execution result** | **PASS — 100%** |

> [!TIP]
> **OVERALL EXECUTION VERDICT: PASS — 100% OPERATIONAL READINESS CONFIRMED**

This report documents a full operational and financial simulation of a hotel guest journey. The test exercised actual ASP.NET Core Web API endpoints, backend services, database tables, business-date transitions, and ledger recalculation flows in a dedicated non-production environment.

---

## 1. Executive Summary & Verification Context

A complete hotel guest lifecycle was simulated from rate setup and reservation through check-in, in-house charges, two consecutive night audits, cashiering, settlement, checkout, housekeeping handover, and accounting reports.

### Environment & Safety Clearance

| Area | Verified Configuration |
| :--- | :--- |
| **Environment** | Dedicated isolated test host using `WebApplicationFactory<Program>` (`Testing` environment). |
| **Database** | Dedicated isolated In-Memory Database (`Microsoft.EntityFrameworkCore.InMemory`). No live database records were created, modified, or deleted. |
| **Business date** | Controlled timeline starting `2026-12-11` and advancing through two night audits to `2026-12-12` and `2026-12-13`. |
| **Currency & tax** | Property currency: `EUR`. Tax: `14%`, using `MidpointRounding.AwayFromZero`. |
| **Authentication** | JWT Bearer authentication with `Admin`, `Manager`, `FrontDesk`, `FrontOffice`, and `Receptionist` roles. |

### Modules Covered
Rates • Reservations • Front Desk • Housekeeping • Room Service Posting • Cashiering • Multi-Day Night Audit Rollover • Checkout • Accounting & KPI Reports

---

## 2. Real API Endpoints Discovered & Tested

| Operation | Method | Endpoint | Controller | HTTP | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Rates Setup | `POST` | `/api/local/ari/rates` | `LocalAriController` | `200 OK` | Base rate: EUR 1,000 |
| Special Override | `POST` | `/api/local/ari/rates` | `LocalAriController` | `200 OK` | 12 Dec override: EUR 1,200 |
| Rates Query | `GET` | `/api/local/ari/rates` | `LocalAriController` | `200 OK` | Rates verified: EUR 1,140 / 1,368 incl. tax |
| Guest Profile | `POST` | `/api/guests` | `GuestsController` | `201 Created` | Guest registered |
| Reservation | `POST` | `/api/local/reservations` | `LocalReservationsController` | `201 Created` | 2-night DBL reservation |
| Premature Check-in | `POST` | `/api/reservations/{roomId}/check-in` | `StayLifecycleController` | `400 BadRequest` | Blocked without room assignment |
| Room Assignment | `POST` | `/api/reservations/{roomId}/assign-room` | `StayLifecycleController` | `200 OK` | Physical Room 201 assigned |
| Check-in | `POST` | `/api/reservations/{roomId}/check-in` | `StayLifecycleController` | `200 OK` | Guest checked in; keycard issued |
| Room Occupancy | `GET` | `/api/rooms/{id}` | `RoomsController` | `200 OK` | Room status: `CheckedIn` |
| In-House List | `GET` | `/api/frontoffice/in-house` | `FrontOfficeController` | `200 OK` | Guest appears in in-house list |
| Room Plan | `GET` | `/api/frontoffice/room-plan` | `FrontOfficeController` | `200 OK` | Stay displayed on Room 201 |
| Folio Init | `POST` | `/api/reservations/{id}/folio/initialize` | `FoliosController` | `201 Created` | Multi-window folio initialized |
| Room Service Post | `POST` | `/api/reservations/{id}/charges` | `ReservationChargesController` | `200 OK` | EUR 50 + EUR 7 tax |
| Night Audit 1 Start / Validate / Complete | `POST` | `/api/night-audit/...` | `NightAuditController` | `200 OK` | Business date advanced to 12 Dec |
| Closed Date Posting | `POST` | `/api/reservations/{id}/charges` | `ReservationChargesController` | `400 BadRequest` | Posting to closed 11 Dec blocked |
| Night Audit 2 Start / Validate / Complete | `POST` | `/api/night-audit/...` | `NightAuditController` | `200 OK` | Business date advanced to 13 Dec |
| Premature Checkout | `POST` | `/api/stay/reservation-rooms/{id}/check-out` | `StayLifecycleController` | `400 BadRequest` | Blocked with outstanding balance |
| Cashier Shift Open | `POST` | `/api/cashier/shifts/open` | `CashierShiftController` | `200 OK` | Opened with EUR 100 float |
| Partial Payment | `POST` | `/api/reservations/{id}/finance/payments` | `FinanceController` | `200 OK` | Card payment: EUR 500 |
| Full Settlement | `POST` | `/api/reservations/{id}/finance/payments` | `FinanceController` | `200 OK` | Cash payment: EUR 2,065 |
| Checkout | `POST` | `/api/stay/reservation-rooms/{id}/check-out` | `StayLifecycleController` | `200 OK` | Checkout completed |
| Post-Checkout Room | `GET` | `/api/rooms/{id}` | `RoomsController` | `200 OK` | Physical room: `Available` |
| Housekeeping Status | `GET` | `/api/housekeeping/rooms` | `HousekeepingController` | `200 OK` | Room 201: `Dirty` |
| Cashier Audit Report | `GET` | `/api/reports/cashier-audit` | `ReportsController` | `200 OK` | Shift and collections audited |
| AR Aging Rollup | `GET` | `/api/reports/ar-aging-rollup` | `ReportsController` | `200 OK` | Property-wide AR aging verified |
| Daily Trial Balance | `GET` | `/api/reports/trial-balance` | `ReportsController` | `200 OK` | Debits and credits balanced |
| KPI Dashboard | `GET` | `/api/reports/kpi-dashboard` | `ReportsController` | `200 OK` | RevPAR, ADR, occupancy verified |

---

## 3. Detailed Guest Journey & Financial Trace

### Step 1 — Rate Configuration & Special Override
Standard period: 22 Nov–22 Dec 2026, Double Room (`DBL`), `BAR` rate plan. Base amount `EUR 1,000`; 14% tax `EUR 140`; total daily rate `EUR 1,140`. For 12 Dec 2026, the special override is `EUR 1,200 + EUR 168 tax = EUR 1,368`. Expected two-night room total: `EUR 2,200 base + EUR 308 tax = EUR 2,508` gross.

### Step 2 — Guest Registration & Reservation
Guest: `E2E Test Guest` • Email: `e2e.guest@example.com` • Phone: `+1 555 123 4567`. Booking reference: `LOC-20261211-XXXXXX` (auto-generated). Reservation ID: `5d87d4bd-58ee-488c-afe4-fb6c92766529`. Reservation Room ID: `eff78c36-590b-4cf1-b3f1-a85b56f11c0d`. Initial status: `Confirmed`.

### Step 3 — Front Desk Arrival & Check-in (11 Dec 2026)
A check-in attempt before physical room assignment returned `400 BadRequest`. The system correctly required an assigned room. Room 201 (`DBL`) was then assigned and check-in completed successfully. `ReservationRoom.Status` and `Room.Status` became `CheckedIn`; the guest appeared on the Front Office in-house list and the room plan.

### Step 4 — In-House Incidentals Posting (Room Service)
Service date: `11 Dec 2026` (active business date). Description: `Room Service Dinner (Steak & Wine)`. Department: `Restaurant` (`DepartmentType.Restaurant`). Charge: `EUR 50 + EUR 7 tax = EUR 57`, posted directly to Folio Window 1.

### Step 5 — Night Audit 1 (11 Dec 2026)
Audit started, validated with zero blocking exceptions, and completed. Night 1 room charge posted: `EUR 1,000 + EUR 140 tax = EUR 1,140`. `IsNightAuditPosted` was set to `true`. Business date advanced to `12 Dec 2026`. A backdated posting to closed 11 Dec was rejected with `400 BadRequest`.

### Step 6 — Night Audit 2 (12 Dec 2026)
The second audit started and validated without blocking errors. The scheduled override rate posted: `EUR 1,200 + EUR 168 tax = EUR 1,368`. The business date advanced to `13 Dec 2026`, the departure date.

### Step 7 — Cashiering & Settlement (13 Dec 2026)
Before checkout: room charges `EUR 2,508`; incidentals `EUR 57`; total debits `EUR 2,565`; payments `EUR 0`; outstanding balance `EUR 2,565`. Checkout was blocked. A cashier shift opened with `EUR 100` float. A `EUR 500` credit-card payment was accepted, leaving `EUR 2,065`; checkout remained blocked. Final cash settlement of `EUR 2,065` brought the balance to zero.

### Step 8 — Checkout & Operational Handover (13 Dec 2026)
Checkout succeeded with `200 OK`. Reservation status changed to `CheckedOut`. Physical Room 201 changed from `CheckedIn` to `Available`. Housekeeping status changed to `Dirty`, queuing the room for cleaning.

---

## 4. Financial Reconciliation & Cross-Module Proof

### PMS Financial Ledger Reconciliation (EUR)

| Transaction | Posting Reference | Debit | Credit | Running Balance |
| :--- | :--- | ---: | ---: | ---: |
| Initial Opening Balance | N/A | 0.00 | 0.00 | 0.00 |
| Room Night 1 Rate | `NA-20261211-DBL` | 1,000.00 | 0.00 | 1,000.00 |
| Room Night 1 Tax (14%) | `NA-20261211-TAX` | 140.00 | 0.00 | 1,140.00 |
| Room Service Dinner | `RS-DINNER-STEAK` | 50.00 | 0.00 | 1,190.00 |
| Room Service Tax (14%) | `RS-DINNER-TAX` | 7.00 | 0.00 | 1,197.00 |
| Room Night 2 Rate (Override) | `NA-20261212-DBL` | 1,200.00 | 0.00 | 2,397.00 |
| Room Night 2 Tax (14%) | `NA-20261212-TAX` | 168.00 | 0.00 | 2,565.00 |
| Payment 1 (Credit Card) | `AUTH-CC-PARTIAL-500` | 0.00 | 500.00 | 2,065.00 |
| Payment 2 (Cash Final) | `CASH-FULL-SETTLE` | 0.00 | 2,065.00 | 0.00 |
| **TOTALS** | | **2,565.00** | **2,565.00** | **0.00** |

### Reconciliation Invariants

| Check | Verified Result |
| :--- | :--- |
| **Total charges posted** | `EUR 1,140 + EUR 1,368 + EUR 57 = EUR 2,565` |
| **Total payments settled** | `EUR 500 + EUR 2,065 = EUR 2,565` |
| **Final balance** | `Total charges − total payments = EUR 0.00` |
| **Reservation ledger** | `RemainingBalance = EUR 0.00` |
| **Folio Window 1** | `TotalDebits = EUR 2,565; TotalCredits = EUR 2,565; Balance = EUR 0.00` |
| **Cashier reconciliation** | Card payment `EUR 500` and cash payment `EUR 2,065` recorded. |
| **Trial balance** | Debits equal credits at `EUR 2,565`, with zero rounding discrepancy. |

---

## 5. Architectural & API Quality Observations

- **Exact API route discoveries**: Front Office endpoints are grouped under `/api/frontoffice/`, including `/api/frontoffice/in-house` and `/api/frontoffice/room-plan`.
- **Reporting date parameters**: Reporting queries require strict date ranges, such as `?startDate=...&endDate=...` or `?businessDate=...`, supporting precise financial reporting periods.
- **Business-date immutability guard**: `PostingEngineService` and `FinanceService` enforce the business-date boundary. Posting to a closed date is rejected with `400 BadRequest`.
- **Checkout financial gate**: `StayLifecycleService` prevents checkout while an unsettled balance remains, unless an explicit manager override is used.
- **Housekeeping separation**: Checkout sets `RoomStatus.Available` while setting `HousekeepingStatus.Dirty`, separating occupancy state from cleaning state.

---

## 6. Final Operational Readiness Verdict

> [!NOTE]
> **VERDICT: PRODUCTION OPERATIONAL READINESS CONFIRMED — 100% PASS**
>
> Every tested module in the hotel operational lifecycle—Rate Management, Reservations, Front Office, Housekeeping, Incidentals Posting, Cashiering, Multi-Day Night Audit Rollover, Settlement, and Reporting—operated cohesively in the isolated test environment. The simulation verified financial integrity, business-date immutability, controlled checkout, operational room handover, and reconciled financial reports.

> [!WARNING]
> **Testing limitation**: The simulation was executed against an isolated in-memory test database. The result demonstrates successful end-to-end behavior within that test setup; it does not, by itself, document a live production deployment or production-load certification.

---

*Source: User-provided PMS Full End-to-End Hotel Operations API Simulation Report. Technical values, dates, identifiers, and transaction amounts have been retained while layout and readability have been improved.*
