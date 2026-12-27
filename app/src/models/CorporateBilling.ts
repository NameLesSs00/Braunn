export type CorporateInvoiceRequest = {
  corporateAccountId: string
  corporateContractId?: string
  billingPeriodStart: string
  billingPeriodEnd: string
  invoiceDate?: string
  dueDate?: string
  externalReference?: string
  [key: string]: unknown
}

export type VoidCorporateInvoiceRequest = {
  reason: string
  [key: string]: unknown
}

export type CorporateInvoice = {
  id: string
  invoiceNumber?: string
  externalReference?: string
  corporateAccountId?: string
  corporateContractId?: string
  billingPeriodStart?: string
  billingPeriodEnd?: string
  invoiceDate?: string
  dueDate?: string
  currency?: string
  status?: string
  totals?: Record<string, number>
  paidAmount?: number
  outstandingAmount?: number
  lines?: Array<Record<string, unknown>>
  [key: string]: unknown
}

export type CorporateInvoicePreview = {
  corporateAccountId: string
  companyName?: string
  corporateContractId?: string
  contractNumber?: string
  billingPeriodStart: string
  billingPeriodEnd: string
  contractType?: string
  currency?: string
  lines?: Array<Record<string, unknown>>
  totals?: Record<string, number>
  credit?: Record<string, number | boolean>
  canIssue?: boolean
  warnings?: string[]
  [key: string]: unknown
}
