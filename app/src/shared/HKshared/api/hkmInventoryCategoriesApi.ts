import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient'
import type {
  HkmInventoryCategoryReadDto,
  HkmInventoryCategoryCreateDto,
  HkmInventoryCategoryUpdateDto,
} from '../../../models/HKmodels/HkmInventoryCategory'


export function getHkmInventoryCategories(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'hkm/inventory/categories', signal }).then((r) =>
    unwrapApiResponse<HkmInventoryCategoryReadDto[]>(r)
  )
}

export function createHkmInventoryCategory(payload: HkmInventoryCategoryCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'hkm/inventory/categories', body: payload, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryCategoryReadDto>(r)
  )
}

export function getHkmInventoryCategoryById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `hkm/inventory/categories/${id}`, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryCategoryReadDto>(r)
  )
}

export function updateHkmInventoryCategory(id: number, payload: HkmInventoryCategoryUpdateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `hkm/inventory/categories/${id}`, body: payload, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryCategoryReadDto>(r)
  )
}

export function deleteHkmInventoryCategory(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `hkm/inventory/categories/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  )
}
