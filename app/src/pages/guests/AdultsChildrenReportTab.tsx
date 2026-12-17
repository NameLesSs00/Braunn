import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { fetchAdultsChildrenGuestReport } from '../../features/guests/guestsSlice'
import { useAppDispatch, useAppSelector } from '../../shared/apis/hooks'
import { AppDatePicker } from '../../shared/ui/AppDatePicker'

type ReportFilters = {
  fromDate: string
  toDate: string
  businessDate: string
  guestId: string
  guestName: string
  nationality: string
  roomTypeId: string
  roomNumber: string
  reservationNumber: string
  minStays: string
}

function getInitialFilters(): ReportFilters {
  const today = new Date()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const toDateInput = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

  return {
    fromDate: toDateInput(monthStart),
    toDate: toDateInput(today),
    businessDate: '',
    guestId: '',
    guestName: '',
    nationality: '',
    roomTypeId: '',
    roomNumber: '',
    reservationNumber: '',
    minStays: '',
  }
}

export function AdultsChildrenReportTab() {
  const dispatch = useAppDispatch()
  const report = useAppSelector((state) => state.guests.adultsChildrenReport.data)
  const status = useAppSelector((state) => state.guests.adultsChildrenReport.status)
  const error = useAppSelector((state) => state.guests.adultsChildrenReport.error)
  const [draftFilters, setDraftFilters] = useState(getInitialFilters)
  const [filters, setFilters] = useState(getInitialFilters)

  const loadReport = useCallback(
    () =>
      dispatch(
        fetchAdultsChildrenGuestReport({
          fromDate: filters.fromDate || undefined,
          toDate: filters.toDate || undefined,
          businessDate: filters.businessDate || undefined,
          guestId: filters.guestId || undefined,
          guestName: filters.guestName || undefined,
          nationality: filters.nationality || undefined,
          roomTypeId: filters.roomTypeId || undefined,
          roomNumber: filters.roomNumber || undefined,
          reservationNumber: filters.reservationNumber || undefined,
          minStays: filters.minStays === '' ? undefined : Number(filters.minStays),
          page: 1,
          pageSize: 1,
        }),
      ),
    [dispatch, filters],
  )

  useEffect(() => {
    void loadReport()
  }, [loadReport])

  const updateFilter = (key: keyof ReportFilters, value: string) => {
    setDraftFilters((previous) => ({ ...previous, [key]: value }))
  }

  const textFilters: Array<[string, keyof ReportFilters, string]> = [
    ['Guest ID', 'guestId', 'Filter by guest ID'],
    ['Guest name', 'guestName', 'Filter by guest name'],
    ['Nationality', 'nationality', 'Filter by nationality'],
    ['Room type ID', 'roomTypeId', 'Filter by room type ID'],
    ['Room number', 'roomNumber', 'Filter by room number'],
    ['Reservation number', 'reservationNumber', 'Filter by reservation number'],
  ]

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Adults &amp; Children</h2>
          <p className="mt-1 text-sm text-slate-500">
            Compare adult, child, and infant totals across the selected guest report filters.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AppDatePicker
            label="From"
            value={draftFilters.fromDate}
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
          {textFilters.map(([label, key, placeholder]) => (
            <label key={key} className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-slate-700">{label}</span>
              <input
                value={draftFilters[key]}
                placeholder={placeholder}
                onChange={(event) => updateFilter(key, event.target.value)}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0B4EA2]"
              />
            </label>
          ))}
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-slate-700">Minimum stays</span>
            <input
              type="number"
              min="0"
              value={draftFilters.minStays}
              placeholder="Minimum number of stays"
              onChange={(event) => updateFilter('minStays', event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0B4EA2]"
            />
          </label>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setFilters({ ...draftFilters })}
            className="rounded-lg bg-[#0B4EA2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093d81]"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          <p>{error ?? 'Failed to load the Adults & Children report.'}</p>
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
        <div className="grid gap-4 md:grid-cols-5" aria-label="Loading Adults & Children report">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
          <div className="h-56 animate-pulse rounded-xl bg-white shadow-sm md:col-span-5" />
        </div>
      )}

      {status === 'succeeded' && report && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Unique guests', value: report.summary.uniqueGuestCount },
              { label: 'Adults', value: report.summary.totalAdults },
              { label: 'Children', value: report.summary.totalChildren },
              { label: 'Infants', value: report.summary.totalInfants },
              { label: 'Reservations', value: report.summary.totalReservations },
              { label: 'Guest nights', value: report.summary.guestNights },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{metric.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-800">{metric.value.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">Guest composition</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { category: 'Adults', guests: report.summary.totalAdults },
                    { category: 'Children', guests: report.summary.totalChildren },
                    { category: 'Infants', guests: report.summary.totalInfants },
                  ]}
                  margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="guests" fill="#0B4EA2" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Record-level details are withheld until the API guide documents the complete row schema. Only report metadata and aggregate counts are retained.
          </p>
        </>
      )}
    </section>
  )
}
