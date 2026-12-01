import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import type { ChannelPerformanceData } from '../../../models/Report'
import type { Room } from '../../../models/Room'
import { HousekeepingStatus } from '../../../models/PmsRoom'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export function KpiOverviewSection({
  rooms,
  roomsStatus,
  roomTypeId,
  channelData,
  channelStatus,
}: {
  rooms: Room[]
  roomsStatus: AsyncStatus
  roomTypeId: string
  channelData?: ChannelPerformanceData
  channelStatus: AsyncStatus
}) {
  const roomStatusSlices = useMemo(() => {
    const filtered = roomTypeId ? rooms.filter((r) => r.roomTypeId === roomTypeId) : rooms
    let occupied = 0
    let cleanAvailable = 0
    let dirty = 0
    let maintenance = 0

    for (const r of filtered) {
      const statusStr = String(r.status ?? '').toLowerCase()
      if (statusStr.includes('maint') || statusStr.includes('out')) {
        maintenance += 1
      } else if (statusStr.includes('occup')) {
        occupied += 1
      } else if (
        r.housekeepingStatus === HousekeepingStatus.Dirty ||
        r.housekeepingStatus === HousekeepingStatus.InProgress ||
        String(r.housekeepingStatus ?? '').toLowerCase().includes('dirty')
      ) {
        dirty += 1
      } else {
        cleanAvailable += 1
      }
    }

    const total = filtered.length
    const pct = (v: number) => (total > 0 ? `${Math.round((v / total) * 100)}%` : '0%')

    return [
      { name: 'Occupied', value: occupied, color: '#22C55E', percent: pct(occupied) },
      { name: 'Clean & Available', value: cleanAvailable, color: '#3B82F6', percent: pct(cleanAvailable) },
      { name: 'Dirty / Cleaning', value: dirty, color: '#F59E0B', percent: pct(dirty) },
      { name: 'Maintenance', value: maintenance, color: '#EF4444', percent: pct(maintenance) },
    ]
  }, [rooms, roomTypeId])

  const totalRooms = roomStatusSlices.reduce((sum, s) => sum + s.value, 0)
  const roomsLoading = roomsStatus === 'idle' || roomsStatus === 'loading'
  const channelsLoading = channelStatus === 'idle' || channelStatus === 'loading'
  const channels = channelData?.channels ?? []
  const totalChannelRooms = channels.reduce((s, c) => s + c.roomNights, 0)
  const currency = channelData?.summary.currency ?? 'USD'

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Room Status Overview — live from rooms */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="text-[14px] font-semibold text-slate-800 mb-4">Room Status Overview</h3>
        {roomsLoading ? (
          <div className="h-[180px] animate-pulse rounded-lg bg-slate-50" />
        ) : totalRooms === 0 ? (
          <div className="flex h-[180px] items-center justify-center text-xs text-slate-400">
            No rooms available
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roomStatusSlices}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {roomStatusSlices.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[24px] font-bold text-slate-800">{totalRooms}</span>
                <span className="text-[11px] text-slate-500">Total Rooms</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 flex-1">
              {roomStatusSlices.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[13px] text-slate-600">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[13px] font-semibold text-slate-800">{item.value}</span>
                    <span className="text-[12px] text-slate-400 w-10 text-right">{item.percent}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Channel / Source Performance — live from /api/reports/channel-performance */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-slate-800">Channel Performance</h3>
          <span className="text-[11px] text-slate-400">{currency}</span>
        </div>
        {channelsLoading ? (
          <div className="h-[180px] animate-pulse rounded-lg bg-slate-50" />
        ) : channels.length === 0 ? (
          <div className="flex h-[180px] items-center justify-center text-xs text-slate-400">
            No channel performance data for selected period
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="pb-2 text-left font-medium text-slate-500">Channel</th>
                <th className="pb-2 text-right font-medium text-slate-500">Room Nights</th>
                <th className="pb-2 text-right font-medium text-slate-500">% Revenue</th>
                <th className="pb-2 text-right font-medium text-slate-500">ADR</th>
                <th className="pb-2 text-right font-medium text-slate-500">RevPAR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {channels.slice(0, 5).map((row) => (
                <tr key={row.channelKey} className="hover:bg-slate-50/50">
                  <td className="py-2.5 text-slate-700">{row.channelName}</td>
                  <td className="py-2.5 text-right text-slate-700">{row.roomNights}</td>
                  <td className="py-2.5 text-right text-slate-700">{row.revenuePercentage.toFixed(1)}%</td>
                  <td className="py-2.5 text-right text-slate-700">{row.adr.toFixed(2)}</td>
                  <td className="py-2.5 text-right text-slate-700">{row.revPar.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200">
                <td className="pt-2.5 font-semibold text-[#0B4EA2]">Total</td>
                <td className="pt-2.5 text-right font-semibold text-[#0B4EA2]">{totalChannelRooms}</td>
                <td className="pt-2.5 text-right font-semibold text-[#0B4EA2]">100%</td>
                <td className="pt-2.5 text-right font-semibold text-[#0B4EA2]">
                  {(channelData?.summary.adr ?? 0).toFixed(2)}
                </td>
                <td className="pt-2.5 text-right font-semibold text-[#0B4EA2]">
                  {channels.length > 0
                    ? (channels.reduce((s, c) => s + c.revPar, 0) / channels.length).toFixed(2)
                    : '0.00'}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  )
}
