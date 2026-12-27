import { useEffect, useState, type FormEvent } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  fetchTreasuryBalancesReportThunk,
  fetchTreasuryDailySummaryReportThunk,
  fetchTreasuryDepositsWithdrawalsReportThunk,
  fetchTreasurySafeTransfersReportThunk,
  fetchTreasuryStatementReportThunk,
  fetchTreasuryTransactionsReportThunk,
} from '../../../features/treasury/treasurySlice'
import type { TreasuryBalancesReportQuery } from '../../../models/Treasury'
import { AppDatePicker } from '../../../shared/ui/AppDatePicker'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { formatMoney, formatUtcDateTime } from '../../nightAudit/utils/nightAuditFormatters'
import { exportTreasuryReport } from '../../../shared/apis/treasuryApi'

const PAGE_SIZES = [10, 25, 50, 100]

type TreasuryReportFilters = {
  fromDate: string
  toDate: string
  businessDate: string
  employeeUserId: string
  shiftId: string
  treasuryAccountId: string
  nightAuditRunId: string
}

function makeQuery(
  filters: TreasuryReportFilters,
  page: number,
  pageSize: number
): TreasuryBalancesReportQuery {
  const query: TreasuryBalancesReportQuery = { page, pageSize }
  if (filters.fromDate) query.fromDate = filters.fromDate
  if (filters.toDate) query.toDate = filters.toDate
  if (filters.businessDate) query.businessDate = filters.businessDate
  if (filters.employeeUserId.trim()) query.employeeUserId = filters.employeeUserId.trim()
  if (filters.shiftId.trim()) query.shiftId = filters.shiftId.trim()
  if (filters.treasuryAccountId.trim()) query.treasuryAccountId = filters.treasuryAccountId.trim()
  if (filters.nightAuditRunId.trim()) query.nightAuditRunId = filters.nightAuditRunId.trim()
  return query
}

function ReportMetric({ label, value, accent = 'text-slate-900' }: {
  label: string
  value: string
  accent?: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className={`mt-2 text-xl font-bold ${accent}`}>{value}</div>
    </div>
  )
}

export type TreasuryReportKind =
  | 'balances'
  | 'dailySummary'
  | 'depositsWithdrawals'
  | 'safeTransfers'
  | 'statement'
  | 'transactions'

export function TreasuryReportView({ reportKind }: { reportKind: TreasuryReportKind }) {
  const dispatch = useAppDispatch()
  const {
    balancesReport,
    balancesReportStatus,
    balancesReportError,
    dailySummaryReport,
    dailySummaryReportStatus,
    dailySummaryReportError,
    depositsWithdrawalsReport,
    depositsWithdrawalsReportStatus,
    depositsWithdrawalsReportError,
    safeTransfersReport,
    safeTransfersReportStatus,
    safeTransfersReportError,
    statementReport,
    statementReportStatus,
    statementReportError,
    transactionsReport,
    transactionsReportStatus,
    transactionsReportError,
  } = useAppSelector((state) => state.treasury)
  const businessDate = useAppSelector((state) => state.shift.businessDate)
  const [filters, setFilters] = useState<TreasuryReportFilters>(() => ({
    ...initialFilters,
    businessDate: businessDate ?? '',
  }))
  const [pageSize, setPageSize] = useState(25)
  const [appliedQuery, setAppliedQuery] = useState<TreasuryBalancesReportQuery | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)

  useEffect(() => {
    if (!appliedQuery) return
    if (reportKind === 'balances') {
      void dispatch(fetchTreasuryBalancesReportThunk(appliedQuery))
    } else if (reportKind === 'dailySummary') {
      void dispatch(fetchTreasuryDailySummaryReportThunk(appliedQuery))
    } else if (reportKind === 'depositsWithdrawals') {
      void dispatch(fetchTreasuryDepositsWithdrawalsReportThunk(appliedQuery))
    } else if (reportKind === 'safeTransfers') {
      void dispatch(fetchTreasurySafeTransfersReportThunk(appliedQuery))
    } else if (reportKind === 'statement') {
      void dispatch(fetchTreasuryStatementReportThunk(appliedQuery))
    } else {
      void dispatch(fetchTreasuryTransactionsReportThunk(appliedQuery))
    }
  }, [appliedQuery, dispatch, reportKind])

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (filters.businessDate && (filters.fromDate || filters.toDate)) {
      setFilterError('Choose a business date or a date range, not both.')
      return
    }
    if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      setFilterError('From Date must be on or before To Date.')
      return
    }
    setFilterError(null)
    setAppliedQuery(makeQuery(filters, 1, pageSize))
  }

  const handleExport = async (format: 'excel' | 'pdf') => {
    if (!appliedQuery) return
    const exportKind = reportKind === 'depositsWithdrawals'
      ? 'deposits-withdrawals'
      : reportKind === 'safeTransfers'
        ? 'safe-transfers'
        : reportKind === 'dailySummary'
          ? 'daily-summary'
          : reportKind
    try {
      const result = await exportTreasuryReport(exportKind as 'balances' | 'daily-summary' | 'deposits-withdrawals' | 'safe-transfers' | 'statement' | 'transactions', format, appliedQuery)
      const url = URL.createObjectURL(result.blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = result.filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      setFilterError(error instanceof Error ? error.message : 'Unable to export Treasury report.')
    }
  }

  const changeFilter = (key: keyof TreasuryReportFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const handlePageChange = (page: number) => {
    setAppliedQuery((current) => current ? { ...current, page } : current)
  }

  const handlePageSizeChange = (nextPageSize: number) => {
    setPageSize(nextPageSize)
    setAppliedQuery((current) => current ? { ...current, page: 1, pageSize: nextPageSize } : current)
  }

  const isLoading = (
    reportKind === 'balances'
      ? balancesReportStatus
      : reportKind === 'dailySummary'
        ? dailySummaryReportStatus
        : reportKind === 'depositsWithdrawals'
          ? depositsWithdrawalsReportStatus
          : reportKind === 'safeTransfers'
            ? safeTransfersReportStatus
            : reportKind === 'statement'
              ? statementReportStatus
              : transactionsReportStatus
  ) === 'loading'
  const report = reportKind === 'balances'
    ? balancesReport
    : reportKind === 'dailySummary'
      ? dailySummaryReport
      : reportKind === 'depositsWithdrawals'
        ? depositsWithdrawalsReport
        : reportKind === 'safeTransfers'
          ? safeTransfersReport
          : reportKind === 'statement'
            ? statementReport
            : transactionsReport
  const reportError = reportKind === 'balances'
    ? balancesReportError
    : reportKind === 'dailySummary'
      ? dailySummaryReportError
      : reportKind === 'depositsWithdrawals'
        ? depositsWithdrawalsReportError
        : reportKind === 'safeTransfers'
          ? safeTransfersReportError
          : reportKind === 'statement'
            ? statementReportError
            : transactionsReportError
  const reportTitle = reportKind === 'balances'
    ? 'Treasury Balances Report'
    : reportKind === 'dailySummary'
      ? 'Daily Treasury Summary'
      : reportKind === 'depositsWithdrawals'
        ? 'Treasury Deposits and Withdrawals'
        : reportKind === 'safeTransfers'
          ? 'Treasury Safe Transfers'
          : reportKind === 'statement'
            ? 'Treasury Statement'
            : 'Treasury Transactions'
  const summary = report?.summary
  const currency = summary?.currency ?? report?.currency ?? 'USD'
  const currentPage = report?.page ?? appliedQuery?.page ?? 1
  const totalPages = Math.max(report?.totalPages ?? 1, 1)
  const chartData = report?.accounts.map((account) => ({
    name: account.accountName || account.accountCode || 'Treasury account',
    credits: account.totalCredits,
    debits: account.totalDebits,
  })) ?? []
  const idFilters: Array<{
    key: keyof TreasuryReportFilters
    label: string
    placeholder: string
  }> = [
    { key: 'employeeUserId', label: 'Employee User ID', placeholder: 'Enter employee user ID' },
    { key: 'shiftId', label: 'Shift ID', placeholder: 'Enter shift ID' },
    { key: 'treasuryAccountId', label: 'Treasury Account ID', placeholder: 'Enter treasury account ID' },
    { key: 'nightAuditRunId', label: 'Night Audit Run ID', placeholder: 'Enter Night Audit run ID' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B4EA2]">Treasury</div>
          <h3 className="mt-1 text-xl font-bold text-slate-900">{reportTitle}</h3>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            {reportKind === 'balances'
              ? 'Review account balances, credits, debits, and treasury movements for the selected period.'
              : reportKind === 'dailySummary'
                ? 'Review daily treasury balances, credits, debits, and movement totals for the selected period.'
                : reportKind === 'depositsWithdrawals'
                  ? 'Review deposit and withdrawal summary totals and account balances for the selected period.'
                  : reportKind === 'safeTransfers'
                    ? 'Review safe transfer totals and account balances for the selected period.'
                    : reportKind === 'statement'
                      ? 'Review the documented statement summary and account balances for the selected period.'
                      : 'Review transaction summary totals and account balances for the selected period.'}
          </p>
        </div>
        {report ? (
          <div className="text-xs text-slate-500">Generated {formatUtcDateTime(report.generatedAtUtc)}</div>
        ) : null}
      </div>

      <form onSubmit={handleApply} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
          <Search className="h-4 w-4 text-[#0B4EA2]" />
          Report Filters
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AppDatePicker
            label="From Date"
            placeholder="Start date"
            value={filters.fromDate}
            onChange={(value) => changeFilter('fromDate', value)}
            businessDate={businessDate}
            allowClear
          />
          <AppDatePicker
            label="To Date"
            placeholder="End date"
            value={filters.toDate}
            onChange={(value) => changeFilter('toDate', value)}
            businessDate={businessDate}
            allowClear
          />
          <AppDatePicker
            label="Business Date"
            placeholder="Choose business date"
            value={filters.businessDate}
            onChange={(value) => changeFilter('businessDate', value)}
            businessDate={businessDate}
            allowClear
          />
          {idFilters.map(({ key, label, placeholder }) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
              <input
                value={filters[key]}
                onChange={(event) => changeFilter(key, event.target.value)}
                placeholder={placeholder}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0B4EA2] focus:ring-2 focus:ring-blue-100"
              />
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Choose either a business date or a date range.</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleExport('excel')}
              disabled={!appliedQuery}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              Excel
            </button>
            <button
              type="button"
              onClick={() => void handleExport('pdf')}
              disabled={!appliedQuery}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              PDF
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
              {isLoading ? 'Loading...' : 'Run Report'}
            </button>
          </div>
        </div>
        {filterError ? <p className="mt-3 text-sm font-medium text-rose-700" role="alert">{filterError}</p> : null}
      </form>

      {reportError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <span>{reportError}</span>
          <button
            type="button"
            onClick={() => {
              if (!appliedQuery) return
              if (reportKind === 'balances') {
                void dispatch(fetchTreasuryBalancesReportThunk(appliedQuery))
              } else if (reportKind === 'dailySummary') {
                void dispatch(fetchTreasuryDailySummaryReportThunk(appliedQuery))
              } else if (reportKind === 'depositsWithdrawals') {
                void dispatch(fetchTreasuryDepositsWithdrawalsReportThunk(appliedQuery))
              } else if (reportKind === 'safeTransfers') {
                void dispatch(fetchTreasurySafeTransfersReportThunk(appliedQuery))
              } else if (reportKind === 'statement') {
                void dispatch(fetchTreasuryStatementReportThunk(appliedQuery))
              } else {
                void dispatch(fetchTreasuryTransactionsReportThunk(appliedQuery))
              }
            }}
            disabled={isLoading || !appliedQuery}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      {report ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ReportMetric label="Ledger Balance" value={formatMoney(summary?.totalLedgerBalance ?? 0, currency)} />
            <ReportMetric label="Total Credits" value={formatMoney(summary?.totalCredits ?? 0, currency)} accent="text-emerald-700" />
            <ReportMetric label="Total Debits" value={formatMoney(summary?.totalDebits ?? 0, currency)} accent="text-rose-700" />
            <ReportMetric label="Transactions" value={String(summary?.transactionCount ?? 0)} />
            <ReportMetric label="Safe Drops" value={formatMoney(summary?.totalSafeDrops ?? 0, currency)} />
            <ReportMetric label="Bank Deposits" value={formatMoney(summary?.totalBankDeposits ?? 0, currency)} />
            <ReportMetric label="Transfers" value={formatMoney(summary?.totalTransfers ?? 0, currency)} />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h4 className="font-bold text-slate-900">Credits and Debits by Account</h4>
              <p className="mt-1 text-xs text-slate-500">Values reflect the accounts returned for this page.</p>
            </div>
            <div className="h-64 w-full" role="img" aria-label="Bar chart comparing credits and debits by treasury account">
              {chartData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} width={52} />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                      formatter={(value) => formatMoney(Number(value), currency)}
                    />
                    <Legend />
                    <Bar dataKey="credits" name="Credits" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="debits" name="Debits" fill="#F97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No treasury accounts match these filters.
                </div>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h4 className="font-bold text-slate-900">Account Balances</h4>
                <p className="mt-0.5 text-xs text-slate-500">
                  {report.businessDate ? `Business date ${report.businessDate}` : 'Balances for selected filters'}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {report.totalCount} accounts
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[900px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Opening Balance</th>
                    <th className="px-4 py-3 text-right">Credits</th>
                    <th className="px-4 py-3 text-right">Debits</th>
                    <th className="px-4 py-3 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report.accounts.map((account) => (
                    <tr key={account.accountId} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{account.accountName ?? '—'}</div>
                        <div className="font-mono text-[10px] text-slate-500">{account.accountCode ?? account.accountId}</div>
                      </td>
                      <td className="px-4 py-3">{account.accountType}</td>
                      <td className="px-4 py-3">
                        <span className={account.isActive
                          ? 'rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700'
                          : 'rounded-full bg-slate-100 px-2 py-1 font-semibold text-slate-600'}>
                          {account.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(account.openingBalance, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-emerald-700">{formatMoney(account.totalCredits, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-rose-700">{formatMoney(account.totalDebits, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{formatMoney(account.closingBalance, currency)}</td>
                    </tr>
                  ))}
                  {!isLoading && !report.accounts.length ? (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">No treasury accounts match these filters.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span>Page {currentPage} of {totalPages} · {report.totalCount} accounts</span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs">
                Rows per page
                <select
                  value={report.pageSize ?? pageSize}
                  onChange={(event) => handlePageSizeChange(Number(event.target.value))}
                  disabled={isLoading || !appliedQuery}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 disabled:opacity-50"
                >
                  {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={isLoading || !appliedQuery || currentPage <= 1}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={isLoading || !appliedQuery || currentPage >= totalPages}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
          <p className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs text-sky-800">
            {reportKind === 'depositsWithdrawals'
              ? 'Deposit and withdrawal detail rows are omitted until their response schema can be revalidated.'
              : 'Transaction-level rows are omitted until the endpoint’s transaction schema can be revalidated.'}
          </p>
        </>
      ) : isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Loading {reportTitle}…
        </div>
      ) : !reportError && appliedQuery ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          No report data is available for these filters.
        </div>
      ) : !reportError ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Select a business date or date range, then run the report.
        </div>
      ) : null}
    </div>
  )
}

const initialFilters: TreasuryReportFilters = {
  fromDate: '',
  toDate: '',
  businessDate: '',
  employeeUserId: '',
  shiftId: '',
  treasuryAccountId: '',
  nightAuditRunId: '',
}
