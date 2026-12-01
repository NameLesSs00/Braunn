import { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store/store'
import { 
  fetchKpiDashboard, 
  fetchRevenueAnalytics, 
  fetchOccupancyForecast,
  fetchPaceReport,
  fetchChannelPerformance,
  fetchCancellationReport,
  fetchManagementDashboard,
  fetchManagementLos,
  fetchDailyCheckinsReport,
  fetchProductionReport,
} from '../../features/reports/reportsSlice'
import { fetchRoomTypes } from '../../features/roomTypes/roomTypesSlice'
import { fetchRooms } from '../../features/rooms/roomsSlice'
import { ReportTabs } from './components/ReportTabs'
import { ReportFilters } from './components/ReportFilters'
import { ReportCards } from './components/ReportCards'
import { KpiTrendCharts } from './components/KpiTrendCharts'
import { KpiOverviewSection } from './components/KpiOverviewSection'
import { KpiArrivalsAndExportSection } from './components/KpiArrivalsAndExportSection'
import { RevenueAnalyticsTab } from './components/RevenueAnalyticsTab'
import { OccupancyForecastTab } from './components/OccupancyForecastTab'
import { PaceReportTab } from './components/PaceReportTab'
import { ChannelPerformanceTab } from './components/ChannelPerformanceTab'
import { CancellationTab } from './components/CancellationTab'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const FORECAST_TABS = new Set(['occupancy', 'pace'])

function toLocalYmd(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDaysYmd(date: Date, days: number): string {
  return toLocalYmd(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days))
}

/** Returns local YYYY-MM-DD string for today */
function getToday(): string {
  return toLocalYmd(new Date())
}

/**
 * Returns default { from, to } local YYYY-MM-DD range per report tab:
 * - Forecast/Pace tabs ('occupancy', 'pace'): today .. +30 days
 * - Historical tabs: month-to-date, or trailing 30 days on the 1st of a month
 *   so StartDate and EndDate never collapse to a single day.
 */
function getDefaultDateRange(tab: string): { from: string; to: string } {
  const now = new Date()
  const today = toLocalYmd(now)

  if (FORECAST_TABS.has(tab)) {
    return {
      from: today,
      to: addDaysYmd(now, 30),
    }
  }

  if (now.getDate() === 1) {
    return {
      from: addDaysYmd(now, -29),
      to: today,
    }
  }

  return {
    from: toLocalYmd(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: today,
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ReportsPage() {
  const dispatch = useDispatch<AppDispatch>()

  // ── Redux state ──
  const kpiData = useSelector((s: RootState) => s.reports.kpiDashboard.data)
  const kpiStatus = useSelector((s: RootState) => s.reports.kpiDashboard.status)
  const kpiError = useSelector((s: RootState) => s.reports.kpiDashboard.error)

  const revenueData = useSelector((s: RootState) => s.reports.revenueAnalytics.data)
  const revenueStatus = useSelector((s: RootState) => s.reports.revenueAnalytics.status)
  const revenueError = useSelector((s: RootState) => s.reports.revenueAnalytics.error)

  const occupancyData = useSelector((s: RootState) => s.reports.occupancyForecast.data)
  const occupancyStatus = useSelector((s: RootState) => s.reports.occupancyForecast.status)
  const occupancyError = useSelector((s: RootState) => s.reports.occupancyForecast.error)

  const paceData = useSelector((s: RootState) => s.reports.paceReport.data)
  const paceStatus = useSelector((s: RootState) => s.reports.paceReport.status)
  const paceError = useSelector((s: RootState) => s.reports.paceReport.error)

  const channelData = useSelector((s: RootState) => s.reports.channelPerformance.data)
  const channelStatus = useSelector((s: RootState) => s.reports.channelPerformance.status)
  const channelError = useSelector((s: RootState) => s.reports.channelPerformance.error)

  const cancellationData = useSelector((s: RootState) => s.reports.cancellationReport.data)
  const cancellationStatus = useSelector((s: RootState) => s.reports.cancellationReport.status)
  const cancellationError = useSelector((s: RootState) => s.reports.cancellationReport.error)

  const managementData = useSelector((s: RootState) => s.reports.managementDashboard.data)
  const managementStatus = useSelector((s: RootState) => s.reports.managementDashboard.status)

  const losData = useSelector((s: RootState) => s.reports.managementLos.data)
  const losStatus = useSelector((s: RootState) => s.reports.managementLos.status)

  const dailyCheckinsData = useSelector((s: RootState) => s.reports.dailyCheckins.data)
  const dailyCheckinsStatus = useSelector((s: RootState) => s.reports.dailyCheckins.status)

  const productionData = useSelector((s: RootState) => s.reports.productionReport.data)
  const productionStatus = useSelector((s: RootState) => s.reports.productionReport.status)

  const rooms = useSelector((s: RootState) => s.rooms.items)
  const roomsStatus = useSelector((s: RootState) => s.rooms.status)

  const roomTypes = useSelector((s: RootState) => s.roomTypes.items)
  const roomTypesLoading = useSelector((s: RootState) => s.roomTypes.status === 'loading')

  // ── Tab ──
  const [activeTab, setActiveTab] = useState('kpi')

  // ── Filters — smart defaults per tab type until user customizes ──
  const [hasCustomDates, setHasCustomDates] = useState(false)
  const [dateFrom, setDateFrom] = useState(() => getDefaultDateRange('kpi').from)
  const [dateTo, setDateTo] = useState(() => getDefaultDateRange('kpi').to)
  const [roomTypeId, setRoomTypeId] = useState('')          // '' = All Room Types
  const [reservationSource, setReservationSource] = useState('') // '' = All Sources

  const handleDateFromChange = (val: string) => {
    if (!val) return
    setHasCustomDates(true)
    setDateFrom(val)
    if (dateTo && val > dateTo) {
      setDateTo(val)
    }
  }

  const handleDateToChange = (val: string) => {
    if (!val) return
    setHasCustomDates(true)
    setDateTo(val)
    if (dateFrom && val < dateFrom) {
      setDateFrom(val)
    }
  }

  const handleTabChange = (nextTab: string) => {
    if (!hasCustomDates) {
      const nextRange = getDefaultDateRange(nextTab)
      setDateFrom(nextRange.from)
      setDateTo(nextRange.to)
    }
    setActiveTab(nextTab)
  }

  // Occupancy & Pace specific filter
  const [trendDays, setTrendDays] = useState(7)

  // ── Fetch room types & rooms once on mount ──
  useEffect(() => {
    dispatch(fetchRoomTypes())
    dispatch(fetchRooms({ pageNumber: 1, pageSize: 1000 }))
  }, [dispatch])

  // ── Fetch functions ──
  const mapBookingTypeFilter = (src: string): string | undefined => {
    if (!src) return undefined
    if (src === 'Online') return 'OTA'
    if (src === 'Corporate' || src === 'Direct' || src === 'Walk-in') return src
    return undefined
  }

  const getEffectiveRange = useCallback(
    (tab: string) => {
      const fallback = getDefaultDateRange(tab)
      return {
        startDate: dateFrom || fallback.from,
        endDate: dateTo || fallback.to,
      }
    },
    [dateFrom, dateTo]
  )

  const fetchKpi = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('kpi')
    dispatch(
      fetchKpiDashboard({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
    dispatch(
      fetchManagementDashboard({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        sourceType: reservationSource || undefined,
      })
    )
    dispatch(
      fetchChannelPerformance({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
    dispatch(fetchDailyCheckinsReport(getToday()))
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource])

  const fetchRevenue = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('revenue')
    dispatch(
      fetchRevenueAnalytics({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
    dispatch(
      fetchManagementDashboard({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        sourceType: reservationSource || undefined,
      })
    )
    dispatch(
      fetchChannelPerformance({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
    dispatch(
      fetchProductionReport({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        bookingType: mapBookingTypeFilter(reservationSource),
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource])

  const fetchOccupancy = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('occupancy')
    dispatch(
      fetchOccupancyForecast({
        startDate,
        endDate,
        trendDays,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
    dispatch(
      fetchManagementLos({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        sourceType: reservationSource || undefined,
      })
    )
    dispatch(
      fetchManagementDashboard({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        sourceType: reservationSource || undefined,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource, trendDays])

  const fetchPace = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('pace')
    dispatch(
      fetchPaceReport({
        startDate,
        endDate,
        trendDays,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource, trendDays])

  const fetchChannel = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('channel')
    dispatch(
      fetchChannelPerformance({
        startDate,
        endDate,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource])

  const fetchCancellation = useCallback(() => {
    const { startDate, endDate } = getEffectiveRange('cancellation')
    dispatch(
      fetchCancellationReport({
        startDate,
        endDate,
        trendDays,
        roomTypeId: roomTypeId || undefined,
        reservationSource: reservationSource || undefined,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource, trendDays])

  // ── Auto-fetch when tab is activated or trendDays changes ──
  useEffect(() => {
    if (activeTab === 'kpi') fetchKpi()
    if (activeTab === 'revenue') fetchRevenue()
    if (activeTab === 'occupancy') fetchOccupancy()
    if (activeTab === 'pace') fetchPace()
    if (activeTab === 'channel') fetchChannel()
    if (activeTab === 'cancellation') fetchCancellation()
  }, [activeTab, trendDays]) // eslint-disable-line react-hooks/exhaustive-deps
  // Note: intentionally only re-runs when tab/trendDays changes, not on general filter changes.
  // Filters are applied explicitly via the "Apply Filters" button.

  const handleApplyFilters = () => {
    if (activeTab === 'kpi') fetchKpi()
    if (activeTab === 'revenue') fetchRevenue()
    if (activeTab === 'occupancy') fetchOccupancy()
    if (activeTab === 'pace') fetchPace()
    if (activeTab === 'channel') fetchChannel()
    if (activeTab === 'cancellation') fetchCancellation()
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Tabs Navigation */}
      <ReportTabs activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Filters panel — shared across all tabs */}
      <ReportFilters
        dateFrom={dateFrom}
        setDateFrom={handleDateFromChange}
        dateTo={dateTo}
        setDateTo={handleDateToChange}
        roomTypeId={roomTypeId}
        setRoomTypeId={setRoomTypeId}
        reservationSource={reservationSource}
        setReservationSource={setReservationSource}
        roomTypes={roomTypes}
        roomTypesLoading={roomTypesLoading}
        onApply={handleApplyFilters}
      />

      {/* ── Tab 1: KPI Dashboard ── */}
      {activeTab === 'kpi' && (
        <>
          <ReportCards data={kpiData} status={kpiStatus} error={kpiError} />
          <KpiTrendCharts
            data={managementData}
            status={managementStatus}
            currency={kpiData?.currency ?? 'USD'}
          />
          <KpiOverviewSection
            rooms={rooms}
            roomsStatus={roomsStatus}
            roomTypeId={roomTypeId}
            channelData={channelData}
            channelStatus={channelStatus}
          />
          <KpiArrivalsAndExportSection
            dailyCheckins={dailyCheckinsData}
            status={dailyCheckinsStatus}
          />
        </>
      )}

      {/* ── Tab 2: Revenue Analytics ── */}
      {activeTab === 'revenue' && (
        <RevenueAnalyticsTab
          data={revenueData}
          status={revenueStatus}
          error={revenueError}
          managementData={managementData}
          managementStatus={managementStatus}
          channelData={channelData}
          channelStatus={channelStatus}
          productionData={productionData}
          productionStatus={productionStatus}
        />
      )}

      {/* ── Tab 3: Occupancy & Forecast ── */}
      {activeTab === 'occupancy' && (
        <OccupancyForecastTab
          data={occupancyData}
          status={occupancyStatus}
          error={occupancyError}
          losData={losData}
          losStatus={losStatus}
          managementData={managementData}
          managementStatus={managementStatus}
          trendDays={trendDays}
          onTrendDaysChange={setTrendDays}
        />
      )}

      {/* ── Tab 4: Pace Report ── */}
      {activeTab === 'pace' && (
        <PaceReportTab 
          data={paceData} 
          status={paceStatus} 
          error={paceError} 
          trendDays={trendDays} 
          onTrendDaysChange={setTrendDays} 
        />
      )}

      {/* ── Tab 5: Channel Performance ── */}
      {activeTab === 'channel' && (
        <ChannelPerformanceTab 
          data={channelData} 
          status={channelStatus} 
          error={channelError} 
        />
      )}

      {/* ── Tab 6: Cancellation & No Show ── */}
      {activeTab === 'cancellation' && (
        <CancellationTab 
          data={cancellationData}
          status={cancellationStatus}
          error={cancellationError}
          trendDays={trendDays}
          onTrendDaysChange={setTrendDays}
        />
      )}

      {/* ── Other tabs: placeholder ── */}
      {!['kpi', 'revenue', 'occupancy', 'pace', 'channel', 'cancellation'].includes(activeTab) && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-slate-400 text-[14px]">
          This report view is coming soon.
        </div>
      )}
    </div>
  )
}
