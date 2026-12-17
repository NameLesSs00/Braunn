import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Search } from 'lucide-react'
import { fetchDailyRevenueReport } from '../../../features/reports/reportsSlice'
import type { DailyRevenueReportParams } from '../../../models/Report'
import { useAppDispatch, useAppSelector } from '../../../shared/apis/hooks'
import { AppDatePicker } from '../../../shared/ui/AppDatePicker'
import { ReportExportActions } from './ReportExportActions'

type DailyRevenueFilters = Required<Pick<DailyRevenueReportParams, 'fromDate' | 'toDate'>> &
  Pick<
    DailyRevenueReportParams,
    'departmentType' | 'roomTypeId' | 'paymentMethod' | 'corporateAccountId' | 'reservationNumber'
  >

function getLocalDateValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDefaultFilters(): DailyRevenueFilters {
  const today = new Date()
  return {
    fromDate: getLocalDateValue(new Date(today.getFullYear(), today.getMonth(), 1)),
    toDate: getLocalDateValue(today),
    departmentType: '',
    roomTypeId: '',
    paymentMethod: '',
    corporateAccountId: '',
    reservationNumber: '',
  }
}

export function DailyRevenueTab() {
  const dispatch = useAppDispatch()
  const report = useAppSelector((state) => state.reports.dailyRevenue.data)
  const status = useAppSelector((state) => state.reports.dailyRevenue.status)
  const error = useAppSelector((state) => state.reports.dailyRevenue.error)
  const roomTypes = useAppSelector((state) => state.roomTypes.items)
  const roomTypesLoading = useAppSelector((state) => state.roomTypes.status === 'loading')
  const [draftFilters, setDraftFilters] = useState(getDefaultFilters)
  const [filters, setFilters] = useState(getDefaultFilters)
  const [page, setPage] = useState(1)
  const pageSize = 10

  const loadReport = useCallback(
    () => dispatch(fetchDailyRevenueReport({
      fromDate: filters.fromDate,
      toDate: filters.toDate,
      departmentType: filters.departmentType || undefined,
      roomTypeId: filters.roomTypeId || undefined,
      paymentMethod: filters.paymentMethod || undefined,
      corporateAccountId: filters.corporateAccountId || undefined,
      reservationNumber: filters.reservationNumber || undefined,
      page,
      pageSize,
    })),
    [dispatch, filters, page]
  )

  useEffect(() => {
    void loadReport()
  }, [loadReport])

  const currency = report?.currency ?? report?.summary.currency ?? ''
  const formatMoney = (value: number) =>
    `${currency} ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`.trim()

  const applyFilters = () => {
    setFilters({ ...draftFilters })
    setPage(1)
  }

  const summaryMetrics = report
    ? [
        { label: 'Net revenue', value: report.summary.totalNetRevenue },
        { label: 'Tax', value: report.summary.totalTax },
        { label: 'Gross revenue', value: report.summary.totalGrossRevenue },
        { label: 'Collected payments', value: report.summary.totalCollectedPayments },
        { label: 'Deposits received', value: report.summary.totalDepositsReceived },
        { label: 'Unapplied deposits', value: report.summary.totalUnappliedDeposits },
        { label: 'Refunds', value: report.summary.totalRefunds },
        { label: 'Discounts', value: report.summary.totalDiscounts },
        { label: 'Outstanding balance', value: report.summary.totalOutstandingBalance },
      ]
    : []

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-800">Daily Revenue, Tax &amp; Payments</h2>
          <p className="mt-1 text-xs text-slate-500">
            Review revenue periods and payment totals using the filters supported by this report.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">From date</span>
            <AppDatePicker
              value={draftFilters.fromDate}
              onChange={(fromDate) => setDraftFilters((previous) => ({ ...previous, fromDate }))}
              max={draftFilters.toDate || undefined}
              allowClear={false}
              size="sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">To date</span>
            <AppDatePicker
              value={draftFilters.toDate}
              onChange={(toDate) => setDraftFilters((previous) => ({ ...previous, toDate }))}
              min={draftFilters.fromDate || undefined}
              allowClear={false}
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
          {([
            ['Department type', 'departmentType'],
            ['Payment method', 'paymentMethod'],
            ['Corporate account ID', 'corporateAccountId'],
            ['Reservation number', 'reservationNumber'],
          ] as const).map(([label, key]) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-500">{label}</span>
              <input
                value={draftFilters[key] ?? ''}
                onChange={(event) => setDraftFilters((previous) => ({ ...previous, [key]: event.target.value }))}
                className="h-9 rounded-lg border border-slate-200 px-3 text-[13px] text-slate-700 outline-none focus:border-[#0B4EA2]"
              />
            </label>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={applyFilters}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#0B4EA2] px-4 text-[13px] font-semibold text-white transition hover:bg-[#093c80]"
          >
            <Search className="h-3.5 w-3.5" />
            Apply Filters
          </button>
        </div>
      </section>

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-600">
          <div className="flex items-center gap-2 text-[13px]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error ?? 'Failed to load the daily revenue report.'}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadReport()}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {(status === 'idle' || status === 'loading') && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5" aria-label="Loading daily revenue report">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
          <div className="h-52 animate-pulse rounded-xl bg-white shadow-sm md:col-span-3 xl:col-span-5" />
        </div>
      )}

      {status === 'succeeded' && report && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {summaryMetrics.map((metric) => (
              <div key={metric.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{metric.label}</p>
                <p className="mt-1 text-base font-semibold text-slate-800">{formatMoney(metric.value)}</p>
              </div>
            ))}
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Transactions</p>
              <p className="mt-1 text-base font-semibold text-slate-800">{report.summary.transactionCount.toLocaleString()}</p>
            </div>
          </div>

          <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Revenue by period</h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  {report.fromDate} – {report.toDate}
                </p>
              </div>
              <span className="text-xs text-slate-500">{report.totalCount.toLocaleString()} periods</span>
            </div>
            {report.periodRows.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
                No revenue activity matches the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500">
                      {['Period', 'Transactions', 'Room net', 'Restaurant net', 'Room service net', 'Other services net', 'Net revenue', 'Tax', 'Gross revenue'].map((label) => (
                        <th key={label} className="px-3 py-2 font-medium whitespace-nowrap">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.periodRows.map((row) => (
                      <tr key={row.periodKey} className="border-b border-slate-50 text-slate-700 last:border-0">
                        <td className="whitespace-nowrap px-3 py-2.5 font-medium">{row.periodLabel}</td>
                        <td className="px-3 py-2.5">{row.transactionCount.toLocaleString()}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.roomRevenueNet)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.restaurantRevenueNet)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.roomServiceRevenueNet)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.otherServicesRevenueNet)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-medium">{formatMoney(row.totalNetRevenue)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.totalTax)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-semibold">{formatMoney(row.totalGrossRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {report.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">Page {report.page} of {report.totalPages}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= report.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      <ReportExportActions />
    </div>
  )
}
