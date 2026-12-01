import { useMemo, useState, useEffect } from 'react'
import { Printer, X, ChevronDown, Search, Loader2 } from 'lucide-react'
import { AppDatePicker } from '../../../../shared/ui/AppDatePicker'
import { getUnifiedLocalReservations } from '../../../../shared/apis/LocalReservations'
import type { LocalReservation } from '../../../../models/LocalReservation'

type SourceTab = 'All' | 'Direct' | 'Phone' | 'Website' | 'Walk-in' | 'OTA' | 'Corporate'

type ReservationRow = {
  id: string
  guestName: string
  roomType: string
  checkIn: string
  checkOut: string
  nights: number
  rate: number
  total: number
  currency: string
  source: string
  status: string
}

const tabs: SourceTab[] = ['All', 'Direct', 'Phone', 'Website', 'Walk-in', 'OTA', 'Corporate']

function formatDateShort(iso?: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10)
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

function calcNights(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1
  const start = new Date(checkIn).getTime()
  const end = new Date(checkOut).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)))
}

function mapReservationToRow(r: LocalReservation): ReservationRow {
  const nights = calcNights(r.checkInDate, r.checkOutDate)
  const total = r.finance?.grandTotal ?? 0
  const rate = nights > 0 ? total / nights : total
  return {
    id: r.id,
    guestName: r.guest?.fullName || `${r.guest?.firstName ?? ''} ${r.guest?.lastName ?? ''}`.trim() || 'Guest',
    roomType: r.roomTypeName || '—',
    checkIn: r.checkInDate ?? '',
    checkOut: r.checkOutDate ?? '',
    nights,
    rate,
    total,
    currency: r.finance?.currency || 'USD',
    source: r.channelSource || 'Direct',
    status: r.status || 'Confirmed',
  }
}

function formatMoney(n: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(n)
}

export function RevenueSourceDetailsPopup({
  isOpen,
  onClose,
  title = 'Revenue Source Details',
  subtitle = 'Reservations by Booking Source',
  initialTab = 'All',
  allowedTabs,
  initialDateFrom = '',
  initialDateTo = '',
}: {
  isOpen: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  initialTab?: SourceTab
  allowedTabs?: SourceTab[]
  initialDateFrom?: string
  initialDateTo?: string
}) {
  const [activeTab, setActiveTab] = useState<SourceTab>(initialTab)
  const [search, setSearch] = useState('')
  const [roomType, setRoomType] = useState('All Types')
  const [status, setStatus] = useState('All status')
  const [dateFrom, setDateFrom] = useState(initialDateFrom)
  const [dateTo, setDateTo] = useState(initialDateTo)
  const [rows, setRows] = useState<ReservationRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab)
      setDateFrom(initialDateFrom)
      setDateTo(initialDateTo)
    }
  }, [isOpen, initialTab, initialDateFrom, initialDateTo])

  useEffect(() => {
    if (!isOpen) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    getUnifiedLocalReservations(
      {
        fromDate: dateFrom || undefined,
        toDate: dateTo || undefined,
        pageNumber: 1,
        pageSize: 100,
      },
      controller.signal
    )
      .then((res) => {
        setRows((res.items ?? []).map(mapReservationToRow))
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Failed to load reservations')
        setRows([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [isOpen, dateFrom, dateTo])

  const visibleTabs = useMemo(() => {
    if (!allowedTabs) return tabs
    return tabs.filter((t) => allowedTabs.includes(t))
  }, [allowedTabs])

  const filteredRows = useMemo(() => {
    let list = rows
    if (activeTab !== 'All') {
      const target = activeTab.toLowerCase()
      list = list.filter((r) => r.source.toLowerCase().includes(target))
    }

    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((r) => r.guestName.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
    }

    if (roomType !== 'All Types') list = list.filter((r) => r.roomType === roomType)
    if (status !== 'All status') {
      list = list.filter((r) => r.status.toLowerCase() === status.toLowerCase())
    }

    return list
  }, [rows, activeTab, roomType, search, status])

  const totals = useMemo(() => {
    const totalRevenue = filteredRows.reduce((sum, r) => sum + r.total, 0)
    const nights = filteredRows.reduce((sum, r) => sum + r.nights, 0)
    const reservations = filteredRows.length
    const avgRate = nights > 0 ? Math.round(totalRevenue / nights) : 0
    const currency = filteredRows[0]?.currency || 'USD'
    return { totalRevenue, nights, reservations, avgRate, currency }
  }, [filteredRows])

  const allRoomTypes = useMemo(() => {
    const set = new Set(rows.map((r) => r.roomType).filter((t) => t && t !== '—'))
    return ['All Types', ...Array.from(set)]
  }, [rows])

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Header */}
          <div className="bg-[#004bb4] px-6 py-4 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold">{title}</h2>
                <div className="mt-0.5 text-xs text-blue-100">{subtitle}</div>
              </div>
              <button
                type="button"
                className="rounded-lg p-2 text-white/90 hover:bg-white/10"
                onClick={onClose}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="max-h-[calc(100vh-140px)] overflow-y-auto px-6 pb-6">
            {/* Summary cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="text-[11px] font-medium text-slate-500">Total Reservations</div>
                <div className="mt-1 text-xl font-bold text-slate-900">{totals.reservations}</div>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div className="text-[11px] font-medium text-slate-500">Total Revenue</div>
                <div className="mt-1 text-xl font-bold text-slate-900">{formatMoney(totals.totalRevenue, totals.currency)}</div>
              </div>
              <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-4">
                <div className="text-[11px] font-medium text-slate-500">Average Rate</div>
                <div className="mt-1 text-xl font-bold text-slate-900">{formatMoney(totals.avgRate, totals.currency)}</div>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
                <div className="text-[11px] font-medium text-slate-500">Total Nights</div>
                <div className="mt-1 text-xl font-bold text-slate-900">{totals.nights}</div>
              </div>
            </div>

            {/* Tabs + print */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-6">
                {visibleTabs.map((t) => {
                  const active = t === activeTab
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setActiveTab(t)}
                      className={[
                        'text-sm font-medium transition-colors',
                        active ? 'text-[#004bb4] underline underline-offset-[10px] decoration-2' : 'text-slate-500 hover:text-slate-700',
                      ].join(' ')}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#004bb4] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Printer className="h-4 w-4" />
                Print Report
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex w-full max-w-[200px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <AppDatePicker
                value={dateFrom}
                onChange={(val) => setDateFrom(val)}
                label="From"
                allowClear
                size="sm"
              />

              <AppDatePicker
                value={dateTo}
                onChange={(val) => setDateTo(val)}
                label="To"
                allowClear
                size="sm"
              />

              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                <span className="text-slate-500 font-medium">Room Type</span>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="bg-transparent text-sm outline-none text-slate-600"
                >
                  {allRoomTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </label>

              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                <span className="text-slate-500 font-medium">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-transparent text-sm outline-none text-slate-600"
                >
                  {['All status', 'Confirmed', 'Pending', 'Cancelled', 'CheckedIn', 'CheckedOut'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </label>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                {error}
              </div>
            )}

            {/* Info row */}
            <div className="mt-4 flex items-center justify-between gap-4 text-xs text-slate-500">
              <div>Showing {filteredRows.length} reservations</div>
              <div className="font-semibold text-slate-700">Total Revenue: {formatMoney(totals.totalRevenue, totals.currency)}</div>
            </div>

            {/* Table */}
            <div className="mt-4 rounded-xl border border-slate-100 overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 z-20 bg-slate-50 text-xs font-semibold text-slate-600 shadow-[0_1px_0_0_rgba(0,0,0,0.05)]">
                  <tr>
                    <th className="bg-slate-50 px-4 py-3">Reservation ID</th>
                    <th className="bg-slate-50 px-4 py-3">Guest Name</th>
                    <th className="bg-slate-50 px-4 py-3">Room Type</th>
                    <th className="bg-slate-50 px-4 py-3">Check-in</th>
                    <th className="bg-slate-50 px-4 py-3">Check-out</th>
                    <th className="bg-slate-50 px-4 py-3">Nights</th>
                    <th className="bg-slate-50 px-4 py-3">Rate</th>
                    <th className="bg-slate-50 px-4 py-3">Total</th>
                    <th className="bg-slate-50 px-4 py-3">Source</th>
                    <th className="bg-slate-50 px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="px-6 py-14 text-center text-sm text-slate-500">
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-[#004bb4]" />
                          Loading reservations...
                        </span>
                      </td>
                    </tr>
                  ) : filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-6 py-14 text-center text-sm text-slate-500">
                        No reservations found matching your filters
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3 font-mono text-xs text-[#004bb4]">
                          {r.id.slice(0, 8)}...
                        </td>
                        <td className="px-4 py-3 text-slate-700">{r.guestName}</td>
                        <td className="px-4 py-3 text-slate-700">{r.roomType}</td>
                        <td className="px-4 py-3 text-slate-600">{formatDateShort(r.checkIn)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatDateShort(r.checkOut)}</td>
                        <td className="px-4 py-3 text-slate-700">{r.nights}</td>
                        <td className="px-4 py-3 text-slate-700">{formatMoney(r.rate, r.currency)}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{formatMoney(r.total, r.currency)}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            {r.source}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={[
                              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
                              r.status.toLowerCase().includes('confirm') || r.status.toLowerCase().includes('checked')
                                ? 'bg-emerald-50 text-emerald-700'
                                : r.status.toLowerCase().includes('cancel')
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-800',
                            ].join(' ')}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
