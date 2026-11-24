import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  MaintenancePurchaseSummary,
  MaintenancePurchaseDetail,
  CreateMaintenancePurchaseRequest,
  UpdateMaintenancePurchaseRequest,
  PurchaseStatus,
} from '../../models/MaintenancePurchase'


export type PaginatedMaintenancePurchases = {
  items: MaintenancePurchaseSummary[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface GetMaintenancePurchasesParams {
  pageNumber?: number
  pageSize?: number
  status?: PurchaseStatus
  fromDate?: string
  toDate?: string
}

export function getMaintenancePurchases(params?: GetMaintenancePurchasesParams, signal?: AbortSignal) {
  const query = new URLSearchParams()
  const pageNum = params?.pageNumber && params.pageNumber > 0 ? params.pageNumber : 1
  const pageSize = params?.pageSize && params.pageSize > 0 ? params.pageSize : 10
  query.append('pageNumber', String(pageNum))
  query.append('pageSize', String(pageSize))

  if (params?.status && params.status !== 'All') {
    query.append('status', params.status)
  }
  if (params?.fromDate) {
    query.append('fromDate', params.fromDate)
  }
  if (params?.toDate) {
    query.append('toDate', params.toDate)
  }
  
  const queryString = query.toString() ? `?${query.toString()}` : ''
  return apiRequest<unknown>({ method: 'GET', path: `maintenance-purchases${queryString}`, signal })
    .then((r) => unwrapApiResponse<PaginatedMaintenancePurchases>(r))
}

export function getMaintenancePurchaseById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `maintenance-purchases/${id}`, signal })
    .then((r) => unwrapApiResponse<MaintenancePurchaseDetail>(r))
}

export function createMaintenancePurchase(payload: CreateMaintenancePurchaseRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'maintenance-purchases', body: payload, signal })
    .then((r) => unwrapApiResponse<MaintenancePurchaseDetail>(r))
}

export function updateMaintenancePurchase(id: number, payload: UpdateMaintenancePurchaseRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `maintenance-purchases/${id}`, body: payload, signal })
    .then((r) => unwrapApiResponse<MaintenancePurchaseDetail>(r))
}

export function deleteMaintenancePurchase(id: number, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'DELETE', path: `maintenance-purchases/${id}`, signal })
}

export function updateMaintenancePurchaseStatus(id: number, statusAction: string, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'PUT', path: `maintenance-purchases/${id}/status?action=${encodeURIComponent(statusAction)}`, signal })
}
