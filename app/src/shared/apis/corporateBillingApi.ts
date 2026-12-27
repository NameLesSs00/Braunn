import { apiRequest, unwrapApiResponse } from './apiClient'
import type {
  CorporateInvoice,
  CorporateInvoicePreview,
  CorporateInvoiceRequest,
  VoidCorporateInvoiceRequest,
} from '../../models/CorporateBilling'

export type CorporateInvoiceListParams = {
  accountId?: string
  contractId?: string
  status?: string
  currency?: string
  hasOutstanding?: boolean
}

export function getCorporateInvoices(params?: CorporateInvoiceListParams, signal?: AbortSignal) {
  const query = new URLSearchParams()
  if (params?.accountId) query.set('accountId', params.accountId)
  if (params?.contractId) query.set('contractId', params.contractId)
  if (params?.status) query.set('status', params.status)
  if (params?.currency) query.set('currency', params.currency)
  if (params?.hasOutstanding !== undefined) query.set('hasOutstanding', String(params.hasOutstanding))
  const qs = query.toString()
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/corporate-billing/invoices?${qs}` : '/corporate-billing/invoices',
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoice[] | { items?: CorporateInvoice[] }>(r))
}

export function createCorporateInvoice(payload: CorporateInvoiceRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/corporate-billing/invoices',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoice>(r))
}

export function previewCorporateInvoice(payload: CorporateInvoiceRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/corporate-billing/invoices/preview',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoicePreview>(r))
}

export function getCorporateInvoiceById(invoiceId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/corporate-billing/invoices/${encodeURIComponent(invoiceId)}`,
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoice>(r))
}

export function issueCorporateInvoice(invoiceId: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/corporate-billing/invoices/${encodeURIComponent(invoiceId)}/issue`,
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoice>(r))
}

export function voidCorporateInvoice(
  invoiceId: string,
  payload: VoidCorporateInvoiceRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/corporate-billing/invoices/${encodeURIComponent(invoiceId)}/void`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<CorporateInvoice>(r))
}
