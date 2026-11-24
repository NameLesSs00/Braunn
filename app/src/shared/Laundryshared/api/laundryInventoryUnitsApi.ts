import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient'
import type {
  LaundryInventoryUnitReadDto,
  LaundryInventoryUnitCreateDto,
  LaundryInventoryUnitUpdateDto,
} from '../../../models/Laundrymodels/LaundryInventoryUnit'


export function getLaundryInventoryUnits(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'laundry/inventory/units', signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryUnitReadDto[]>(r)
  )
}

export function createLaundryInventoryUnit(payload: LaundryInventoryUnitCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'laundry/inventory/units', body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryUnitReadDto>(r)
  )
}

export function getLaundryInventoryUnitById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `laundry/inventory/units/${id}`, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryUnitReadDto>(r)
  )
}

export function updateLaundryInventoryUnit(id: number, payload: LaundryInventoryUnitUpdateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `laundry/inventory/units/${id}`, body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryInventoryUnitReadDto>(r)
  )
}

export function deleteLaundryInventoryUnit(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `laundry/inventory/units/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  )
}
