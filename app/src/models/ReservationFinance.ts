export type ReservationChargeCategory =
  | 'Room'
  | 'Tax'
  | 'FoodAndBeverage'
  | 'Spa'
  | 'Laundry'
  | 'Transportation'
  | 'AdditionalService'
  | 'Adjustment'
  | 'Other'

export interface CreateReservationChargeRequest {
  reservationId: string
  reservationRoomId?: string | null
  description?: string | null
  amount: number
  taxAmount?: number
  serviceDate?: string | null
  category: ReservationChargeCategory
  currency?: string | null
  notes?: string | null
  folioWindowId?: string | null
  postToFolio?: boolean
}

export interface ReservationChargeDto {
  id: string
  reservationId: string
  reservationRoomId?: string | null
  description: string | null
  amount: number
  taxAmount: number
  totalAmount: number
  serviceDate: string
  category?: ReservationChargeCategory
  currency?: string | null
  isVoided?: boolean
  voidReason?: string | null
  postedAt?: string | null
}

export interface ReservationChargesSummaryDto {
  reservationId: string
  totalCharges: number
  totalTaxes: number
  grandTotal: number
  charges: ReservationChargeDto[]
}

export interface VoidReservationChargeRequest {
  reason?: string | null
  voidedByUserId?: string | null
}

export interface AllocateDepositRequest {
  depositPaymentId?: string | null
  reservationChargeId?: string | null
  amount: number
  externalReference?: string | null
  notes?: string | null
}

export interface DepositAllocationDto {
  id: string
  reservationId: string
  depositPaymentId: string
  reservationChargeId?: string | null
  allocatedAmount: number
  currency?: string | null
  businessDate: string
  externalReference?: string | null
  notes?: string | null
  allocatedAtUtc: string
  allocatedByUserId?: string | null
  isVoided: boolean
  voidedAtUtc?: string | null
  voidReason?: string | null
}

export interface VoidDepositAllocationRequest {
  reason?: string | null
  voidedByUserId?: string | null
}

export type FinanceDiscountType =
  | 'Percentage'
  | 'FixedAmount'
  | 'Seasonal'
  | 'Coupon'
  | 'Loyalty'
  | 'EarlyBooking'
  | 'LastMinute'
  | 'Group'
  | 'FreeService'

export interface ApplyReservationDiscountRequest {
  type: FinanceDiscountType
  value: number
  description?: string | null
}

export interface CreateRefundRequest {
  amount: number
  paymentMethod?: string | null
  reason?: string | null
  refundDate?: string | null
  paymentReference?: string | null
  originalPaymentId?: string | null
  externalReference?: string | null
  sourceSystem?: string | null
  forceManualApprovalOverride?: boolean
}

export interface RefundResponseDto {
  reservationId: string
  refundId: string
  amount: number
  paymentMethod: string | null
  status: string | null
  newPaidAmount: number
  newRemainingBalance: number
  paymentStatus: string | null
  reason: string | null
  warnings: string[]
}

export interface FolioWindowDto {
  id: string
  folioId: string
  windowNumber: number
  windowName: string | null
  status: string | null
  responsibility: string | null
  totalCharges?: number
  totalPayments?: number
  balance?: number
}

export interface FolioDto {
  id: string
  folioNumber: string | null
  scope: string | null
  type: string | null
  status: string | null
  reservationId?: string | null
  groupContractId?: string | null
  corporateAccountId?: string | null
  currency: string | null
  openedAtUtc: string
  closedAtUtc?: string | null
  totalCharges: number
  totalPayments: number
  balance: number
  windows?: FolioWindowDto[]
}

export interface TransferWindowToARRequest {
  corporateAccountId: string
  corporateContractId?: string | null
  notes?: string | null
  reference?: string | null
}
