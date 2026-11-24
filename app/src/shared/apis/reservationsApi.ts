import { apiRequest, unwrapApiResponse } from './apiClient'
import type { CreateReservationRequest, Reservation } from '../../models/Reservation'


export function getReservations(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'pms/Reservations', signal }).then((r) => unwrapApiResponse<Reservation[]>(r))
}

export function getReservationById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `pms/Reservations/${id}`, signal }).then((r) => unwrapApiResponse<Reservation>(r))
}

export function createReservation(payload: CreateReservationRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'pms/Reservations', body: payload, signal }).then((r) => unwrapApiResponse<Reservation>(r))
}

export function checkInReservation(id: string, roomId: string, signal?: AbortSignal) {
  const qp = `roomId=${encodeURIComponent(roomId)}`
  return apiRequest<void>({ method: 'POST', path: `pms/Reservations/${id}/checkin?${qp}`, signal })
}

export function checkOutReservation(id: string, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'POST', path: `pms/Reservations/${id}/checkout`, signal })
}

export function cancelReservation(id: string, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'POST', path: `pms/Reservations/${id}/cancel`, signal })
}

export function extendReservation(id: string, payload: Record<string, unknown>, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'POST', path: `pms/Reservations/${id}/extend`, body: payload, signal })
}

export function earlyCheckoutReservation(id: string, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'POST', path: `pms/Reservations/${id}/early-checkout`, signal })
}
