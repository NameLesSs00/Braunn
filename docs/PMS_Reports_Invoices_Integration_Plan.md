# PMS Reports & Invoices Frontend Integration Plan

## Status

> **NEEDS REVIEW:** Before release, review the new report views and validate
> their backend response shapes and pagination with a current development
> credential. Outstanding limitations are recorded below and in the endpoint
> matrix.

### Endpoint Ledger Snapshot — 2026-12-21

- **352** guide rows are represented in
  [`PMS_Reports_Invoices_Endpoint_Matrix.csv`](./PMS_Reports_Invoices_Endpoint_Matrix.csv).
- Coverage labels:
  - **25 implemented**
  - **317 partial**
  - **10 blocked**
  - **0 no direct API-helper candidate**
- These labels identify exact route/helper gaps and do not imply that equivalent
  workflows cannot exist elsewhere in the application.
- A direct helper candidate is only one review signal. Final status requires
  call-site review, live contract verification, export validation, and UI
  completion.
- **2026-12-25 Occupancy UI wiring:** the existing Reports > Occupancy tab now
  exposes guide-specific ALOS, available rooms, by-room-type, forecast,
  monthly, occupied rooms, out-of-order, and room-nights-sold report kinds.
  Each kind uses the shared typed API helper, filters, dynamic detail rows,
  retry/error/empty states, server-side paging when response metadata is
  available, and Excel/PDF downloads.
- **2026-12-27 Occupancy pagination:** report navigation now uses response
  `page`, `totalPages`, or `totalCount` metadata; returned rows are rendered
  as the server-selected page instead of being sliced locally.
- **2026-12-25 Package Reports UI wiring:** the Pricing workspace now exposes
  active packages, changes, revenue, and utilization report kinds with date,
  corporate-account filters, summary/detail states, and live API calls.
- **2026-12-27 Hotel Daily Summary UI wiring:** added a Reports tab using the
  existing summary and export helpers. It supports the documented date,
  business-date, room-type, floor, employee, and paging filters, with summary
  metrics, detail rows, and Excel/PDF actions.
- **2026-12-21 live check (invalid-token phase):** representative invoice, corporate billing,
  hotel-daily-summary, cashier-daily, treasury-balances, current Night Audit,
  and current business-date requests all returned HTTP 401. Live response-shape,
  role, mutation, export, and end-to-end validation remain blocked until a valid
  isolated-development credential is supplied.
- **2026-12-21 live check (valid test token):**
  - Corporate billing, Hotel Daily Summary, Cashier Daily, Treasury, Night Audit,
    and Housekeeping JSON routes returned HTTP 200.
  - Representative Housekeeping, Night Audit, Treasury, Hotel Daily Summary, and
    folio-statement Excel/PDF exports returned valid ZIP/PDF files.
  - Live local reservations returned 3 items; in-house and arrival endpoints
    returned live stay records.
  - `/api/invoices/folio-statement/{reservationId}` returned HTTP 200 for live
    reservation IDs and its Excel/PDF exports returned valid files.
  - `/api/reservations/{id}/folio` returned HTTP 404 for tested live local
    reservations.
  - Guest invoice list and issue mutation returned HTTP 500; no invoice was
    created or cancelled.
- **2026-12-21 matrix 500 scan:**
  - `GET https://brun-pms-backend.runasp.net/api/invoices`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/{id}`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/{id}/excel`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/{id}/pdf`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/register/daily`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/register/export/excel`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/register/export/pdf`
  - `GET https://brun-pms-backend.runasp.net/api/invoices/register/period`
  - Every listed endpoint returned:
    `{"IsSuccess":false,"Message":"An internal server error occurred.","Data":null,"Errors":["Invalid object name 'GuestInvoices'."]}`
  - The test invoice issue mutation `POST /api/invoices` separately returned
    the same `GuestInvoices` table-missing 500 and created no invoice.
- **Other read-route errors:**
  - `GET /api/reports/occupancy-forecast`, `/api/reports/revenue-analytics`,
    `/api/reports/cancellation-no-show`, `/api/reports/channel-performance`,
    and `/api/reports/kpi-dashboard` returned 400 because required inclusive
    start/end dates were omitted by the placeholder scan.
  - `GET /api/reports/pace` returned 400 because the placeholder scan omitted
    a valid StartDate-before-EndDate range.
  - `GET /api/restaurant/reports/coupon-sales-summary` returned 400:
    `fromDate and toDate are required`.
  - `GET /api/guests/history/search` returned 400:
    `searchTerm is required`.
  - `GET /api/corporate-billing/invoices/{nil-guid}`, `/api/folios/{nil-guid}`,
    and `/api/reservations/{live-id}/folio` returned 404 as documented.

Contract validation and frontend placement mapping are underway. Four initial
mapped reports are implemented: Reservations Period, Daily Occupancy, Daily
Guest Statistics, and Daily Revenue. The Cashier Daily endpoint is partially
integrated in Night Audit: verified summary, backend-paginated shift, and
employee aggregates are available, while transaction-level rows and exports
remain pending contract verification. The Night Audit Closing endpoint is also
partially integrated: summary metrics, chart, audit-run rows, and backend paging
are implemented; the empty `details` array and its row contract remain pending
verification. The other endpoint groups remain in progress. The 82-page source
guide is available locally at
`docs/new requments/PMS_Reports_Invoices_API_Guide_AR.pdf`; the source PDF is
maintained as a local reference and excluded from version control.
The route-by-route working ledger is
[`PMS_Reports_Invoices_Endpoint_Matrix.csv`](./PMS_Reports_Invoices_Endpoint_Matrix.csv).
The Treasury Balances endpoint is now partially integrated in Accounting >
Treasury > Reports with summary metrics, an account balance table, a chart, and
documented filters. Its transaction rows remain omitted pending schema review;
backend pagination still needs revalidation with a current development token.
The Treasury Daily Summary endpoint is now available in the same Reports area,
reusing only the response fields documented in the guide; the current credential
also returned HTTP 401 for its read-only check.
The Deposits and Withdrawals endpoint is now available as a third Treasury
report view. Its guide sample exposes the shared report summary and account
fields; detail rows and pagination still need runtime verification.
Safe Transfers, Statement, and Transactions are now available as additional
Treasury report views. The guide samples document only the shared report
metadata, summary, and accounts fields; transaction-level detail and server
pagination remain unverified. The current development credential has returned
HTTP 401 for Treasury report checks, so these three endpoints have not been
independently verified at runtime.
The Management > Department Performance report now has a dedicated tab using
the guide's report fields, row schema, filters, and backend pagination metadata.
Its live response and paging behavior remain unverified with the current
development credential.
Reservations Without Deposit is now a second Management report tab using the
same documented row contract and filters. Its live response and paging also
remain unverified.
The Guests > Reports area now includes an Adults & Children summary view with
the guide-documented filters, aggregate counts, and a composition chart. The
guide truncates its `items` schema after identity/contact fields, so row details
are intentionally excluded from the UI and Redux. The endpoint has not been
live-checked; filtering and backend pagination still need validation.
Housekeeping > Reports now includes the guide-documented Room Status report,
with filters, room-status summaries, a chart, room discrepancy rows, and
metadata-driven page controls. The guide and an earlier read-only probe provide
the response contract; live filter behavior and pagination have not been
rechecked since the UI integration. Productivity details and file exports
remain separate pending their own response-schema and export-contract review.

The guide lists 352 endpoint entries and reports `352 VERIFIED / 0 FAILED`.
That is the guide's stated result; it is not independent confirmation that the
current frontend's configured backend still provides the same contracts.
Its final summary lists 102 PDF exports and 104 Excel exports; the two generic
`/export` routes for production and trial-balance reports are Excel downloads
even though their paths do not include an `excel` suffix.

## Initial Frontend Audit

- The application has an existing Reports workspace at
  `app/src/pages/reports/ReportsPage.tsx` and typed report services in
  `app/src/shared/apis/Reports.ts`.
- Existing API helpers were found for 15 guide routes, including KPI,
  occupancy-forecast, revenue-analytics, pace, production, channel performance,
  cancellation/no-show, cashier audit, trial balance, AR aging, and folio reads.
- Call-site review found 13 of those helpers connected to existing UI workflows;
  two folio helpers have no frontend call site. Existing reservation folio
  screens use related but different endpoints, so they are partial coverage of
  the guide's folio-statement route.
- The other 337 entries did not have an exact route-like literal match in the
  shared API source scan. This is a candidate gap, not proof that no equivalent
  workflow exists; each match and call site must be reviewed before assigning
  final coverage status.
- Current reports are split across Front Office Reports, Night Audit, Treasury,
  and domain modules. Keep each workflow in its operational home rather than
  duplicating it in a single large report page.
- **Subsystem report-tab direction (2026-12-17):** Each subsystem should own a
  Reports tab within its operational workspace. Keep cross-functional
  analytics in `/reports`, but place domain-specific reports in the relevant
  subsystem (for example, Guest Reports under Guests and future Housekeeping
  reports under Housekeeping). Implement the tabs incrementally alongside
  their endpoint groups.
- `app/package.json` currently has no test, component-test, or browser-test
  script. Add only the test tooling needed for focused coverage.
- Detailed-page parsing found 146 endpoint-specific sections, 140 with an
  extractable `Params` block. The remaining 206 index entries have no matching
  detail section in pages 21–81; the matrix records those as index-only rather
  than assuming missing contracts.
- The guide-mapped Reservations Period endpoint (`GET /api/reports/reservations/period`)
  has a typed API helper, Redux state, and a paginated Reports workspace tab.
  The Daily Occupancy endpoint (`GET /api/reports/occupancy/daily`) is now wired
  into the existing Occupancy & Forecast view with summary metrics and paginated
  daily rows; forecast charts remain unchanged. Both endpoints returned HTTP 200
  in read-only development checks. The production build and targeted ESLint pass;
  the repository-wide TypeScript check reports existing errors in unrelated
  files, with no diagnostics in the changed files. German localization is
  deferred at the user's direction. The Daily Guest Statistics endpoint
  (`GET /api/reports/guests/daily`) is implemented in Front Office > Guests >
  Daily Guest Report; its live response shape was verified. The guest page
  passes ESLint with its existing unused-type-parameter and set-state-in-effect
  rules suppressed; unmodified code on that page still has four pre-existing
  lint violations. The Daily Revenue endpoint (`GET /api/reports/revenue/daily`)
  is implemented in its own Reports tab with date, department, room, payment,
  corporate-account, and reservation filters. Its read-only live check returned
  HTTP 200; the production build and targeted ESLint pass. The repository-wide
  TypeScript check still reports unrelated existing errors, with none in the
  changed files. The Cashier Daily endpoint (`GET /api/reports/cashier/daily`)
  now has a dedicated bilingual Night Audit Reports route, typed filters and
  state, summary metrics, a cash-movement chart, shift totals, and employee
  collection totals. The development endpoint returned HTTP 200; transaction
  row details were empty for tested date ranges and are intentionally not
  retained in Redux or rendered pending schema verification. Page and page-size
  controls use the backend's returned pagination metadata; page 1 and page 2
  produced different shift rows with `PageSize=1`. Employee collection totals
  were unchanged between those pages and are presented as filter-wide totals.
  A backend clarification is needed: the response reported
  `summary.transactionCount=2` and `totalCount=2` while `transactions` was empty
  on both pages. Excel/PDF export routes remain pending.
  The Night Audit Closing endpoint (`GET /api/reports/night-audit/closing`) is
  now a second view in the subsystem Reports area with typed summary/run data,
  date and ID filters, a revenue chart, and backend-driven paging. The
  development response returned HTTP 200; `PageSize=1` yielded distinct audit
  runs on pages 1 and 2. The `details` array was empty for that date range and
  is excluded from Redux until its row contract is available. The production
  build and focused ESLint pass; the workspace TypeScript check reports only
  existing diagnostics outside the changed Night Audit files.

## Endpoint Groups and UI Ownership

Endpoint counts below are from the extracted guide index. The CSV preserves the
individual ID, method, route, source page, authentication policy, documented
status, proposed UI area, and implementation/test tracking fields.

| Group | Entries | Subsystem report tab / owner |
| --- | ---: | --- |
| Invoices & Folios | 16 | Front Office > Invoices & Folios > Reports |
| Management | 36 | Reports subsystem > Management |
| Occupancy | 28 | Reports subsystem > Occupancy |
| Night Audit | 30 | Night Audit > Reports |
| Revenue & Finance | 49 | Reports subsystem > Revenue & Finance |
| Packages | 4 | Reports subsystem > Packages |
| Housekeeping | 18 | Housekeeping > Reports |
| Reservations | 30 | Reports subsystem > Reservations |
| Treasury | 18 | Accounting > Treasury > Reports |
| Maintenance | 19 | Maintenance > Reports |
| Cashier | 31 | Night Audit > Cashier > Reports |
| Purchasing | 14 | Purchasing > Reports |
| Restaurant | 16 | Restaurant/POS Admin > Reports |
| Guests | 28 | Front Office > Guests > Reports |
| Core Reports | 9 | Reports subsystem > Core |
| Corporate Billing | 6 | Accounting > Corporate Billing > Reports |

## Guide's Explicit Frontend Screen Mapping

The guide's final page names these initial screen-to-endpoint pairings. Use
these as the first cross-domain vertical slice before filling in the remaining
report catalog:

| Screen/workflow | Endpoint | Frontend destination |
| --- | --- | --- |
| Reservations for a date period | `GET /api/reports/reservations/period` | Reports > Reservations |
| Daily guest statistics | `GET /api/reports/guests/daily` | Front Office > Guests > Daily Guest Report (implemented; date, guest, nationality, room, reservation, stay-count, and paging filters) |
| Adults and children totals | `GET /api/reports/guests/adults-children` | Front Office > Guests > Reports > Adults & Children (documented filters and summary chart implemented; detail rows withheld because the guide truncates their schema; live filtering/paging unverified) |
| Daily occupancy, ADR, and RevPAR | `GET /api/reports/occupancy/daily` | Reports > Occupancy (implemented; date, room type, and paging filters) |
| Daily revenue, tax, and payments | `GET /api/reports/revenue/daily` | Reports subsystem > Daily Revenue (implemented; own date, department, room, payment, account, reservation, and paging filters) |
| Invoice register | `GET /api/invoices/register/period` | Front Office > Invoices |
| Guest folio statement | `GET /api/invoices/folio-statement/{reservationId}` | Reservation details and Invoices |
| Cashier shifts and variances | `GET /api/reports/cashier/daily` | Night Audit > Reports > Cashier Daily (summary, shift, and employee aggregates implemented; transaction detail pending schema verification) |
| Treasury balances and movements | `GET /api/reports/treasury/balances` | Accounting > Treasury > Reports (summary, account balances, chart, filters and metadata-driven paging implemented; transaction detail and pagination behavior require revalidation) |
| Daily Treasury Summary | `GET /api/reports/treasury/daily-summary` | Accounting > Treasury > Reports > Daily Summary (summary, account balances, chart, filters, and metadata-driven paging; live validation blocked by HTTP 401) |
| Treasury deposits and withdrawals | `GET /api/reports/treasury/deposits-withdrawals` | Accounting > Treasury > Reports > Deposits & Withdrawals (documented summary/account fields, filters, and metadata-driven paging; detail rows and live paging not verified) |
| Treasury safe transfers | `GET /api/reports/treasury/safe-transfers` | Accounting > Treasury > Reports > Safe Transfers (guide-documented summary/account fields; detail rows and live paging not verified) |
| Treasury statement | `GET /api/reports/treasury/statement` | Accounting > Treasury > Reports > Statement (guide-documented summary/account fields; statement rows and live paging not verified) |
| Treasury transactions | `GET /api/reports/treasury/transactions` | Accounting > Treasury > Reports > Transactions (guide-documented summary/account fields; transaction rows and live paging not verified) |
| Night audit closing summary | `GET /api/reports/night-audit/closing` | Night Audit > Reports > Closing Summary (summary, revenue chart, audit runs, and server paging implemented; detail rows pending schema verification) |
| Housekeeping room status and discrepancies | `GET /api/reports/housekeeping/room-status` | Housekeeping > Reports (documented filters, summary chart, room rows, discrepancy notes, and metadata-driven paging implemented; live pagination recheck and exports pending) |
| Restaurant sales and coupons | `GET /api/reports/restaurant/daily-sales` | Restaurant/POS Admin > Reports |
| Daily management performance | `GET /api/reports/management/hotel-daily-summary` | Reports > Management |
| Department performance | `GET /api/reports/management/department-performance` | Reports > Management > Department Performance (guide schema, filters, summary, category chart, rows, and paging controls implemented; runtime paging unverified) |
| Reservations without deposit | `GET /api/reports/management/reservations-without-deposit` | Reports > Management > Reservations Without Deposit (shared documented row schema and filters implemented; runtime response and paging unverified) |

## Initial Live Development-Backend Checks

The user confirmed that the configured backend is an isolated development
environment and that `AccessToken` is stored in the repository-root `.env`.
On 2026-12-10, authenticated, read-only requests were sent directly to that
backend (not through the project proxy, which logs upstream response bodies).
Only HTTP statuses and response field names/types were retained:

- **11 of the 12 initial screen endpoints returned HTTP 200** with JSON
  responses. This includes the folio statement when using a reservation ID
  returned by the reservation-period report.
- The guide's example folio reservation ID returned HTTP 404; this was a
  missing/stale sample record, not a route failure.
- The invoice-register endpoint returned HTTP 500 in three read-only checks:
  no filters, date filters, and `BusinessDate`. This is a backend blocker that
  must be resolved before the invoice-register UI can be verified.
- No mutation endpoint has been called. The token and report values were not
  printed or copied into the ledger.
- On 2026-12-17, the Daily Occupancy endpoint returned HTTP 200 for a paginated
  date-range request without a business-date filter. The response field names
  and row schemas were inspected; report values were not retained.
- On 2026-12-17, the Daily Guest Statistics endpoint returned HTTP 200 for a
  paginated date-range request. The response field names and row schemas were
  inspected; guest values were not retained.
- On 2026-12-17, the Daily Revenue endpoint returned HTTP 200 for paginated
  date-range requests. The response field names and period-row types were
  inspected; financial values were not retained.
- On 2026-12-17, the Cashier Daily endpoint returned HTTP 200 for business-date
  and broad date-range requests. Summary, shift, and employee-collection field
  names/types were inspected only; with `PageSize=1`, the backend returned
  distinct shift rows for pages 1 and 2, and with `PageSize=2` it returned both
  shifts on one page. Employee collections were identical across pages.
  `summary.transactionCount`/`totalCount` were 2 while `transactions` was empty
  on both pages, so transaction row rendering awaits backend clarification.
  Valid `ShiftId`, `EmployeeUserId`, and current `NightAuditRunId` filters each
  returned HTTP 200; no valid treasury-account reference was available to test
  that optional filter.
  No monetary or identity values were retained.
- On 2026-12-17, the Night Audit Closing endpoint returned HTTP 200 for a
  paginated date-range request. With `PageSize=1`, pages 1 and 2 returned
  distinct audit-run rows and accurate page metadata. The `details` array was
  empty for the tested range; only response field names/types and array counts
  were retained.
- On 2026-12-17, the Treasury Balances endpoint returned HTTP 401 during a
  follow-up check because the stored development credential was no longer
  accepted. Earlier read-only validation on 2026-12-10 returned HTTP 200 and
  recorded response field names. The report UI currently uses only the
  documented summary and account fields; pagination and transaction rows need
  revalidation with a current credential before being considered complete.
  The current production build and focused ESLint pass; the repository-wide
  TypeScript check still has unrelated existing errors, with none in the
  changed Treasury files.
- On 2026-12-17, the Treasury Daily Summary guide sample documented the same
  summary and account shapes as Treasury Balances. A read-only development
  request returned HTTP 401; its runtime response and pagination behavior
  could not be verified with the current credential.
- On 2026-12-17, the Deposits and Withdrawals guide sample documented report
  metadata, summary metrics, and account rows. A read-only development request
  returned HTTP 401; transaction detail and pagination behavior remain
  unverified.
- The Department Performance guide sample documents a paginated report with
  total amount, record rows, and filters for dates, room type, floor, and
  employee. The UI uses those documented fields; the endpoint has not yet been
  live-validated, so its runtime schema and paging still need verification.
- The Reservations Without Deposit guide sample documents the same row
  contract and filters as Department Performance. It uses the shared typed
  Management report view; live schema and pagination remain unverified.
- The guide samples for Treasury Safe Transfers, Statement, and Transactions
  document the same report metadata, summary metrics, and account-row shape.
  Their report views project only those documented fields; transaction/detail
  rows and live paging are not verified because the current development
  credential has returned HTTP 401 for Treasury report checks.
- The Housekeeping Room Status endpoint's guide sample documents summary
  metrics, room rows, and filters for period, business date, room type, floor,
  employee, and paging. The route returned HTTP 200 in a read-only probe on
  2026-12-10; UI filters and page-to-page behavior have not been re-probed.
  Productivity rows and the Excel/PDF export response contracts remain
  unverified and are not included in this report view.

## Delivery Sequence

### 1. Contract and coverage review

- Validate all 352 index rows and reconcile the 146 endpoint-specific detail
  sections: method, exact route, path/query/body parameters, required role,
  response envelope, pagination, and export format. Mark index-only contracts
  explicitly instead of inferring undocumented parameters or response fields.
- Compare each candidate existing helper with its actual call sites and mark it
  `implemented`, `partial`, `missing`, or `blocked` in the matrix.
- Confirm backend route-prefix behavior and date-range semantics before coding.
- Treat the guide's sample payloads and status codes as expected examples, not
  as proof of the current deployment's behavior.

### 2. Shared integration foundations

- Reuse `apiRequest` and `unwrapApiResponse` from
  `app/src/shared/apis/apiClient.ts` for JSON endpoints.
- Use typed request/response models and explicit route literals in each request.
- Use a shared binary-download helper only where its error, authentication,
  filename, and cancellation behavior can be kept correct for every export.
- Keep report state and error handling within the existing domain slices where
  that is consistent with the feature; avoid one untyped catch-all endpoint
  service for dissimilar report DTOs.

### 3. Frontend slices by workflow

1. **Invoices and folios:** reservation-linked statements, invoice list/detail,
   daily/period register, invoice cancellation, and XLSX/PDF downloads.
2. **Corporate billing:** preview, create, issue, list/detail, and void flows;
   gate state-changing actions by documented role and confirmation.
3. **Reports workspace:** management, occupancy, revenue, reservation, package,
   guest, and core-report views with filters and exports.
4. **Department reports:** Night Audit, Housekeeping, Maintenance, Cashier,
   Purchasing, Restaurant, and Treasury in their existing workspaces.
5. **Localization and navigation:** English and German routes/labels for any
   new pages, preserving existing route behavior and translations.

Each slice includes loading, retry/error, empty, permission-denied, filter, and
export states. Existing reports and reservation workflows must remain usable.

### 4. Verification

- **API tests:** method, path, query serialization, payload, abort signal,
  envelope/error handling, and binary response handling for every service.
- **UI tests:** filter application, date boundaries, paging, loading/empty/error
  states, permission-gated actions, and export triggering.
- **Backend integration:** run authenticated checks against an explicitly
  confirmed development backend; verify response schemas, role behavior, and
  exported file contents. Use isolated data and cleanup for invoice create,
  cancel, issue, and void operations.
- **End-to-end workflows:** reservation folio to statement/invoice; corporate
  billing preview to issue/void; and representative report filter-to-export
  journeys across EN/DE and the relevant role matrix.
- **Regression:** build/type validation and focused tests after each slice;
  document unavailable backend dependencies or endpoint mismatches instead of
  marking them passed.

Completion requires all ledger entries to have a final coverage status and
test result, or a specific documented blocker. HTTP 200 alone is insufficient:
payload shape, role access, business totals, and downloadable file validity
must also be checked.

## Development Target and Credential Safety

The repository defaults to
`https://brun-pms-backend.runasp.net` in `app/vite.config.js` and
`api/[...path].js`. The user confirmed this is an isolated development target
and that `AccessToken` is stored in the repository-root `.env`. Authenticated
diagnostic requests must continue to bypass the response-logging proxy and
must never print or persist the token or report values. Mutation checks remain
deferred until the specific test data and cleanup path are established.

## Documentation Sync

For code slices, update `wiki/CHANGELOG.md`, the affected module pages, and
`wiki/architecture/state-and-api.md` and/or
`wiki/architecture/routing-i18n-ui.md` as appropriate. The endpoint matrix is
the ongoing coverage ledger; keep it synchronized with each implementation
slice.
