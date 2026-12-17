// ─── Night Audit Core DTOs ────────────────────────────────────────────────────

export type NightAuditStatus = 'Started' | 'Validated' | 'Completed' | 'Failed'
export type NightAuditStepStatus = 'Pending' | 'Passed' | 'Warning' | 'Blocked' | 'Completed' | 'Failed'

export interface NightAuditStep {
  stepName: string | null
  status: NightAuditStepStatus
  startedAtUtc: string | null
  completedAtUtc: string | null
  message: string | null
}

export interface NightAuditSummary {
  id: string
  businessDate: string
  currentBusinessDate: string
  lastClosedBusinessDate: string | null
  status: NightAuditStatus
  startedAt: string
  completedAt: string | null
  roomRevenue: number
  serviceRevenue: number
  otherDepartmentRevenue: number
  totalRevenue: number
  payments: number
  grossPayments: number
  successfulRefunds: number
  netCollections: number
  outstandingBalance: number
  roomChargesPostedCount: number
  roomChargesSkippedCount: number
  roomChargesFailedCount: number
  expectedArrivals: number
  expectedDepartures: number
  inHouseGuests: number
  warnings: string[]
  steps: NightAuditStep[]
}

export interface StartNightAuditRequest {
  businessDate?: string | null
  notes?: string | null
}

export interface CompleteNightAuditRequest {
  managerOverride: boolean
  overrideReason?: string | null
  autoProcessNoShows: boolean
}

// ─── No-Shows DTOs ────────────────────────────────────────────────────────────

export interface NoShowCandidate {
  reservationId: string
  bookingReference: string | null
  reservationRoomId: string | null
  guestName: string | null
  checkInDate: string
  checkOutDate: string
  penaltyAmount: number
  penaltyChargeId: string | null
  processed: boolean
  requiresManualApproval: boolean
  status: string | null
  warnings: string[]
}

export interface ProcessNoShowRequest {
  businessDate?: string | null
  dryRun: boolean
  forceManualApprovalOverride: boolean
  reason?: string | null
  externalReference?: string | null
}

export interface ProcessNoShowResponse {
  businessDate: string
  candidatesCount: number
  processedCount: number
  skippedCount: number
  totalPenaltyAmount: number
  results: NoShowCandidate[]
  warnings: string[]
}

export interface NoShowChannelBreakdown {
  channelCode: string | null
  channelName: string | null
  eligibleArrivals: number
  noShowCount: number
  noShowRate: number
}

export interface NoShowAnalytics {
  startDate: string
  endDateExclusive: string
  eligibleArrivals: number
  noShowCount: number
  noShowRate: number
  channels: NoShowChannelBreakdown[]
  dataWarnings: string[]
}

// ─── Corporate Night Audit / Allotment Release DTOs ───────────────────────────

export interface AllotmentReleaseItem {
  contractRoomAllocationId: string
  corporateContractId: string
  roomTypeId: string
  stayDate: string
  releaseDate: string
  releasedRooms: number
}

export interface AllotmentReleaseResult {
  businessDate: string
  scannedAllocations: number
  releasedAllocations: number
  totalReleasedRooms: number
  items: AllotmentReleaseItem[]
}

export interface AllotmentReleaseAudit {
  id: string
  contractRoomAllocationId: string
  corporateContractId: string
  roomTypeId: string
  stayDate: string
  releaseDate: string
  releasedRooms: number
  releasedAtUtc: string
  releasedBy: string | null
  notes: string | null
}

// ─── Cashier Audit Report DTOs ────────────────────────────────────────────────

export interface CashierAuditShiftDetail {
  shiftId: string
  cashierUserId: string | null
  shiftType: string | null
  shiftStatus: string | null
  currency: string | null
  cashDrawerId: string | null
  openedAtUtc: string
  closedAtUtc: string | null
  openingCashAmount: number
  cashPaymentsAmount: number
  cardPaymentsAmount: number
  otherPaymentsAmount: number
  cashRefundsAmount: number
  cashDropsAmount: number
  drawerTransfersInAmount: number
  drawerTransfersOutAmount: number
  expectedCashAmount: number
  actualCashAmount: number | null
  differenceAmount: number
  notes: string | null
  varianceReason: string | null
}

export interface PropertyCashierAuditReport {
  businessDate: string
  generatedAtUtc: string
  totalShiftsCount: number
  openShiftsCount: number
  closedShiftsCount: number
  hasOpenShifts: boolean
  hasVariances: boolean
  totalOpeningFloat: number
  totalCashPayments: number
  totalCardPayments: number
  totalBankTransferPayments: number
  totalOnlinePayments: number
  totalPayments: number
  totalCashRefundsPaidOut: number
  totalCashDropsToSafe: number
  totalDrawerTransfersIn: number
  totalDrawerTransfersOut: number
  totalExpectedCash: number
  totalActualCash: number
  totalVarianceAmount: number
  shifts: CashierAuditShiftDetail[]
}

export interface CashierDailyReportSummary {
  openingBalance: number
  cashCollections: number
  cardCollections: number
  otherPaymentCollections: number
  deposits: number
  refunds: number
  safeDrops: number
  expectedClosingBalance: number
  actualClosingBalance: number | null
  variance: number
  shiftCount: number
  transactionCount: number
  currency: string
}

export interface CashierDailyReportShift {
  shiftId: string
  businessDate: string
  cashierUserId: string | null
  shiftType: string | null
  status: string | null
  openedAtUtc: string | null
  closedAtUtc: string | null
  openingBalance: number
  cashCollections: number
  cardCollections: number
  otherPaymentCollections: number
  deposits: number
  refunds: number
  safeDrops: number
  expectedClosingBalance: number
  actualClosingBalance: number | null
  variance: number
  varianceReason: string | null
  currency: string | null
}

export interface CashierDailyEmployeeCollection {
  employeeUserId: string | null
  transactionCount: number
  cashCollections: number
  cardCollections: number
  otherCollections: number
  deposits: number
  refunds: number
  netCollections: number
}

export interface CashierDailyReportQuery {
  fromDate?: string
  toDate?: string
  businessDate?: string
  employeeUserId?: string
  shiftId?: string
  treasuryAccountId?: string
  nightAuditRunId?: string
  page?: number
  pageSize?: number
}

export type NightAuditClosingReportQuery = CashierDailyReportQuery

export interface CashierDailyReportResponse {
  reportType: string
  reportTitle: string
  fromDate: string | null
  toDate: string | null
  businessDate: string | null
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  summary: CashierDailyReportSummary
  shifts: CashierDailyReportShift[]
  employeeCollections: CashierDailyEmployeeCollection[]
}

export interface NightAuditClosingAuditRun {
  auditExecutionReference: string
  businessDate: string
  auditStatus: string
  startedAtUtc: string | null
  completedAtUtc: string | null
  executingUser: string | null
  roomRevenue: number
  serviceRevenue: number
  otherDepartmentRevenue: number
  totalRevenue: number
  grossPayments: number
  successfulRefunds: number
  netCollections: number
  cashVariances: number
  roomChargesPostedCount: number
  roomChargesSkippedCount: number
  roomChargesFailedCount: number
  failedOperationsCount: number
}

export interface NightAuditClosingReportResponse {
  reportType: string
  reportTitle: string
  fromDate: string | null
  toDate: string | null
  businessDate: string | null
  auditExecutionReference: string | null
  auditStatus: string | null
  executionTimeUtc: string | null
  executingUser: string | null
  failedOperations: number
  unpostedTransactions: number
  reconciliationDifferences: number
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totalAmount: number
  totalTax: number
  auditRuns: NightAuditClosingAuditRun[]
}

// ─── Daily Trial Balance & AR Aging DTOs ──────────────────────────────────────

export interface TrialBalanceDepartmentSummary {
  department: string | null
  chargeCount: number
  netAmount: number
  taxAmount: number
  totalDebitAmount: number
}

export interface TrialBalancePaymentMethodSummary {
  paymentMethod: string | null
  transactionCount: number
  totalCreditAmount: number
}

export interface TrialBalanceDepositAllocationSummary {
  allocationCount: number
  totalCreditAmount: number
}

export interface TrialBalanceArTransferSummary {
  invoiceCount: number
  totalGrossAmount: number
  totalTaxAmount: number
  totalNetAmount: number
}

export interface TrialBalanceDebitLine {
  chargeId: string
  reservationId: string
  folioWindowId: string | null
  serviceDate: string
  department: string | null
  category: string | null
  description: string | null
  amount: number
  taxAmount: number
  totalAmount: number
  currency: string | null
}

export interface TrialBalanceCreditLine {
  transactionId: string
  reservationId: string
  folioWindowId: string | null
  creditType: string | null
  paymentMethod: string | null
  description: string | null
  amount: number
  currency: string | null
  processedAtUtc: string
}

export interface TrialBalanceArTransferLine {
  invoiceId: string
  invoiceNumber: string | null
  corporateAccountId: string
  corporateAccountName: string | null
  businessDate: string
  grossAmount: number
  taxAmount: number
  netAmount: number
  outstandingAmount: number
  currency: string | null
}

export interface DailyTrialBalanceReport {
  businessDate: string
  generatedAtUtc: string
  currency: string | null
  totalDebits: number
  totalCredits: number
  totalArTransfers: number
  netVariance: number
  isBalanced: boolean
  departmentCharges: TrialBalanceDepartmentSummary[]
  paymentMethods: TrialBalancePaymentMethodSummary[]
  depositAllocationsSummary: TrialBalanceDepositAllocationSummary[]
  arTransfersSummary: TrialBalanceArTransferSummary[]
  debitLines: TrialBalanceDebitLine[]
  creditLines: TrialBalanceCreditLine[]
  arTransferLines: TrialBalanceArTransferLine[]
}

export interface CorporateAccountAgingDetail {
  corporateAccountId: string
  corporateAccountName: string | null
  current: number
  days1To30: number
  days31To60: number
  days61To90: number
  days91Plus: number
  totalOutstanding: number
  overdueAmount?: number
}

export interface PropertyArAgingRollup {
  asOfDate: string
  generatedAtUtc: string
  currency: string | null
  totalCorporateAccountsCount: number
  accountsWithOutstandingBalanceCount: number
  accountsWithOverdueBalanceCount: number
  totalCurrent: number
  totalDays1To30: number
  totalDays31To60: number
  totalDays61To90: number
  totalDays91Plus: number
  totalOutstandingAr: number
  accounts: CorporateAccountAgingDetail[]
}

// ─── Front Office Pre-Audit Stay DTO ──────────────────────────────────────────

export interface FrontOfficeStayItem {
  reservationId: string
  reservationRoomId: string
  reservationNumber: string | null
  guestName: string | null
  guestEmail: string | null
  guestPhone: string | null
  roomId: string | null
  roomNumber: string | null
  roomTypeId: string
  roomTypeName: string | null
  floor: string | null
  checkInDate: string
  checkOutDate: string
  actualCheckInAt: string | null
  actualCheckOutAt: string | null
  reservationStatus: string
  reservationRoomStatus: string
  reservationType: string
  isVip: boolean
  sourceType: string
  corporateAccountId: string | null
  corporateAccountName: string | null
  corporateContractId: string | null
  contractNumber: string | null
  groupReservationId: string | null
  groupName: string | null
  balance: number
  paymentStatus: string
  notes: string | null
}
