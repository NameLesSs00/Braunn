import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { fetchHousekeepingRoomStatusReport } from '../../../features/housekeeping/housekeepingSlice'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { AppDatePicker } from '../../../shared/ui/AppDatePicker'

type ReportFilters = {
  fromDate: string
  toDate: string
  businessDate: string
  roomTypeId: string
  floor: string
  employeeUserId: string
}

function getLocalDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getInitialFilters(): ReportFilters {
  const today = new Date()
  return {
    fromDate: getLocalDateInputValue(new Date(today.getFullYear(), today.getMonth(), 1)),
    toDate: getLocalDateInputValue(today),
    businessDate: '',
    roomTypeId: '',
    floor: '',
    employeeUserId: '',
  }
}

export function HousekeepingReportsPage() {
  const dispatch = useAppDispatch()
  const report = useAppSelector((state) => state.housekeeping.roomStatusReport.data)
  const status = useAppSelector((state) => state.housekeeping.roomStatusReport.status)
  const error = useAppSelector((state) => state.housekeeping.roomStatusReport.error)
  const [draftFilters, setDraftFilters] = useState(getInitialFilters)
  const [filters, setFilters] = useState(getInitialFilters)
  const [page, setPage] = useState(1)
  const pageSize = 10

  const loadReport = useCallback(
    () =>
      dispatch(
        fetchHousekeepingRoomStatusReport({
          fromDate: filters.fromDate || undefined,
          toDate: filters.toDate || undefined,
          businessDate: filters.businessDate || undefined,
          roomTypeId: filters.roomTypeId || undefined,
          floor: filters.floor === '' ? undefined : Number(filters.floor),
          employeeUserId: filters.employeeUserId || undefined,
          page,
          pageSize,
        }),
      ),
    [dispatch, filters, page],
  )

  useEffect(() => {
    void loadReport()
  }, [loadReport])

  const updateFilter = (key: keyof ReportFilters, value: string) => {
    setDraftFilters((previous) => ({ ...previous, [key]: value }))
  }

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFilters({ ...draftFilters })
    setPage(1)
  }

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Housekeeping Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review room cleanliness, out-of-order rooms, and reported discrepancies.
        </p>
      </header>

      <form onSubmit={applyFilters} className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Room Status</h2>
          <p className="mt-1 text-sm text-slate-500">
            Filter the report by inspection period, room, floor, or assigned employee.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AppDatePicker
            label="From"
            value={draftFilters.fromDate}
            max={draftFilters.toDate || undefined}
            onChange={(fromDate) =>
              setDraftFilters((previous) => ({
                ...previous,
                fromDate,
                toDate: previous.toDate && fromDate > previous.toDate ? fromDate : previous.toDate,
              }))
            }
            allowClear
          />
          <AppDatePicker
            label="To"
            value={draftFilters.toDate}
            min={draftFilters.fromDate || undefined}
            onChange={(toDate) =>
              setDraftFilters((previous) => ({
                ...previous,
                toDate,
                fromDate: previous.fromDate && toDate < previous.fromDate ? toDate : previous.fromDate,
              }))
            }
            allowClear
          />
          <AppDatePicker
            label="Business date"
            value={draftFilters.businessDate}
            onChange={(businessDate) => updateFilter('businessDate', businessDate)}
            allowClear
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-slate-700">Room type ID</span>
            <input
              value={draftFilters.roomTypeId}
              placeholder="Filter by room type ID"
              onChange={(event) => updateFilter('roomTypeId', event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0B4EA2]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-slate-700">Floor</span>
            <input
              type="number"
              step="1"
              value={draftFilters.floor}
              placeholder="Filter by floor"
              onChange={(event) => updateFilter('floor', event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0B4EA2]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-slate-700">Employee user ID</span>
            <input
              value={draftFilters.employeeUserId}
              placeholder="Filter by employee user ID"
              onChange={(event) => updateFilter('employeeUserId', event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0B4EA2]"
            />
          </label>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-[#0B4EA2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093d81]"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          <p>{error ?? 'Failed to load the Housekeeping room status report.'}</p>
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
        <div className="grid gap-4 md:grid-cols-5" aria-label="Loading Housekeeping report">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
          <div className="h-64 animate-pulse rounded-xl bg-white shadow-sm md:col-span-5" />
        </div>
      )}

      {status === 'succeeded' && report && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {[
              { label: 'Total rooms', value: report.totalRooms },
              { label: 'Clean', value: report.cleanRoomsCount },
              { label: 'Dirty', value: report.dirtyRoomsCount },
              { label: 'Out of order', value: report.outOfOrderRoomsCount },
              { label: 'Discrepancies', value: report.discrepanciesCount },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{metric.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-800">{metric.value.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">Room status overview</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Business date: {report.businessDate || 'Not specified'}
                </p>
              </div>
              <p className="text-xs text-slate-500">
                Inspected status: {report.inspectedStatusSupported ? 'Supported' : 'Not supported'}
              </p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { status: 'Clean', rooms: report.cleanRoomsCount },
                    { status: 'Dirty', rooms: report.dirtyRoomsCount },
                    { status: 'Out of order', rooms: report.outOfOrderRoomsCount },
                    { status: 'Discrepancies', rooms: report.discrepanciesCount },
                  ]}
                  margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="status" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="rooms" fill="#0B4EA2" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-slate-800">Rooms</h2>
            {report.rooms.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No rooms match the selected filters.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500">
                      {['Room', 'Floor', 'Room type', 'Room status', 'Housekeeping status', 'Discrepancy'].map((label) => (
                        <th key={label} className="px-3 py-2 font-medium">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.rooms.map((room) => (
                      <tr key={room.roomId} className="border-b border-slate-50 text-slate-700 last:border-0">
                        <td className="px-3 py-2.5 font-medium">{room.roomNumber}</td>
                        <td className="px-3 py-2.5">{room.floor}</td>
                        <td className="px-3 py-2.5">{room.roomType}</td>
                        <td className="px-3 py-2.5">{room.roomStatus}</td>
                        <td className="px-3 py-2.5">{room.housekeepingStatus}</td>
                        <td className="px-3 py-2.5">{room.discrepancyNote || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {report.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  Page {report.page} of {report.totalPages} · {report.totalCount.toLocaleString()} rooms
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={report.page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={report.page >= report.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
