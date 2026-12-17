export type Guest = {
  id: string
  firstName: string
  lastName: string
  fullName: string
  dateOfBirth: string
  nationality: string
  idType: string
  idNumber: string
  phone: string
  email: string
  streetAddress: string
  city: string
  country: string
  postalCode: string
  emergencyContactName: string
  emergencyContactPhone: string
  createdAt: string
}

export type CreateGuestRequest = Omit<Guest, 'id' | 'createdAt' | 'fullName'>

export type UpdateGuestRequest = Omit<Guest, 'id' | 'createdAt' | 'fullName'>

export interface DailyGuestReportSummary {
  uniqueGuestCount: number
  arrivalEventsCount: number
  departureEventsCount: number
  inHouseGuestCount: number
  inHouseUniqueGuestCount: number
  guestNights: number
  totalAdults: number
  totalChildren: number
  totalInfants: number
  infantsSupported: boolean
  totalReservations: number
  currency: string
}

export interface DailyGuestReportItem {
  guestId: string
  guestName: string
  nationality: string
  reservationId: string
  reservationNumber: string
  roomNumber: string
  roomType: string
  checkInDate: string
  checkOutDate: string
  actualCheckInAt: string | null
  actualCheckOutAt: string | null
  numberOfNights: number
  adults: number
  children: number
  totalGuestsInParty: number
  guestNights: number
  companionsCount: number
  reservationStatus: string
  totalStays: number
  totalRevenue: number
  currency: string
}

export interface DailyGuestReportApiItem extends DailyGuestReportItem {
  idNumber: string
  phone: string
  email: string
}

export interface DailyGuestNationalityRow {
  nationality: string
  uniqueGuestCount: number
  stayEventsCount: number
  adults: number
  children: number
  guestNights: number
  sharePercentage: number
}

export interface DailyGuestRoomRow {
  roomNumber: string
  roomType: string
  reservationCount: number
  adults: number
  children: number
  totalGuests: number
  guestNights: number
}

export interface DailyGuestDemographicRow {
  date: string
  reservationsCount: number
  adults: number
  children: number
  totalGuests: number
  guestNights: number
}

export interface DailyGuestReport {
  reportType: string
  reportTitle: string
  fromDate: string
  toDate: string
  businessDate: string | null
  generatedAtUtc: string
  currency: string
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  summary: DailyGuestReportSummary
  items: DailyGuestReportItem[]
  byNationality: DailyGuestNationalityRow[]
  byRoom: DailyGuestRoomRow[]
  dailyDemographics: DailyGuestDemographicRow[]
}

export interface DailyGuestReportApiResponse extends Omit<DailyGuestReport, 'items'> {
  items: DailyGuestReportApiItem[]
}

export interface DailyGuestReportParams {
  fromDate?: string
  toDate?: string
  businessDate?: string
  guestId?: string
  guestName?: string
  nationality?: string
  roomTypeId?: string
  roomNumber?: string
  reservationNumber?: string
  minStays?: number
  page?: number
  pageSize?: number
  sortBy?: string
  sortDirection?: string
}

export type AdultsChildrenGuestReport = Pick<
  DailyGuestReport,
  | 'reportType'
  | 'reportTitle'
  | 'fromDate'
  | 'toDate'
  | 'businessDate'
  | 'generatedAtUtc'
  | 'currency'
  | 'page'
  | 'pageSize'
  | 'totalCount'
  | 'totalPages'
  | 'summary'
>
