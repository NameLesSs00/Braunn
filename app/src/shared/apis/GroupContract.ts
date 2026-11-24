import { apiRequest, unwrapApiResponse } from './apiClient'
import { GroupContract } from '../../models/GroupContract'

export interface CreateGroupContractRequest {
  groupName: string
  contactPerson: string
  arrivalDate: string
  departureDate: string
  blockedRooms: number
  discountAmount: number
  depositRequired: number
  status: string
  roomTypeId: string
}

export interface UpdateGroupContractRequest {
  groupName: string
  contactPerson: string
  arrivalDate: string
  departureDate: string
  blockedRooms: number
  discountAmount: number
  depositRequired: number
  status: string
  roomTypeId: string
}


export function getGroupContracts(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: 'local/group-contracts',
    signal,
  }).then((r) => unwrapApiResponse<GroupContract[]>(r))
}

export function createGroupContract(payload: CreateGroupContractRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: 'local/group-contracts',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<string>(r)) // Returns string id
}

export function getGroupContractById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `local/group-contracts/${id}`,
    signal,
  }).then((r) => unwrapApiResponse<GroupContract>(r))
}

export function updateGroupContract(id: string, payload: UpdateGroupContractRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `local/group-contracts/${id}`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}

export function deleteGroupContract(id: string, signal?: AbortSignal) {
  return apiRequest<void>({
    method: 'DELETE',
    path: `local/group-contracts/${id}`,
    signal,
  })
}

export function releaseGroupContract(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `local/group-contracts/${id}/release`,
    signal,
  }).then((r) => unwrapApiResponse<unknown>(r))
}
