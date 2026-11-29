import { useState } from 'react'
import { ArrowDownUp, X } from 'lucide-react'
import type { CashierMovementType } from '../../../models/CashierShift'

interface Props {
  open: boolean
  currency: string
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: {
    movementType: CashierMovementType
    amount: number
    currency: string
    reference: string
    description: string
  }) => void
}

const MOVEMENT_TYPES: { value: CashierMovementType; label: string }[] = [
  { value: 'OpeningFloat', label: 'Opening Float' },
  { value: 'CashReceipt', label: 'Cash Receipt' },
  { value: 'CashRefund', label: 'Cash Refund' },
  { value: 'PaidOut', label: 'Paid Out' },
  { value: 'CashDrop', label: 'Cash Drop (to Safe)' },
  { value: 'DrawerTransferIn', label: 'Drawer Transfer In' },
  { value: 'DrawerTransferOut', label: 'Drawer Transfer Out' },
  { value: 'CashAdjustment', label: 'Cash Adjustment' },
  { value: 'CashRefundReceivedBack', label: 'Cash Refund Received Back' },
]

export function RecordMovementModal({ open, currency, submitting, onClose, onSubmit }: Props) {
  const [movementType, setMovementType] = useState<CashierMovementType>('CashDrop')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [description, setDescription] = useState('')

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const num = Number(amount)
    const trimmedRef = reference.trim()
    const trimmedDesc = description.trim()
    if (!Number.isFinite(num) || num <= 0 || !trimmedRef || !trimmedDesc) return
    onSubmit({
      movementType,
      amount: num,
      currency,
      reference: trimmedRef,
      description: trimmedDesc,
    })
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EEF4FF] text-[#0B4EA2]">
              <ArrowDownUp className="h-4 w-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">Record Movement</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Movement Type
            </label>
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value as CashierMovementType)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
            >
              {MOVEMENT_TYPES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Amount ({currency}) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Reference *
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. SAFE-DROP-01"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description *
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Reason for movement..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
              required
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#093e82] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Record Movement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
