import { API_BASE_URL, apiRequest, unwrapApiResponse } from './apiClient'
import { clearAuth, getAccessToken } from '../utils/authUtils'
import type {
  DailyCheckinsData,
  FinancialSummaryData,
  KpiDashboardData,
  RevenueAnalyticsData,
  OccupancyForecastData,
  PaceReportData,
  ChannelPerformanceData,
  CancellationReportData,
  ProductionReportData,
  ProductionReportParams,
  ManagementDashboardData,
  LosReportData,
  ManagementReportParams,
} from '../../models/Report'


export function getDailyCheckinsReport(date: string, signal?: AbortSignal) {
  const qp = `date=${encodeURIComponent(date)}`
  return apiRequest<unknown>({ 
    method: 'GET', 
    path: `pms/reports/daily-checkins?${qp}`, 
    signal 
  }).then((r) => unwrapApiResponse<DailyCheckinsData>(r))
}

export function getFinancialSummaryReport(startDate: string, endDate: string, signal?: AbortSignal) {
  const qp = `startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
  return apiRequest<unknown>({ 
    method: 'GET', 
    path: `pms/reports/financial-summary?${qp}`, 
    signal 
  }).then((r) => unwrapApiResponse<FinancialSummaryData>(r))
}

type BaseReportParams = {
  startDate: string
  endDate: string
  roomTypeId?: string
  reservationSource?: string
}

function buildBaseQp(params: BaseReportParams) {
  const qp = new URLSearchParams({ StartDate: params.startDate, EndDate: params.endDate })
  if (params.roomTypeId) qp.set('RoomTypeId', params.roomTypeId)
  if (params.reservationSource) qp.set('ReservationSource', params.reservationSource)
  return qp
}

export function getKpiDashboard(params: BaseReportParams, signal?: AbortSignal) {
  return apiRequest<KpiDashboardData>({
    method: 'GET',
    path: `reports/kpi-dashboard?${buildBaseQp(params).toString()}`,
    signal,
  })
}

export function getRevenueAnalytics(params: BaseReportParams, signal?: AbortSignal) {
  return apiRequest<RevenueAnalyticsData>({
    method: 'GET',
    path: `reports/revenue-analytics?${buildBaseQp(params).toString()}`,
    signal,
  })
}

export function getOccupancyForecast(
  params: BaseReportParams & { trendDays: number },
  signal?: AbortSignal
) {
  const qp = buildBaseQp(params)
  qp.set('trendDays', String(params.trendDays))
  return apiRequest<OccupancyForecastData>({
    method: 'GET',
    path: `reports/occupancy-forecast?${qp.toString()}`,
    signal,
  })
}

export function getPaceReport(
  params: BaseReportParams & { trendDays: number },
  signal?: AbortSignal
) {
  const qp = buildBaseQp(params)
  qp.set('trendDays', String(params.trendDays))
  return apiRequest<PaceReportData>({
    method: 'GET',
    path: `reports/pace?${qp.toString()}`,
    signal,
  })
}

export function getChannelPerformance(params: BaseReportParams, signal?: AbortSignal) {
  return apiRequest<ChannelPerformanceData>({
    method: 'GET',
    path: `reports/channel-performance?${buildBaseQp(params).toString()}`,
    signal,
  })
}

export function getCancellationReport(
  params: BaseReportParams & { trendDays: number },
  signal?: AbortSignal
) {
  const qp = buildBaseQp(params)
  qp.set('trendDays', String(params.trendDays))
  return apiRequest<CancellationReportData>({
    method: 'GET',
    path: `reports/cancellation-no-show?${qp.toString()}`,
    signal,
  })
}

function buildProductionQp(params?: ProductionReportParams) {
  const qp = new URLSearchParams()
  if (params?.startDate) qp.set('startDate', params.startDate)
  if (params?.endDate) qp.set('endDate', params.endDate)
  if (params?.corporateAccountId) qp.set('corporateAccountId', params.corporateAccountId)
  if (params?.roomTypeId) qp.set('roomTypeId', params.roomTypeId)
  if (params?.bookingType) qp.set('bookingType', params.bookingType)
  return qp.toString()
}

export function getProductionReport(params?: ProductionReportParams, signal?: AbortSignal) {
  const qs = buildProductionQp(params)
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `reports/production?${qs}` : 'reports/production',
    signal,
  }).then((r) => unwrapApiResponse<ProductionReportData>(r))
}

export async function exportProductionReport(
  params?: ProductionReportParams,
  signal?: AbortSignal
): Promise<{ blob: Blob; filename: string }> {
  const token = getAccessToken()
  if (!token) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('No access token found. Redirecting to login...')
  }

  const qs = buildProductionQp(params)
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL
  const url = `${base}${qs ? `/reports/production/export?${qs}` : '/reports/production/export'}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream',
    },
    signal,
  })

  if (response.status === 401) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('Unauthorized. Redirecting to login...')
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '')
    throw new Error(errText || `Failed to export production report (HTTP ${response.status})`)
  }

  const disposition = response.headers.get('content-disposition') ?? ''
  const filenameMatch = disposition.match(/filename="?([^";]+)"?/i)
  const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const filename = filenameMatch?.[1] ?? `ProductionReport_${todayStr}.xlsx`
  const blob = await response.blob()
  return { blob, filename }
}

function addOneDayYmd(ymd: string): string {
  const match = ymd.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return ymd
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + 1))
  return d.toISOString().slice(0, 10)
}

function buildManagementQp(params: ManagementReportParams) {
  const qp = new URLSearchParams({
    StartDate: params.startDate,
    EndDateExclusive: addOneDayYmd(params.endDate),
  })
  if (params.roomTypeId) qp.set('RoomTypeId', params.roomTypeId)
  if (params.sourceType) qp.set('SourceType', params.sourceType)
  return qp.toString()
}

export function getManagementDashboard(params: ManagementReportParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/management/dashboard?${buildManagementQp(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<ManagementDashboardData>(r))
}

export function getManagementLos(params: ManagementReportParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/management/los?${buildManagementQp(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<LosReportData>(r))
}
