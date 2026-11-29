import { useEffect, useState } from 'react'
import { Lock, X } from 'lucide-react'
import type { CashierAuditShiftDetail } from '../../../models/NightAudit'
import { formatMoney } from '../utils/nightAuditFormatters'

interface Props {
  shift: CashierAuditShiftDetail | null
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: { actualCashAmount: number; varianceReason?: string; notes?: string }) => void
}

export function CloseShiftAuditModal({ shift, submitting, onClose, onSubmit }: Props) {
  const [actualCashAmount, setActualCashAmount] = useState(
    shift ? String(shift.expectedCashAmount) : '0'
  )
  const [varianceReason, setVarianceReason] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (shift) {
      setActualCashAmount(String(shift.expectedCashAmount))
      setVarianceReason('')
      setNotes('')
    }
  }, [shift?.shiftId, shift?.expectedCashAmount])

  if (!shift) return null

  const numericActual = Number(actualCashAmount)
  const variance = Number.isFinite(numericActual) ? numericActual - shift.expectedCashAmount : 0
  const hasVariance = Math.abs(variance) > 0.005

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const trimmedNotes = notes.trim()
    if (!Number.isFinite(numericActual) || numericActual < 0 || !trimmedNotes) return
    onSubmit({
      actualCashAmount: numericActual,
      varianceReason: varianceReason.trim() || undefined,
      notes: trimmedNotes,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Close Cashier Shift</h3>
              <p className="text-xs text-slate-500">
                {shift.shiftType} Shift • Expected {formatMoney(shift.expectedCashAmount, shift.currency)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Opening Float</span>
              <span className="font-semibold text-slate-800">
                {formatMoney(shift.openingCashAmount, shift.currency)}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Cash Payments</span>
              <span className="font-semibold text-slate-800">
                {formatMoney(shift.cashPaymentsAmount, shift.currency)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
              <span>Expected Cash in Drawer</span>
              <span>{formatMoney(shift.expectedCashAmount, shift.currency)}</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Actual Counted Cash ({shift.currency ?? 'USD'}) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={actualCashAmount}
              onChange={(e) => setActualCashAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              required
            />
            {hasVariance && (
              <p className="mt-1.5 text-xs font-semibold text-amber-700">
                Calculated Variance: {variance > 0 ? '+' : ''}
                {formatMoney(variance, shift.currency)}
              </p>
            )}
          </div>

          {hasVariance && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Variance Reason *
              </label>
              <input
                type="text"
                value={varianceReason}
                onChange={(e) => setVarianceReason(e.target.value)}
                placeholder="Explain cash overage/shortage..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Closing Notes *
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Handover remarks..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Closing...' : 'Close Shift'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
