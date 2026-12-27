import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'
import type {
  CashDrawerDto,
  CreateCashDrawerRequest,
  CreateTreasuryAccountRequest,
  ReconcileTreasuryAccountRequest,
  RejectSafeDropRequest,
  ReverseTreasuryTransactionRequest,
  TreasuryAccountDto,
  TreasuryAccountReconciliationDto,
  TreasuryBalancesReport,
  TreasuryBalancesReportQuery,
  TreasuryBankDepositRequest,
  TreasuryDailySnapshotDto,
  TreasuryDailySummaryReport,
  TreasuryDailySummaryReportQuery,
  TreasuryDepositsWithdrawalsReport,
  TreasuryDepositsWithdrawalsReportQuery,
  TreasurySafeTransfersReport,
  TreasurySafeTransfersReportQuery,
  TreasuryStatementReport,
  TreasuryStatementReportQuery,
  TreasuryTransactionDto,
  TreasuryTransactionsQueryParams,
  TreasuryTransactionsReport,
  TreasuryTransactionsReportQuery,
  TreasuryTransferRequest,
  TreasuryWithdrawalRequest,
  UpdateTreasuryAccountRequest,
  VerifySafeDropRequest,
} from '../../models/Treasury'

export function getTreasuryAccounts(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: '/Treasury/accounts',
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountDto[]>(r) ?? [])
}

export function getTreasuryAccountById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/Treasury/accounts/${id}`,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountDto>(r))
}

export function createTreasuryAccount(payload: CreateTreasuryAccountRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/Treasury/accounts',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountDto>(r))
}

export function updateTreasuryAccount(
  id: string,
  payload: UpdateTreasuryAccountRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `/Treasury/accounts/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountDto>(r))
}

export function toggleTreasuryAccountActive(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PATCH',
    path: `/Treasury/accounts/${id}/toggle-active`,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountDto>(r))
}

export function reconcileTreasuryAccount(
  id: string,
  payload: ReconcileTreasuryAccountRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/Treasury/accounts/${id}/reconcile`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryAccountReconciliationDto>(r))
}

export function getTreasuryTransactions(params?: TreasuryTransactionsQueryParams, signal?: AbortSignal) {
  const q = new URLSearchParams()
  if (params?.transactionType) q.set('TransactionType', params.transactionType)
  if (params?.status) q.set('Status', params.status)
  if (params?.accountId) q.set('AccountId', params.accountId)
  if (params?.businessDate) q.set('BusinessDate', params.businessDate)
  if (params?.fromDate) q.set('FromDate', params.fromDate)
  if (params?.toDate) q.set('ToDate', params.toDate)
  if (params?.pageNumber !== undefined) q.set('PageNumber', String(params.pageNumber))
  if (params?.pageSize !== undefined) q.set('PageSize', String(params.pageSize))
  const qs = q.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/Treasury/transactions?${qs}` : '/Treasury/transactions',
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto[]>(r) ?? [])
}

function serializeTreasuryReportQuery(params?: TreasuryBalancesReportQuery) {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.employeeUserId) query.set('EmployeeUserId', params.employeeUserId)
  if (params?.shiftId) query.set('ShiftId', params.shiftId)
  if (params?.treasuryAccountId) query.set('TreasuryAccountId', params.treasuryAccountId)
  if (params?.nightAuditRunId) query.set('NightAuditRunId', params.nightAuditRunId)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  return query.toString()
}

function projectTreasuryReport(report: TreasuryBalancesReport): TreasuryBalancesReport {
  return {
    reportType: report.reportType,
    reportTitle: report.reportTitle,
    fromDate: report.fromDate,
    toDate: report.toDate,
    businessDate: report.businessDate,
    generatedAtUtc: report.generatedAtUtc,
    currency: report.currency,
    page: report.page,
    pageSize: report.pageSize,
    totalCount: report.totalCount,
    totalPages: report.totalPages,
    summary: report.summary,
    accounts: report.accounts,
  }
}

export async function getTreasuryBalancesReport(
  params?: TreasuryBalancesReportQuery,
  signal?: AbortSignal
): Promise<TreasuryBalancesReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/balances?${qs}` : '/reports/treasury/balances',
    signal,
  })
  const report = unwrapApiResponse<TreasuryBalancesReport>(response)
  if (!report) throw new Error('Treasury Balances report returned an empty response')
  return projectTreasuryReport(report)
}

export async function getTreasuryDailySummaryReport(
  params?: TreasuryDailySummaryReportQuery,
  signal?: AbortSignal
): Promise<TreasuryDailySummaryReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/daily-summary?${qs}` : '/reports/treasury/daily-summary',
    signal,
  })
  const report = unwrapApiResponse<TreasuryDailySummaryReport>(response)
  if (!report) throw new Error('Treasury Daily Summary report returned an empty response')
  return projectTreasuryReport(report)
}

export async function getTreasuryDepositsWithdrawalsReport(
  params?: TreasuryDepositsWithdrawalsReportQuery,
  signal?: AbortSignal
): Promise<TreasuryDepositsWithdrawalsReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/deposits-withdrawals?${qs}` : '/reports/treasury/deposits-withdrawals',
    signal,
  })
  const report = unwrapApiResponse<TreasuryDepositsWithdrawalsReport>(response)
  if (!report) throw new Error('Treasury Deposits and Withdrawals report returned an empty response')
  return projectTreasuryReport(report)
}

export async function getTreasurySafeTransfersReport(
  params?: TreasurySafeTransfersReportQuery,
  signal?: AbortSignal
): Promise<TreasurySafeTransfersReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/safe-transfers?${qs}` : '/reports/treasury/safe-transfers',
    signal,
  })
  const report = unwrapApiResponse<TreasurySafeTransfersReport>(response)
  if (!report) throw new Error('Treasury Safe Transfers report returned an empty response')
  return projectTreasuryReport(report)
}

export async function getTreasuryStatementReport(
  params?: TreasuryStatementReportQuery,
  signal?: AbortSignal
): Promise<TreasuryStatementReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/statement?${qs}` : '/reports/treasury/statement',
    signal,
  })
  const report = unwrapApiResponse<TreasuryStatementReport>(response)
  if (!report) throw new Error('Treasury Statement report returned an empty response')
  return projectTreasuryReport(report)
}

export async function getTreasuryTransactionsReport(
  params?: TreasuryTransactionsReportQuery,
  signal?: AbortSignal
): Promise<TreasuryTransactionsReport> {
  const qs = serializeTreasuryReportQuery(params)
  const response = await apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/treasury/transactions?${qs}` : '/reports/treasury/transactions',
    signal,
  })
  const report = unwrapApiResponse<TreasuryTransactionsReport>(response)
  if (!report) throw new Error('Treasury Transactions report returned an empty response')
  return projectTreasuryReport(report)
}

export function verifySafeDrop(movementId: string, payload: VerifySafeDropRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/Treasury/safe-drops/${movementId}/verify`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function rejectSafeDrop(movementId: string, payload: RejectSafeDropRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/Treasury/safe-drops/${movementId}/reject`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function createTreasuryTransfer(payload: TreasuryTransferRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/Treasury/transfers',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function createTreasuryBankDeposit(payload: TreasuryBankDepositRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/Treasury/bank-deposits',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function createTreasuryWithdrawal(payload: TreasuryWithdrawalRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/Treasury/withdrawals',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function reverseTreasuryTransaction(
  id: string,
  payload: ReverseTreasuryTransactionRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/Treasury/transactions/${id}/reverse`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryTransactionDto>(r))
}

export function getTreasuryDailySnapshots(businessDate: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/Treasury/daily-snapshots/${encodeURIComponent(businessDate)}`,
    signal,
  }).then((r) => unwrapApiResponse<TreasuryDailySnapshotDto[]>(r) ?? [])
}

export function getCashDrawers(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: '/Treasury/cash-drawers',
    signal,
  }).then((r) => unwrapApiResponse<CashDrawerDto[]>(r) ?? [])
}

export function createCashDrawer(payload: CreateCashDrawerRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/Treasury/cash-drawers',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CashDrawerDto>(r))
}

export function toggleCashDrawerActive(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PATCH',
    path: `/Treasury/cash-drawers/${id}/toggle-active`,
    signal,
  }).then((r) => unwrapApiResponse<CashDrawerDto>(r))
}

export type TreasuryReportKind =
  | 'balances'
  | 'daily-summary'
  | 'deposits-withdrawals'
  | 'safe-transfers'
  | 'statement'
  | 'transactions'

export function exportTreasuryReport(
  kind: TreasuryReportKind,
  format: 'excel' | 'pdf',
  params?: {
    fromDate?: string
    toDate?: string
    businessDate?: string
    employeeUserId?: string
    shiftId?: string
    treasuryAccountId?: string
    nightAuditRunId?: string
    page?: number
    pageSize?: number
  },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.employeeUserId) query.set('EmployeeUserId', params.employeeUserId)
  if (params?.shiftId) query.set('ShiftId', params.shiftId)
  if (params?.treasuryAccountId) query.set('TreasuryAccountId', params.treasuryAccountId)
  if (params?.nightAuditRunId) query.set('NightAuditRunId', params.nightAuditRunId)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  const qs = query.toString()
  const path = `reports/treasury/${kind}/export/${format === 'excel' ? 'excel' : 'pdf'}`
  return apiRequestBinary({
    path: qs ? `${path}?${qs}` : path,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Treasury-${kind}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}
