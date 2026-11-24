import { apiRequest, unwrapApiResponse } from '../../../shared/apis/apiClient';
import type { 
  PositionReadDto, 
  PositionCreateDto, 
  PositionUpdateDto 
} from '../../../models/HRMmodels/Position';


export const positionsApi = {
  /**
   * Fetch a paginated list of positions
   */
  fetchPositions: async (params?: {
    PageNumber?: number;
    PageSize?: number;
    SearchTerm?: string;
    SortBy?: string;
    SortDirection?: string;
    IsActive?: boolean;
    DepartmentId?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.PageNumber !== undefined) query.append('PageNumber', String(params.PageNumber));
    if (params?.PageSize !== undefined) query.append('PageSize', String(params.PageSize));
    if (params?.SearchTerm) query.append('SearchTerm', params.SearchTerm);
    if (params?.SortBy) query.append('SortBy', params.SortBy);
    if (params?.SortDirection) query.append('SortDirection', params.SortDirection);
    if (params?.IsActive !== undefined) query.append('IsActive', String(params.IsActive));
    if (params?.DepartmentId) query.append('DepartmentId', params.DepartmentId);

    const qs = query.toString();
    const fullPath = qs ? `hr/HRPositions?${qs}` : 'hr/HRPositions';

    const response = await apiRequest<{
      pageNumber: number;
      pageSize: number;
      items: PositionReadDto[];
      totalCount: number;
    }>({ method: 'GET', path: fullPath });
    return unwrapApiResponse<{
      pageNumber: number;
      pageSize: number;
      items: PositionReadDto[];
      totalCount: number;
    }>(response);
  },

  /**
   * Fetch a single position by ID
   */
  fetchPositionById: async (id: string) => {
    const response = await apiRequest<PositionReadDto>({ method: 'GET', path: `hr/HRPositions/${id}` });
    return unwrapApiResponse<PositionReadDto>(response);
  },

  /**
   * Create a new position
   */
  createPosition: async (payload: PositionCreateDto) => {
    const response = await apiRequest<PositionReadDto>({ method: 'POST', path: 'hr/HRPositions', body: payload });
    return unwrapApiResponse<PositionReadDto>(response);
  },

  /**
   * Update an existing position
   */
  updatePosition: async (id: string, payload: PositionUpdateDto) => {
    const response = await apiRequest<PositionReadDto>({ method: 'PUT', path: `hr/HRPositions/${id}`, body: payload });
    return unwrapApiResponse<PositionReadDto>(response);
  },

  /**
   * Delete a position
   */
  deletePosition: async (id: string) => {
    const response = await apiRequest<void>({ method: 'DELETE', path: `hr/HRPositions/${id}` });
    return unwrapApiResponse<void>(response);
  }
};
