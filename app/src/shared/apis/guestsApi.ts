import { apiRequest, apiRequestBinary, unwrapApiResponse, PaginatedResponse } from './apiClient'
import type {
  AdultsChildrenGuestReport,
  CreateGuestRequest,
  DailyGuestReport,
  DailyGuestReportApiResponse,
  DailyGuestReportParams,
  Guest,
  UpdateGuestRequest,
} from '../../models/Guest'


export function getGuests(params?: { pageNumber?: number; pageSize?: number; search?: string; status?: string; guestType?: string; roomType?: string; checkInFrom?: string; checkInTo?: string }, signal?: AbortSignal) {
  const p = params || { pageNumber: 1, pageSize: 50 }
  const urlParams = new URLSearchParams()
  urlParams.append('pageNumber', String(p.pageNumber || 1))
  urlParams.append('pageSize', String(p.pageSize || 50))
  if (p.search) urlParams.append('search', p.search)
  if (p.status && p.status !== 'all') urlParams.append('status', p.status)
  if (p.guestType && p.guestType !== 'all') urlParams.append('guestType', p.guestType)
  if (p.roomType && p.roomType !== 'all') urlParams.append('roomType', p.roomType)
  if (p.checkInFrom) urlParams.append('checkInFrom', p.checkInFrom)
  if (p.checkInTo) urlParams.append('checkInTo', p.checkInTo)

  return apiRequest<unknown>({ method: 'GET', path: `/guests?${urlParams.toString()}`, signal }).then((r) => unwrapApiResponse<PaginatedResponse<Guest>>(r))
}

function buildGuestReportQuery(params: DailyGuestReportParams): URLSearchParams {
  const query = new URLSearchParams()
  if (params.fromDate) query.set('FromDate', params.fromDate)
  if (params.toDate) query.set('ToDate', params.toDate)
  if (params.businessDate) query.set('BusinessDate', params.businessDate)
  if (params.guestId) query.set('GuestId', params.guestId)
  if (params.guestName) query.set('GuestName', params.guestName)
  if (params.nationality) query.set('Nationality', params.nationality)
  if (params.roomTypeId) query.set('RoomTypeId', params.roomTypeId)
  if (params.roomNumber) query.set('RoomNumber', params.roomNumber)
  if (params.reservationNumber) query.set('ReservationNumber', params.reservationNumber)
  if (params.minStays !== undefined) query.set('MinStays', String(params.minStays))
  if (params.page !== undefined) query.set('Page', String(params.page))
  if (params.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  if (params.sortBy) query.set('SortBy', params.sortBy)
  if (params.sortDirection) query.set('SortDirection', params.sortDirection)
  return query
}

export function getDailyGuestReport(
  params: DailyGuestReportParams,
  signal?: AbortSignal
): Promise<DailyGuestReport> {
  const query = buildGuestReportQuery(params)

  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/guests/daily?${query.toString()}`,
    signal,
  }).then((response) => {
    const report = unwrapApiResponse<DailyGuestReportApiResponse>(response)
    return {
      ...report,
      items: report.items.map((item) => ({
        guestId: item.guestId,
        guestName: item.guestName,
        nationality: item.nationality,
        reservationId: item.reservationId,
        reservationNumber: item.reservationNumber,
        roomNumber: item.roomNumber,
        roomType: item.roomType,
        checkInDate: item.checkInDate,
        checkOutDate: item.checkOutDate,
        actualCheckInAt: item.actualCheckInAt,
        actualCheckOutAt: item.actualCheckOutAt,
        numberOfNights: item.numberOfNights,
        adults: item.adults,
        children: item.children,
        totalGuestsInParty: item.totalGuestsInParty,
        guestNights: item.guestNights,
        companionsCount: item.companionsCount,
        reservationStatus: item.reservationStatus,
        totalStays: item.totalStays,
        totalRevenue: item.totalRevenue,
        currency: item.currency,
      })),
    }
  })
}

export function getAdultsChildrenGuestReport(
  params: DailyGuestReportParams,
  signal?: AbortSignal
): Promise<AdultsChildrenGuestReport> {
  const query = buildGuestReportQuery(params)

  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/guests/adults-children?${query.toString()}`,
    signal,
  }).then((response) => {
    const report = unwrapApiResponse<AdultsChildrenGuestReport>(response)
    return {
      reportType: report.reportType,
      reportTitle: report.reportTitle,
      fromDate: report.fromDate,
      toDate: report.toDate,
      businessDate: report.businessDate,
      generatedAtUtc: report.generatedAtUtc,
      currency: report.currency,
      page: report.page,
      pageSize: report.pageSize,
      totalCount: report.totalCount,
      totalPages: report.totalPages,
      summary: { ...report.summary },
    }
  })
}

export function getGuestById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `/guests/${id}`, signal }).then((r) => unwrapApiResponse<Guest>(r))
}

export function getGuestByNationalId(idNumber: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `/guests/by-national-id/${encodeURIComponent(idNumber)}`, signal }).then((r) =>
    unwrapApiResponse<Guest>(r),
  )
}

export function searchGuests(query: string, limit: number = 10, signal?: AbortSignal) {
  return apiRequest<unknown>({ 
    method: 'GET', 
    path: `/guests/search?query=${encodeURIComponent(query)}&limit=${limit}`, 
    signal 
  }).then((r) => unwrapApiResponse<Guest[]>(r))
}

export function getGuestByPhoneNumber(phnNumber: string, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'GET', path: `/guests/by-phone-number-id/${encodeURIComponent(phnNumber)}`, signal }).then((r) =>
    unwrapApiResponse<Guest[]>(r),
  )
}

export function createGuest(payload: CreateGuestRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({ method: 'POST', path: '/guests', body: payload, signal }).then((r) => unwrapApiResponse<Guest>(r))
}

export function updateGuest(id: string, payload: UpdateGuestRequest, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'PUT', path: `/guests/${id}`, body: payload, signal })
}

export function deleteGuest(id: string, signal?: AbortSignal) {
  return apiRequest<void>({ method: 'DELETE', path: `/guests/${id}`, signal })
}

export type GuestReportKind =
  | 'adults-children'
  | 'arrivals'
  | 'daily'
  | 'departures'
  | 'guest-nights'
  | 'history'
  | 'in-house'
  | 'nationality'
  | 'repeat-guests'

export function getGuestReport(
  kind: GuestReportKind,
  params: DailyGuestReportParams,
  signal?: AbortSignal,
) {
  const query = buildGuestReportQuery(params)
  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/guests/${kind}?${query.toString()}`,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown>>(response))
}

export function exportGuestReport(
  kind: GuestReportKind,
  format: 'excel' | 'pdf',
  params: DailyGuestReportParams,
  signal?: AbortSignal,
) {
  const query = buildGuestReportQuery(params)
  const path = `reports/guests/${kind}/export/${format === 'excel' ? 'excel' : 'pdf'}`
  return apiRequestBinary({
    path: `${path}?${query.toString()}`,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Guests-${kind}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}

export function searchGuestHistory(
  searchTerm: string,
  params?: { page?: number; pageSize?: number },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ searchTerm })
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  return apiRequest<unknown>({
    method: 'GET',
    path: `guests/history/search?${query.toString()}`,
    signal,
  }).then((response) => unwrapApiResponse<Record<string, unknown> | unknown[]>(response))
}
