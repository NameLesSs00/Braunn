import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  AllocateDepositRequest,
  ApplyReservationDiscountRequest,
  CreateRefundRequest,
  CreateReservationChargeRequest,
  DepositAllocationDto,
  FolioDto,
  FolioWindowDto,
  RefundResponseDto,
  ReservationChargeDto,
  ReservationChargesSummaryDto,
  TransferWindowToARRequest,
  VoidDepositAllocationRequest,
  VoidReservationChargeRequest,
} from '../../models/ReservationFinance'

// ─── Charges ──────────────────────────────────────────────────────────────────

export function getReservationCharges(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/charges`,
    signal,
  }).then((r) => unwrapApiResponse<ReservationChargeDto[]>(r) ?? [])
}

export function postReservationCharge(
  reservationId: string,
  payload: CreateReservationChargeRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/${reservationId}/charges`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationChargeDto>(r))
}

export function getReservationChargesSummary(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/charges/summary`,
    signal,
  }).then((r) => unwrapApiResponse<ReservationChargesSummaryDto>(r))
}

export function voidReservationCharge(
  chargeId: string,
  payload: VoidReservationChargeRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/charges/${chargeId}/void`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationChargeDto>(r))
}

// ─── Finance, Deposits, Discounts & Refunds ───────────────────────────────────

export function getReservationFinanceSummary(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/finance`,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function getReservationDeposits(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/finance/deposits`,
    signal,
  }).then((r) => unwrapApiResponse<unknown[]>(r) ?? [])
}

export function allocateReservationDeposit(
  reservationId: string,
  payload: AllocateDepositRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/${reservationId}/finance/deposits/allocate`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<DepositAllocationDto>(r))
}

export function voidDepositAllocation(
  reservationId: string,
  allocationId: string,
  payload: VoidDepositAllocationRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/${reservationId}/finance/deposits/allocations/${allocationId}/void`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<DepositAllocationDto>(r))
}

export function applyReservationDiscount(
  reservationId: string,
  payload: ApplyReservationDiscountRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/${reservationId}/finance/discounts`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function getReservationRefunds(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/refunds`,
    signal,
  }).then((r) => unwrapApiResponse<RefundResponseDto[]>(r) ?? [])
}

export function createReservationRefund(
  reservationId: string,
  payload: CreateRefundRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/reservations/${reservationId}/refunds`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<RefundResponseDto>(r))
}

// ─── Folios ───────────────────────────────────────────────────────────────────

export function getReservationFolio(reservationId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/reservations/${reservationId}/folio`,
    signal,
  }).then((r) => unwrapApiResponse<FolioDto>(r))
}

export function getFolioById(folioId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/folios/${folioId}`,
    signal,
  }).then((r) => unwrapApiResponse<FolioDto>(r))
}

export function createFolioWindow(
  folioId: string,
  payload: { windowName?: string; responsibility?: string },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/${folioId}/windows`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<FolioWindowDto>(r))
}

export function splitFolioCharges(folioId: string, payload: Record<string, unknown>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/${folioId}/splits`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function transferFolioCharges(folioId: string, payload: Record<string, unknown>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/${folioId}/transfers`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function createFolioRoutingRule(folioId: string, payload: Record<string, unknown>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/${folioId}/routing-rules`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function transferFolioWindowToAR(
  windowId: string,
  payload: TransferWindowToARRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/windows/${windowId}/transfer-to-ar`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function reopenFolioWindow(windowId: string, payload: { reason?: string | null }, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/folios/windows/${windowId}/reopen`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<FolioWindowDto>(r))
}
