import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient';
import type {
  LaundryTypeReadDto,
  LaundryTypeCreateDto,
  LaundryTypeUpdateDto,
} from '../../../models/Laundrymodels/LaundryType';


export function getLaundryTypes(signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: 'laundry/types', signal }).then((r) =>
    unwrapApiResponse<LaundryTypeReadDto[]>(r)
  );
}

export function getLaundryTypeById(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `laundry/types/${id}`, signal }).then((r) =>
    unwrapApiResponse<LaundryTypeReadDto>(r)
  );
}

export function createLaundryType(payload: LaundryTypeCreateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: 'laundry/types', body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryTypeReadDto>(r)
  );
}

export function updateLaundryType(id: number, payload: LaundryTypeUpdateDto, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'PUT', path: `laundry/types/${id}`, body: payload, signal }).then((r) =>
    unwrapApiResponse<LaundryTypeReadDto>(r)
  );
}

export function deleteLaundryType(id: number, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'DELETE', path: `laundry/types/${id}`, signal }).then((r) =>
    unwrapApiResponse<void>(r)
  );
}
