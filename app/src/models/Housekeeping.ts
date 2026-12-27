import { HousekeepingStatus } from './PmsRoom'

export { HousekeepingStatus }

export type HousekeepingRoom = {
  roomId: string
  roomNumber: string
  floor: number
  roomTypeName: string
  housekeepingStatus: HousekeepingStatus | string | number
}

export type GetHousekeepingRoomsParams = {
  status?: HousekeepingStatus | number | string
  floor?: number
  roomTypeId?: string
}

export type ChangeHousekeepingStatusRequest = {
  roomId: string
  status: HousekeepingStatus | number | string
}

export interface HousekeepingRoomStatusReportRoom {
  roomId: string
  roomNumber: string
  floor: number
  roomType: string
  roomStatus: string
  housekeepingStatus: string
  discrepancyNote: string | null
}

export interface HousekeepingRoomStatusReport {
  reportType: string
  reportTitle: string
  businessDate: string
  generatedAtUtc: string
  inspectedStatusSupported: boolean
  totalRooms: number
  cleanRoomsCount: number
  dirtyRoomsCount: number
  outOfOrderRoomsCount: number
  discrepanciesCount: number
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  rooms: HousekeepingRoomStatusReportRoom[]
}

export interface HousekeepingRoomStatusReportParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  roomTypeId?: string
  floor?: number
  employeeUserId?: string
  page?: number
  pageSize?: number
}

export type HousekeepingReportKind =
  | 'cleanRooms'
  | 'dirtyRooms'
  | 'discrepancies'
  | 'outOfOrder'
  | 'productivity'
  | 'roomStatus'

export type HousekeepingReportData = HousekeepingRoomStatusReport & {
  productivity?: Array<Record<string, unknown>>
}
