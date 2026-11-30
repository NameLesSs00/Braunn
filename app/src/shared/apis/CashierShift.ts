import { apiRequest, unwrapApiResponse } from './apiClient'
import type { BusinessDate, BusinessDateHistoryItem } from '../../models/BusinessDate'
import type {
  CashierShift,
  CashierShiftMovement,
  CashierShiftSummary,
  CashierShiftsQueryParams,
  CashierTransfersQueryParams,
  CloseShiftPayload,
  DrawerTransferResult,
  InitiateDrawerTransferPayload,
  OpenShiftPayload,
  RecordCashierMovementPayload,
} from '../../models/CashierShift'

// ─── Business Date ────────────────────────────────────────────────────────────

export function getCurrentBusinessDate(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: '/business-date/current',
    signal,
  }).then((r) => unwrapApiResponse<BusinessDate>(r))
}

export function getBusinessDateHistory(params?: { fromDate?: string; toDate?: string }, signal?: AbortSignal) {
  const q = new URLSearchParams()
  if (params?.fromDate) q.set('fromDate', params.fromDate)
  if (params?.toDate) q.set('toDate', params.toDate)
  const qs = q.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/business-date/history?${qs}` : '/business-date/history',
    signal,
  }).then((r) => unwrapApiResponse<BusinessDateHistoryItem[]>(r))
}

// ─── Cashier Shifts ───────────────────────────────────────────────────────────

export function getCurrentShift(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: '/cashier/shifts/current',
    signal,
  }).then((r) => unwrapApiResponse<CashierShift>(r))
}

export function openShift(payload: OpenShiftPayload, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/cashier/shifts/open',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CashierShift>(r))
}

export function closeShift(shiftId: string, payload: CloseShiftPayload, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/cashier/shifts/${shiftId}/close`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CashierShift>(r))
}

export function getShiftSummary(shiftId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/cashier/shifts/${shiftId}/summary`,
    signal,
  }).then((r) => unwrapApiResponse<CashierShiftSummary>(r))
}

export function recordShiftMovement(
  shiftId: string,
  payload: RecordCashierMovementPayload,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/cashier/shifts/${shiftId}/movements`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CashierShiftMovement>(r))
}

export function initiateDrawerTransfer(payload: InitiateDrawerTransferPayload, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/cashier/shifts/transfers',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<DrawerTransferResult>(r))
}

export function confirmDrawerTransfer(transferGroupId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/cashier/shifts/transfers/${transferGroupId}/confirm`,
    signal,
  }).then((r) => unwrapApiResponse<DrawerTransferResult>(r))
}

export function getCashierShiftsHistory(params?: CashierShiftsQueryParams, signal?: AbortSignal) {
  const q = new URLSearchParams()
  if (params?.businessDate) q.set('BusinessDate', params.businessDate)
  if (params?.fromDate) q.set('FromDate', params.fromDate)
  if (params?.toDate) q.set('ToDate', params.toDate)
  if (params?.cashierUserId) q.set('CashierUserId', params.cashierUserId)
  if (params?.status) q.set('Status', params.status)
  if (params?.cashDrawerId) q.set('CashDrawerId', params.cashDrawerId)
  if (params?.pageNumber !== undefined) q.set('PageNumber', String(params.pageNumber))
  if (params?.pageSize !== undefined) q.set('PageSize', String(params.pageSize))
  const qs = q.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/cashier/shifts?${qs}` : '/cashier/shifts',
    signal,
  }).then((r) => unwrapApiResponse<CashierShift[]>(r))
}

export function getCashierTransfers(params?: CashierTransfersQueryParams, signal?: AbortSignal) {
  const q = new URLSearchParams()
  if (params?.fromDate) q.set('fromDate', params.fromDate)
  if (params?.toDate) q.set('toDate', params.toDate)
  if (params?.shiftId) q.set('shiftId', params.shiftId)
  const qs = q.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/cashier/shifts/transfers?${qs}` : '/cashier/shifts/transfers',
    signal,
  }).then((r) => unwrapApiResponse<DrawerTransferResult[]>(r))
}
