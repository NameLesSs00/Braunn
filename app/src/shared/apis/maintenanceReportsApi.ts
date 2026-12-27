import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'

export type MaintenanceReportKind =
  | 'dashboard'
  | 'employees'
  | 'inventory'
  | 'issues'
  | 'purchases'
  | 'requests'
  | 'preventive-maintenance'

export type MaintenanceReportParams = {
  fromDate?: string
  toDate?: string
  businessDate?: string
  page?: number
  pageSize?: number
  status?: string
  employeeUserId?: string
  categoryId?: string
}

function serializeMaintenanceReportQuery(params?: MaintenanceReportParams): string {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  if (params?.status) query.set('Status', params.status)
  if (params?.employeeUserId) query.set('EmployeeUserId', params.employeeUserId)
  if (params?.categoryId) query.set('CategoryId', params.categoryId)
  return query.toString()
}

function maintenanceReportPath(kind: MaintenanceReportKind): string {
  return kind === 'preventive-maintenance'
    ? 'reports/preventive-maintenance'
    : `reports/maintenance/${kind}`
}

export function getMaintenanceReport(
  kind: MaintenanceReportKind,
  params?: MaintenanceReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeMaintenanceReportQuery(params)
  const path = maintenanceReportPath(kind)
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `${path}?${qs}` : path,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown>>(response))
}

export function exportMaintenanceReport(
  kind: Exclude<MaintenanceReportKind, 'dashboard'>,
  format: 'excel' | 'pdf',
  params?: MaintenanceReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeMaintenanceReportQuery(params)
  const path = `${maintenanceReportPath(kind)}/export/${format === 'excel' ? 'excel' : 'pdf'}`
  return apiRequestBinary({
    path: qs ? `${path}?${qs}` : path,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Maintenance-${kind}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}
