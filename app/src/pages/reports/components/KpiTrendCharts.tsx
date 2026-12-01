import { useMemo, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts'
import type { ManagementDashboardData } from '../../../models/Report'
import { aggregateManagementDaily } from '../utils/reportAggregations'

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface TrendChartProps {
  title: string
  data: { dateLabel: string; value: number }[]
  color: string
  fillId: string
  yFormatter?: (v: number) => string
  tooltipFormatter?: (v: number) => string
  lastValue: string
  lastValueBg: string
  windowDays: number
  onWindowDaysChange: (days: number) => void
  loading: boolean
}

function TrendChart({
  title,
  data,
  color,
  fillId,
  yFormatter,
  tooltipFormatter,
  lastValue,
  lastValueBg,
  windowDays,
  onWindowDaysChange,
  loading,
}: TrendChartProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">{title}</h3>
        <select
          value={windowDays}
          onChange={(e) => onWindowDaysChange(Number(e.target.value))}
          className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-slate-600 outline-none cursor-pointer hover:border-slate-300"
        >
          <option value={7}>Last 7 Days</option>
          <option value={14}>Last 14 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={0}>Full Period</option>
        </select>
      </div>
      <div className="h-[180px] w-full">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-50" />
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            No daily data for selected period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="dateLabel"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                dy={6}
                minTickGap={16}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                tickFormatter={yFormatter}
                width={44}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  fontSize: '12px',
                }}
                labelStyle={{ color: '#64748B', fontWeight: 600 }}
                formatter={(value: any) => [
                  tooltipFormatter ? tooltipFormatter(Number(value)) : value,
                  '',
                ]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#${fillId})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="flex justify-end mt-1">
        <span
          className="rounded px-2 py-0.5 text-[12px] font-bold text-white"
          style={{ backgroundColor: lastValueBg }}
        >
          {lastValue}
        </span>
      </div>
    </div>
  )
}

export function KpiTrendCharts({
  data,
  status,
  currency = 'USD',
}: {
  data?: ManagementDashboardData
  status: AsyncStatus
  currency?: string
}) {
  const [windowDays, setWindowDays] = useState(7)
  const loading = status === 'idle' || status === 'loading'

  const series = useMemo(
    () => aggregateManagementDaily(data?.daily, windowDays || undefined),
    [data?.daily, windowDays]
  )

  const occupancySeries = useMemo(
    () => series.map((p) => ({ dateLabel: p.dateLabel, value: p.occupancyRate })),
    [series]
  )
  const adrSeries = useMemo(
    () => series.map((p) => ({ dateLabel: p.dateLabel, value: p.adr })),
    [series]
  )
  const revenueSeries = useMemo(
    () => series.map((p) => ({ dateLabel: p.dateLabel, value: p.roomRevenue })),
    [series]
  )

  const lastPoint = series[series.length - 1]
  const lastOcc = lastPoint ? `${lastPoint.occupancyRate.toFixed(1)}%` : '—'
  const lastAdr = lastPoint ? `${currency} ${lastPoint.adr.toFixed(2)}` : '—'
  const lastRev = lastPoint
    ? lastPoint.roomRevenue >= 1000
      ? `${currency} ${(lastPoint.roomRevenue / 1000).toFixed(2)}K`
      : `${currency} ${lastPoint.roomRevenue.toFixed(2)}`
    : '—'

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <TrendChart
        title="Occupancy Trend"
        data={occupancySeries}
        color="#2563EB"
        fillId="fillOccupancyLive"
        yFormatter={(v) => `${v}%`}
        tooltipFormatter={(v) => `${v.toFixed(1)}%`}
        lastValue={lastOcc}
        lastValueBg="#2563EB"
        windowDays={windowDays}
        onWindowDaysChange={setWindowDays}
        loading={loading}
      />
      <TrendChart
        title="ADR Trend"
        data={adrSeries}
        color="#10B981"
        fillId="fillAdrLive"
        yFormatter={(v) => `${v}`}
        tooltipFormatter={(v) => `${currency} ${v.toFixed(2)}`}
        lastValue={lastAdr}
        lastValueBg="#10B981"
        windowDays={windowDays}
        onWindowDaysChange={setWindowDays}
        loading={loading}
      />
      <TrendChart
        title="Room Revenue Trend"
        data={revenueSeries}
        color="#8B5CF6"
        fillId="fillRevenueLive"
        yFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${v}`)}
        tooltipFormatter={(v) => `${currency} ${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        lastValue={lastRev}
        lastValueBg="#8B5CF6"
        windowDays={windowDays}
        onWindowDaysChange={setWindowDays}
        loading={loading}
      />
    </div>
  )
}
