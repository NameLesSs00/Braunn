import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  ReservationPolicy,
  ReservationPolicyPayload,
  ReservationPolicyType,
  CancellationPolicySettings,
  EarlyCheckoutPolicySettings,
  LateCheckoutPolicySettings,
  ExtendStayPolicySettings,
  RoomChangePolicySettings,
} from '../../models/ReservationPolicy'


export type GetReservationPoliciesParams = {
  policyType?: ReservationPolicyType
  isActive?: boolean
}

function withQuery(path: string, params?: GetReservationPoliciesParams) {
  const query = new URLSearchParams()
  if (params?.policyType) query.set('policyType', params.policyType)
  if (params?.isActive !== undefined) query.set('isActive', String(params.isActive))
  const value = query.toString()
  return value ? `${path}?${value}` : path
}

export function getReservationPolicies(params?: GetReservationPoliciesParams, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: withQuery('admin/reservation-policies', params),
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy[]>(r))
}

export function getReservationPolicyById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `admin/reservation-policies/${id}`,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function createCancellationPolicy(payload: ReservationPolicyPayload<CancellationPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `admin/reservation-policies/cancellation-policy`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function updateCancellationPolicy(id: number, payload: ReservationPolicyPayload<CancellationPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/reservation-policies/cancellation-policy/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function createEarlyCheckoutPolicy(payload: ReservationPolicyPayload<EarlyCheckoutPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `admin/reservation-policies/early-checkout-policy`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function updateEarlyCheckoutPolicy(id: number, payload: ReservationPolicyPayload<EarlyCheckoutPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/reservation-policies/early-checkout-policy/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function createLateCheckoutPolicy(payload: ReservationPolicyPayload<LateCheckoutPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `admin/reservation-policies/late-checkout-policy`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function updateLateCheckoutPolicy(id: number, payload: ReservationPolicyPayload<LateCheckoutPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/reservation-policies/late-checkout-policy/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function createExtendStayPolicy(payload: ReservationPolicyPayload<ExtendStayPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `admin/reservation-policies/extend-policy`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function updateExtendStayPolicy(id: number, payload: ReservationPolicyPayload<ExtendStayPolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/reservation-policies/extend-policy/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function createRoomChangePolicy(payload: ReservationPolicyPayload<RoomChangePolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `admin/reservation-policies/room-change-policy`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}

export function updateRoomChangePolicy(id: number, payload: ReservationPolicyPayload<RoomChangePolicySettings>, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/reservation-policies/room-change-policy/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<ReservationPolicy>(r))
}
