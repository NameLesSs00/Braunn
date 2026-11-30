import { API_BASE_URL, apiRequest, unwrapApiResponse } from './apiClient'
import { clearAuth, getAccessToken } from '../utils/authUtils'
import type {
  AllotmentReleaseAudit,
  AllotmentReleaseResult,
  CompleteNightAuditRequest,
  DailyTrialBalanceReport,
  FrontOfficeStayItem,
  NightAuditSummary,
  NoShowAnalytics,
  NoShowCandidate,
  ProcessNoShowRequest,
  ProcessNoShowResponse,
  PropertyArAgingRollup,
  PropertyCashierAuditReport,
  StartNightAuditRequest,
} from '../../models/NightAudit'

// ─── Night Audit Lifecycle ────────────────────────────────────────────────────

export async function getCurrentNightAudit(signal?: AbortSignal): Promise<NightAuditSummary | null> {
  try {
    const res = await apiRequest<unknown>({
      method: 'GET',
      path: '/night-audit/current',
      signal,
    })
    const unwrapped = unwrapApiResponse<NightAuditSummary | null>(res)
    return unwrapped ?? null
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : ''
    if (msg.includes('404') || msg.includes('not found') || msg.includes('no active night audit')) {
      return null
    }
    throw err
  }
}

export function getNightAuditSummary(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/night-audit/${id}/summary`,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

export function startNightAudit(payload: StartNightAuditRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/night-audit/start',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

export function validateNightAudit(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/night-audit/${id}/validate`,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

export function completeNightAudit(
  id: string,
  payload: CompleteNightAuditRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/night-audit/${id}/complete`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

export function getNightAuditByDate(businessDate: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/night-audit/by-date/${encodeURIComponent(businessDate)}`,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

export function getNightAuditHistory(
  params?: { fromDate?: string; toDate?: string; status?: string; pageNumber?: number; pageSize?: number },
  signal?: AbortSignal
) {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.status) query.set('Status', params.status)
  if (params?.pageNumber !== undefined) query.set('PageNumber', String(params.pageNumber))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/night-audit/history?${qs}` : '/night-audit/history',
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary[]>(r) ?? [])
}

export function cancelNightAudit(
  id: string,
  payload: { reason?: string | null },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/night-audit/${id}/cancel`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<NightAuditSummary>(r))
}

// ─── No-Shows ─────────────────────────────────────────────────────────────────

export function getNoShowCandidates(businessDate?: string, signal?: AbortSignal) {
  const qs = businessDate ? `?businessDate=${encodeURIComponent(businessDate)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/no-shows/candidates${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<NoShowCandidate[]>(r) ?? [])
}

export function processNoShows(payload: ProcessNoShowRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/no-shows/process',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ProcessNoShowResponse>(r))
}

export function getNoShowAnalytics(
  params?: { startDate?: string; endDateExclusive?: string },
  signal?: AbortSignal
) {
  const query = new URLSearchParams()
  if (params?.startDate) query.set('StartDate', params.startDate)
  if (params?.endDateExclusive) query.set('EndDateExclusive', params.endDateExclusive)
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/management/no-shows?${qs}` : '/reports/management/no-shows',
    signal,
  }).then((r) => unwrapApiResponse<NoShowAnalytics>(r))
}

// ─── Corporate Night Audit / Allotment Release ────────────────────────────────

export function releaseCorporateAllotments(businessDate?: string, signal?: AbortSignal) {
  const qs = businessDate ? `?businessDate=${encodeURIComponent(businessDate)}` : ''
  return apiRequest<unknown>({
    method: 'POST',
    path: `/corporate/night-audit/release-allotments${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<AllotmentReleaseResult>(r))
}

export function getCorporateAllotmentReleaseAudits(
  params?: { contractId?: string; fromDate?: string; toDate?: string },
  signal?: AbortSignal
) {
  const query = new URLSearchParams()
  if (params?.contractId) query.set('contractId', params.contractId)
  if (params?.fromDate) query.set('fromDate', params.fromDate)
  if (params?.toDate) query.set('toDate', params.toDate)
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/corporate/night-audit/release-audits?${qs}` : '/corporate/night-audit/release-audits',
    signal,
  }).then((r) => unwrapApiResponse<AllotmentReleaseAudit[]>(r) ?? [])
}

// ─── Cashier Audit, Trial Balance & AR Aging Reports ─────────────────────────

export function getCashierAuditReport(businessDate?: string, signal?: AbortSignal) {
  const qs = businessDate ? `?businessDate=${encodeURIComponent(businessDate)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reports/cashier-audit${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<PropertyCashierAuditReport>(r))
}

export function getDailyTrialBalance(
  params?: { businessDate?: string; currency?: string },
  signal?: AbortSignal
) {
  const query = new URLSearchParams()
  if (params?.businessDate) query.set('businessDate', params.businessDate)
  if (params?.currency) query.set('currency', params.currency)
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/trial-balance?${qs}` : '/reports/trial-balance',
    signal,
  }).then((r) => unwrapApiResponse<DailyTrialBalanceReport>(r))
}

export async function downloadDailyTrialBalanceExcel(
  params?: { businessDate?: string; currency?: string },
  signal?: AbortSignal
): Promise<{ blob: Blob; filename: string }> {
  const token = getAccessToken()
  if (!token) {
    clearAuth()
    window.location.href = '/login'
    throw new Error('No access token found. Redirecting to login...')
  }

  const query = new URLSearchParams()
  if (params?.businessDate) query.set('businessDate', params.businessDate)
  if (params?.currency) query.set('currency', params.currency)
  const qs = query.toString()
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL
  const url = `${base}${qs ? `/reports/trial-balance/export?${qs}` : '/reports/trial-balance/export'}`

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
    throw new Error(errText || `Failed to export Trial Balance (HTTP ${response.status})`)
  }

  const disposition = response.headers.get('content-disposition') ?? ''
  const filenameMatch = disposition.match(/filename="?([^";]+)"?/i)
  const fallbackDate = (params?.businessDate ?? new Date().toISOString().slice(0, 10)).replace(/-/g, '')
  const filename = filenameMatch?.[1] ?? `DailyTrialBalance_${fallbackDate}.xlsx`
  const blob = await response.blob()
  return { blob, filename }
}

export function getArAgingRollup(
  params?: { asOfDate?: string; currency?: string },
  signal?: AbortSignal
) {
  const query = new URLSearchParams()
  if (params?.asOfDate) query.set('asOfDate', params.asOfDate)
  if (params?.currency) query.set('currency', params.currency)
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/reports/ar-aging-rollup?${qs}` : '/reports/ar-aging-rollup',
    signal,
  }).then((r) => unwrapApiResponse<PropertyArAgingRollup>(r))
}

// ─── Front Office Pre-Audit Exception Queries ─────────────────────────────────

export function getPreAuditArrivals(date?: string, signal?: AbortSignal) {
  const qs = date ? `?Date=${encodeURIComponent(date)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/frontoffice/arrivals${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getPreAuditDueOut(date?: string, signal?: AbortSignal) {
  const qs = date ? `?Date=${encodeURIComponent(date)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/frontoffice/due-out${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getPreAuditInHouse(date?: string, signal?: AbortSignal) {
  const qs = date ? `?Date=${encodeURIComponent(date)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/frontoffice/in-house${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getPreAuditUnassignedArrivals(date?: string, signal?: AbortSignal) {
  const qs = date ? `?Date=${encodeURIComponent(date)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/frontoffice/unassigned-arrivals${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}
