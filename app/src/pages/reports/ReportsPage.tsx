import { useState, useEffect, useCallback, type MouseEventHandler } from 'react'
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
  fetchReservationsPeriodReport,
  fetchDailyOccupancyReport,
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
import { ReservationsPeriodTab } from './components/ReservationsPeriodTab'
import { DailyRevenueTab } from './components/DailyRevenueTab'
import { ManagementRecordReportTab } from './components/ManagementRecordReportTab'
import { HotelDailySummaryReportTab } from './components/HotelDailySummaryReportTab'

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

function mapBookingTypeFilter(src: string): string | undefined {
  if (!src) return undefined
  if (src === 'Online') return 'OTA'
  if (src === 'Corporate' || src === 'Direct' || src === 'Walk-in') return src
  return undefined
}

function mapReservationSourceFilter(source: string): string | undefined {
  if (!source) return undefined
  return source === 'Online' ? 'OTA' : source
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
  const reservationsPeriodData = useSelector((s: RootState) => s.reports.reservationsPeriod.data)
  const reservationsPeriodStatus = useSelector((s: RootState) => s.reports.reservationsPeriod.status)
  const reservationsPeriodError = useSelector((s: RootState) => s.reports.reservationsPeriod.error)
  const dailyOccupancyData = useSelector((s: RootState) => s.reports.dailyOccupancy.data)
  const dailyOccupancyStatus = useSelector((s: RootState) => s.reports.dailyOccupancy.status)
  const dailyOccupancyError = useSelector((s: RootState) => s.reports.dailyOccupancy.error)

  const rooms = useSelector((s: RootState) => s.rooms.items)
  const roomsStatus = useSelector((s: RootState) => s.rooms.status)

  const roomTypes = useSelector((s: RootState) => s.roomTypes.items)
  const roomTypesLoading = useSelector((s: RootState) => s.roomTypes.status === 'loading')

  // ── Tab ──
  const [activeTab, setActiveTab] = useState('kpi')
  const [reservationsPage, setReservationsPage] = useState(1)
  const [dailyOccupancyPage, setDailyOccupancyPage] = useState(1)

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

  const handleTabChange: MouseEventHandler<HTMLButtonElement> = (event) => {
    const nextTab = event.currentTarget.dataset.tabId
    if (!nextTab) return
    if (!hasCustomDates) {
      const nextRange = getDefaultDateRange(nextTab)
      setDateFrom(nextRange.from)
      setDateTo(nextRange.to)
    }
    if (nextTab === 'reservations') setReservationsPage(1)
    if (nextTab === 'occupancy') setDailyOccupancyPage(1)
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

  const fetchReservations = useCallback((page: number) => {
    const { startDate, endDate } = getEffectiveRange('reservations')
    dispatch(
      fetchReservationsPeriodReport({
        fromDate: startDate,
        toDate: endDate,
        roomTypeId: roomTypeId || undefined,
        sourceType: mapReservationSourceFilter(reservationSource),
        page,
        pageSize: 10,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId, reservationSource])

  const fetchDailyOccupancy = useCallback((page: number) => {
    const { startDate, endDate } = getEffectiveRange('occupancy')
    dispatch(
      fetchDailyOccupancyReport({
        fromDate: startDate,
        toDate: endDate,
        roomTypeId: roomTypeId || undefined,
        page,
        pageSize: 10,
      })
    )
  }, [dispatch, getEffectiveRange, roomTypeId])

  // ── Auto-fetch when a report tab, trend range, or reservation page changes ──
  useEffect(() => {
    if (activeTab === 'kpi') fetchKpi()
    if (activeTab === 'revenue') fetchRevenue()
    if (activeTab === 'occupancy') fetchOccupancy()
    if (activeTab === 'pace') fetchPace()
    if (activeTab === 'channel') fetchChannel()
    if (activeTab === 'cancellation') fetchCancellation()
    if (activeTab === 'reservations') fetchReservations(reservationsPage)
  }, [activeTab, trendDays, reservationsPage]) // eslint-disable-line react-hooks/exhaustive-deps
  // General filters are applied explicitly with the "Apply Filters" button.

  useEffect(() => {
    if (activeTab === 'occupancy') fetchDailyOccupancy(dailyOccupancyPage)
  }, [activeTab, dailyOccupancyPage]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleApplyFilters = () => {
    if (activeTab === 'kpi') fetchKpi()
    if (activeTab === 'revenue') fetchRevenue()
    if (activeTab === 'occupancy') {
      fetchOccupancy()
      setDailyOccupancyPage(1)
      fetchDailyOccupancy(1)
    }
    if (activeTab === 'pace') fetchPace()
    if (activeTab === 'channel') fetchChannel()
    if (activeTab === 'cancellation') fetchCancellation()
    if (activeTab === 'reservations') {
      setReservationsPage(1)
      fetchReservations(1)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Tabs Navigation */}
      <ReportTabs activeTab={activeTab} onTabChange={handleTabChange} />

      {activeTab !== 'dailyRevenue' &&
        activeTab !== 'departmentPerformance' &&
        activeTab !== 'reservationsWithoutDeposit' &&
        activeTab !== 'hotelDailySummary' && (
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
      )}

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
          dailyOccupancyData={dailyOccupancyData}
          dailyOccupancyStatus={dailyOccupancyStatus}
          dailyOccupancyError={dailyOccupancyError}
          dailyOccupancyPage={dailyOccupancyPage}
          onDailyOccupancyPageChange={setDailyOccupancyPage}
          onRetryDailyOccupancy={() => fetchDailyOccupancy(dailyOccupancyPage)}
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

      {activeTab === 'reservations' && (
        <ReservationsPeriodTab
          data={reservationsPeriodData}
          status={reservationsPeriodStatus}
          error={reservationsPeriodError}
          page={reservationsPage}
          onPageChange={setReservationsPage}
          onRetry={() => fetchReservations(reservationsPage)}
        />
      )}

      {activeTab === 'dailyRevenue' && <DailyRevenueTab />}
      {activeTab === 'departmentPerformance' && (
        <ManagementRecordReportTab reportKind="departmentPerformance" />
      )}
      {activeTab === 'reservationsWithoutDeposit' && (
        <ManagementRecordReportTab reportKind="reservationsWithoutDeposit" />
      )}
      {activeTab === 'hotelDailySummary' && <HotelDailySummaryReportTab />}

      {/* ── Other tabs: placeholder ── */}
      {![
        'kpi',
        'revenue',
        'occupancy',
        'pace',
        'channel',
        'cancellation',
        'reservations',
        'dailyRevenue',
        'departmentPerformance',
        'reservationsWithoutDeposit',
        'hotelDailySummary',
      ].includes(activeTab) && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-slate-400 text-[14px]">
          This report view is coming soon.
        </div>
      )}
    </div>
  )
}
