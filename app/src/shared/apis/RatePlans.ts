import { apiRequest, unwrapApiResponse } from './apiClient'
import type { RatePlan, GetRatePlansParams, CreateRatePlanPayload, UpdateRatePlanPayload } from '../../models/RatePlan'


export function getRatePlans(params?: GetRatePlansParams, signal?: AbortSignal) {
  const cleanedParams: Record<string, string> = {}
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        cleanedParams[key] = String(value)
      }
    })
  }
  
  const qp = new URLSearchParams(cleanedParams).toString()
  const path = qp ? `/local/ari/rate-plans?${qp}` : '/local/ari/rate-plans'

  return apiRequest<unknown>({
    method: 'GET',
    path,
    signal
  }).then((r) => unwrapApiResponse<RatePlan[]>(r))
}

export function createRatePlan(payload: CreateRatePlanPayload, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/local/ari/rate-plans',
    body: payload,
    signal
  }).then(r => unwrapApiResponse<RatePlan>(r))
}

export function getRatePlanById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/local/ari/rate-plans/${id}`,
    signal
  }).then(r => unwrapApiResponse<RatePlan>(r))
}

export function updateRatePlan(id: string, payload: UpdateRatePlanPayload, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `/local/ari/rate-plans/${id}`,
    body: payload,
    signal
  }).then(r => unwrapApiResponse<RatePlan>(r))
}

export function getRatePlanByCode(code: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/local/ari/rate-plans/by-code/${code}`,
    signal
  }).then(r => unwrapApiResponse<RatePlan>(r))
}

export function activateRatePlan(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `/local/ari/rate-plans/${id}/activate`,
    signal
  }).then(r => unwrapApiResponse<void>(r))
}

export function deactivateRatePlan(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `/local/ari/rate-plans/${id}/deactivate`,
    signal
  }).then(r => unwrapApiResponse<void>(r))
}
