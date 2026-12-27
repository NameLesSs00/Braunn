export type InvoiceStatus = 'Draft' | 'Issued' | 'Cancelled' | 'Paid' | 'PartiallyPaid' | string

export type GuestInvoice = {
  id: string
  invoiceNumber?: string
  reservationId?: string
  reservationNumber?: string
  guestId?: string
  guestName?: string
  invoiceType?: string
  status?: InvoiceStatus
  businessDate?: string
  issueDate?: string
  dueDate?: string
  currency?: string
  totalAmount?: number
  paidAmount?: number
  balanceAmount?: number
  [key: string]: unknown
}

export type InvoiceListParams = {
  fromDate?: string
  toDate?: string
  businessDate?: string
  status?: string
  invoiceType?: string
  reservationId?: string
  guestId?: string
  invoiceNumber?: string
  reservationNumber?: string
  page?: number
  pageSize?: number
}

export type IssueGuestInvoiceRequest = {
  reservationId: string
  guestId?: string
  invoiceType?: string
  businessDate?: string
  notes?: string
  [key: string]: unknown
}

export type CancelGuestInvoiceRequest = {
  reason: string
}

export type FolioStatementEntry = {
  date?: string
  type?: string
  description?: string
  reference?: string
  debit?: number
  credit?: number
  balance?: number
  [key: string]: unknown
}

export type FolioStatement = {
  reservationId: string
  reservationNumber?: string
  folioId?: string
  folioWindowId?: string
  guestName?: string
  roomNumber?: string
  checkInDate?: string
  checkOutDate?: string
  currency?: string
  totalDebits?: number
  totalCredits?: number
  closingBalance?: number
  entries?: FolioStatementEntry[]
  [key: string]: unknown
}
