import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import type { CorporateInvoice, CorporateInvoicePreview, CorporateInvoiceRequest } from '../../../models/CorporateBilling'
import {
  createCorporateInvoice,
  getCorporateInvoices,
  issueCorporateInvoice,
  previewCorporateInvoice,
  voidCorporateInvoice,
} from '../../../shared/apis/corporateBillingApi'
import { ConfirmActionModal } from '../../../shared/ui/ConfirmActionModal'

function getRows(response: CorporateInvoice[] | { items?: CorporateInvoice[] }): CorporateInvoice[] {
  return Array.isArray(response) ? response : response.items ?? []
}

export function CorporateBillingPage() {
  const [invoices, setInvoices] = useState<CorporateInvoice[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState('')
  const [accountId, setAccountId] = useState('')
  const [contractId, setContractId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [preview, setPreview] = useState<CorporateInvoicePreview | null>(null)
  const [voidTarget, setVoidTarget] = useState<CorporateInvoice | null>(null)
  const [voidReason, setVoidReason] = useState('Corporate invoice void requested')

  const loadInvoices = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await getCorporateInvoices({
        accountId: accountId || undefined,
        contractId: contractId || undefined,
      })
      setInvoices(getRows(response))
      setStatus('succeeded')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load corporate invoices')
      setStatus('failed')
    }
  }, [accountId, contractId])

  useEffect(() => {
    void loadInvoices()
  }, [loadInvoices])

  function getRequest(): CorporateInvoiceRequest | null {
    if (!accountId.trim()) {
      setError('Corporate account ID is required')
      return null
    }
    if (!startDate || !endDate) {
      setError('Billing period start and end dates are required')
      return null
    }
    setError('')
    return {
      corporateAccountId: accountId.trim(),
      corporateContractId: contractId.trim() || undefined,
      billingPeriodStart: startDate,
      billingPeriodEnd: endDate,
    }
  }

  async function previewInvoice() {
    const request = getRequest()
    if (!request) return
    try {
      setPreview(await previewCorporateInvoice(request))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to preview corporate invoice')
    }
  }

  async function createInvoice() {
    const request = getRequest()
    if (!request) return
    try {
      await createCorporateInvoice(request)
      setPreview(null)
      await loadInvoices()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to create corporate invoice')
    }
  }

  async function issueInvoice(invoice: CorporateInvoice) {
    try {
      await issueCorporateInvoice(invoice.id)
      await loadInvoices()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to issue corporate invoice')
    }
  }

  async function confirmVoid() {
    if (!voidTarget || !voidReason.trim()) {
      setError('Void reason is required')
      return
    }
    try {
      await voidCorporateInvoice(voidTarget.id, { reason: voidReason.trim() })
      setVoidTarget(null)
      setVoidReason('Corporate invoice void requested')
      await loadInvoices()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to void corporate invoice')
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Corporate Billing</h1>
            <p className="text-sm text-slate-500">Preview, create, issue, and void corporate invoices.</p>
          </div>
          <button type="button" onClick={() => void loadInvoices()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" placeholder="Corporate account ID" value={accountId} onChange={(event) => setAccountId(event.target.value)} />
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" placeholder="Corporate contract ID" value={contractId} onChange={(event) => setContractId(event.target.value)} />
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => void previewInvoice()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Preview</button>
          <button type="button" onClick={() => void createInvoice()} className="rounded-lg bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white">Create invoice</button>
        </div>

        {preview && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Invoice preview</h2>
              <span className={`text-xs font-bold ${preview.canIssue ? 'text-emerald-700' : 'text-amber-700'}`}>{preview.canIssue ? 'Can issue' : 'Not issueable'}</span>
            </div>
            <pre className="max-h-64 overflow-auto text-xs text-slate-700">{JSON.stringify(preview, null, 2)}</pre>
          </div>
        )}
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
              <tr><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Period</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {status === 'loading' && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Loading invoices...</td></tr>}
              {status !== 'loading' && invoices.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No corporate invoices found.</td></tr>}
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">{invoice.invoiceNumber || invoice.id}</td>
                  <td className="px-4 py-3">{invoice.billingPeriodStart || '-'} — {invoice.billingPeriodEnd || '-'}</td>
                  <td className="px-4 py-3">{invoice.status || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {invoice.status !== 'Issued' && invoice.status !== 'Voided' && (
                        <button type="button" onClick={() => void issueInvoice(invoice)} className="rounded-lg border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">Issue</button>
                      )}
                      {invoice.status !== 'Voided' && (
                        <button type="button" onClick={() => setVoidTarget(invoice)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-700">Void</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {voidTarget && (
        <ConfirmActionModal
          open
          title="Void corporate invoice"
          description={`Void ${voidTarget.invoiceNumber || voidTarget.id}? This action cannot be undone.`}
          confirmLabel="Void invoice"
          variant="danger"
          onCancel={() => {
            setVoidTarget(null)
            setVoidReason('Corporate invoice void requested')
          }}
          onConfirm={() => void confirmVoid()}
        />
      )}
    </div>
  )
}
