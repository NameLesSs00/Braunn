import { apiRequest, unwrapApiResponse } from './apiClient'
import type { MealPlan, CreateMealPlanRequest } from '../../models/MealPlan'


export function getMealPlans(signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: 'admin/meal-plans',
    signal,
  }).then((r) => unwrapApiResponse<MealPlan[]>(r))
}

export function getMealPlanById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `admin/meal-plans/${id}`,
    signal,
  }).then((r) => unwrapApiResponse<MealPlan>(r))
}

export function createMealPlan(data: CreateMealPlanRequest) {
  return apiRequest<unknown>({
    method: 'POST',
    path: 'admin/meal-plans',
    body: data,
  }).then((r) => unwrapApiResponse<string>(r))
}

export function updateMealPlan(id: string, data: CreateMealPlanRequest) {
  return apiRequest<unknown>({
    method: 'PUT',
    path: `admin/meal-plans/${id}`,
    body: data,
  }).then((r) => unwrapApiResponse<boolean>(r))
}

export function toggleMealPlan(id: string) {
  return apiRequest<unknown>({
    method: 'PATCH',
    path: `admin/meal-plans/${id}/toggle`,
  }).then((r) => unwrapApiResponse<boolean>(r))
}
