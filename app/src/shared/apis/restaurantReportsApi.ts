import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'

export type RestaurantReportKind =
  | 'by-employee'
  | 'by-product'
  | 'daily-sales'
  | 'posted-to-folio'
  | 'unposted'

export type RestaurantReportParams = {
  fromDate?: string
  toDate?: string
  businessDate?: string
  page?: number
  pageSize?: number
}

function serializeRestaurantReportQuery(params?: RestaurantReportParams): string {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  return query.toString()
}

export function getRestaurantReport(
  kind: RestaurantReportKind,
  params?: RestaurantReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeRestaurantReportQuery(params)
  return apiRequest<unknown>({
    method: 'GET',
    path: qs
      ? `reports/restaurant/${kind}?${qs}`
      : `reports/restaurant/${kind}`,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown>>(response))
}

export function exportRestaurantReport(
  kind: RestaurantReportKind,
  format: 'excel' | 'pdf',
  params?: RestaurantReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeRestaurantReportQuery(params)
  const path = `reports/restaurant/${kind}/export/${format === 'excel' ? 'excel' : 'pdf'}`
  return apiRequestBinary({
    path: qs ? `${path}?${qs}` : path,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Restaurant-${kind}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}

export function getRestaurantCouponSalesSummary(
  params: { fromDate: string; toDate: string },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({
    fromDate: params.fromDate,
    toDate: params.toDate,
  })
  return apiRequest<unknown>({
    method: 'GET',
    path: `restaurant/reports/coupon-sales-summary?${query.toString()}`,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown>>(response))
}
