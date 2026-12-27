import { useEffect, useState, type ChangeEventHandler, type FormEvent } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fetchCashierDailyReportThunk } from '../../../features/nightAudit/nightAuditSlice'
import type { CashierDailyReportQuery } from '../../../models/NightAudit'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'
import { formatDateOnly, formatMoney, formatUtcDateTime } from '../utils/nightAuditFormatters'
import { NightAuditClosingReportTab } from './NightAuditClosingReportTab'
import {
  exportCashierReport,
  exportNightAuditReport,
  getCashierReport,
  getNightAuditReport,
  type CashierReportKind,
  type NightAuditReportKind,
  type NightAuditReportParams,
} from '../../../shared/apis/nightAuditApi'

const PAGE_SIZE = 25

type Filters = {
  fromDate: string
  toDate: string
  businessDate: string
  employeeUserId: string
  shiftId: string
  treasuryAccountId: string
  nightAuditRunId: string
}

function makeQuery(filters: Filters, page: number, pageSize: number): CashierDailyReportQuery {
  const query: CashierDailyReportQuery = { page, pageSize }
  if (filters.fromDate) query.fromDate = filters.fromDate
  if (filters.toDate) query.toDate = filters.toDate
  if (filters.businessDate) query.businessDate = filters.businessDate
  if (filters.employeeUserId.trim()) query.employeeUserId = filters.employeeUserId.trim()
  if (filters.shiftId.trim()) query.shiftId = filters.shiftId.trim()
  if (filters.treasuryAccountId.trim()) query.treasuryAccountId = filters.treasuryAccountId.trim()
  if (filters.nightAuditRunId.trim()) query.nightAuditRunId = filters.nightAuditRunId.trim()
  return query
}

function FilterInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: ChangeEventHandler<HTMLInputElement>
  placeholder: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0B4EA2] focus:ring-2 focus:ring-blue-100"
      />
    </label>
  )
}

function SummaryCard({ label, value, accent = 'text-slate-900' }: {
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

export function NightAuditReportsPage() {
  const [activeReport, setActiveReport] = useState<
    'cashier' | 'closing' | 'cashier-closing' | NightAuditReportKind | CashierReportKind
  >('cashier')

  return (
    <div className="space-y-5 py-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200" role="tablist" aria-label="Night Audit reports">
        {([
          { id: 'cashier', label: 'Cashier Daily' },
          { id: 'closing', label: 'Closing Summary' },
          { id: 'businessDateRevenue', label: 'Business Date Revenue' },
          { id: 'dailySummary', label: 'Daily Summary' },
          { id: 'exceptions', label: 'Exceptions' },
          { id: 'history', label: 'History' },
          { id: 'paymentReconciliation', label: 'Payment Reconciliation' },
          { id: 'roomCharges', label: 'Room Charges' },
          { id: 'taxSummary', label: 'Tax Summary' },
          { id: 'unpostedCharges', label: 'Unposted Charges' },
          { id: 'unsettledFolios', label: 'Unsettled Folios' },
          { id: 'by-employee', label: 'By Employee' },
          { id: 'card-transactions', label: 'Card Transactions' },
          { id: 'cash-transactions', label: 'Cash Transactions' },
          { id: 'cashier-closing', label: 'Cashier Closing' },
          { id: 'deposits', label: 'Deposits' },
          { id: 'refunds', label: 'Refunds' },
          { id: 'safe-drops', label: 'Safe Drops' },
          { id: 'shifts', label: 'Shifts' },
          { id: 'variance', label: 'Variances' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            id={`night-audit-report-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeReport === tab.id}
            aria-controls={`night-audit-report-panel-${tab.id}`}
            onClick={() => setActiveReport(tab.id)}
            className={[
              'border-b-2 px-4 py-3 text-sm font-semibold transition-colors',
              activeReport === tab.id
                ? 'border-[#0B4EA2] text-[#0B4EA2]'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id={`night-audit-report-panel-${activeReport}`}
        role="tabpanel"
        aria-labelledby={`night-audit-report-tab-${activeReport}`}
      >
        {activeReport === 'cashier'
          ? <CashierDailyReportTab />
          : activeReport === 'closing'
            ? <NightAuditClosingReportTab />
            : activeReport === 'cashier-closing'
              ? <CashierGenericReportTab kind="closing" />
              : isCashierReportKind(activeReport)
              ? <CashierGenericReportTab kind={activeReport} />
              : <NightAuditGenericReportTab kind={activeReport} />}
      </div>
    </div>
  )
}

const CASHIER_REPORT_KINDS: CashierReportKind[] = [
  'by-employee',
  'card-transactions',
  'cash-transactions',
  'closing',
  'daily',
  'deposits',
  'refunds',
  'safe-drops',
  'shifts',
  'variance',
]

function isCashierReportKind(value: string): value is CashierReportKind {
  return CASHIER_REPORT_KINDS.includes(value as CashierReportKind)
}

function CashierGenericReportTab({ kind }: { kind: CashierReportKind }) {
  return (
    <NightAuditGenericReportTab
      kind={kind}
      source="cashier"
    />
  )
}

function NightAuditGenericReportTab({
  kind,
  source = 'nightAudit',
}: {
  kind: NightAuditReportKind | CashierReportKind
  source?: 'nightAudit' | 'cashier'
}) {
  const [filters, setFilters] = useState<NightAuditReportParams>({
    businessDate: '',
    fromDate: '',
    toDate: '',
    page: 1,
    pageSize: 25,
  })
  const [report, setReport] = useState<Record<string, unknown> | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')

  async function loadReport() {
    setStatus('loading')
    setError('')
    try {
      setReport(
        source === 'cashier'
          ? await getCashierReport(kind as CashierReportKind, filters)
          : await getNightAuditReport(kind as NightAuditReportKind, filters),
      )
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load Night Audit report')
      setStatus('failed')
    }
  }

  async function exportReport(format: 'excel' | 'pdf') {
    try {
      const result = source === 'cashier'
        ? await exportCashierReport(kind as CashierReportKind, format, filters)
        : await exportNightAuditReport(kind as NightAuditReportKind, format, filters)
      const url = URL.createObjectURL(result.blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = result.filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export Night Audit report')
      setStatus('failed')
    }
  }

  const title = kind
    .replace(/-/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (value) => value.toUpperCase())
  const rows = (() => {
    if (!report) return [] as Array<Record<string, unknown>>
    for (const key of ['rows', 'items', 'details', 'runs', 'transactions', 'folios', 'charges', 'exceptions']) {
      const value = report[key]
      if (Array.isArray(value)) return value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    }
    return [] as Array<Record<string, unknown>>
  })()
  const columns = rows.length
    ? Array.from(new Set(rows.flatMap((row) => Object.keys(row)).filter((key) => key !== 'id'))).slice(0, 8)
    : []

  return (
    <div className="space-y-5 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B4EA2]">Night Audit</div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void exportReport('excel')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">Excel</button>
          <button type="button" onClick={() => void exportReport('pdf')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">PDF</button>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          void loadReport()
        }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <NightAuditDatePicker
            label="From Date"
            placeholder="Start date"
            value={filters.fromDate ?? ''}
            onChange={(value) => setFilters((current) => ({ ...current, fromDate: value, page: 1 }))}
            allowClear
          />
          <NightAuditDatePicker
            label="To Date"
            placeholder="End date"
            value={filters.toDate ?? ''}
            onChange={(value) => setFilters((current) => ({ ...current, toDate: value, page: 1 }))}
            allowClear
          />
          <NightAuditDatePicker
            label="Business Date"
            placeholder="Choose business date"
            value={filters.businessDate ?? ''}
            onChange={(value) => setFilters((current) => ({ ...current, businessDate: value, page: 1 }))}
            allowClear
          />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">Page Size</span>
            <select
              value={filters.pageSize ?? 25}
              onChange={(event) => setFilters((current) => ({ ...current, pageSize: Number(event.target.value), page: 1 }))}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex justify-end">
          <button type="submit" disabled={status === 'loading'} className="rounded-lg bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {status === 'loading' ? 'Loading...' : 'Run Report'}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <span>{error}</span>
          <button type="button" onClick={() => void loadReport()} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold">Retry</button>
        </div>
      )}

      {status === 'loading' && <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">Loading report...</div>}
      {status === 'succeeded' && report && (
        <>
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-4">
            {[
              ['Report', report.reportTitle ?? report.reportType ?? title],
              ['Business Date', report.businessDate ?? '-'],
              ['Total Count', report.totalCount ?? '-'],
              ['Total Amount', report.totalAmount ?? '-'],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <span className="block text-xs text-slate-500">{String(label)}</span>
                <strong className="mt-1 block text-slate-900">{String(value)}</strong>
              </div>
            ))}
          </div>

          {rows.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>{columns.map((column) => <th key={column} className="px-3 py-3">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rows.slice(0, filters.pageSize ?? 25).map((row, index) => (
                    <tr key={String(row.id ?? row.referenceId ?? index)}>{columns.map((column) => <td key={column} className="px-3 py-3">{row[column] == null ? '-' : typeof row[column] === 'object' ? '—' : String(row[column])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">No detail rows were returned.</div>
          )}
        </>
      )}
    </div>
  )
}

function CashierDailyReportTab() {
  const dispatch = useAppDispatch()
  const { cashierDailyReport, cashierDailyReportStatus, cashierDailyReportError } = useAppSelector(
    (state) => state.nightAudit
  )
  const businessDate = useAppSelector((state) => state.shift.businessDate)
  const currentAudit = useAppSelector((state) => state.nightAudit.currentAudit)
  const defaultBusinessDate = businessDate ?? currentAudit?.currentBusinessDate ?? ''

  const [filters, setFilters] = useState<Filters>(() => ({
    ...filtersInitial,
    businessDate: defaultBusinessDate,
  }))
  const [pageSize, setPageSize] = useState(PAGE_SIZE)
  const [appliedQuery, setAppliedQuery] = useState<CashierDailyReportQuery | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)

  useEffect(() => {
    if (appliedQuery) void dispatch(fetchCashierDailyReportThunk(appliedQuery))
  }, [appliedQuery, dispatch])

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

  const handlePageChange = (page: number) => {
    setAppliedQuery((current) => (current ? { ...current, page } : current))
  }

  const handlePageSizeChange = (nextPageSize: number) => {
    setPageSize(nextPageSize)
    setAppliedQuery((current) => (current ? { ...current, page: 1, pageSize: nextPageSize } : current))
  }

  const report = cashierDailyReport
  const summary = report?.summary
  const currency = summary?.currency ?? report?.currency ?? 'USD'
  const isLoading = cashierDailyReportStatus === 'loading'
  const currentPage = report?.page ?? appliedQuery?.page ?? 1
  const totalPages = Math.max(report?.totalPages ?? 1, 1)
  const collectionChartData = summary
    ? [
        { category: 'Cash', amount: summary.cashCollections },
        { category: 'Card', amount: summary.cardCollections },
        { category: 'Other', amount: summary.otherPaymentCollections },
        { category: 'Deposits', amount: summary.deposits },
        { category: 'Refunds', amount: summary.refunds },
        { category: 'Safe drops', amount: summary.safeDrops },
      ]
    : []

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B4EA2]">Night Audit</div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Cashier Daily Report</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            Review cashier collections, shift balances, deposits, refunds, and variances for the selected period.
          </p>
        </div>
        {report ? (
          <div className="text-xs text-slate-500">
            Generated {formatUtcDateTime(report.generatedAtUtc)}
          </div>
        ) : null}
      </div>

      <form onSubmit={handleApply} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
          <Search className="h-4 w-4 text-[#0B4EA2]" />
          Report Filters
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <NightAuditDatePicker
            label="From Date"
            placeholder="Start date"
            value={filters.fromDate}
            onChange={(value) => setFilters((current) => ({ ...current, fromDate: value }))}
            businessDate={defaultBusinessDate}
            allowClear
          />
          <NightAuditDatePicker
            label="To Date"
            placeholder="End date"
            value={filters.toDate}
            onChange={(value) => setFilters((current) => ({ ...current, toDate: value }))}
            businessDate={defaultBusinessDate}
            allowClear
          />
          <NightAuditDatePicker
            label="Business Date"
            placeholder="Choose business date"
            value={filters.businessDate}
            onChange={(value) => setFilters((current) => ({ ...current, businessDate: value }))}
            businessDate={defaultBusinessDate}
            allowClear
          />
          <FilterInput
            label="Employee User ID"
            value={filters.employeeUserId}
            onChange={(event) => setFilters((current) => ({ ...current, employeeUserId: event.target.value }))}
            placeholder="Enter employee user ID"
          />
          <FilterInput
            label="Shift ID"
            value={filters.shiftId}
            onChange={(event) => setFilters((current) => ({ ...current, shiftId: event.target.value }))}
            placeholder="Enter shift ID"
          />
          <FilterInput
            label="Treasury Account ID"
            value={filters.treasuryAccountId}
            onChange={(event) => setFilters((current) => ({ ...current, treasuryAccountId: event.target.value }))}
            placeholder="Enter treasury account ID"
          />
          <FilterInput
            label="Night Audit Run ID"
            value={filters.nightAuditRunId}
            onChange={(event) => setFilters((current) => ({ ...current, nightAuditRunId: event.target.value }))}
            placeholder="Enter Night Audit run ID"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Choose either a business date or a date range.</p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {isLoading ? 'Loading...' : 'Run Report'}
          </button>
        </div>
        {filterError ? <p className="mt-3 text-sm font-medium text-rose-700" role="alert">{filterError}</p> : null}
      </form>

      {cashierDailyReportError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <span>{cashierDailyReportError}</span>
          <button
            type="button"
            onClick={() => appliedQuery && void dispatch(fetchCashierDailyReportThunk(appliedQuery))}
            disabled={isLoading || !appliedQuery}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-rose-100 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      {summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <SummaryCard label="Opening Balance" value={formatMoney(summary.openingBalance, currency)} />
            <SummaryCard label="Cash Collections" value={formatMoney(summary.cashCollections, currency)} accent="text-emerald-700" />
            <SummaryCard label="Card Collections" value={formatMoney(summary.cardCollections, currency)} />
            <SummaryCard label="Expected Closing" value={formatMoney(summary.expectedClosingBalance, currency)} />
            <SummaryCard
              label="Variance"
              value={formatMoney(summary.variance, currency)}
              accent={Math.abs(summary.variance) > 0.005 ? 'text-amber-700' : 'text-emerald-700'}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-4 xl:grid-cols-7">
            <div><span className="block text-xs text-slate-500">Other Payments</span><strong>{formatMoney(summary.otherPaymentCollections, currency)}</strong></div>
            <div><span className="block text-xs text-slate-500">Deposits</span><strong>{formatMoney(summary.deposits, currency)}</strong></div>
            <div><span className="block text-xs text-slate-500">Refunds</span><strong>{formatMoney(summary.refunds, currency)}</strong></div>
            <div><span className="block text-xs text-slate-500">Safe Drops</span><strong>{formatMoney(summary.safeDrops, currency)}</strong></div>
            <div><span className="block text-xs text-slate-500">Actual Closing</span><strong>{formatMoney(summary.actualClosingBalance, currency)}</strong></div>
            <div><span className="block text-xs text-slate-500">Shifts</span><strong>{summary.shiftCount}</strong></div>
            <div><span className="block text-xs text-slate-500">Transactions</span><strong>{summary.transactionCount}</strong></div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="font-bold text-slate-900">Cash Movement Overview</h3>
              <p className="mt-1 text-xs text-slate-500">Compare collections, deposits, refunds, and safe drops.</p>
            </div>
            <div className="h-64 w-full" role="img" aria-label="Bar chart comparing cashier cash movements">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={collectionChartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    tickFormatter={(value: number) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value)}
                    width={44}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                    formatter={(value) => [formatMoney(Number(value), currency), 'Amount']}
                  />
                  <Bar dataKey="amount" name="Amount" fill="#0B4EA2" radius={[6, 6, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-bold text-slate-900">Cashier Shifts</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {report?.businessDate ? `Business date ${formatDateOnly(report.businessDate)}` : 'Shift totals for selected filters'}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {report?.shifts.length ?? 0} shifts
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[1400px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Business Date</th>
                    <th className="px-4 py-3">Cashier</th>
                    <th className="px-4 py-3">Shift</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Opened</th>
                    <th className="px-4 py-3">Closed</th>
                    <th className="px-4 py-3 text-right">Opening</th>
                    <th className="px-4 py-3 text-right">Cash</th>
                    <th className="px-4 py-3 text-right">Card</th>
                    <th className="px-4 py-3 text-right">Other</th>
                    <th className="px-4 py-3 text-right">Deposits</th>
                    <th className="px-4 py-3 text-right">Refunds</th>
                    <th className="px-4 py-3 text-right">Safe Drops</th>
                    <th className="px-4 py-3 text-right">Expected</th>
                    <th className="px-4 py-3 text-right">Actual</th>
                    <th className="px-4 py-3 text-right">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report?.shifts.map((shift) => (
                    <tr key={shift.shiftId} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3">{formatDateOnly(shift.businessDate)}</td>
                      <td className="px-4 py-3">{shift.cashierUserId ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className="block">{shift.shiftType ?? 'Shift'}</span>
                        <span className="mt-0.5 block font-mono text-[10px] text-slate-400">{shift.shiftId}</span>
                      </td>
                      <td className="px-4 py-3">{shift.status ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatUtcDateTime(shift.openedAtUtc)}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatUtcDateTime(shift.closedAtUtc)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.openingBalance, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.cashCollections, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.cardCollections, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.otherPaymentCollections, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.deposits, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.refunds, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.safeDrops, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.expectedClosingBalance, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(shift.actualClosingBalance, shift.currency ?? currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{formatMoney(shift.variance, shift.currency ?? currency)}</td>
                    </tr>
                  ))}
                  {!isLoading && !report?.shifts.length ? (
                    <tr><td colSpan={16} className="px-4 py-10 text-center text-sm text-slate-400">No cashier shifts found for these filters.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-bold text-slate-900">Employee Collections</h3>
                <p className="mt-0.5 text-xs text-slate-500">Totals across all matching shifts; unchanged by shift paging.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {report?.employeeCollections.length ?? 0} employees
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[900px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3 text-right">Transactions</th>
                    <th className="px-4 py-3 text-right">Cash</th>
                    <th className="px-4 py-3 text-right">Card</th>
                    <th className="px-4 py-3 text-right">Other</th>
                    <th className="px-4 py-3 text-right">Deposits</th>
                    <th className="px-4 py-3 text-right">Refunds</th>
                    <th className="px-4 py-3 text-right">Net Collections</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report?.employeeCollections.map((employee) => (
                    <tr key={employee.employeeUserId ?? 'unknown'} className="hover:bg-slate-50">
                      <td className="px-4 py-3">{employee.employeeUserId ?? '—'}</td>
                      <td className="px-4 py-3 text-right">{employee.transactionCount}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(employee.cashCollections, currency)}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(employee.cardCollections, currency)}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(employee.otherCollections, currency)}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(employee.deposits, currency)}</td>
                      <td className="px-4 py-3 text-right">{formatMoney(employee.refunds, currency)}</td>
                      <td className="px-4 py-3 text-right font-semibold">{formatMoney(employee.netCollections, currency)}</td>
                    </tr>
                  ))}
                  {!isLoading && !report?.employeeCollections.length ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-400">No employee collections found for these filters.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <p className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs text-sky-800">
            Transaction-level rows are not displayed yet; the report currently shows the verified shift and employee aggregates.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span>
              Page {currentPage} of {totalPages} · {report?.totalCount ?? 0} records
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs">
                Rows per page
                <select
                  value={report?.pageSize ?? pageSize}
                  onChange={(event) => handlePageSizeChange(Number(event.target.value))}
                  disabled={isLoading || !appliedQuery}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 disabled:opacity-50"
                >
                  {[1, 10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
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

        </>
      ) : isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Loading Cashier Daily report…
        </div>
      ) : !cashierDailyReportError && appliedQuery ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          No report data is available for these filters.
        </div>
      ) : !cashierDailyReportError ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Select a business date or date range, then run the report.
        </div>
      ) : null}
    </div>
  )
}

const filtersInitial: Filters = {
  fromDate: '',
  toDate: '',
  businessDate: '',
  employeeUserId: '',
  shiftId: '',
  treasuryAccountId: '',
  nightAuditRunId: '',
}
