import { useState } from 'react'
import {
  getPackageReport,
  type PackageReportKind,
  type PackageReportParams,
} from '../../shared/apis/Reports'

const PACKAGE_REPORT_KINDS: Array<{ id: PackageReportKind; label: string }> = [
  { id: 'active', label: 'Active Packages' },
  { id: 'changes', label: 'Package Changes' },
  { id: 'revenue', label: 'Package Revenue' },
  { id: 'utilization', label: 'Package Utilization' },
]

type PackageReportValue = Record<string, unknown> | unknown[]

function toRows(report: PackageReportValue | null): Array<Record<string, unknown>> {
  if (!report) return []
  if (Array.isArray(report)) {
    return report.filter((item): item is Record<string, unknown> =>
      !!item && typeof item === 'object',
    )
  }

  for (const key of ['items', 'rows', 'packageUsage', 'corporateUsage', 'mealPlanUsage']) {
    const value = report[key]
    if (Array.isArray(value)) {
      return value.filter((item): item is Record<string, unknown> =>
        !!item && typeof item === 'object',
      )
    }
  }
  return []
}

export function PackageReportPanel() {
  const [kind, setKind] = useState<PackageReportKind>('active')
  const [filters, setFilters] = useState<PackageReportParams>({
    fromDate: '',
    toDate: '',
    corporateAccountId: '',
  })
  const [report, setReport] = useState<PackageReportValue | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')

  async function loadReport() {
    setStatus('loading')
    setError('')
    try {
      setReport(await getPackageReport(kind, filters))
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load package report')
      setStatus('failed')
    }
  }

  const rows = toRows(report)
  const columns = rows.length
    ? Array.from(new Set(rows.flatMap((row) => Object.keys(row)).filter((key) => key !== 'id'))).slice(0, 8)
    : []
  const reportRecord = report && !Array.isArray(report)
    ? report as Record<string, unknown>
    : null

  return (
    <section className="p-5">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">Package Reports</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review active packages, change frequency, revenue, and utilization.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {PACKAGE_REPORT_KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              setKind(option.id)
              setReport(null)
              setStatus('idle')
              setError('')
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              kind === option.id
                ? 'border-[#004bb4] bg-blue-50 text-[#004bb4]'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="text-xs font-semibold text-slate-600">
          From date
          <input
            type="date"
            value={filters.fromDate ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, fromDate: event.target.value }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          To date
          <input
            type="date"
            value={filters.toDate ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, toDate: event.target.value }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Corporate account ID
          <input
            value={filters.corporateAccountId ?? ''}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                corporateAccountId: event.target.value,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => void loadReport()}
          disabled={status === 'loading'}
          className="rounded-lg bg-[#004bb4] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === 'loading' ? 'Loading...' : 'Run Report'}
        </button>
      </div>

      {status === 'failed' && (
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {status === 'succeeded' && report && (
        <div className="mt-5">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Report', reportRecord?.reportTitle ?? reportRecord?.reportType ?? kind],
              ['From', reportRecord?.from ?? filters.fromDate ?? '-'],
              ['To', reportRecord?.to ?? filters.toDate ?? '-'],
              ['Total', reportRecord?.totalRevenue ?? reportRecord?.totalReservations ?? '-'],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-slate-100 p-3">
                <p className="text-[10px] font-medium uppercase text-slate-500">{String(label)}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{String(value)}</p>
              </div>
            ))}
          </div>

          {rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    {columns.map((column) => (
                      <th key={column} className="px-3 py-3">{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? row.packageId ?? index)}>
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
        </div>
      )}
    </section>
  )
}
