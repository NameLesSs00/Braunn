// ─── Cashier Shift ────────────────────────────────────────────────────────────

export type ShiftType = 'Morning' | 'Evening' | 'Night'
export type ShiftStatus = 'Open' | 'Closed'

export type CashierMovementType =
  | 'OpeningFloat'
  | 'CashReceipt'
  | 'CashRefund'
  | 'PaidOut'
  | 'CashDrop'
  | 'DrawerTransferIn'
  | 'DrawerTransferOut'
  | 'CashAdjustment'
  | 'CashRefundReceivedBack'

export interface CashierShift {
  id: string
  cashierUserId: string
  shiftType: ShiftType
  currency?: string | null
  openedAtUtc: string
  businessDate: string
  closedAtUtc: string | null
  plannedStartTime: string | null
  plannedEndTime: string | null
  openingCashAmount: number
  expectedCashAmount: number
  actualCashAmount: number | null
  differenceAmount: number
  status: ShiftStatus
  notes: string | null
  cashDrawerId?: string | null
}

export interface OpenShiftPayload {
  shiftType: ShiftType
  plannedStartTime: string
  plannedEndTime: string
  openingCashAmount: number
  currency?: string | null
  notes?: string
  cashDrawerId?: string | null
}

export interface CloseShiftPayload {
  actualCashAmount: number
  notes?: string | null
  varianceReason?: string | null
}

export interface CashierShiftPaymentLine {
  id: string
  reservationId: string | null
  amount: number
  paymentMethod: string | null
  paymentDate: string
  transactionReference: string | null
}

export interface CashierShiftTransactionLine {
  id: string
  reservationId: string | null
  amount: number
  type: string | null
  description: string | null
  transactionDate: string
}

export interface CashierShiftMovement {
  id: string
  cashierShiftId: string
  cashierUserId: string | null
  businessDate: string
  movementType: CashierMovementType
  amount: number
  currency: string | null
  paymentMethod: string | null
  relatedPaymentId: string | null
  relatedRefundId: string | null
  reservationId: string | null
  sourceTransaction: string | null
  reference: string | null
  description: string | null
  transferGroupId: string | null
  sourceShiftId: string | null
  targetShiftId: string | null
  initiatedBy: string | null
  confirmedBy: string | null
  transferStatus: string | null
  completedAtUtc: string | null
  createdAtUtc: string
  createdBy: string | null
}

export interface CashierShiftSummary extends CashierShift {
  openingFloat: number
  totalCashPayments: number
  totalCardPayments: number
  totalBankTransferPayments: number
  totalOnlinePayments: number
  totalRefunds: number
  totalCashRefundsPaidOut: number
  totalCashRefundsReceivedBack: number
  totalCashPaidOut: number
  totalCashDrops: number
  totalDrawerTransfersIn: number
  totalDrawerTransfersOut: number
  totalCashAdjustments: number
  paymentCount: number
  transactionCount: number
  movementCount: number
  payments: CashierShiftPaymentLine[]
  transactions: CashierShiftTransactionLine[]
  movements: CashierShiftMovement[]
  cashTotalsByCurrency: Record<string, number> | null
}

export interface RecordCashierMovementPayload {
  movementType: CashierMovementType
  amount: number
  currency?: string | null
  description?: string | null
  reference?: string | null
  sourceTransaction?: string | null
  reservationId?: string | null
  relatedPaymentId?: string | null
  relatedRefundId?: string | null
  targetShiftId?: string | null
  sourceShiftId?: string | null
  transferGroupId?: string | null
  confirmedBy?: string | null
}

export interface InitiateDrawerTransferPayload {
  sourceShiftId: string
  targetShiftId: string
  amount: number
  currency?: string | null
  description?: string | null
  reference?: string | null
  confirmedBy?: string | null
  autoConfirm: boolean
}

export interface DrawerTransferResult {
  transferGroupId: string
  sourceShiftId: string
  targetShiftId: string
  transferAmount: number
  currency: string | null
  initiatedBy: string | null
  confirmedBy: string | null
  transferStatus: string | null
  createdAtUtc: string
  completedAtUtc: string | null
  outMovement: CashierShiftMovement
  inMovement: CashierShiftMovement
}

export interface CashierShiftsQueryParams {
  businessDate?: string
  fromDate?: string
  toDate?: string
  cashierUserId?: string
  status?: ShiftStatus | string
  cashDrawerId?: string
  pageNumber?: number
  pageSize?: number
}

export interface CashierTransfersQueryParams {
  fromDate?: string
  toDate?: string
  shiftId?: string
}
