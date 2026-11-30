import { apiRequest, unwrapApiResponse } from './apiClient'
import type { FrontOfficeStayItem } from '../../models/NightAudit'

export interface StayQueryParams {
  date?: string
  fromDate?: string
  toDate?: string
  roomTypeId?: string
  floor?: string
  roomNumber?: string
  guestName?: string
  corporateAccountId?: string
  corporateContractId?: string
  groupReservationId?: string
  reservationStatus?: string
  reservationRoomStatus?: string
}

function buildStayQuery(params?: StayQueryParams): string {
  if (!params) return ''
  const q = new URLSearchParams()
  if (params.date) q.set('Date', params.date)
  if (params.fromDate) q.set('FromDate', params.fromDate)
  if (params.toDate) q.set('ToDate', params.toDate)
  if (params.roomTypeId) q.set('RoomTypeId', params.roomTypeId)
  if (params.floor) q.set('Floor', params.floor)
  if (params.roomNumber) q.set('RoomNumber', params.roomNumber)
  if (params.guestName) q.set('GuestName', params.guestName)
  if (params.corporateAccountId) q.set('CorporateAccountId', params.corporateAccountId)
  if (params.corporateContractId) q.set('CorporateContractId', params.corporateContractId)
  if (params.groupReservationId) q.set('GroupReservationId', params.groupReservationId)
  if (params.reservationStatus) q.set('ReservationStatus', params.reservationStatus)
  if (params.reservationRoomStatus) q.set('ReservationRoomStatus', params.reservationRoomStatus)
  const qs = q.toString()
  return qs ? `?${qs}` : ''
}

export function getStayArrivals(params?: StayQueryParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/stay/arrivals${buildStayQuery(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getStayInHouse(params?: StayQueryParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/stay/in-house${buildStayQuery(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getStayDueOut(params?: StayQueryParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/stay/due-out${buildStayQuery(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getStayStayovers(params?: StayQueryParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/stay/stayovers${buildStayQuery(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function getStayDepartures(params?: StayQueryParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/stay/departures${buildStayQuery(params)}`,
    signal,
  }).then((r) => unwrapApiResponse<FrontOfficeStayItem[]>(r) ?? [])
}

export function unassignStayRoom(
  reservationRoomId: string,
  payload?: { reason?: string | null; changedByUserId?: string | null },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/stay/reservation-rooms/${reservationRoomId}/unassign-room`,
    body: payload ?? {},
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function moveStayRoom(
  reservationRoomId: string,
  payload: { newRoomId: string; reason?: string | null; changedByUserId?: string | null },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/stay/reservation-rooms/${reservationRoomId}/move-room`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function extendStayRoom(
  reservationRoomId: string,
  payload: { newCheckOutDate: string; reason?: string | null; changedByUserId?: string | null },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/stay/reservation-rooms/${reservationRoomId}/extend`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function earlyCheckOutStayRoom(
  reservationRoomId: string,
  payload?: { actualCheckOutTime?: string; reason?: string | null; changedByUserId?: string | null },
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/stay/reservation-rooms/${reservationRoomId}/early-check-out`,
    body: payload ?? {},
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}
