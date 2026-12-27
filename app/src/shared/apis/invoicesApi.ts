import { apiRequest, apiRequestBinary, unwrapApiResponse } from './apiClient'
import type {
  CancelGuestInvoiceRequest,
  FolioStatement,
  GuestInvoice,
  InvoiceListParams,
  IssueGuestInvoiceRequest,
} from '../../models/Invoice'

function serializeInvoiceParams(params?: InvoiceListParams): string {
  const query = new URLSearchParams()
  if (params?.fromDate) query.set('FromDate', params.fromDate)
  if (params?.toDate) query.set('ToDate', params.toDate)
  if (params?.businessDate) query.set('BusinessDate', params.businessDate)
  if (params?.status) query.set('Status', params.status)
  if (params?.invoiceType) query.set('InvoiceType', params.invoiceType)
  if (params?.reservationId) query.set('ReservationId', params.reservationId)
  if (params?.guestId) query.set('GuestId', params.guestId)
  if (params?.invoiceNumber) query.set('InvoiceNumber', params.invoiceNumber)
  if (params?.reservationNumber) query.set('ReservationNumber', params.reservationNumber)
  if (params?.page !== undefined) query.set('Page', String(params.page))
  if (params?.pageSize !== undefined) query.set('PageSize', String(params.pageSize))
  return query.toString()
}

export function getInvoices(params?: InvoiceListParams, signal?: AbortSignal) {
  const qs = serializeInvoiceParams(params)
  return apiRequest<unknown>({
    method: 'GET',
    path: qs ? `/invoices?${qs}` : '/invoices',
    signal,
  }).then((r) => unwrapApiResponse<GuestInvoice[] | { items?: GuestInvoice[] }>(r))
}

export function issueGuestInvoice(payload: IssueGuestInvoiceRequest, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'POST',
    path: '/invoices',
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<GuestInvoice>(r))
}

export function getInvoiceById(id: string, signal?: AbortSignal) {
  return apiRequest<unknown>({
    method: 'GET',
    path: `/invoices/${encodeURIComponent(id)}`,
    signal,
  }).then((r) => unwrapApiResponse<GuestInvoice>(r))
}

export function cancelGuestInvoice(
  id: string,
  payload: CancelGuestInvoiceRequest,
  signal?: AbortSignal
) {
  return apiRequest<unknown>({
    method: 'POST',
    path: `/invoices/${encodeURIComponent(id)}/cancel`,
    body: payload,
    signal,
  }).then((r) => unwrapApiResponse<GuestInvoice>(r))
}

export function downloadInvoiceExcel(id: string, signal?: AbortSignal) {
  return apiRequestBinary({
    path: `/invoices/${encodeURIComponent(id)}/excel`,
    signal,
    accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream',
    fallbackFilename: `invoice-${id}.xlsx`,
  })
}

export function downloadInvoicePdf(id: string, signal?: AbortSignal) {
  return apiRequestBinary({
    path: `/invoices/${encodeURIComponent(id)}/pdf`,
    signal,
    accept: 'application/pdf, application/octet-stream',
    fallbackFilename: `invoice-${id}.pdf`,
  })
}

export function getFolioStatement(
  reservationId: string,
  folioWindowId?: string,
  signal?: AbortSignal
) {
  const qs = folioWindowId ? `?folioWindowId=${encodeURIComponent(folioWindowId)}` : ''
  return apiRequest<unknown>({
    method: 'GET',
    path: `/invoices/folio-statement/${encodeURIComponent(reservationId)}${qs}`,
    signal,
  }).then((r) => unwrapApiResponse<FolioStatement>(r))
}

export function downloadFolioStatementExcel(
  reservationId: string,
  folioWindowId?: string,
  signal?: AbortSignal
) {
  const qs = folioWindowId ? `?folioWindowId=${encodeURIComponent(folioWindowId)}` : ''
  return apiRequestBinary({
    path: `/invoices/folio-statement/${encodeURIComponent(reservationId)}/export/excel${qs}`,
    signal,
    accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream',
    fallbackFilename: `folio-statement-${reservationId}.xlsx`,
  })
}

export function downloadFolioStatementPdf(
  reservationId: string,
  folioWindowId?: string,
  signal?: AbortSignal
) {
  const qs = folioWindowId ? `?folioWindowId=${encodeURIComponent(folioWindowId)}` : ''
  return apiRequestBinary({
    path: `/invoices/folio-statement/${encodeURIComponent(reservationId)}/export/pdf${qs}`,
    signal,
    accept: 'application/pdf, application/octet-stream',
    fallbackFilename: `folio-statement-${reservationId}.pdf`,
  })
}
