import { useState } from 'react'
import type { DepartmentPerformanceReportParams } from '../../../models/Report'
import {
  exportHotelDailySummaryExcel,
  exportHotelDailySummaryPdf,
  getHotelDailySummaryReport,
} from '../../../shared/apis/Reports'

type Filters = {
  fromDate: string
  toDate: string
  businessDate: string
  roomTypeId: string
  floor: string
  employeeUserId: string
  page: number
  pageSize: number
}

type Report = Record<string, unknown>

function getLocalDateValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getInitialFilters(): Filters {
  const today = new Date()
  return {
    fromDate: getLocalDateValue(new Date(today.getFullYear(), today.getMonth(), 1)),
    toDate: getLocalDateValue(today),
    businessDate: '',
    roomTypeId: '',
    floor: '',
    employeeUserId: '',
    page: 1,
    pageSize: 25,
  }
}

function buildParams(filters: Filters): DepartmentPerformanceReportParams {
  const params: DepartmentPerformanceReportParams = {
    page: filters.page,
    pageSize: filters.pageSize,
  }
  if (filters.fromDate) params.fromDate = filters.fromDate
  if (filters.toDate) params.toDate = filters.toDate
  if (filters.businessDate) params.businessDate = filters.businessDate
  if (filters.roomTypeId.trim()) params.roomTypeId = filters.roomTypeId.trim()
  if (filters.floor.trim()) params.floor = Number(filters.floor)
  if (filters.employeeUserId.trim()) params.employeeUserId = filters.employeeUserId.trim()
  return params
}

function getRecordRows(value: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Record<string, unknown> =>
    !!item && typeof item === 'object' && !Array.isArray(item),
  )
}

function getScalarEntries(value: unknown): Array<[string, string]> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return []
  return Object.entries(value)
    .filter(([, entry]) =>
      entry === null ||
      ['string', 'number', 'boolean'].includes(typeof entry),
    )
    .slice(0, 6)
    .map(([key, entry]) => [key, entry == null ? '-' : String(entry)])
}

function getFilterError(filters: Filters) {
  if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
    return 'From date must be on or before to date.'
  }
  if (filters.floor.trim() && !/^-?\d+$/.test(filters.floor.trim())) {
    return 'Floor must be a whole number.'
  }
  return null
}

function formatValue(value: unknown) {
  if (value == null) return '-'
  return typeof value === 'object' ? '—' : String(value)
}

export function HotelDailySummaryReportTab() {
  const [filters, setFilters] = useState<Filters>(getInitialFilters)
  const [report, setReport] = useState<Report | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null)

  async function loadReport(page = filters.page) {
    const validationError = getFilterError(filters)
    if (validationError) {
      setError(validationError)
      setStatus('failed')
      return
    }

    const params = buildParams({ ...filters, page })
    setStatus('loading')
    setError('')
    try {
      setReport(await getHotelDailySummaryReport(params))
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load hotel daily summary')
      setStatus('failed')
    }
  }

  async function downloadReport(format: 'excel' | 'pdf') {
    const validationError = getFilterError(filters)
    if (validationError) {
      setError(validationError)
      return
    }
    const params = buildParams(filters)
    setExporting(format)
    setError('')
    try {
      const result = format === 'excel'
        ? await exportHotelDailySummaryExcel(params)
        : await exportHotelDailySummaryPdf(params)
      const url = URL.createObjectURL(result.blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = result.filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export hotel daily summary')
    } finally {
      setExporting(null)
    }
  }

  const rows = getRecordRows(report?.rows)
  const columns = Array.from(
    new Set(rows.flatMap((row) => Object.keys(row)).filter((key) => key !== 'id')),
  ).slice(0, 8)
  const currentPage = typeof report?.page === 'number' && report.page > 0
    ? report.page
    : filters.page
  const reportedTotalPages = typeof report?.totalPages === 'number' &&
      Number.isFinite(report.totalPages) && report.totalPages >= 0
    ? Math.max(1, Math.ceil(report.totalPages))
    : undefined
  const totalCount = typeof report?.totalCount === 'number' &&
      Number.isFinite(report.totalCount) && report.totalCount >= 0
    ? report.totalCount
    : undefined
  const totalPages = reportedTotalPages ??
    (totalCount !== undefined
      ? Math.max(1, Math.ceil(totalCount / filters.pageSize))
      : undefined)
  const summaryEntries = getScalarEntries(report?.kpiSummary)

  return (
    <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Hotel Daily Summary</h2>
          <p className="mt-1 text-xs text-slate-500">
            Review daily hotel performance, activity, and reported amounts.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void downloadReport('excel')}
            disabled={exporting !== null}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
          >
            {exporting === 'excel' ? 'Exporting...' : 'Excel'}
          </button>
          <button
            type="button"
            onClick={() => void downloadReport('pdf')}
            disabled={exporting !== null}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
          >
            {exporting === 'pdf' ? 'Exporting...' : 'PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-xs font-semibold text-slate-600">
          From date
          <input
            type="date"
            value={filters.fromDate}
            max={filters.toDate || undefined}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                fromDate: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          To date
          <input
            type="date"
            value={filters.toDate}
            min={filters.fromDate || undefined}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                toDate: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Business date
          <input
            type="date"
            value={filters.businessDate}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                businessDate: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Room type ID
          <input
            value={filters.roomTypeId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                roomTypeId: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Floor
          <input
            inputMode="numeric"
            value={filters.floor}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                floor: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Employee user ID
          <input
            value={filters.employeeUserId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                employeeUserId: event.target.value,
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Page size
          <select
            value={filters.pageSize}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                pageSize: Number(event.target.value),
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          >
            {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => void loadReport()}
          disabled={status === 'loading'}
          className="rounded-lg bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === 'loading' ? 'Loading...' : 'Run Report'}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {status === 'succeeded' && report && (
        <div className="mt-5">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Report', report.reportTitle ?? report.reportType ?? 'Hotel Daily Summary'],
              ['From', report.fromDate ?? filters.fromDate ?? '-'],
              ['To', report.toDate ?? filters.toDate ?? '-'],
              ['Total Amount', report.totalAmount ?? '-'],
              ...summaryEntries,
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-slate-100 p-3">
                <p className="text-[10px] font-medium uppercase text-slate-500">{String(label)}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{formatValue(value)}</p>
              </div>
            ))}
          </div>

          {rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>{columns.map((column) => <th key={column} className="px-3 py-3">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? row.referenceId ?? index)}>
                      {columns.map((column) => (
                        <td key={column} className="px-3 py-3">
                          {row[column] == null
                            ? '-'
                            : typeof row[column] === 'object'
                              ? '—'
                              : String(row[column])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-100 py-10 text-center text-sm text-slate-500">
              No detail rows were returned.
            </div>
          )}

          {((totalPages !== undefined && totalPages > 1) || currentPage > 1) && (
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const page = currentPage - 1
                  setFilters((current) => ({ ...current, page }))
                  void loadReport(page)
                }}
                disabled={currentPage <= 1}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {currentPage}{totalPages !== undefined ? ` of ${totalPages}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  const page = currentPage + 1
                  setFilters((current) => ({ ...current, page }))
                  void loadReport(page)
                }}
                disabled={
                  totalPages === undefined ||
                  currentPage >= totalPages
                }
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
