import { apiRequest, unwrapApiResponse } from '../../apis/apiClient'

export type PurchasingReportKind =
  | 'advances'
  | 'daily'
  | 'dashboard'
  | 'department-purchases'
  | 'financial-summary'
  | 'installments'
  | 'inventory-movement'
  | 'main-inventory'
  | 'monthly'
  | 'outstanding'
  | 'paid'
  | 'suppliers'
  | 'top-items'
  | 'top-suppliers'

export type PurchasingReportParams = {
  fromDate?: string
  toDate?: string
  businessDate?: string
  page?: number
  pageSize?: number
  department?: string
  supplierId?: string
  status?: string
}

function serializePurchasingReportQuery(params?: PurchasingReportParams): string {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  if (params?.department) query.set('Department', params.department)
  if (params?.supplierId) query.set('SupplierId', params.supplierId)
  if (params?.status) query.set('Status', params.status)
  return query.toString()
}

export function getPurchasingReport(
  kind: PurchasingReportKind,
  params?: PurchasingReportParams,
  signal?: AbortSignal,
) {
  const qs = serializePurchasingReportQuery(params)
  return apiRequest<unknown>({
    method: 'GET',
    path: qs
      ? `purchasing/reports/${kind}?${qs}`
      : `purchasing/reports/${kind}`,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown>>(response))
}
