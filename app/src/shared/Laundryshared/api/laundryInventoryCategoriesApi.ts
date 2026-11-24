import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient'
import type {
  LaundryInventoryCategoryReadDto,
  LaundryInventoryCategoryCreateDto,
  LaundryInventoryCategoryUpdateDto,
} from '../../../models/Laundrymodels/LaundryInventoryCategory'


export function getLaundryInventoryCategories(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'laundry/inventory/categories', signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryCategoryReadDto[]>(r)
  )
}

export function createLaundryInventoryCategory(payload: LaundryInventoryCategoryCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'laundry/inventory/categories', body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryCategoryReadDto>(r)
  )
}

export function getLaundryInventoryCategoryById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `laundry/inventory/categories/${id}`, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryCategoryReadDto>(r)
  )
}

export function updateLaundryInventoryCategory(id: number, payload: LaundryInventoryCategoryUpdateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `laundry/inventory/categories/${id}`, body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryCategoryReadDto>(r)
  )
}

export function deleteLaundryInventoryCategory(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `laundry/inventory/categories/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  )
}
