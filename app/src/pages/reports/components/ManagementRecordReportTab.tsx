import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw, Search } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  fetchDepartmentPerformanceReport,
  fetchReservationsWithoutDepositReport,
} from '../../../features/reports/reportsSlice'
import type { DepartmentPerformanceReportParams } from '../../../models/Report'
import { useAppDispatch, useAppSelector } from '../../../shared/apis/hooks'
import { AppDatePicker } from '../../../shared/ui/AppDatePicker'

type DepartmentPerformanceFilters = {
  fromDate: string
  toDate: string
  businessDate: string
  roomTypeId: string
  floor: string
  employeeUserId: string
}

function getLocalDateValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getInitialFilters(): DepartmentPerformanceFilters {
  const today = new Date()
  return {
    fromDate: getLocalDateValue(new Date(today.getFullYear(), today.getMonth(), 1)),
    toDate: getLocalDateValue(today),
    businessDate: '',
    roomTypeId: '',
    floor: '',
    employeeUserId: '',
  }
}

function formatMoney(value: number, currency: string) {
  return `${currency} ${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`.trim()
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function buildQuery(
  filters: DepartmentPerformanceFilters,
  page: number,
  pageSize: number
): DepartmentPerformanceReportParams {
  const query: DepartmentPerformanceReportParams = { page, pageSize }
  if (filters.fromDate) query.fromDate = filters.fromDate
  if (filters.toDate) query.toDate = filters.toDate
  if (filters.businessDate) query.businessDate = filters.businessDate
  if (filters.roomTypeId) query.roomTypeId = filters.roomTypeId
  if (filters.floor.trim()) query.floor = Number(filters.floor)
  if (filters.employeeUserId.trim()) query.employeeUserId = filters.employeeUserId.trim()
  return query
}

export type ManagementRecordReportKind = 'departmentPerformance' | 'reservationsWithoutDeposit'

export function ManagementRecordReportTab({ reportKind }: { reportKind: ManagementRecordReportKind }) {
  const dispatch = useAppDispatch()
  const departmentPerformance = useAppSelector((state) => state.reports.departmentPerformance)
  const reservationsWithoutDeposit = useAppSelector((state) => state.reports.reservationsWithoutDeposit)
  const { data: report, status, error } =
    reportKind === 'departmentPerformance' ? departmentPerformance : reservationsWithoutDeposit
  const roomTypes = useAppSelector((state) => state.roomTypes.items)
  const roomTypesLoading = useAppSelector((state) => state.roomTypes.status === 'loading')
  const [draftFilters, setDraftFilters] = useState(getInitialFilters)
  const [filters, setFilters] = useState(getInitialFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filterError, setFilterError] = useState<string | null>(null)

  const query = useMemo(() => buildQuery(filters, page, pageSize), [filters, page, pageSize])
  const title = reportKind === 'departmentPerformance'
    ? 'Department Performance'
    : 'Reservations Without Deposit'

  useEffect(() => {
    if (reportKind === 'departmentPerformance') {
      void dispatch(fetchDepartmentPerformanceReport(query))
    } else {
      void dispatch(fetchReservationsWithoutDepositReport(query))
    }
  }, [dispatch, query, reportKind])

  const applyFilters = () => {
    if (draftFilters.fromDate && draftFilters.toDate && draftFilters.fromDate > draftFilters.toDate) {
      setFilterError('From date must be on or before to date.')
      return
    }
    if (draftFilters.floor.trim() && !/^-?\d+$/.test(draftFilters.floor.trim())) {
      setFilterError('Floor must be a whole number.')
      return
    }
    setFilterError(null)
    setPage(1)
    setFilters({ ...draftFilters })
  }

  const retry = () => {
    if (reportKind === 'departmentPerformance') {
      void dispatch(fetchDepartmentPerformanceReport(query))
    } else {
      void dispatch(fetchReservationsWithoutDepositReport(query))
    }
  }

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const row of report?.rows ?? []) {
      counts.set(row.category, (counts.get(row.category) ?? 0) + 1)
    }
    return Array.from(counts, ([category, count]) => ({ category, count }))
  }, [report?.rows])
  const totalPages = Math.max(report?.totalPages ?? 1, 1)

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {reportKind === 'departmentPerformance'
              ? 'Review department activity and reported amounts for the selected period.'
              : 'Review reservations without a recorded deposit for the selected period.'}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">From date</span>
            <AppDatePicker
              value={draftFilters.fromDate}
              onChange={(fromDate) => setDraftFilters((previous) => ({ ...previous, fromDate }))}
              max={draftFilters.toDate || undefined}
              placeholder="Start date"
              allowClear
              size="sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">To date</span>
            <AppDatePicker
              value={draftFilters.toDate}
              onChange={(toDate) => setDraftFilters((previous) => ({ ...previous, toDate }))}
              min={draftFilters.fromDate || undefined}
              placeholder="End date"
              allowClear
              size="sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">Business date</span>
            <AppDatePicker
              value={draftFilters.businessDate}
              onChange={(businessDate) => setDraftFilters((previous) => ({ ...previous, businessDate }))}
              placeholder="Choose business date"
              allowClear
              size="sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">Room type</span>
            <select
              value={draftFilters.roomTypeId}
              onChange={(event) => setDraftFilters((previous) => ({ ...previous, roomTypeId: event.target.value }))}
              disabled={roomTypesLoading}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none focus:border-[#0B4EA2] disabled:opacity-50"
            >
              <option value="">All room types</option>
              {roomTypes.map((roomType) => (
                <option key={roomType.id} value={roomType.id}>{roomType.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">Floor</span>
            <input
              type="number"
              step="1"
              value={draftFilters.floor}
              onChange={(event) => setDraftFilters((previous) => ({ ...previous, floor: event.target.value }))}
              placeholder="Enter floor number"
              className="h-9 rounded-lg border border-slate-200 px-3 text-[13px] text-slate-700 outline-none focus:border-[#0B4EA2]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">Employee user ID</span>
            <input
              value={draftFilters.employeeUserId}
              onChange={(event) => setDraftFilters((previous) => ({ ...previous, employeeUserId: event.target.value }))}
              placeholder="Enter employee user ID"
              className="h-9 rounded-lg border border-slate-200 px-3 text-[13px] text-slate-700 outline-none focus:border-[#0B4EA2]"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {filterError ? <p className="text-sm text-red-700" role="alert">{filterError}</p> : <span />}
          <button
            type="button"
            onClick={applyFilters}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#0B4EA2] px-4 text-[13px] font-semibold text-white transition hover:bg-[#093c80]"
          >
            <Search className="h-3.5 w-3.5" />
            Apply filters
          </button>
        </div>
      </section>

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-600" role="alert">
          <div className="flex items-center gap-2 text-[13px]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error ?? 'Failed to load the department performance report.'}</span>
          </div>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {(status === 'idle' || status === 'loading') && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3" aria-label="Loading department performance report">
          <div className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          <div className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          <div className="h-52 animate-pulse rounded-xl bg-white shadow-sm md:col-span-3" />
        </div>
      )}

      {status === 'succeeded' && report && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                {reportKind === 'departmentPerformance' ? 'Reported amount' : 'Outstanding amount'}
              </p>
              <p className="mt-1 text-base font-semibold text-slate-800">{formatMoney(report.totalAmount, report.currency)}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Records</p>
              <p className="mt-1 text-base font-semibold text-slate-800">{report.totalCount.toLocaleString()}</p>
            </div>
          </div>

          {categoryCounts.length > 0 && (
            <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-slate-800">Records by category</h3>
                <p className="mt-1 text-[11px] text-slate-500">Counts for the currently displayed page.</p>
              </div>
              <div className="h-64 w-full" role="img" aria-label="Bar chart showing records by category on this page">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryCounts} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} width={40} />
                    <Tooltip />
                    <Bar dataKey="count" name="Records" fill="#0B4EA2" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">{report.reportTitle}</h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  {report.fromDate} – {report.toDate}
                  {report.businessDate ? ` · Business date ${report.businessDate}` : ''}
                </p>
              </div>
              <span className="text-xs text-slate-500">{report.totalCount.toLocaleString()} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-3 py-2">Date</th>
                    <th scope="col" className="px-3 py-2">Category</th>
                    <th scope="col" className="px-3 py-2">Description</th>
                    <th scope="col" className="px-3 py-2">Reference</th>
                    <th scope="col" className="px-3 py-2">Status</th>
                    <th scope="col" className="px-3 py-2 text-right">Amount</th>
                    <th scope="col" className="px-3 py-2 text-right">Secondary amount</th>
                    <th scope="col" className="px-3 py-2 text-right">Percentage</th>
                    <th scope="col" className="px-3 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report.rows.map((row) => (
                    <tr key={row.referenceId} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-3 py-2.5">{formatDate(row.date)}</td>
                      <td className="px-3 py-2.5">{row.category}</td>
                      <td className="px-3 py-2.5">{row.titleOrGuest}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{row.referenceNumber}</td>
                      <td className="px-3 py-2.5">{row.status}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">{formatMoney(row.amount, row.currency)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">{formatMoney(row.secondaryAmount, row.currency)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">{row.percentage.toLocaleString()}%</td>
                      <td className="px-3 py-2.5">{row.notes ?? '—'}</td>
                    </tr>
                  ))}
                  {report.rows.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                        No records match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
              <span>{report.rows.length.toLocaleString()} / {report.totalCount.toLocaleString()} records</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs">
                  Rows per page
                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value))
                      setPage(1)
                    }}
                    className="h-8 rounded-md border border-slate-200 bg-white px-2"
                  >
                    {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
                <span>Page {report.page} of {totalPages}</span>
                <button
                  type="button"
                  onClick={() => setPage((current) => current - 1)}
                  disabled={report.page <= 1}
                  aria-label="Previous page"
                  className="rounded-md border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={report.page >= totalPages}
                  aria-label="Next page"
                  className="rounded-md border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
