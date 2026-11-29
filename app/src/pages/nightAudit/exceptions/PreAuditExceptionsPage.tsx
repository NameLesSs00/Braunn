import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ExternalLink, Search } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { fetchPreAuditExceptionsThunk } from '../../../features/nightAudit/nightAuditSlice'
import { routes } from '../../../shared/lib/routes'
import { formatDateOnly, formatMoney } from '../utils/nightAuditFormatters'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'

type ExceptionTab = 'dueOut' | 'arrivals' | 'balances' | 'unassigned'

export function PreAuditExceptionsPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const { dueOut, arrivals, inHouse, unassignedArrivals, exceptionsStatus, currentAudit } =
    useAppSelector((state) => state.nightAudit)
  const businessDate = useAppSelector((state) => state.shift.businessDate)

  const initialTab = (searchParams.get('tab') as ExceptionTab) || 'balances'
  const [activeTab, setActiveTab] = useState<ExceptionTab>(initialTab)
  const [selectedDate, setSelectedDate] = useState(
    businessDate ?? currentAudit?.currentBusinessDate ?? ''
  )
  const [search, setSearch] = useState('')

  useEffect(() => {
    const t = searchParams.get('tab') as ExceptionTab | null
    if (t && ['dueOut', 'arrivals', 'balances', 'unassigned'].includes(t)) {
      setActiveTab(t)
    }
  }, [searchParams])

  useEffect(() => {
    const targetDate = selectedDate || businessDate || currentAudit?.currentBusinessDate || undefined
    if (!selectedDate && targetDate) setSelectedDate(targetDate)
    void dispatch(fetchPreAuditExceptionsThunk(targetDate))
  }, [dispatch, businessDate, currentAudit?.currentBusinessDate, selectedDate])

  const inHouseWithBalance = inHouse.filter((s) => (s.balance ?? 0) > 0.005)

  const rowsByTab = {
    dueOut,
    arrivals,
    balances: inHouseWithBalance,
    unassigned: unassignedArrivals,
  }

  const currentRows = rowsByTab[activeTab].filter((item) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      (item.guestName ?? '').toLowerCase().includes(q) ||
      (item.reservationNumber ?? '').toLowerCase().includes(q) ||
      (item.roomNumber ?? '').toLowerCase().includes(q) ||
      (item.roomTypeName ?? '').toLowerCase().includes(q)
    )
  })

  const tabs: { id: ExceptionTab; label: string; count: number }[] = [
    { id: 'balances', label: 'In-House Balances', count: inHouseWithBalance.length },
    { id: 'dueOut', label: 'Due-Out Not Checked Out', count: dueOut.length },
    { id: 'arrivals', label: 'Pending Arrivals', count: arrivals.length },
    { id: 'unassigned', label: 'Unassigned Arrivals', count: unassignedArrivals.length },
  ]

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Pre-Audit Front Office Exceptions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Inspect overdue departures, unsettled in-house balances, pending arrivals, and unassigned rooms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NightAuditDatePicker
            label="Business Date"
            value={selectedDate}
            onChange={setSelectedDate}
            businessDate={businessDate ?? currentAudit?.currentBusinessDate}
          />
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  setSearchParams({ tab: tab.id })
                }}
                className={[
                  'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  activeTab === tab.id
                    ? 'bg-[#0B4EA2] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                ].join(' ')}
              >
                <span>{tab.label}</span>
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-white text-slate-700',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest, room, ref..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Reservation</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Room / Type</th>
                <th className="px-4 py-3">Stay Dates</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Balance</th>
                <th className="px-6 py-3 text-right">Resolve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    {exceptionsStatus === 'loading'
                      ? 'Loading front office exceptions...'
                      : 'No exceptions found in this category for the selected business date.'}
                  </td>
                </tr>
              ) : (
                currentRows.map((row) => (
                  <tr key={row.reservationRoomId} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {row.reservationNumber ||
                          row.groupName ||
                          row.corporateAccountName ||
                          `${row.sourceType} Stay`}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {row.reservationNumber
                          ? `${row.sourceType} • ${row.paymentStatus}`
                          : `${row.reservationType || 'Normal'} • ${row.paymentStatus}`}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {row.guestName || 'Guest'}
                        {row.isVip && (
                          <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            VIP
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {row.guestPhone || row.guestEmail || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-800">
                        {row.roomNumber ? `Room ${row.roomNumber}` : 'Unassigned'}
                      </div>
                      <div className="text-[11px] text-slate-400">{row.roomTypeName || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateOnly(row.checkInDate)} → {formatDateOnly(row.checkOutDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {row.reservationRoomStatus || row.reservationStatus}
                      </span>
                    </td>
                    <td
                      className={[
                        'px-4 py-3.5 text-right font-bold',
                        (row.balance ?? 0) > 0.005 ? 'text-amber-700' : 'text-emerald-600',
                      ].join(' ')}
                    >
                      {formatMoney(row.balance)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            activeTab === 'unassigned' ? routes.roomAllocation : routes.reservations
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B4EA2] hover:bg-[#EEF4FF]"
                      >
                        {activeTab === 'unassigned' ? 'Allocate Room' : 'Open PMS'}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
