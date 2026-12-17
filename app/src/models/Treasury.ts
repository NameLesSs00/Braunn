export type TreasuryAccountType =
  | 'HotelSafe'
  | 'MainVault'
  | 'BankAccount'
  | 'PettyCashVault'
  | 'GeneralTreasury'

export type TreasuryTransactionType =
  | 'SafeDropDeposit'
  | 'SafeDropVerification'
  | 'VaultTransfer'
  | 'BankDeposit'
  | 'SafeFloatProvision'
  | 'Adjustment'

export type TreasuryTransactionStatus = 'Pending' | 'Completed' | 'Rejected' | 'Cancelled'

export interface TreasuryAccountDto {
  id: string
  accountCode: string | null
  accountName: string | null
  accountType: TreasuryAccountType
  currency: string | null
  balance: number
  isActive: boolean
  accountNumber: string | null
  bankName: string | null
  createdBy: string | null
  createdAtUtc: string
  updatedAtUtc: string | null
}

export interface CreateTreasuryAccountRequest {
  accountCode: string
  accountName: string
  accountType: TreasuryAccountType
  currency: string
  initialBalance: number
  accountNumber?: string | null
  bankName?: string | null
}

export interface UpdateTreasuryAccountRequest {
  accountName?: string | null
  accountNumber?: string | null
  bankName?: string | null
}

export interface ReconcileTreasuryAccountRequest {
  physicalCountAmount: number
  reason?: string | null
}

export interface TreasuryTransactionDto {
  id: string
  transactionNumber: string | null
  transactionType: TreasuryTransactionType
  status: TreasuryTransactionStatus
  sourceAccountId: string | null
  sourceAccountCode: string | null
  destinationAccountId: string | null
  destinationAccountCode: string | null
  amount: number
  currency: string | null
  businessDate?: string
  reference?: string | null
  notes?: string | null
  cashierMovementId?: string | null
  createdBy?: string | null
  createdAtUtc?: string
}

export interface TreasuryAccountReconciliationDto {
  accountId: string
  accountCode: string | null
  currency: string | null
  ledgerBalance: number
  physicalCountAmount: number
  varianceAmount: number
  adjustmentTransaction: TreasuryTransactionDto | null
}

export interface TreasuryTransactionsQueryParams {
  transactionType?: TreasuryTransactionType | string
  status?: TreasuryTransactionStatus | string
  accountId?: string
  businessDate?: string
  fromDate?: string
  toDate?: string
  pageNumber?: number
  pageSize?: number
}

export interface TreasuryBalancesReportQuery {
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

export interface TreasuryBalancesReportSummary {
  totalLedgerBalance: number
  totalCredits: number
  totalDebits: number
  totalSafeDrops: number
  totalBankDeposits: number
  totalTransfers: number
  transactionCount: number
  currency: string
}

export interface TreasuryBalancesReportAccount {
  accountId: string
  accountCode: string | null
  accountName: string | null
  accountType: string
  isActive: boolean
  openingBalance: number
  totalCredits: number
  totalDebits: number
  closingBalance: number
}

export interface TreasuryBalancesReport {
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
  summary: TreasuryBalancesReportSummary
  accounts: TreasuryBalancesReportAccount[]
}

export type TreasuryDailySummaryReportQuery = TreasuryBalancesReportQuery
export type TreasuryDailySummaryReport = TreasuryBalancesReport
export type TreasuryDepositsWithdrawalsReportQuery = TreasuryBalancesReportQuery
export type TreasuryDepositsWithdrawalsReport = TreasuryBalancesReport
export type TreasurySafeTransfersReportQuery = TreasuryBalancesReportQuery
export type TreasurySafeTransfersReport = TreasuryBalancesReport
export type TreasuryStatementReportQuery = TreasuryBalancesReportQuery
export type TreasuryStatementReport = TreasuryBalancesReport
export type TreasuryTransactionsReportQuery = TreasuryBalancesReportQuery
export type TreasuryTransactionsReport = TreasuryBalancesReport

export interface VerifySafeDropRequest {
  actualAmount?: number | null
  reference?: string | null
  notes?: string | null
}

export interface RejectSafeDropRequest {
  reason: string
}

export interface TreasuryTransferRequest {
  sourceAccountId: string
  destinationAccountId: string
  amount: number
  currency?: string | null
  reference?: string | null
  notes?: string | null
  idempotencyKey?: string | null
}

export interface TreasuryBankDepositRequest {
  sourceAccountId: string
  bankAccountId: string
  amount: number
  currency?: string | null
  reference?: string | null
  notes?: string | null
  idempotencyKey?: string | null
}

export interface TreasuryWithdrawalRequest {
  sourceAccountId: string
  amount: number
  currency?: string | null
  transactionType: TreasuryTransactionType
  targetShiftId?: string | null
  reference?: string | null
  notes?: string | null
  idempotencyKey?: string | null
}

export interface ReverseTreasuryTransactionRequest {
  reason: string
}

export interface TreasuryDailySnapshotDto {
  id: string
  businessDate: string
  treasuryAccountId: string
  accountCode: string | null
  accountName: string | null
  currency: string | null
  openingBalance: number
  totalCredits: number
  totalDebits: number
  closingBalance: number
  snapshotAtUtc: string
  snapshotBy: string | null
}

export interface CashDrawerDto {
  id: string
  drawerNumber: string | null
  terminalName: string | null
  currentShiftId: string | null
  isActive: boolean
  description: string | null
  createdAtUtc: string
}

export interface CreateCashDrawerRequest {
  drawerNumber: string
  terminalName: string
  description?: string | null
}
