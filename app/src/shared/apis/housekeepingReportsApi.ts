import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'
import type {
  HousekeepingRoomStatusReport,
  HousekeepingRoomStatusReportParams,
  HousekeepingReportData,
  HousekeepingReportKind,
} from '../../models/Housekeeping'

export function getHousekeepingRoomStatusReport(
  params: HousekeepingRoomStatusReportParams,
  signal?: AbortSignal,
): Promise<HousekeepingRoomStatusReport> {
  const query = new URLSearchParams()
  if (params.fromDate) query.set('FromDate', params.fromDate)
  if (params.toDate) query.set('ToDate', params.toDate)
  if (params.businessDate) query.set('BusinessDate', params.businessDate)
  if (params.roomTypeId) query.set('RoomTypeId', params.roomTypeId)
  if (params.floor !== undefined) query.set('Floor', String(params.floor))
  if (params.employeeUserId) query.set('EmployeeUserId', params.employeeUserId)
  if (params.page !== undefined) query.set('Page', String(params.page))
  if (params.pageSize !== undefined) query.set('PageSize', String(params.pageSize))

  return apiRequest<unknown>({
    method: 'GET',
    path: `reports/housekeeping/room-status?${query.toString()}`,
    signal,
  }).then((response) => {
    const report = unwrapApiResponse<HousekeepingRoomStatusReport>(response)
    return {
      reportType: report.reportType,
      reportTitle: report.reportTitle,
      businessDate: report.businessDate,
      generatedAtUtc: report.generatedAtUtc,
      inspectedStatusSupported: report.inspectedStatusSupported,
      totalRooms: report.totalRooms,
      cleanRoomsCount: report.cleanRoomsCount,
      dirtyRoomsCount: report.dirtyRoomsCount,
      outOfOrderRoomsCount: report.outOfOrderRoomsCount,
      discrepanciesCount: report.discrepanciesCount,
      page: report.page,
      pageSize: report.pageSize,
      totalCount: report.totalCount,
      totalPages: report.totalPages,
      rooms: report.rooms.map((room) => ({
        roomId: room.roomId,
        roomNumber: room.roomNumber,
        floor: room.floor,
        roomType: room.roomType,
        roomStatus: room.roomStatus,
        housekeepingStatus: room.housekeepingStatus,
        discrepancyNote: room.discrepancyNote,
      })),
    }
  })
}

function serializeHousekeepingReportQuery(params: HousekeepingRoomStatusReportParams): string {
  const query = new URLSearchParams()
  if (params.fromDate) query.set('FromDate', params.fromDate)
  if (params.toDate) query.set('ToDate', params.toDate)
  if (params.businessDate) query.set('BusinessDate', params.businessDate)
  if (params.roomTypeId) query.set('RoomTypeId', params.roomTypeId)
  if (params.floor !== undefined) query.set('Floor', String(params.floor))
  if (params.employeeUserId) query.set('EmployeeUserId', params.employeeUserId)
  if (params.page !== undefined) query.set('Page', String(params.page))
  if (params.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  return query.toString()
}

export function getHousekeepingReport(
  kind: HousekeepingReportKind,
  params: HousekeepingRoomStatusReportParams,
  signal?: AbortSignal,
): Promise<HousekeepingReportData> {
  const qs = serializeHousekeepingReportQuery(params)
  let path = 'reports/housekeeping/room-status'
  if (kind === 'cleanRooms') path = 'reports/housekeeping/clean-rooms'
  if (kind === 'dirtyRooms') path = 'reports/housekeeping/dirty-rooms'
  if (kind === 'discrepancies') path = 'reports/housekeeping/discrepancies'
  if (kind === 'outOfOrder') path = 'reports/housekeeping/out-of-order'
  if (kind === 'productivity') path = 'reports/housekeeping/productivity'
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `${path}?${qs}` : path,
    signal,
  }).then((response) => unwrapApiResponse<HousekeepingReportData>(response))
}

export function exportHousekeepingReport(
  kind: HousekeepingReportKind,
  format: 'excel' | 'pdf',
  params: HousekeepingRoomStatusReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeHousekeepingReportQuery(params)
  let path = 'reports/housekeeping/room-status'
  if (kind === 'cleanRooms') path = 'reports/housekeeping/clean-rooms'
  if (kind === 'dirtyRooms') path = 'reports/housekeeping/dirty-rooms'
  if (kind === 'discrepancies') path = 'reports/housekeeping/discrepancies'
  if (kind === 'outOfOrder') path = 'reports/housekeeping/out-of-order'
  if (kind === 'productivity') path = 'reports/housekeeping/productivity'
  path = `${path}/export/${format === 'excel' ? 'excel' : 'pdf'}`
  return apiRequestBinary({
    path: qs ? `${path}?${qs}` : path,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Housekeeping-${kind}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}

export function exportHousekeepingRoomStatusReport(
  format: 'excel' | 'pdf',
  params: HousekeepingRoomStatusReportParams,
  signal?: AbortSignal,
) {
  const qs = serializeHousekeepingReportQuery(params)
  return apiRequestBinary({
    path: qs
      ? `reports/housekeeping/room-status/export/${format === 'excel' ? 'excel' : 'pdf'}?${qs}`
      : `reports/housekeeping/room-status/export/${format === 'excel' ? 'excel' : 'pdf'}`,
    signal,
    accept: format === 'excel'
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream'
      : 'application/pdf, application/octet-stream',
    fallbackFilename: `Housekeeping-RoomStatus.${format === 'excel' ? 'xlsx' : 'pdf'}`,
  })
}
