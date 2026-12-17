import { useCallback, useEffect, useMemo, useState, useRef, type ReactNode } from 'react'
import { GuestDetailsPopup } from './popups/GuestDetailsPopup'
import type { Companion } from './popups/GuestDetailsPopup'
import {
  Search,
  Mail,
  Phone,
  CreditCard,
  Globe,
  User,
  ChevronDown,
  Download,
  AlertCircle,
} from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

import { useAppDispatch, useAppSelector } from '../../shared/apis/hooks'
import {
  fetchDailyGuestReport,
  fetchGuests,
  fetchGuestById,
} from '../../features/guests/guestsSlice'
import type { Guest as ApiGuest } from '../../models/Guest'
import { AppDatePicker } from '../../shared/ui/AppDatePicker'
import { AdultsChildrenReportTab } from './AdultsChildrenReportTab'

// ─── Types ──────────────────────────────────────────────────────────────────

type GuestStatus = 'In House' | 'Checked out' | 'Reserved' | 'Cancelled'

type Guest = {
  id: string
  name: string
  room: string
  floor: number
  roomType: string
  guestType: string
  status: GuestStatus | string
  email: string
  phone: string
  passport: string
  nationality: string
  country: string
  postalCode: string
  dateOfBirth: string
  reservations: number
  checkInDate: string   // ISO yyyy-mm-dd
  checkOutDate: string  // ISO yyyy-mm-dd
  companions: Companion[]
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusBadge(status: GuestStatus | string) {
  switch (status) {
    case 'In House':    return 'bg-emerald-500 text-white'
    case 'Checked out': return 'bg-rose-500 text-white'
    case 'Reserved':    return 'bg-[#0B4EA2] text-white'
    case 'Cancelled':   return 'bg-slate-400 text-white'
    default:            return 'bg-slate-200 text-slate-700'
  }
}

function roomBadge() {
  return 'bg-[#E8EEFF] text-[#4B6CD4]'
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <select
          className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-sm text-slate-600 outline-none focus:border-[#0B4EA2] focus:ring-2 focus:ring-[#0B4EA2]/10 transition-all"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      </div>
    </div>
  )
}

function DateInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <AppDatePicker
          value={value}
          onChange={(val) => onChange(val)}
          allowClear={true}
          size="sm"
        />
      </div>
    </div>
  )
}

function GuestCard({ guest, onClick, onDownload }: { guest: Guest; onClick: () => void; onDownload: (id: string) => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      className="flex cursor-pointer flex-col rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-[#0B4EA2]/30 transition-all duration-200"
    >
      {/* Top section */}
      <div className="flex items-start gap-3 p-4 pb-3">
        {/* Avatar */}
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAF0FB]">
          <User className="h-5 w-5 text-[#6B8DD6]" />
        </div>

        {/* Name + badges */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-nowrap items-center gap-2 overflow-hidden">
            <span className="truncate text-sm font-semibold text-slate-800 leading-tight">{guest.name}</span>
            <span className={`inline-flex shrink-0 h-[18px] items-center rounded-full px-1.5 text-[9px] font-bold leading-none ${statusBadge(guest.status)}`}>
              {guest.status}
            </span>
          </div>
          <div className="mt-1.5">
            <span className={`inline-flex h-5 items-center rounded-md px-2 text-[11px] font-semibold ${roomBadge()}`}>
              Room {guest.room}
            </span>
          </div>
        </div>

        {/* Download Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDownload(guest.id)
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-50 hover:text-[#0B4EA2]"
          aria-label="Download PDF"
        >
          <Download className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-slate-100" />

      {/* Contact info */}
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center gap-2 text-[12px] text-slate-600">
          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{guest.email}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-slate-600">
          <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{guest.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-slate-600">
          <CreditCard className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{guest.postalCode}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-slate-600">
          <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{guest.nationality}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-slate-100" />

      {/* Reservation count */}
      <div className="px-4 py-3">
        <div className="text-sm font-bold text-slate-800">{guest.reservations}</div>
        <div className="text-[11px] text-slate-500">reservation</div>
      </div>
    </div>
  )
}

type DailyGuestReportFilters = {
  fromDate: string
  toDate: string
  guestName: string
  nationality: string
  roomNumber: string
  reservationNumber: string
  minStays: string
}

function toLocalDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function DailyGuestReportTab() {
  const dispatch = useAppDispatch()
  const report = useAppSelector((s) => s.guests.dailyReport.data)
  const status = useAppSelector((s) => s.guests.dailyReport.status)
  const error = useAppSelector((s) => s.guests.dailyReport.error)
  const initialFilters = (): DailyGuestReportFilters => {
    const now = new Date()
    return {
      fromDate: toLocalDateInputValue(new Date(now.getFullYear(), now.getMonth(), 1)),
      toDate: toLocalDateInputValue(now),
      guestName: '',
      nationality: '',
      roomNumber: '',
      reservationNumber: '',
      minStays: '',
    }
  }
  const [draftFilters, setDraftFilters] = useState(initialFilters)
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const pageSize = 10

  const loadReport = useCallback(() => dispatch(fetchDailyGuestReport({
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
      guestName: filters.guestName || undefined,
      nationality: filters.nationality || undefined,
      roomNumber: filters.roomNumber || undefined,
      reservationNumber: filters.reservationNumber || undefined,
      minStays: filters.minStays ? Number(filters.minStays) : undefined,
      page,
      pageSize,
    })), [dispatch, filters, page])

  useEffect(() => {
    void loadReport()
  }, [loadReport])

  const applyFilters = () => {
    setFilters({ ...draftFilters })
    setPage(1)
  }
  const currency = report?.currency ?? report?.summary.currency ?? ''
  const formatMoney = (value: number) => `${currency} ${value.toFixed(2)}`.trim()

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Daily Guest Statistics</h2>
          <p className="mt-1 text-sm text-slate-500">Review guest counts, stays, demographics, and room occupancy for a selected period.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <DateInput
            label="From"
            value={draftFilters.fromDate}
            onChange={(fromDate) => setDraftFilters((previous) => ({
              ...previous,
              fromDate,
              toDate: previous.toDate && fromDate > previous.toDate ? fromDate : previous.toDate,
            }))}
          />
          <DateInput
            label="To"
            value={draftFilters.toDate}
            onChange={(toDate) => setDraftFilters((previous) => ({
              ...previous,
              toDate,
              fromDate: previous.fromDate && toDate < previous.fromDate ? toDate : previous.fromDate,
            }))}
          />
          {([
            ['Guest name', 'guestName'],
            ['Nationality', 'nationality'],
            ['Room number', 'roomNumber'],
            ['Reservation number', 'reservationNumber'],
          ] as const).map(([label, key]) => (
            <label key={key} className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-slate-700">{label}</span>
              <input
                value={draftFilters[key]}
                onChange={(event) => setDraftFilters((previous) => ({
                  ...previous,
                  [key]: event.target.value,
                }))}
                className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0B4EA2]"
              />
            </label>
          ))}
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-slate-700">Minimum stays</span>
            <input
              type="number"
              min="0"
              value={draftFilters.minStays}
              onChange={(event) => setDraftFilters((previous) => ({
                ...previous,
                minStays: event.target.value,
              }))}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0B4EA2]"
            />
          </label>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={applyFilters}
            className="rounded-lg bg-[#0B4EA2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093d81]"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error ?? 'Failed to load daily guest statistics.'}</span>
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
        <div className="grid gap-4 md:grid-cols-5" aria-label="Loading daily guest statistics">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-white shadow-sm" />
          ))}
          <div className="h-56 animate-pulse rounded-xl bg-white shadow-sm md:col-span-5" />
        </div>
      )}

      {status === 'succeeded' && report && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              { label: 'Unique guests', value: report.summary.uniqueGuestCount },
              { label: 'Arrival events', value: report.summary.arrivalEventsCount },
              { label: 'Guests in house', value: report.summary.inHouseGuestCount },
              { label: 'Guest nights', value: report.summary.guestNights },
              { label: 'Adults / children', value: `${report.summary.totalAdults} / ${report.summary.totalChildren}` },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{metric.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-800">{typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-slate-800">Daily demographics</h3>
              {report.dailyDemographics.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No daily demographic data for this period.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-100 text-slate-500">
                      {['Date', 'Reservations', 'Adults', 'Children', 'Guests', 'Guest nights'].map((label) => <th key={label} className="px-2 py-2 font-medium">{label}</th>)}
                    </tr></thead>
                    <tbody>{report.dailyDemographics.map((row) => (
                      <tr key={row.date} className="border-b border-slate-50 text-slate-700 last:border-0">
                        <td className="whitespace-nowrap px-2 py-2">{row.date.slice(0, 10)}</td>
                        <td className="px-2 py-2">{row.reservationsCount}</td>
                        <td className="px-2 py-2">{row.adults}</td>
                        <td className="px-2 py-2">{row.children}</td>
                        <td className="px-2 py-2">{row.totalGuests}</td>
                        <td className="px-2 py-2">{row.guestNights}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-slate-800">Guests by nationality</h3>
              {report.byNationality.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No nationality breakdown available.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-100 text-slate-500">
                      {['Nationality', 'Guests', 'Adults', 'Children', 'Guest nights', 'Share'].map((label) => <th key={label} className="px-2 py-2 font-medium">{label}</th>)}
                    </tr></thead>
                    <tbody>{report.byNationality.slice(0, 8).map((row) => (
                      <tr key={row.nationality} className="border-b border-slate-50 text-slate-700 last:border-0">
                        <td className="px-2 py-2">{row.nationality || 'Not specified'}</td>
                        <td className="px-2 py-2">{row.uniqueGuestCount}</td>
                        <td className="px-2 py-2">{row.adults}</td>
                        <td className="px-2 py-2">{row.children}</td>
                        <td className="px-2 py-2">{row.guestNights}</td>
                        <td className="px-2 py-2">{row.sharePercentage.toFixed(1)}%</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">Guests by room</h3>
            {report.byRoom.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No room breakdown available.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-100 text-slate-500">
                    {['Room', 'Room type', 'Reservations', 'Adults', 'Children', 'Guests', 'Guest nights'].map((label) => <th key={label} className="px-2 py-2 font-medium">{label}</th>)}
                  </tr></thead>
                  <tbody>{report.byRoom.map((row) => (
                    <tr key={row.roomNumber} className="border-b border-slate-50 text-slate-700 last:border-0">
                      <td className="px-2 py-2">{row.roomNumber}</td>
                      <td className="px-2 py-2">{row.roomType}</td>
                      <td className="px-2 py-2">{row.reservationCount}</td>
                      <td className="px-2 py-2">{row.adults}</td>
                      <td className="px-2 py-2">{row.children}</td>
                      <td className="px-2 py-2">{row.totalGuests}</td>
                      <td className="px-2 py-2">{row.guestNights}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">Guest stays</h3>
            {report.items.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">No guest stays match the selected filters.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-xs">
                  <thead><tr className="border-b border-slate-100 text-slate-500">
                    {['Guest', 'Nationality', 'Room', 'Check-in', 'Check-out', 'Adults', 'Children', 'Nights', 'Revenue'].map((label) => <th key={label} className="px-3 py-2 font-medium">{label}</th>)}
                  </tr></thead>
                  <tbody>{report.items.map((row) => (
                    <tr key={`${row.reservationId}-${row.guestId}`} className="border-b border-slate-50 text-slate-700 last:border-0">
                      <td className="px-3 py-2.5 font-medium">{row.guestName}</td>
                      <td className="px-3 py-2.5">{row.nationality || 'Not specified'}</td>
                      <td className="px-3 py-2.5">{row.roomNumber} · {row.roomType}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{row.checkInDate.slice(0, 10)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{row.checkOutDate.slice(0, 10)}</td>
                      <td className="px-3 py-2.5">{row.adults}</td>
                      <td className="px-3 py-2.5">{row.children}</td>
                      <td className="px-3 py-2.5">{row.numberOfNights}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.totalRevenue)}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            {report.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  Page {report.page} of {report.totalPages} · {report.totalCount.toLocaleString()} stays
                </span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:opacity-40">Previous</button>
                  <button type="button" disabled={page >= report.totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}



export function GuestsPage() {
  const dispatch = useAppDispatch()
  const apiGuests = useAppSelector((s) => s.guests.items)
  const totalPages = useAppSelector((s) => s.guests.totalPages)
  const totalCount = useAppSelector((s) => s.guests.totalCount)

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [guestType, setGuestType] = useState('all')
  const [roomType, setRoomType] = useState('all')
  const [checkInFrom, setCheckInFrom] = useState('')
  const [checkInTo, setCheckInTo] = useState('')
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [activeView, setActiveView] = useState<'directory' | 'daily-report'>('directory')
  const [activeGuestReport, setActiveGuestReport] = useState<'daily' | 'adults-children'>('daily')
  const pageSize = 50
  const topRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(handler)
  }, [query])

  useEffect(() => {
    void dispatch(fetchGuests({
      pageNumber: currentPage,
      pageSize: 50,
      search: debouncedQuery,
      guestType: guestType === 'all' ? undefined : guestType,
      roomType: roomType === 'all' ? undefined : roomType,
      checkInFrom: checkInFrom || undefined,
      checkInTo: checkInTo || undefined,
    }))
  }, [dispatch, currentPage, debouncedQuery, guestType, roomType, checkInFrom, checkInTo])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedQuery, guestType, roomType, checkInFrom, checkInTo])

  const mappedApiGuests = useMemo<Guest[]>(() => {
    const toUiGuest = (g: ApiGuest): Guest => ({
      id: g.id,
      name: g.fullName || '-----',
      email: g.email || '-----',
      phone: g.phone || '-----',
      passport: g.idNumber || '-----',
      nationality: g.nationality || '-----',
      country: g.country || '-----',
      postalCode: g.postalCode || '-----',
      dateOfBirth: g.dateOfBirth || '-----',
      room: '-----',
      floor: 0,
      roomType: '-----',
      guestType: '-----',
      status: '-----',
      reservations: 0,
      checkInDate: '',
      checkOutDate: '',
      companions: [],
    })

    return apiGuests.map(toUiGuest)
  }, [apiGuests])



  const handleExportPdf = () => {
    const doc = new jsPDF()

    // Title
    doc.setFontSize(18)
    doc.text('Guests List', 14, 20)
    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30)

    // Table Data
    const tableColumn = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Nationality',
      'Passport',
      'Birth Date',
    ]
    const tableRows = mappedApiGuests.map((g) => [
      g.id,
      g.name,
      g.email,
      g.phone,
      g.nationality,
      g.passport,
      g.dateOfBirth,
    ])

    autoTable(doc, {
      startY: 40,
      head: [tableColumn],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [11, 78, 162], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [244, 249, 255] },
      styles: { fontSize: 9, cellPadding: 3 },
    })

    doc.save(`GuestsList_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const handleDownloadSingleGuest = async (id: string) => {
    try {
      const result = await dispatch(fetchGuestById(id)).unwrap()
      if (!result) return

      const doc = new jsPDF()

      // Title
      doc.setFontSize(20)
      doc.setTextColor(11, 78, 162)
      doc.text('Guest Profile', 14, 20)
      
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28)

      // Personal Information
      doc.setFontSize(14)
      doc.setTextColor(30)
      doc.text('Personal Information', 14, 45)
      
      const personalData = [
        ['Full Name', result.fullName || '-----'],
        ['ID/Passport', result.idNumber || '-----'],
        ['Nationality', result.nationality || '-----'],
        ['Date of Birth', result.dateOfBirth ? new Date(result.dateOfBirth).toLocaleDateString() : '-----'],
        ['Gender', (result as any).gender || '-----'],
      ]

      autoTable(doc, {
        startY: 50,
        body: personalData,
        theme: 'plain',
        styles: { fontSize: 10, cellPadding: 2 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
      })

      // Contact Details
      doc.setFontSize(14)
      doc.text('Contact Details', 14, (doc as any).lastAutoTable.finalY + 15)
      
      const contactData = [
        ['Email', result.email || '-----'],
        ['Phone', result.phone || '-----'],
        ['Address', result.streetAddress || '-----'],
        ['Country', result.country || '-----'],
        ['City', result.city || '-----'],
        ['Postal Code', result.postalCode || '-----'],
      ]

      autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 20,
        body: contactData,
        theme: 'plain',
        styles: { fontSize: 10, cellPadding: 2 },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
      })

      // Emergency Contact
      if (result.emergencyContactName || result.emergencyContactPhone) {
        doc.setFontSize(14)
        doc.text('Emergency Contact', 14, (doc as any).lastAutoTable.finalY + 15)
        
        const emergencyData = [
          ['Name', result.emergencyContactName || '-----'],
          ['Phone', result.emergencyContactPhone || '-----'],
        ]

        autoTable(doc, {
          startY: (doc as any).lastAutoTable.finalY + 20,
          body: emergencyData,
          theme: 'plain',
          styles: { fontSize: 10, cellPadding: 2 },
          columnStyles: { 0: { fontStyle: 'bold', cellWidth: 40 } }
        })
      }

      doc.save(`Guest_${result.fullName?.replace(/\s+/g, '_')}_${id.slice(0, 5)}.pdf`)
    } catch (error) {
      console.error('Failed to download guest PDF:', error)
    }
  }

  return (
    <div ref={topRef} className="space-y-5">
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          aria-pressed={activeView === 'directory'}
          onClick={() => setActiveView('directory')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${activeView === 'directory' ? 'border-[#0B4EA2] text-[#0B4EA2]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Guest Directory
        </button>
        <button
          type="button"
          aria-pressed={activeView === 'daily-report'}
          onClick={() => setActiveView('daily-report')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${activeView === 'daily-report' ? 'border-[#0B4EA2] text-[#0B4EA2]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Reports
        </button>
      </div>
      {activeView === 'daily-report' ? (
        <section className="space-y-5">
          <div className="flex gap-2 border-b border-slate-200">
            <button
              type="button"
              aria-pressed={activeGuestReport === 'daily'}
              onClick={() => setActiveGuestReport('daily')}
              className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${activeGuestReport === 'daily' ? 'border-[#0B4EA2] text-[#0B4EA2]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
              Daily Guest Statistics
            </button>
            <button
              type="button"
              aria-pressed={activeGuestReport === 'adults-children'}
              onClick={() => setActiveGuestReport('adults-children')}
              className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${activeGuestReport === 'adults-children' ? 'border-[#0B4EA2] text-[#0B4EA2]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
              Adults &amp; Children
            </button>
          </div>
          {activeGuestReport === 'daily' ? <DailyGuestReportTab /> : <AdultsChildrenReportTab />}
        </section>
      ) : (
        <>
      {/* ── Filter panel ── */}
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        {/* Search bar */}
        <div className="relative mb-6 max-w-xl">
          <input
            className="h-11 w-full rounded-full bg-[#F3F5FF] px-6 pr-12 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-[#0B4EA2]/15 transition-all"
            placeholder="Search by Guest Name ,ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="h-4 w-4" />
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FilterSelect label="Guest Type" value={guestType} onChange={setGuestType}>
            <option value="all">All status</option>
            <option value="VIP">VIP</option>
            <option value="Regular">Regular</option>
            <option value="Corporate">Corporate</option>
          </FilterSelect>

          <FilterSelect label="Room Type" value={roomType} onChange={setRoomType}>
            <option value="all">All Types</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Suite">Suite</option>
            <option value="Deluxe">Deluxe</option>
          </FilterSelect>

          <DateInput label="Check-in from" value={checkInFrom} onChange={setCheckInFrom} />

          <DateInput label="Check-in To" value={checkInTo} onChange={setCheckInTo} />
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center justify-end gap-4">
          <div className="text-sm font-semibold text-slate-600">{totalCount} results</div>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0B4EA2] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#093d81] active:scale-95"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* ── Guest cards grid ── */}
      {mappedApiGuests.length === 0 ? (
        <div className="rounded-2xl bg-white py-16 text-center text-sm text-slate-500 shadow-sm">
          No guests match the current filters
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mappedApiGuests.map((guest) => (
            <GuestCard 
              key={guest.id} 
              guest={guest} 
              onClick={() => setSelectedGuest(guest)} 
              onDownload={handleDownloadSingleGuest}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 px-2">
          <div className="text-sm text-slate-500">
            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} entries
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setCurrentPage(p => Math.max(1, p - 1))
                topRef.current?.scrollIntoView({ behavior: 'smooth' })
              }}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => {
                setCurrentPage(p => Math.min(totalPages, p + 1))
                topRef.current?.scrollIntoView({ behavior: 'smooth' })
              }}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ── Guest details popup ── */}
      <GuestDetailsPopup
        open={selectedGuest !== null}
        onClose={() => setSelectedGuest(null)}
        guest={selectedGuest}
      />
        </>
      )}
    </div>
  )
}
