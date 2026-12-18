import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  HousekeepingRoomStatusReport,
  HousekeepingRoomStatusReportParams,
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
