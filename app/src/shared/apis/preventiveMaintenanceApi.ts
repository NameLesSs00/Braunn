import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  PreventiveMaintenancePlan,
  PreventiveMaintenancePlanListResponse,
  PreventiveMaintenanceRequest,
  PreventiveMaintenanceRequestListResponse,
  PreventiveMaintenancePlanPayload,
  PreventiveMaintenanceRequestPayload,
  PreventiveMaintenanceAssignPayload,
} from '../../models/PreventiveMaintenance'


function buildQuery(params: Record<string, string | number | boolean | undefined>) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.append(key, String(value))
  })
  const q = query.toString()
  return q ? `?${q}` : ''
}

export const preventiveMaintenanceApi = {
  fetchPlans: async (params?: Record<string, string | number | boolean | undefined>) => {
    const response = await apiRequest<unknown>({ method: 'GET', path: `preventive-maintenance${buildQuery(params ?? {})}` })
    return unwrapApiResponse<PreventiveMaintenancePlanListResponse>(response)
  },

  createPlan: async (payload: PreventiveMaintenancePlanPayload) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: 'preventive-maintenance', body: payload })
    return unwrapApiResponse<PreventiveMaintenancePlan>(response)
  },

  updatePlan: async (id: number | string, payload: PreventiveMaintenancePlanPayload) => {
    const response = await apiRequest<unknown>({ method: 'PUT', path: `preventive-maintenance/${id}`, body: payload })
    return unwrapApiResponse<PreventiveMaintenancePlan>(response)
  },

  activatePlan: async (id: number | string) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance/${id}/activate` })
    return unwrapApiResponse<PreventiveMaintenancePlan>(response)
  },

  cancelPlan: async (id: number | string) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance/${id}/cancel` })
    return unwrapApiResponse<PreventiveMaintenancePlan>(response)
  },

  fetchRequests: async (params?: Record<string, string | number | boolean | undefined>) => {
    const response = await apiRequest<unknown>({ method: 'GET', path: `preventive-maintenance-requests${buildQuery(params ?? {})}` })
    return unwrapApiResponse<PreventiveMaintenanceRequestListResponse>(response)
  },

  startRequest: async (id: number | string) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance-requests/${id}/start` })
    return unwrapApiResponse<PreventiveMaintenanceRequest>(response)
  },

  completeRequest: async (id: number | string, payload: PreventiveMaintenanceRequestPayload) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance-requests/${id}/complete`, body: payload })
    return unwrapApiResponse<PreventiveMaintenanceRequest>(response)
  },

  assignRequest: async (id: number | string, payload: PreventiveMaintenanceAssignPayload) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance-requests/${id}/assign`, body: payload })
    return unwrapApiResponse<PreventiveMaintenanceRequest>(response)
  },

  reassignRequest: async (id: number | string, payload: PreventiveMaintenanceAssignPayload) => {
    const response = await apiRequest<unknown>({ method: 'POST', path: `preventive-maintenance-requests/${id}/reassign`, body: payload })
    return unwrapApiResponse<PreventiveMaintenanceRequest>(response)
  },
}
