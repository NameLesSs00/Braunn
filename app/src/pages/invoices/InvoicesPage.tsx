import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Download, FileText, RefreshCw, Search } from 'lucide-react'
import type { GuestInvoice, InvoiceListParams } from '../../models/Invoice'
import {
  downloadInvoiceExcel,
  downloadInvoicePdf,
  getInvoiceById,
  getInvoices,
  issueGuestInvoice,
} from '../../shared/apis/invoicesApi'
import { AppDatePicker } from '../../shared/ui/AppDatePicker'

function downloadResponse(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function getInvoiceRows(response: GuestInvoice[] | { items?: GuestInvoice[] }): GuestInvoice[] {
  return Array.isArray(response) ? response : response.items ?? []
}

export function InvoicesPage() {
  const [filters, setFilters] = useState<InvoiceListParams>({ page: 1, pageSize: 20 })
  const [invoices, setInvoices] = useState<GuestInvoice[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<GuestInvoice | null>(null)
  const [reservationId, setReservationId] = useState('')
  const [issuing, setIssuing] = useState(false)
  const [issueError, setIssueError] = useState('')

  const loadInvoices = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await getInvoices(filters)
      setInvoices(getInvoiceRows(response))
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load invoices')
      setStatus('failed')
    }
  }, [filters])

  useEffect(() => {
    void loadInvoices()
  }, [loadInvoices])

  async function openInvoice(invoice: GuestInvoice) {
    if (!invoice.id) return
    try {
      setSelected(await getInvoiceById(invoice.id))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load invoice')
    }
  }

  async function issueInvoice() {
    if (!reservationId.trim()) {
      setIssueError('Reservation ID is required')
      return
    }
    setIssuing(true)
    setIssueError('')
    try {
      await issueGuestInvoice({ reservationId: reservationId.trim() })
      setReservationId('')
      await loadInvoices()
    } catch (caught) {
      setIssueError(caught instanceof Error ? caught.message : 'Unable to issue invoice')
    } finally {
      setIssuing(false)
    }
  }

  async function exportInvoice(invoice: GuestInvoice, format: 'excel' | 'pdf') {
    if (!invoice.id) return
    try {
      const result = format === 'excel'
        ? await downloadInvoiceExcel(invoice.id)
        : await downloadInvoicePdf(invoice.id)
      downloadResponse(result.blob, result.filename)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to export invoice')
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Invoices &amp; Folios</h1>
            <p className="text-sm text-slate-500">Issue guest invoices, review invoice details, and export files.</p>
          </div>
          <button type="button" onClick={() => void loadInvoices()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <label className="text-xs font-semibold text-slate-600">
            Invoice number
            <input className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" value={filters.invoiceNumber ?? ''} onChange={(event) => setFilters((current) => ({ ...current, invoiceNumber: event.target.value }))} />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Reservation number
            <input className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" value={filters.reservationNumber ?? ''} onChange={(event) => setFilters((current) => ({ ...current, reservationNumber: event.target.value }))} />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            From date
            <AppDatePicker value={filters.fromDate ?? ''} onChange={(fromDate) => setFilters((current) => ({ ...current, fromDate }))} allowClear size="sm" />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            To date
            <AppDatePicker value={filters.toDate ?? ''} onChange={(toDate) => setFilters((current) => ({ ...current, toDate }))} allowClear size="sm" />
          </label>
        </div>
        <button type="button" onClick={() => void loadInvoices()} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white">
          <Search className="h-4 w-4" />
          Apply filters
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-800">Issue guest invoice</h2>
        <div className="flex flex-col gap-3 md:flex-row">
          <input className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm" placeholder="Reservation ID" value={reservationId} onChange={(event) => setReservationId(event.target.value)} />
          <button type="button" disabled={issuing} onClick={() => void issueInvoice()} className="h-10 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white disabled:opacity-60">
            {issuing ? 'Issuing...' : 'Issue invoice'}
          </button>
        </div>
        {issueError && <p className="mt-2 text-sm text-red-600">{issueError}</p>}
      </section>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Reservation</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {status === 'loading' && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Loading invoices...</td></tr>}
              {status !== 'loading' && invoices.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No invoices found.</td></tr>}
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">{invoice.invoiceNumber || invoice.id}</td>
                  <td className="px-4 py-3">{invoice.guestName || '-'}</td>
                  <td className="px-4 py-3">{invoice.reservationNumber || invoice.reservationId || '-'}</td>
                  <td className="px-4 py-3">{invoice.status || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => void openInvoice(invoice)} className="rounded-lg border border-slate-200 p-2 text-slate-600" title="View invoice"><FileText className="h-4 w-4" /></button>
                      <button type="button" onClick={() => void exportInvoice(invoice, 'excel')} className="rounded-lg border border-slate-200 p-2 text-slate-600" title="Download Excel"><Download className="h-4 w-4" /></button>
                      <button type="button" onClick={() => void exportInvoice(invoice, 'pdf')} className="rounded-lg border border-slate-200 p-2 text-slate-600" title="Download PDF"><Download className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Invoice details</h2>
            <button type="button" onClick={() => setSelected(null)} className="text-sm text-slate-500">Close</button>
          </div>
          <pre className="max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">{JSON.stringify(selected, null, 2)}</pre>
        </section>
      )}
    </div>
  )
}
