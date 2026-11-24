import { apiRequest, unwrapApiResponse } from './apiClient'
import type { AdditionalService, CreateAdditionalServiceRequest, UpdateAdditionalServiceRequest } from '../../models/AdditionalService'


export async function getAdditionalServices(signal?: AbortSignal): Promise<AdditionalService[]> {
  const response = await apiRequest<unknown>({ method: 'GET', path: 'additional-services', signal })
  return unwrapApiResponse<AdditionalService[]>(response)
}

export async function getAdditionalServiceById(id: string, signal?: AbortSignal): Promise<AdditionalService> {
  const response = await apiRequest<unknown>({ method: 'GET', path: `additional-services/${id}`, signal })
  return unwrapApiResponse<AdditionalService>(response)
}

export async function createAdditionalService(payload: CreateAdditionalServiceRequest, signal?: AbortSignal): Promise<AdditionalService> {
  const response = await apiRequest<unknown>({ method: 'POST', path: 'additional-services', body: payload, signal })
  return unwrapApiResponse<AdditionalService>(response)
}

export async function updateAdditionalService(id: string, payload: UpdateAdditionalServiceRequest, signal?: AbortSignal): Promise<void> {
  const response = await apiRequest<unknown>({ method: 'PUT', path: `additional-services/${id}`, body: payload, signal })
  return unwrapApiResponse<void>(response)
}

export async function deleteAdditionalService(id: string, signal?: AbortSignal): Promise<void> {
  const response = await apiRequest<unknown>({ method: 'DELETE', path: `additional-services/${id}`, signal })
  return unwrapApiResponse<void>(response)
}
