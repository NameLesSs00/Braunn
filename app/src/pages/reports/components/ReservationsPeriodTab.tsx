import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import type { ReservationsPeriodReport } from '../../../models/Report'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface ReservationsPeriodTabProps {
  data?: ReservationsPeriodReport
  status: AsyncStatus
  error?: string
  page: number
  onPageChange: Dispatch<SetStateAction<number>>
  onRetry: () => void
}

function formatAmount(value: number, currency: string) {
  return `${currency} ${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-slate-800">{value}</div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading reservations">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-[76px] animate-pulse rounded-xl bg-slate-100" />
      ))}
      <div className="h-64 animate-pulse rounded-xl bg-slate-100 sm:col-span-2 lg:col-span-4" />
    </div>
  )
}

export function ReservationsPeriodTab({
  data,
  status,
  error,
  page,
  onPageChange,
  onRetry,
}: ReservationsPeriodTabProps) {
  if (status === 'idle' || status === 'loading') return <LoadingState />

  if (status === 'failed') {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-5 text-red-700 sm:flex-row sm:items-center"
      >
        <AlertCircle className="h-5 w-5 shrink-0" />
        <div className="flex-1 text-sm">{error ?? 'Failed to load reservations report.'}</div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-red-100"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        No reservations report data was returned.
        <button
          type="button"
          onClick={onRetry}
          className="ml-3 font-semibold underline underline-offset-2"
        >
          Retry
        </button>
      </div>
    )
  }

  const currency = data.summary.currency || data.currency
  const totalPages = Math.max(1, data.totalPages)

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label="Reservations period report">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total reservations" value={data.summary.totalReservations.toLocaleString()} />
        <SummaryCard label="Rooms" value={data.summary.totalRooms.toLocaleString()} />
        <SummaryCard label="Nights" value={data.summary.totalNights.toLocaleString()} />
        <SummaryCard
          label="Outstanding balance"
          value={formatAmount(data.summary.totalOutstandingBalance, currency)}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Reservation</th>
                <th scope="col" className="px-4 py-3">Guest</th>
                <th scope="col" className="px-4 py-3">Room</th>
                <th scope="col" className="px-4 py-3">Arrival</th>
                <th scope="col" className="px-4 py-3">Departure</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Amount</th>
                <th scope="col" className="px-4 py-3 text-right">Paid</th>
                <th scope="col" className="px-4 py-3 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {data.items.map((reservation) => (
                <tr key={reservation.reservationId} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-800">
                    {reservation.reservationNumber}
                  </td>
                  <td className="px-4 py-3">{reservation.guestName || '—'}</td>
                  <td className="px-4 py-3">
                    {reservation.roomNumber || reservation.roomType || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(reservation.checkInDate)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(reservation.checkOutDate)}</td>
                  <td className="px-4 py-3">{reservation.reservationStatus || '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(reservation.totalReservationAmount, reservation.currency || currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(reservation.totalPaid, reservation.currency || currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {formatAmount(reservation.outstandingBalance, reservation.currency || currency)}
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                    No reservations found for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>{data.items.length.toLocaleString()} / {data.totalCount.toLocaleString()} Records</span>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onPageChange(page - 1)}
                disabled={status === 'loading' || page <= 1}
                aria-label="Previous page"
                className="rounded-lg border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onPageChange(page + 1)}
                disabled={status === 'loading' || page >= totalPages}
                aria-label="Next page"
                className="rounded-lg border border-slate-200 p-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
