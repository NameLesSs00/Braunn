import { apiRequest, unwrapApiResponse } from '../apis/apiClient'
import type { Owner, CreateOwnerRequest, UpdateOwnerRequest } from '../../models/Accounting/owner'


export function getOwners(fullName?: string, signal?: AbortSignal) {
  const urlParams = new URLSearchParams()
  if (fullName) urlParams.append('fullName', fullName)
  const q = urlParams.toString()
  const path = q ? `/owners?${q}` : '/owners'

  return apiRequest<unknown>({ method: 'GET', path, signal })
    .then((r) => unwrapApiResponse<Owner[]>(r))
}

export function getOwnerById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `/owners/${id}`, signal })
    .then((r) => unwrapApiResponse<Owner>(r))
}

export function createOwner(payload: CreateOwnerRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: '/owners', body: payload, signal })
    .then((r) => unwrapApiResponse<Owner>(r))
}

export function updateOwner(id: string, payload: UpdateOwnerRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `/owners/${id}`, body: payload, signal })
    .then((r) => unwrapApiResponse<Owner>(r))
}

export function deactivateOwner(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: `/owners/${id}/deactivate`, signal })
    .then((r) => unwrapApiResponse<Owner>(r))
}

export function deleteOwner(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `/owners/${id}`, signal })
    .then((r) => unwrapApiResponse<void>(r))
}
