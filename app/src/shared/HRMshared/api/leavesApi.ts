import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient'
import type {
  LeaveReadDto,
  LeaveCreateDto,
  LeaveUpdateStatusDto,
  LeavesQueryParams,
  PaginatedLeaves,
  PaginatedLeaveBalances
} from '../../../models/HRMmodels/Leave'


export function getLeaves(params?: LeavesQueryParams, signal?: AbortSignal) {
  let query = ''
  if (params) {
    const searchParams = new URLSearchParams()
    if (params.EmployeeId) searchParams.append('EmployeeId', params.EmployeeId)
    if (params.Status) searchParams.append('Status', params.Status)
    if (params.LeaveType) searchParams.append('LeaveType', params.LeaveType)
    if (params.DateFrom) searchParams.append('DateFrom', params.DateFrom)
    if (params.DateTo) searchParams.append('DateTo', params.DateTo)
    if (params.PageNumber !== undefined) searchParams.append('PageNumber', params.PageNumber.toString())
    if (params.PageSize !== undefined) searchParams.append('PageSize', params.PageSize.toString())
    if (params.SearchTerm) searchParams.append('SearchTerm', params.SearchTerm)
    if (params.SortBy) searchParams.append('SortBy', params.SortBy)
    if (params.SortDirection) searchParams.append('SortDirection', params.SortDirection)
    const qStr = searchParams.toString()
    if (qStr) query = `?${qStr}`
  }

  return apiRequest<unknown>({ method: 'GET', path: `hr/HRManagement/leaves${query}`, signal }).then((r) =>
    unwrapApiResponse<PaginatedLeaves>(r)
  )
}

export function createLeave(payload: LeaveCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'hr/HRManagement/leaves', body: payload, signal }).then((r) =>
    unwrapApiResponse<LeaveReadDto>(r)
  )
}

export function updateLeaveStatus(id: string, payload: LeaveUpdateStatusDto, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `hr/HRManagement/leaves/${id}/status`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<void>(r))
}

export function deleteLeave(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `hr/HRManagement/leaves/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  )
}

export function getLeaveBalances(params?: { pageNumber?: number; pageSize?: number }, signal?: AbortSignal) {
  let query = ''
  if (params) {
    const searchParams = new URLSearchParams()
    if (params.pageNumber !== undefined) searchParams.append('pageNumber', params.pageNumber.toString())
    if (params.pageSize !== undefined) searchParams.append('PageSize', params.pageSize.toString())
    const qStr = searchParams.toString()
    if (qStr) query = `?${qStr}`
  }

  return apiRequest<unknown>({ method: 'GET', path: `hr/HRManagement/leaves-balance${query}`, signal }).then((r) =>
    unwrapApiResponse<PaginatedLeaveBalances>(r)
  )
}
