import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient'
import type {
  HkmInventoryUnitReadDto,
  HkmInventoryUnitCreateDto,
  HkmInventoryUnitUpdateDto,
} from '../../../models/HKmodels/HkmInventoryUnit'


export function getHkmInventoryUnits(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'hkm/inventory/units', signal }).then((r) =>
    unwrapApiResponse<HkmInventoryUnitReadDto[]>(r)
  )
}

export function createHkmInventoryUnit(payload: HkmInventoryUnitCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'hkm/inventory/units', body: payload, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryUnitReadDto>(r)
  )
}

export function getHkmInventoryUnitById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `hkm/inventory/units/${id}`, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryUnitReadDto>(r)
  )
}

export function updateHkmInventoryUnit(id: number, payload: HkmInventoryUnitUpdateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `hkm/inventory/units/${id}`, body: payload, signal }).then((r) =>
    unwrapApiResponse<HkmInventoryUnitReadDto>(r)
  )
}

export function deleteHkmInventoryUnit(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `hkm/inventory/units/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  )
}
