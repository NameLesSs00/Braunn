import { Download } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { AnimatedCounter } from './AnimatedCounter'
import { showInfoToast } from '../../../shared/ui/toastFeedback'
import type { ProductionReportRow } from '../../../models/Report'

function formatUsd(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

function getRankColor(rank: number) {
  if (rank === 1) return 'bg-amber-100 text-amber-700'
  if (rank === 3) return 'bg-orange-100 text-orange-700'
  return 'bg-slate-100 text-slate-700'
}

export function TopRevenueSources({
  rows,
  onExport,
}: {
  rows?: ProductionReportRow[]
  onExport?: () => void
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const inView = useInView(rootRef, { amount: 0.35, once: true })

  const topSources = useMemo(() => {
    if (!rows) return []
    return [...rows]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((row, idx) => ({
        rank: idx + 1,
        name: row.sourceName,
        details: `${row.roomNights} room nights`,
        amount: formatUsd(row.revenue),
        rankColor: getRankColor(idx + 1),
      }))
  }, [rows])

  const handleExportClick = () => {
    if (onExport) {
      onExport()
    } else {
      showInfoToast('Export will be implemented later in the backend.')
    }
  }

  return (
    <div ref={rootRef} className="rounded-xl bg-white p-5 shadow-sm border border-slate-200">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">Top Revenue Sources</h3>
        <button
          type="button"
          onClick={handleExportClick}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {topSources.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-400">
          {rows ? 'No revenue sources found for the selected filters.' : 'Open Production Report to view live revenue sources.'}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {topSources.map((source) => (
            <motion.div
              key={`${source.rank}-${source.name}`}
              className="flex items-center justify-between border border-slate-100 p-4 rounded-xl hover:shadow-sm transition-shadow"
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.35, delay: 0.05 * source.rank }}
            >
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${source.rankColor}`}>
                  {source.rank}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">{source.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{source.details}</p>
                </div>
              </div>
              <div className="font-bold text-sm text-[#004bb4]">
                <AnimatedCounter valueStr={source.amount} active={inView} durationMs={1400} />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
