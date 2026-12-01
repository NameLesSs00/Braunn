import { useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { AnimatedCounter } from './AnimatedCounter'
import { RevenueSourceDetailsPopup } from '../popups/RevenueByBookingType/RevenueSourceDetailsPopup'
import type { ProductionReportRow } from '../../../models/Report'

const BOOKING_COLORS = ['bg-blue-600', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-sky-500']

const fallbackRevenueSources = [
  { name: 'Direct Bookings', bookingType: 'Direct', amount: 'USD 0', percentage: 0, color: 'bg-blue-600' },
  { name: 'Corporate Accounts', bookingType: 'Corporate', amount: 'USD 0', percentage: 0, color: 'bg-emerald-500' },
  { name: 'OTA', bookingType: 'OTA', amount: 'USD 0', percentage: 0, color: 'bg-amber-500' },
  { name: 'Walk-ins', bookingType: 'Walk-in', amount: 'USD 0', percentage: 0, color: 'bg-violet-500' },
]

function formatUsd(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export function RevenueByBookingType({
  rows,
  startDate,
  endDate,
}: {
  rows?: ProductionReportRow[]
  startDate?: string
  endDate?: string
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const inView = useInView(rootRef, { amount: 0.35, once: true })
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsSubtitle, setDetailsSubtitle] = useState('Reservations by Booking Source')
  const [detailsTab, setDetailsTab] = useState<string>('All')
  const [detailsAllowedTabs, setDetailsAllowedTabs] = useState<string[] | undefined>(undefined)

  const revenueSources = useMemo(() => {
    if (!rows) return fallbackRevenueSources

    const grouped = new Map<string, number>()
    for (const r of rows) {
      const key = r.bookingType || 'Other'
      grouped.set(key, (grouped.get(key) ?? 0) + r.revenue)
    }
    const total = Array.from(grouped.values()).reduce((sum, v) => sum + v, 0)

    return Array.from(grouped.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([bookingType, revenue], idx) => ({
        name: bookingType,
        bookingType,
        amount: formatUsd(revenue),
        percentage: total > 0 ? Math.round((revenue / total) * 100) : 0,
        color: BOOKING_COLORS[idx % BOOKING_COLORS.length],
      }))
  }, [rows])

  const handleOpenDetails = (sourceName: string | 'All') => {
    if (sourceName === 'All') {
      setDetailsSubtitle('All Booking Types')
      setDetailsTab('All')
      setDetailsAllowedTabs(undefined)
    } else {
      setDetailsSubtitle(`${sourceName} Reservations`)
      const lower = sourceName.toLowerCase()
      if (lower.includes('direct') || lower.includes('phone') || lower.includes('website')) {
        setDetailsTab('Direct')
        setDetailsAllowedTabs(['Direct', 'Phone', 'Website'])
      } else if (lower.includes('corporate')) {
        setDetailsTab('Corporate')
        setDetailsAllowedTabs(['Corporate'])
      } else if (lower.includes('ota')) {
        setDetailsTab('OTA')
        setDetailsAllowedTabs(['OTA'])
      } else if (lower.includes('walk')) {
        setDetailsTab('Walk-in')
        setDetailsAllowedTabs(['Walk-in'])
      } else {
        setDetailsTab('All')
        setDetailsAllowedTabs(undefined)
      }
    }
    setDetailsOpen(true)
  }

  return (
    <>
      <div ref={rootRef} className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-800">Revenue by Booking Type</h3>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg bg-[#0B4EA2] px-4 py-1.5 text-sm font-semibold text-white transition-all hover:bg-[#093e82] hover:shadow-md active:scale-95"
            onClick={() => handleOpenDetails('All')}
          >
            All Types
          </button>
        </div>

        {revenueSources.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No booking type revenue found for the selected filters.
          </div>
        ) : (
          <div className="space-y-4">
            {revenueSources.map((source) => (
              <div key={source.name}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-sm text-slate-600">{source.name}</div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-slate-800">
                      <AnimatedCounter valueStr={source.amount} active={inView} durationMs={1600} />
                    </span>
                    <button
                      type="button"
                      className="text-xs text-blue-600 underline hover:text-blue-700"
                      onClick={() => handleOpenDetails(source.name)}
                    >
                      view details
                    </button>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    className={`h-full rounded-full ${source.color}`}
                    initial={{ width: 0 }}
                    animate={inView ? { width: `${source.percentage}%` } : { width: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <RevenueSourceDetailsPopup
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        subtitle={detailsSubtitle}
        initialTab={detailsTab as any}
        allowedTabs={detailsAllowedTabs as any}
        initialDateFrom={startDate}
        initialDateTo={endDate}
      />
    </>
  )
}
