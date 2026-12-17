import { useEffect, useState, type ChangeEventHandler, type FormEvent } from 'react'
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
import { fetchNightAuditClosingReportThunk } from '../../../features/nightAudit/nightAuditSlice'
import type { NightAuditClosingReportQuery } from '../../../models/NightAudit'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'
import { formatDateOnly, formatMoney, formatUtcDateTime } from '../utils/nightAuditFormatters'

const DEFAULT_PAGE_SIZE = 25
const PAGE_SIZES = [1, 10, 25, 50]

type ClosingFilters = {
  fromDate: string
  toDate: string
  businessDate: string
  employeeUserId: string
  shiftId: string
  treasuryAccountId: string
  nightAuditRunId: string
}

function makeClosingQuery(
  filters: ClosingFilters,
  page: number,
  pageSize: number
): NightAuditClosingReportQuery {
  const query: NightAuditClosingReportQuery = { page, pageSize }
  if (filters.fromDate) query.fromDate = filters.fromDate
  if (filters.toDate) query.toDate = filters.toDate
  if (filters.businessDate) query.businessDate = filters.businessDate
  if (filters.employeeUserId.trim()) query.employeeUserId = filters.employeeUserId.trim()
  if (filters.shiftId.trim()) query.shiftId = filters.shiftId.trim()
  if (filters.treasuryAccountId.trim()) query.treasuryAccountId = filters.treasuryAccountId.trim()
  if (filters.nightAuditRunId.trim()) query.nightAuditRunId = filters.nightAuditRunId.trim()
  return query
}

function ClosingFilterInput({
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

function ClosingMetric({ label, value, accent = 'text-slate-900' }: {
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

export function NightAuditClosingReportTab() {
  const dispatch = useAppDispatch()
  const { closingReport, closingReportStatus, closingReportError } = useAppSelector(
    (state) => state.nightAudit
  )
  const businessDate = useAppSelector((state) => state.shift.businessDate)
  const currentAudit = useAppSelector((state) => state.nightAudit.currentAudit)
  const defaultBusinessDate = businessDate ?? currentAudit?.currentBusinessDate ?? ''
  const [filters, setFilters] = useState<ClosingFilters>(() => ({
    ...initialClosingFilters,
    businessDate: defaultBusinessDate,
  }))
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [appliedQuery, setAppliedQuery] = useState<NightAuditClosingReportQuery | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)

  useEffect(() => {
    if (appliedQuery) void dispatch(fetchNightAuditClosingReportThunk(appliedQuery))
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
    setAppliedQuery(makeClosingQuery(filters, 1, pageSize))
  }

  const handlePageChange = (page: number) => {
    setAppliedQuery((current) => (current ? { ...current, page } : current))
  }

  const handlePageSizeChange = (nextPageSize: number) => {
    setPageSize(nextPageSize)
    setAppliedQuery((current) => (current ? { ...current, page: 1, pageSize: nextPageSize } : current))
  }

  const report = closingReport
  const currency = report?.currency ?? 'USD'
  const isLoading = closingReportStatus === 'loading'
  const currentPage = report?.page ?? appliedQuery?.page ?? 1
  const totalPages = Math.max(report?.totalPages ?? 1, 1)
  const chartData = report?.auditRuns.map((run) => ({
    businessDate: formatDateOnly(run.businessDate),
    roomRevenue: run.roomRevenue,
    serviceRevenue: run.serviceRevenue,
    otherDepartmentRevenue: run.otherDepartmentRevenue,
  })) ?? []
  const auditStatusClasses = report?.auditStatus?.toLowerCase() === 'completed'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : 'border-amber-200 bg-amber-50 text-amber-900'

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#0B4EA2]">Night Audit</div>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Closing Summary</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">
            Review audit execution status, financial totals, failed operations, unposted transactions, and reconciliation differences.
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
          <ClosingFilterInput
            label="Employee User ID"
            value={filters.employeeUserId}
            onChange={(event) => setFilters((current) => ({ ...current, employeeUserId: event.target.value }))}
            placeholder="Enter employee user ID"
          />
          <ClosingFilterInput
            label="Shift ID"
            value={filters.shiftId}
            onChange={(event) => setFilters((current) => ({ ...current, shiftId: event.target.value }))}
            placeholder="Enter shift ID"
          />
          <ClosingFilterInput
            label="Treasury Account ID"
            value={filters.treasuryAccountId}
            onChange={(event) => setFilters((current) => ({ ...current, treasuryAccountId: event.target.value }))}
            placeholder="Enter treasury account ID"
          />
          <ClosingFilterInput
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

      {closingReportError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <span>{closingReportError}</span>
          <button
            type="button"
            onClick={() => appliedQuery && void dispatch(fetchNightAuditClosingReportThunk(appliedQuery))}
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
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-sm ${auditStatusClasses}`}>
            <div>
              <span className="font-bold">{report.auditStatus ?? 'Status unavailable'}</span>
              {report.auditExecutionReference ? (
                <span className="ml-2 font-mono text-xs">{report.auditExecutionReference}</span>
              ) : null}
            </div>
            <div className="text-xs">
              {report.executingUser ? `Executed by ${report.executingUser}` : 'Execution user unavailable'}
              {report.executionTimeUtc ? ` · ${formatUtcDateTime(report.executionTimeUtc)}` : ''}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <ClosingMetric label="Total Amount" value={formatMoney(report.totalAmount, currency)} />
            <ClosingMetric label="Total Tax" value={formatMoney(report.totalTax, currency)} />
            <ClosingMetric label="Failed Operations" value={String(report.failedOperations)} accent={report.failedOperations ? 'text-rose-700' : 'text-emerald-700'} />
            <ClosingMetric label="Unposted Transactions" value={String(report.unpostedTransactions)} accent={report.unpostedTransactions ? 'text-amber-700' : 'text-emerald-700'} />
            <ClosingMetric label="Reconciliation Differences" value={formatMoney(report.reconciliationDifferences, currency)} accent={Math.abs(report.reconciliationDifferences) > 0.005 ? 'text-amber-700' : 'text-emerald-700'} />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h3 className="font-bold text-slate-900">Revenue by Audit Run</h3>
              <p className="mt-1 text-xs text-slate-500">Room, service, and other departmental revenue for runs on this page.</p>
            </div>
            <div className="h-64 w-full" role="img" aria-label="Bar chart comparing revenue by audit run">
              {chartData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="businessDate" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 10 }}
                      tickFormatter={(value: number) => value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value)}
                      width={44}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                      formatter={(value) => [formatMoney(Number(value), currency), 'Revenue']}
                    />
                    <Legend />
                    <Bar dataKey="roomRevenue" name="Room" fill="#0B4EA2" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="serviceRevenue" name="Services" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="otherDepartmentRevenue" name="Other" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No audit runs match these filters.
                </div>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-bold text-slate-900">Audit Runs</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {report.businessDate ? `Business date ${formatDateOnly(report.businessDate)}` : 'Audit executions for selected filters'}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {report.totalCount} runs
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[1550px] w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Business Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Execution Reference</th>
                    <th className="px-4 py-3">Started</th>
                    <th className="px-4 py-3">Completed</th>
                    <th className="px-4 py-3">Executed By</th>
                    <th className="px-4 py-3 text-right">Room Revenue</th>
                    <th className="px-4 py-3 text-right">Service Revenue</th>
                    <th className="px-4 py-3 text-right">Other Revenue</th>
                    <th className="px-4 py-3 text-right">Total Revenue</th>
                    <th className="px-4 py-3 text-right">Gross Payments</th>
                    <th className="px-4 py-3 text-right">Net Collections</th>
                    <th className="px-4 py-3 text-right">Cash Variances</th>
                    <th className="px-4 py-3 text-right">Failed Operations</th>
                    <th className="px-4 py-3 text-right">Room Charges Posted</th>
                    <th className="px-4 py-3 text-right">Skipped / Failed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report.auditRuns.map((run) => (
                    <tr key={run.auditExecutionReference} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3">{formatDateOnly(run.businessDate)}</td>
                      <td className="px-4 py-3">{run.auditStatus}</td>
                      <td className="px-4 py-3 font-mono text-[10px]">{run.auditExecutionReference}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatUtcDateTime(run.startedAtUtc)}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatUtcDateTime(run.completedAtUtc)}</td>
                      <td className="px-4 py-3">{run.executingUser ?? '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.roomRevenue, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.serviceRevenue, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.otherDepartmentRevenue, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{formatMoney(run.totalRevenue, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.grossPayments, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.netCollections, currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(run.cashVariances, currency)}</td>
                      <td className="px-4 py-3 text-right">{run.failedOperationsCount}</td>
                      <td className="px-4 py-3 text-right">{run.roomChargesPostedCount}</td>
                      <td className="px-4 py-3 text-right">{run.roomChargesSkippedCount} / {run.roomChargesFailedCount}</td>
                    </tr>
                  ))}
                  {!isLoading && !report.auditRuns.length ? (
                    <tr><td colSpan={16} className="px-4 py-10 text-center text-sm text-slate-400">No audit runs match these filters.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>

          <p className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs text-sky-800">
            Detail rows are not displayed: the verified response contained no detail rows, and their schema remains unverified.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span>Page {currentPage} of {totalPages} · {report.totalCount} runs</span>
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
        </>
      ) : isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Loading Closing Summary report…
        </div>
      ) : !closingReportError && appliedQuery ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          No report data is available for these filters.
        </div>
      ) : !closingReportError ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
          Select a business date or date range, then run the report.
        </div>
      ) : null}
    </div>
  )
}

const initialClosingFilters: ClosingFilters = {
  fromDate: '',
  toDate: '',
  businessDate: '',
  employeeUserId: '',
  shiftId: '',
  treasuryAccountId: '',
  nightAuditRunId: '',
}
