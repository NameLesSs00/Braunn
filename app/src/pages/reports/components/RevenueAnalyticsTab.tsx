import React, { useMemo, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  MdAttachMoney,
  MdHotel,
  MdRestaurant,
  MdSell,
  MdPercent,
  MdReceipt,
} from 'react-icons/md'
import { TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react'
import type {
  RevenueAnalyticsData,
  KpiMetric,
  ManagementDashboardData,
  ChannelPerformanceData,
  ProductionReportData,
} from '../../../models/Report'
import { aggregateManagementDaily } from '../utils/reportAggregations'
import { ReportExportActions } from './ReportExportActions'

// ─── Types ────────────────────────────────────────────────────────────────────

type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface RevenueAnalyticsTabProps {
  data?: RevenueAnalyticsData
  status: AsyncStatus
  error?: string
  managementData?: ManagementDashboardData
  managementStatus: AsyncStatus
  channelData?: ChannelPerformanceData
  channelStatus: AsyncStatus
  productionData?: ProductionReportData
  productionStatus: AsyncStatus
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtCurrency(value: number) {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function trendBadge(metric: KpiMetric): string {
  if (metric.changePercentage != null) {
    const sign = metric.changePercentage > 0 ? '+' : ''
    return `${sign}${metric.changePercentage.toFixed(1)}%`
  }
  if (metric.changeValue !== 0) {
    const sign = metric.changeValue > 0 ? '+' : ''
    return `${sign}${metric.changeValue.toFixed(1)}`
  }
  return '—'
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-4 shadow-sm animate-pulse">
      <div className="h-10 w-10 rounded-full bg-slate-100 mb-3" />
      <div className="h-3 w-20 rounded bg-slate-100 mb-1.5" />
      <div className="h-6 w-28 rounded bg-slate-100 mb-2" />
      <div className="h-3 w-16 rounded bg-slate-100" />
    </div>
  )
}

// ─── KPI Cards ────────────────────────────────────────────────────────────────

interface KpiCardDef {
  id: string
  label: string
  icon: React.ElementType
  iconColor: string
  iconBg: string
  metric: KpiMetric
  isDeduction?: boolean
  currency: string
}

function RevenueKpiCard({ card }: { card: KpiCardDef }) {
  const { icon: Icon, metric, isDeduction, currency } = card
  const trendUp = metric.trend === 'Up'
  const trendNeutral = metric.trend === 'Neutral'
  const TrendIcon = trendNeutral ? Minus : trendUp ? TrendingUp : TrendingDown
  const trendColor = trendNeutral
    ? 'text-slate-400'
    : metric.positiveChange === true
      ? 'text-green-600'
      : metric.positiveChange === false
        ? 'text-red-400'
        : 'text-slate-400'
  const iconColor = trendNeutral
    ? 'text-slate-400'
    : metric.positiveChange === true
      ? 'text-green-500'
      : 'text-red-400'

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full shrink-0"
          style={{ backgroundColor: card.iconBg }}
        >
          <Icon size={20} style={{ color: card.iconColor }} />
        </div>
      </div>
      <span className="text-[11px] font-medium text-slate-500 mb-0.5">{card.label}</span>
      <div className="flex items-baseline gap-1.5">
        <span
          className="text-[20px] font-bold leading-tight"
          style={{ color: isDeduction ? '#EF4444' : '#1e293b' }}
        >
          {isDeduction ? '-' : ''}{currency} {fmtCurrency(metric.currentValue)}
        </span>
      </div>
      <div className="flex items-center gap-1 mt-1.5">
        <TrendIcon className={`h-3 w-3 shrink-0 ${iconColor}`} />
        <span className={`text-[11px] font-semibold ${trendColor}`}>{trendBadge(metric)}</span>
        <span className="text-[11px] text-slate-400">vs prev. period</span>
      </div>
    </div>
  )
}

function RevenueKpiCards({ data, status }: { data?: RevenueAnalyticsData; status: AsyncStatus }) {
  if (status === 'idle' || status === 'loading') {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }
  if (!data) return null

  const c = data.currency
  const cards: KpiCardDef[] = [
    { id: 'netRevenue', label: 'Net Revenue', icon: MdAttachMoney, iconColor: '#2563EB', iconBg: '#DBEAFE', metric: data.netRevenue, currency: c },
    { id: 'roomRevenue', label: 'Room Revenue', icon: MdHotel, iconColor: '#16A34A', iconBg: '#DCFCE7', metric: data.roomRevenue, currency: c },
    { id: 'fnb', label: 'F&B Revenue', icon: MdRestaurant, iconColor: '#8B5CF6', iconBg: '#EDE9FE', metric: data.foodAndBeverageRevenue, currency: c },
    { id: 'other', label: 'Other Revenue', icon: MdSell, iconColor: '#F59E0B', iconBg: '#FEF3C7', metric: data.otherRevenue, currency: c },
    { id: 'discounts', label: 'Discounts', icon: MdPercent, iconColor: '#EF4444', iconBg: '#FEE2E2', metric: data.discounts, isDeduction: true, currency: c },
    { id: 'taxes', label: 'Taxes', icon: MdReceipt, iconColor: '#64748B', iconBg: '#F1F5F9', metric: data.taxes, currency: c },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => <RevenueKpiCard key={card.id} card={card} />)}
    </div>
  )
}

// ─── Room Revenue Trend (LIVE — from /api/reports/management/dashboard) ──────

function RevenueTrendChart({
  managementData,
  status,
  currency,
}: {
  managementData?: ManagementDashboardData
  status: AsyncStatus
  currency: string
}) {
  const [windowDays, setWindowDays] = useState(14)
  const loading = status === 'idle' || status === 'loading'

  const series = useMemo(
    () => aggregateManagementDaily(managementData?.daily, windowDays || undefined),
    [managementData?.daily, windowDays]
  )

  const latestRevenue = series.length > 0 ? series[series.length - 1].roomRevenue : 0
  const badgeLabel =
    latestRevenue >= 1000
      ? `${currency} ${(latestRevenue / 1000).toFixed(1)}K`
      : `${currency} ${latestRevenue.toFixed(0)}`

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm lg:col-span-2 min-w-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">Room Revenue Trend</h3>
        <select
          value={windowDays}
          onChange={(e) => setWindowDays(Number(e.target.value))}
          className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-slate-600 outline-none cursor-pointer"
        >
          <option value={7}>Last 7 Days</option>
          <option value={14}>Last 14 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={0}>Full Period</option>
        </select>
      </div>
      <div className="h-[220px]">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-50" />
        ) : series.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            No daily revenue data for selected period
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="fillRevTrendLive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} dy={6} minTickGap={16} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : `${v}`} width={44} />
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                labelStyle={{ color: '#64748B', fontWeight: 600 }}
                formatter={(value: any) => [`${currency} ${fmtCurrency(Number(value))}`, 'Room Revenue']}
              />
              <Area type="monotone" dataKey="roomRevenue" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#fillRevTrendLive)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="flex justify-end mt-1">
        <span className="rounded px-2 py-0.5 text-[12px] font-bold text-white" style={{ backgroundColor: '#2563EB' }}>
          {series.length > 0 ? badgeLabel : '—'}
        </span>
      </div>
    </div>
  )
}

// ─── Revenue Breakdown Pie (LIVE — driven by percentageOfTotal) ───────────────

const PIE_COLORS = ['#2563EB', '#8B5CF6', '#F59E0B']

function RevenueBreakdownPie({ data, status }: { data?: RevenueAnalyticsData; status: AsyncStatus }) {
  if (status === 'idle' || status === 'loading') {
    return (
      <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm min-w-0 animate-pulse">
        <div className="h-4 w-36 rounded bg-slate-100 mb-4" />
        <div className="mx-auto h-40 w-40 rounded-full bg-slate-100 mb-4" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-full rounded bg-slate-100" />
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-white p-5 shadow-sm text-xs text-slate-400">
        No breakdown available
      </div>
    )
  }

  const pieData = [
    { name: 'Room Revenue', value: data.roomRevenue.percentageOfTotal ?? 0, amount: data.roomRevenue.currentValue },
    { name: 'F&B Revenue', value: data.foodAndBeverageRevenue.percentageOfTotal ?? 0, amount: data.foodAndBeverageRevenue.currentValue },
    { name: 'Other Revenue', value: data.otherRevenue.percentageOfTotal ?? 0, amount: data.otherRevenue.currentValue },
  ]

  const totalAmount = data.netRevenue.currentValue
  const currency = data.currency ?? ''

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[14px] font-semibold text-slate-800">Revenue Breakdown</h3>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="relative" style={{ width: 160, height: 160 }}>
          <PieChart width={160} height={160}>
            <Pie
              data={pieData}
              cx={75} cy={75}
              innerRadius={52} outerRadius={75}
              dataKey="value"
              strokeWidth={2} stroke="#fff"
            >
              {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie>
          </PieChart>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[13px] font-bold text-slate-800 leading-tight">{fmtCurrency(totalAmount)}</span>
            <span className="text-[9px] text-slate-400 font-medium">{currency}</span>
          </div>
        </div>
        <div className="w-full space-y-1.5">
          {pieData.map((item, i) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-[11px] text-slate-600">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-800">{fmtCurrency(item.amount)}</span>
                <span className="text-[10px] text-slate-400">({item.value.toFixed(1)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Revenue by Booking Type (LIVE — from /api/reports/production) ───────────

function RevenueByBookingTypeCard({
  productionData,
  status,
  currency,
}: {
  productionData?: ProductionReportData
  status: AsyncStatus
  currency: string
}) {
  const loading = status === 'idle' || status === 'loading'

  const grouped = useMemo(() => {
    const rows = productionData?.rows ?? []
    const map = new Map<string, number>()
    for (const r of rows) {
      const key = r.bookingType || 'Other'
      map.set(key, (map.get(key) ?? 0) + r.revenue)
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [productionData?.rows])

  const maxVal = grouped.length > 0 ? Math.max(...grouped.map((g) => g.value), 1) : 1

  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">Revenue by Booking Type</h3>
      </div>
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-6 rounded bg-slate-100" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-slate-400">
          No booking type revenue for selected filters
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {grouped.map((item) => {
            const pct = (item.value / maxVal) * 100
            return (
              <div key={item.name} className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-600 truncate pr-2">{item.name}</span>
                  <span className="text-[11px] font-semibold text-slate-800 shrink-0">
                    {currency} {fmtCurrency(item.value)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Channel Revenue Breakdown Table (LIVE — /api/reports/channel-performance)

function ChannelRevenueTable({
  channelData,
  status,
}: {
  channelData?: ChannelPerformanceData
  status: AsyncStatus
}) {
  const loading = status === 'idle' || status === 'loading'
  const channels = channelData?.channels ?? []
  const summary = channelData?.summary
  const currency = summary?.currency ?? 'USD'
  const totalRoomRevenue = channels.reduce((s, c) => s + c.roomRevenue, 0)
  const totalRoomNights = channels.reduce((s, c) => s + c.roomNights, 0)

  const headers = [
    'Channel', 'Bookings', 'Room Nights', `Room Revenue (${currency})`,
    `Total Revenue (${currency})`, '% of Total', 'ADR', 'RevPAR',
  ]

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-semibold text-slate-800">Revenue by Booking Channel</h3>
      </div>
      {loading ? (
        <div className="h-40 animate-pulse rounded-lg bg-slate-50" />
      ) : channels.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400">
          No channel revenue data available for selected filters
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-slate-100">
                {headers.map((h) => (
                  <th key={h} className="pb-2.5 text-left font-medium text-slate-500 pr-4 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {channels.map((row) => (
                <tr key={row.channelKey} className="hover:bg-slate-50/50">
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{row.channelName}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{row.bookingCount}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{row.roomNights}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{fmtCurrency(row.roomRevenue)}</td>
                  <td className="py-2.5 pr-4 font-semibold text-slate-800">{fmtCurrency(row.revenue)}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{row.revenuePercentage.toFixed(1)}%</td>
                  <td className="py-2.5 pr-4 text-slate-700">{row.adr.toFixed(2)}</td>
                  <td className="py-2.5 text-slate-700">{row.revPar.toFixed(2)}</td>
                </tr>
              ))}
              {summary && (
                <tr className="border-t border-slate-200 bg-slate-50/40">
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">Total</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">{summary.totalBookings}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">{totalRoomNights}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">{fmtCurrency(totalRoomRevenue)}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">{fmtCurrency(summary.totalRevenue)}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">100%</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B4EA2]">{summary.adr.toFixed(2)}</td>
                  <td className="py-2.5 font-bold text-[#0B4EA2]">
                    {channels.length > 0
                      ? (channels.reduce((s, c) => s + c.revPar, 0) / channels.length).toFixed(2)
                      : '0.00'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function RevenueAnalyticsTab({
  data,
  status,
  error,
  managementData,
  managementStatus,
  channelData,
  channelStatus,
  productionData,
  productionStatus,
}: RevenueAnalyticsTabProps) {
  const currency = data?.currency ?? channelData?.summary.currency ?? 'USD'

  return (
    <div className="flex flex-col gap-5">
      {status === 'failed' && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-600">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-[13px] font-medium">{error ?? 'Failed to load revenue analytics. Please try again.'}</span>
        </div>
      )}

      {/* KPI Cards — live */}
      <RevenueKpiCards data={data} status={status} />

      {/* Charts row: 50% Trend + 25% Breakdown Pie + 25% Booking Type — all live */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 items-stretch">
        <RevenueTrendChart
          managementData={managementData}
          status={managementStatus}
          currency={currency}
        />
        <RevenueBreakdownPie data={data} status={status} />
        <RevenueByBookingTypeCard
          productionData={productionData}
          status={productionStatus}
          currency={currency}
        />
      </div>

      {/* Channel Revenue table — live */}
      <ChannelRevenueTable channelData={channelData} status={channelStatus} />

      <ReportExportActions />
    </div>
  )
}
