import { apiRequest, unwrapApiResponse } from './apiClient'
import type { BusinessDate } from '../../models/BusinessDate'
import type {
  CashierShift,
  CashierShiftMovement,
  CashierShiftSummary,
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
