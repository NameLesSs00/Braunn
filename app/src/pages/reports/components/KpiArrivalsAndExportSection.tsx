import { useNavigate } from 'react-router-dom'
import { MdGridOn, MdPictureAsPdf, MdPrint } from 'react-icons/md'
import type { DailyCheckinsData } from '../../../models/Report'
import { showInfoToast } from '../../../shared/ui/toastFeedback'
import { routes } from '../../../shared/lib/routes'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export function KpiArrivalsAndExportSection({
  dailyCheckins,
  status,
}: {
  dailyCheckins?: DailyCheckinsData
  status: AsyncStatus
}) {
  const navigate = useNavigate()
  const loading = status === 'idle' || status === 'loading'
  const arrivals = dailyCheckins?.arrivals ?? []

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Today's Arrivals / Check-ins — live from /api/pms/reports/daily-checkins */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h3 className="text-[14px] font-semibold text-slate-800">Today&apos;s Arrivals &amp; Check-ins</h3>
            {dailyCheckins?.summary ? (
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B4EA2]">
                {dailyCheckins.summary.totalSuccessfulCheckIns} / {dailyCheckins.summary.totalExpectedArrivals} Checked In
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => navigate(routes.reservations)}
            className="text-[12px] font-semibold text-[#0B4EA2] hover:underline"
          >
            View All
          </button>
        </div>

        {loading ? (
          <div className="h-[180px] animate-pulse rounded-lg bg-slate-50" />
        ) : arrivals.length === 0 ? (
          <div className="flex h-[180px] items-center justify-center text-xs text-slate-400">
            No expected arrivals recorded for today
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-2 text-left font-medium text-slate-500">Guest Name</th>
                  <th className="pb-2 text-left font-medium text-slate-500">Room Type</th>
                  <th className="pb-2 text-left font-medium text-slate-500">Room</th>
                  <th className="pb-2 text-left font-medium text-slate-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {arrivals.slice(0, 6).map((item) => (
                  <tr key={item.reservationId} className="hover:bg-slate-50/50">
                    <td className="py-2 font-medium text-slate-700">{item.guestName}</td>
                    <td className="py-2 text-slate-600">{item.roomType}</td>
                    <td className="py-2 text-slate-700">{item.roomNumber ?? 'Unassigned'}</td>
                    <td className="py-2">
                      <span
                        className={[
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          item.currentStatus.toLowerCase().includes('check')
                            ? 'bg-green-50 text-green-600'
                            : item.currentStatus.toLowerCase().includes('cancel')
                              ? 'bg-red-50 text-red-600'
                              : 'bg-blue-50 text-blue-600',
                        ].join(' ')}
                      >
                        {item.currentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Export Reports */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-800 mb-1">Export Reports</h3>
          <p className="text-[12px] text-slate-500 mb-6">Download or print your report data.</p>
        </div>
        <div className="flex items-center gap-6 justify-center my-auto">
          <button
            type="button"
            onClick={() => showInfoToast('Excel export will be implemented later in the backend.')}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-green-400 group-hover:bg-green-50">
              <MdGridOn size={32} className="text-green-600" />
            </div>
            <span className="text-[12px] font-medium text-slate-600 group-hover:text-green-600">Export Excel</span>
          </button>

          <button
            type="button"
            onClick={() => showInfoToast('PDF export will be implemented later in the backend.')}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-red-400 group-hover:bg-red-50">
              <MdPictureAsPdf size={32} className="text-red-500" />
            </div>
            <span className="text-[12px] font-medium text-slate-600 group-hover:text-red-500">Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition group-hover:border-[#0B4EA2] group-hover:bg-blue-50">
              <MdPrint size={32} className="text-[#0B4EA2]" />
            </div>
            <span className="text-[12px] font-medium text-slate-600 group-hover:text-[#0B4EA2]">Print Report</span>
          </button>
        </div>
      </div>
    </div>
  )
}
