import React, { useMemo, useState } from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  MdPieChart,
  MdHotel,
  MdNightlight,
  MdEventAvailable,
  MdEventBusy,
} from 'react-icons/md'
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import type {
  OccupancyForecastData,
  KpiMetric,
  ForecastDay,
  LosReportData,
  ManagementDashboardData,
  DailyOccupancyReport,
} from '../../../models/Report'
import { aggregateManagementDaily, formatShortYmd } from '../utils/reportAggregations'
import {
  exportOccupancyReport,
  getOccupancyReport,
  type OccupancyReportKind,
  type OccupancyReportParams,
} from '../../../shared/apis/Reports'

// ─── Types ────────────────────────────────────────────────────────────────────

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface OccupancyForecastTabProps {
  data?: OccupancyForecastData
  status: AsyncStatus
  error?: string
  losData?: LosReportData
  losStatus: AsyncStatus
  managementData?: ManagementDashboardData
  managementStatus: AsyncStatus
  dailyOccupancyData?: DailyOccupancyReport
  dailyOccupancyStatus: AsyncStatus
  dailyOccupancyError?: string
  dailyOccupancyPage: number
  onDailyOccupancyPageChange: React.Dispatch<React.SetStateAction<number>>
  onRetryDailyOccupancy: () => void
  trendDays: number
  onTrendDaysChange: React.Dispatch<React.SetStateAction<number>>
}

const TREND_DAY_OPTIONS = [7, 14, 30, 60, 90]

const OCCUPANCY_REPORT_KINDS: Array<{ id: OccupancyReportKind; label: string }> = [
  { id: 'alos', label: 'Average LOS' },
  { id: 'available-rooms', label: 'Available Rooms' },
  { id: 'by-room-type', label: 'By Room Type' },
  { id: 'forecast', label: 'Forecast' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'occupied-rooms', label: 'Occupied Rooms' },
  { id: 'out-of-order', label: 'Out of Order' },
  { id: 'room-nights-sold', label: 'Room Nights Sold' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function trendBadge(metric: KpiMetric): string {
  if (metric.changePercentage != null) {
    const sign = metric.changePercentage > 0 ? '+' : ''
    return `${sign}${metric.changePercentage.toFixed(1)}%`
  }
  if (metric.changeValue !== 0) {
    const sign = metric.changeValue > 0 ? '+' : ''
    return `${sign}${metric.changeValue.toFixed(2)}`
  }
  return '—'
}

function getCalendarColor(pct: number): { bg: string; text: string } {
  if (pct >= 86) return { bg: '#16A34A', text: '#ffffff' }
  if (pct >= 71) return { bg: '#DCFCE7', text: '#15803D' }
  if (pct >= 51) return { bg: '#FEF9C3', text: '#92400E' }
  if (pct > 0)   return { bg: '#FEE2E2', text: '#B91C1C' }
  return { bg: '#F8FAFC', text: '#CBD5E1' }   // 0% — very light
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonStat() {
  return (
    <div className="flex flex-1 items-center gap-4 px-6 py-5 animate-pulse">
      <div className="h-12 w-12 rounded-full bg-slate-100 shrink-0" />
      <div className="flex flex-col gap-1.5">
        <div className="h-3 w-20 rounded bg-slate-100" />
        <div className="h-7 w-24 rounded bg-slate-100" />
        <div className="h-3 w-16 rounded bg-slate-100" />
      </div>
    </div>
  )
}

// ─── Section 1: KPI Stats Row ─────────────────────────────────────────────────

function OccupancyKpiCards({ data, status }: { data?: OccupancyForecastData; status: AsyncStatus }) {
  if (status === 'idle' || status === 'loading') {
    return (
      <div className="flex items-stretch rounded-xl border border-slate-100 bg-white shadow-sm divide-x divide-slate-100">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonStat key={i} />)}
      </div>
    )
  }
  if (!data) return null

  const { summary } = data

  interface StatDef {
    id: string
    label: string
    icon: React.ElementType
    iconColor: string
    iconBg: string
    value: string
    trend?: string
    trendUp?: boolean
    sub: string
  }

  const stats: StatDef[] = [
    {
      id: 'occ',
      label: 'Avg. Occupancy',
      icon: MdPieChart,
      iconColor: '#2563EB',
      iconBg: '#DBEAFE',
      value: `${summary.averageOccupancyRate.currentValue.toFixed(1)}%`,
      trend: trendBadge(summary.averageOccupancyRate),
      trendUp: summary.averageOccupancyRate.trend === 'Up',
      sub: 'vs prev. period',
    },
    {
      id: 'los',
      label: 'Avg. LOS',
      icon: MdNightlight,
      iconColor: '#8B5CF6',
      iconBg: '#EDE9FE',
      value: `${summary.averageLos.currentValue.toFixed(2)}`,
      trend: trendBadge(summary.averageLos),
      trendUp: summary.averageLos.trend === 'Up',
      sub: 'nights',
    },
    {
      id: 'roomNights',
      label: 'Room Nights',
      icon: MdHotel,
      iconColor: '#22C55E',
      iconBg: '#DCFCE7',
      value: `${Math.round(summary.roomNights.currentValue)}`,
      trend: trendBadge(summary.roomNights),
      trendUp: summary.roomNights.trend === 'Up',
      sub: 'vs prev. period',
    },
    {
      id: 'arrivals',
      label: 'Expected Arrivals',
      icon: MdEventAvailable,
      iconColor: '#0891B2',
      iconBg: '#CFFAFE',
      value: `${summary.expectedArrivals.value}`,
      sub: summary.expectedArrivals.label,
    },
    {
      id: 'departures',
      label: 'Expected Departures',
      icon: MdEventBusy,
      iconColor: '#F59E0B',
      iconBg: '#FEF3C7',
      value: `${summary.expectedDepartures.value}`,
      sub: summary.expectedDepartures.label,
    },
  ]

  return (
    <div className="flex items-stretch rounded-xl border border-slate-100 bg-white shadow-sm divide-x divide-slate-100">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.id} className="flex flex-1 items-center gap-4 px-6 py-5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: stat.iconBg }}
            >
              <Icon size={22} style={{ color: stat.iconColor }} />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-medium text-slate-500 leading-tight">{stat.label}</span>
              <span className="text-[26px] font-bold text-slate-800 leading-tight">{stat.value}</span>
              <div className="flex items-center gap-1 mt-0.5">
                {stat.trend != null ? (
                  <>
                    {stat.trendUp
                      ? <TrendingUp className="h-3 w-3 text-green-500" strokeWidth={2.5} />
                      : <TrendingDown className="h-3 w-3 text-red-400" strokeWidth={2.5} />
                    }
                    <span className={`text-[11px] font-semibold ${stat.trendUp ? 'text-green-600' : 'text-red-400'}`}>
                      {stat.trend}
                    </span>
                    <span className="text-[10px] text-slate-400">{stat.sub}</span>
                  </>
                ) : (
                  <span className="text-[11px] text-slate-400">{stat.sub}</span>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Section 2a: Forecast Calendar — LIVE ────────────────────────────────────

function ForecastCalendar({ forecastDays }: { forecastDays: ForecastDay[] }) {
  // Group into weeks of 7 by dayOfWeek alignment
  // Build a padded grid: find what day-of-week the first entry falls on, pad start
  const DOW_ORDER: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }

  const firstDow = forecastDays.length > 0 ? (DOW_ORDER[forecastDays[0].dayOfWeek] ?? 0) : 0
  const padded: (ForecastDay | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...forecastDays,
  ]
  // Fill to complete last week
  while (padded.length % 7 !== 0) padded.push(null)

  const weeks: (ForecastDay | null)[][] = []
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7))
  }

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm" style={{ flex: '0 0 48%', minWidth: 0 }}>
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">Occupancy Forecast Calendar</h3>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEK_DAYS.map((d) => (
          <div key={d} className="text-center text-[11px] font-semibold text-slate-500 py-1">{d}</div>
        ))}
      </div>

      {/* Calendar rows */}
      <div className="flex flex-col gap-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((cell, ci) => {
              if (!cell) {
                return <div key={ci} className="rounded-lg py-2 px-1 bg-transparent" />
              }
              const { bg, text } = getCalendarColor(cell.occupancyPercentage)
              return (
                <div
                  key={ci}
                  className="relative flex flex-col items-center justify-center rounded-lg py-2 px-1"
                  style={{ backgroundColor: bg }}
                  title={`${cell.date}: ${cell.occupancyPercentage}% (${cell.level})`}
                >
                  <span className="absolute top-1 left-1.5 text-[9px] font-medium" style={{ color: text, opacity: 0.7 }}>
                    {cell.dayNumber}
                  </span>
                  <span className="text-[12px] font-bold mt-2" style={{ color: text }}>
                    {cell.occupancyPercentage > 0 ? `${cell.occupancyPercentage.toFixed(0)}%` : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-50 flex-wrap">
        {[
          { label: '0%', color: '#E2E8F0' },
          { label: '1 – 50%', color: '#FCA5A5' },
          { label: '51 – 70%', color: '#FDE68A' },
          { label: '71 – 85%', color: '#86EFAC' },
          { label: '86 – 100%', color: '#16A34A' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.color }} />
            <span className="text-[10px] text-slate-500">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Section 2b: Occupancy Trend — LIVE dual-line chart ──────────────────────

function OccupancyTrendChart({
  data,
  trendDays,
  onTrendDaysChange,
}: {
  data?: OccupancyForecastData
  trendDays: number
  onTrendDaysChange: React.Dispatch<React.SetStateAction<number>>
}) {
  const chartData = data?.occupancyTrend?.points?.map((p) => ({
    date: p.date.slice(5),   // show MM-DD
    occupancy: p.occupancyPercentage,
    lastYear: p.samePeriodLastYearPercentage,
  })) ?? []

  const lastValue = chartData.length > 0 ? chartData[chartData.length - 1].occupancy : 0

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm flex-1 min-w-0">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[14px] font-semibold text-slate-800">Occupancy Trend</h3>
        <select
          className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-slate-600 outline-none focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]/20"
          value={trendDays}
          onChange={(e) => onTrendDaysChange(Number(e.target.value))}
        >
          {TREND_DAY_OPTIONS.map((d) => (
            <option key={d} value={d}>Last {d} Days</option>
          ))}
        </select>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="h-0.5 w-5 rounded bg-[#2563EB]" />
          <span className="text-[11px] text-slate-500">Occupancy (%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg width="20" height="4"><line x1="0" y1="2" x2="20" y2="2" stroke="#9CA3AF" strokeWidth="2" strokeDasharray="4 2" /></svg>
          <span className="text-[11px] text-slate-500">Same Period Last Year (%)</span>
        </div>
      </div>

      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="fillOccTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 10 }}
              dy={6}
              interval={Math.max(0, Math.floor(chartData.length / 7) - 1)}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 10 }}
              tickFormatter={(v) => `${v}%`}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              width={36}
            />
            <Tooltip
              contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
              formatter={(value: any, name: any) => [`${value.toFixed(2)}%`, name === 'occupancy' ? 'Occupancy' : 'Last Year']}
            />
            <Area type="monotone" dataKey="occupancy" stroke="#2563EB" strokeWidth={2} fill="url(#fillOccTrend)" fillOpacity={1} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
            <Area type="monotone" dataKey="lastYear" stroke="#9CA3AF" strokeWidth={1.5} strokeDasharray="5 3" fill="none" dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-end mt-1">
        <span className="rounded px-2 py-0.5 text-[12px] font-bold text-white" style={{ backgroundColor: '#2563EB' }}>
          {lastValue.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}

// ─── Section 3a: Avg. Length of Stay Trend (LIVE — /api/reports/management/los)

function LosTrendChart({
  losData,
  status,
  trendDays,
}: {
  losData?: LosReportData
  status: AsyncStatus
  trendDays: number
}) {
  const loading = status === 'idle' || status === 'loading'

  const series = useMemo(() => {
    const raw = losData?.daily ?? []
    const sorted = [...raw].sort((a, b) => a.stayDate.localeCompare(b.stayDate))
    const sliced = trendDays > 0 && sorted.length > trendDays ? sorted.slice(-trendDays) : sorted
    return sliced.map((p) => ({
      dateLabel: formatShortYmd(p.stayDate),
      averageLos: Number((p.averageLos ?? 0).toFixed(2)),
      reservations: p.reservations,
    }))
  }, [losData?.daily, trendDays])

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-800">Avg. Length of Stay Trend</h3>
          <p className="text-[11px] text-slate-400">Daily average nights per reservation</p>
        </div>
        {losData && (
          <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
            Avg {losData.averageLos.toFixed(2)} nights
          </span>
        )}
      </div>

      <div className="h-[220px]">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-50" />
        ) : series.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            No daily LOS data for selected period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="fillLosTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="dateLabel"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                dy={6}
                minTickGap={18}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                tickFormatter={(v) => `${v}N`}
                width={36}
              />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                formatter={(value: any, _name: any, entry: any) => [
                  `${Number(value).toFixed(2)} nights (${entry?.payload?.reservations ?? 0} res.)`,
                  'Avg. LOS',
                ]}
              />
              <Area
                type="monotone"
                dataKey="averageLos"
                stroke="#8B5CF6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#fillLosTrend)"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

// ─── Section 3b: Occupied vs Available Rooms (LIVE — management/dashboard) ───

function RoomCapacityBreakdownChart({
  managementData,
  status,
  trendDays,
}: {
  managementData?: ManagementDashboardData
  status: AsyncStatus
  trendDays: number
}) {
  const loading = status === 'idle' || status === 'loading'

  const series = useMemo(
    () => aggregateManagementDaily(managementData?.daily, trendDays || undefined),
    [managementData?.daily, trendDays]
  )

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-800">Occupied vs Available Rooms</h3>
          <p className="text-[11px] text-slate-400">Daily room inventory breakdown</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
          <span className="text-[11px] text-slate-500">Occupied</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#22C55E]" />
          <span className="text-[11px] text-slate-500">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" />
          <span className="text-[11px] text-slate-500">Maintenance</span>
        </div>
      </div>

      <div className="h-[200px]">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-50" />
        ) : series.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            No room inventory breakdown for selected period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="dateLabel"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                dy={6}
                minTickGap={18}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 10 }}
                width={36}
              />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
              />
              <Bar dataKey="occupiedRooms" name="Occupied" stackId="rooms" fill="#2563EB" radius={[0, 0, 0, 0]} />
              <Bar dataKey="availableRooms" name="Available" stackId="rooms" fill="#22C55E" radius={[0, 0, 0, 0]} />
              <Bar dataKey="maintenanceRooms" name="Maintenance" stackId="rooms" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

function DailyOccupancyReportSection({
  data,
  status,
  error,
  page,
  onPageChange,
  onRetry,
}: {
  data?: DailyOccupancyReport
  status: AsyncStatus
  error?: string
  page: number
  onPageChange: React.Dispatch<React.SetStateAction<number>>
  onRetry: () => void
}) {
  const currency = data?.currency ?? data?.summary.currency ?? ''
  const formatMoney = (value: number) => `${currency} ${value.toFixed(2)}`.trim()

  return (
    <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">Daily Occupancy, ADR &amp; RevPAR</h3>
        <p className="mt-1 text-[11px] text-slate-500">
          Occupancy and room revenue for the selected date range and room type.
        </p>
      </div>

      {(status === 'idle' || status === 'loading') && (
        <div className="grid gap-3 md:grid-cols-5" aria-label="Loading daily occupancy report">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-lg bg-slate-50" />
          ))}
          <div className="h-48 animate-pulse rounded-lg bg-slate-50 md:col-span-5" />
        </div>
      )}

      {status === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 p-4 text-red-600">
          <div className="flex items-center gap-2 text-[13px]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error ?? 'Failed to load the daily occupancy report.'}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {status === 'succeeded' && data && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              { label: 'Inventory room nights', value: data.summary.totalInventoryRoomNights.toLocaleString() },
              { label: 'Occupied room nights', value: data.summary.occupiedRoomNights.toLocaleString() },
              { label: 'Occupancy', value: `${data.summary.occupancyPercentage.toFixed(1)}%` },
              { label: 'ADR', value: formatMoney(data.summary.adr) },
              { label: 'RevPAR', value: formatMoney(data.summary.revPar) },
            ].map((metric) => (
              <div key={metric.label} className="rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-3">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{metric.label}</p>
                <p className="mt-1 text-base font-semibold text-slate-800">{metric.value}</p>
              </div>
            ))}
          </div>

          {data.dailyRows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
              No daily occupancy data for the selected filters.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500">
                      {['Date', 'Inventory', 'Occupied', 'Available', 'Occupancy', 'Room Revenue', 'ADR', 'RevPAR'].map((label) => (
                        <th key={label} className="px-3 py-2 font-medium">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.dailyRows.map((row) => (
                      <tr key={row.date} className="border-b border-slate-50 text-slate-700 last:border-0">
                        <td className="whitespace-nowrap px-3 py-2.5 font-medium">{row.date.slice(0, 10)}</td>
                        <td className="px-3 py-2.5">{row.totalInventoryRooms.toLocaleString()}</td>
                        <td className="px-3 py-2.5">{row.occupiedRooms.toLocaleString()}</td>
                        <td className="px-3 py-2.5">{row.availableRooms.toLocaleString()}</td>
                        <td className="px-3 py-2.5">{row.occupancyPercentage.toFixed(1)}%</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.roomRevenue)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.adr)}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{formatMoney(row.revPar)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {data.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">
                    Page {data.page} of {data.totalPages} · {data.totalCount.toLocaleString()} days
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => onPageChange(page - 1)}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= data.totalPages}
                      onClick={() => onPageChange(page + 1)}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  )
}

function OccupancyReportPanel() {
  const [kind, setKind] = useState<OccupancyReportKind>('alos')
  const [filters, setFilters] = useState<OccupancyReportParams>({
    fromDate: '',
    toDate: '',
    roomTypeId: '',
    page: 1,
    pageSize: 25,
  })
  const [report, setReport] = useState<Record<string, unknown> | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')

  async function loadReport(page = filters.page ?? 1) {
    setStatus('loading')
    setError('')
    try {
      setReport(await getOccupancyReport(kind, { ...filters, page }))
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load occupancy report')
      setStatus('failed')
    }
  }

  async function exportReport(format: 'excel' | 'pdf') {
    try {
      const result = await exportOccupancyReport(kind, format, filters)
      const url = URL.createObjectURL(result.blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = result.filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export occupancy report')
      setStatus('failed')
    }
  }

  const rows = (() => {
    if (!report) return [] as Array<Record<string, unknown>>
    for (const key of ['items', 'rows', 'daily', 'roomTypes', 'occupancy']) {
      const value = report[key]
      if (Array.isArray(value)) {
        return value.filter((item): item is Record<string, unknown> =>
          !!item && typeof item === 'object',
        )
      }
    }
    return [] as Array<Record<string, unknown>>
  })()

  const columns = rows.length
      ? Array.from(new Set(rows.flatMap((row) => Object.keys(row)).filter((key) => key !== 'id'))).slice(0, 8)
      : []
  const currentPage = typeof report?.page === 'number' && report.page > 0
    ? report.page
    : filters.page ?? 1
  const reportedTotalPages = typeof report?.totalPages === 'number' &&
      Number.isFinite(report.totalPages) && report.totalPages >= 0
    ? Math.max(1, Math.ceil(report.totalPages))
    : undefined
  const totalCount = typeof report?.totalCount === 'number' &&
      Number.isFinite(report.totalCount) && report.totalCount >= 0
    ? report.totalCount
    : undefined
  const totalPages = reportedTotalPages ??
    (totalCount !== undefined
      ? Math.max(1, Math.ceil(totalCount / (filters.pageSize ?? 25)))
      : undefined)

  return (
    <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Occupancy Report Details</h2>
          <p className="mt-1 text-xs text-slate-500">
            Run a guide-specific occupancy report and export its live result.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void exportReport('excel')}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            Excel
          </button>
          <button
            type="button"
            onClick={() => void exportReport('pdf')}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            PDF
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {OCCUPANCY_REPORT_KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              setKind(option.id)
              setFilters((current) => ({ ...current, page: 1 }))
              setReport(null)
              setStatus('idle')
              setError('')
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              kind === option.id
                ? 'border-[#0B4EA2] bg-blue-50 text-[#0B4EA2]'
                : 'border-slate-200 text-slate-600'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="text-xs font-semibold text-slate-600">
          From date
          <input
            type="date"
            value={filters.fromDate ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, fromDate: event.target.value, page: 1 }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          To date
          <input
            type="date"
            value={filters.toDate ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, toDate: event.target.value, page: 1 }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Room type ID
          <input
            value={filters.roomTypeId ?? ''}
            onChange={(event) =>
              setFilters((current) => ({ ...current, roomTypeId: event.target.value, page: 1 }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Page size
          <select
            value={filters.pageSize ?? 25}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                pageSize: Number(event.target.value),
                page: 1,
              }))
            }
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
          >
            {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => void loadReport()}
          disabled={status === 'loading'}
          className="rounded-lg bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {status === 'loading' ? 'Loading...' : 'Run Report'}
        </button>
      </div>

      {status === 'failed' && (
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {status === 'succeeded' && report && (
        <div className="mt-5">
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Report', report.reportTitle ?? report.reportType ?? kind],
              ['From', report.fromDate ?? filters.fromDate ?? '-'],
              ['To', report.toDate ?? filters.toDate ?? '-'],
              ['Total Count', totalCount ?? '-'],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-lg border border-slate-100 p-3">
                <p className="text-[10px] font-medium uppercase text-slate-500">{String(label)}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{String(value)}</p>
              </div>
            ))}
          </div>

          {rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>{columns.map((column) => <th key={column} className="px-3 py-3">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? row.referenceId ?? index)}>
                      {columns.map((column) => (
                        <td key={column} className="px-3 py-3">
                          {row[column] == null
                            ? '-'
                            : typeof row[column] === 'object'
                              ? '—'
                              : String(row[column])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-100 py-10 text-center text-sm text-slate-500">
              No detail rows were returned.
            </div>
          )}
          {((totalPages !== undefined && totalPages > 1) || currentPage > 1) && (
            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const page = currentPage - 1
                  setFilters((current) => ({ ...current, page }))
                  void loadReport(page)
                }}
                disabled={currentPage <= 1}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {currentPage}{totalPages !== undefined ? ` of ${totalPages}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  const page = currentPage + 1
                  setFilters((current) => ({ ...current, page }))
                  void loadReport(page)
                }}
                disabled={
                  totalPages === undefined ||
                  currentPage >= totalPages
                }
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function OccupancyForecastTab({
  data,
  status,
  error,
  losData,
  losStatus,
  managementData,
  managementStatus,
  dailyOccupancyData,
  dailyOccupancyStatus,
  dailyOccupancyError,
  dailyOccupancyPage,
  onDailyOccupancyPageChange,
  onRetryDailyOccupancy,
  trendDays,
  onTrendDaysChange,
}: OccupancyForecastTabProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Error banner */}
      {status === 'failed' && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-600">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-[13px] font-medium">{error ?? 'Failed to load occupancy forecast. Please try again.'}</span>
        </div>
      )}

      {/* 5 KPI stat cards — live */}
      <OccupancyKpiCards data={data} status={status} />

      {/* Forecast calendar + Occupancy Trend — live */}
      <div className="flex gap-4 items-stretch">
        {status === 'idle' || status === 'loading'
          ? <div className="flex-1 rounded-xl border border-slate-100 bg-white p-5 shadow-sm animate-pulse h-64" />
          : <ForecastCalendar forecastDays={data?.forecastDays ?? []} />
        }
        <OccupancyTrendChart data={data} trendDays={trendDays} onTrendDaysChange={onTrendDaysChange} />
      </div>

      {/* Avg. Length of Stay Trend + Occupied vs Available Rooms — live */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LosTrendChart losData={losData} status={losStatus} trendDays={trendDays} />
        <RoomCapacityBreakdownChart
          managementData={managementData}
          status={managementStatus}
          trendDays={trendDays}
        />
      </div>

      <DailyOccupancyReportSection
        data={dailyOccupancyData}
        status={dailyOccupancyStatus}
        error={dailyOccupancyError}
        page={dailyOccupancyPage}
        onPageChange={onDailyOccupancyPageChange}
        onRetry={onRetryDailyOccupancy}
      />

      <OccupancyReportPanel />
    </div>
  )
}
