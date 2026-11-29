import { useState } from 'react'
import { UserX, X } from 'lucide-react'

interface Props {
  open: boolean
  businessDate: string
  candidatesCount: number
  submitting: boolean
  onClose: () => void
  onConfirm: (payload: {
    businessDate: string
    dryRun: false
    forceManualApprovalOverride: boolean
    reason: string
    externalReference: string | null
  }) => void
}

export function ProcessNoShowsModal({
  open,
  businessDate,
  candidatesCount,
  submitting,
  onClose,
  onConfirm,
}: Props) {
  const [forceManualApprovalOverride, setForceManualApprovalOverride] = useState(false)
  const [reason, setReason] = useState('End-of-day Night Audit No-Show processing')
  const [externalReference, setExternalReference] = useState('')

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const trimmedRef = externalReference.trim()
    if (!trimmedRef) return
    onConfirm({
      businessDate,
      dryRun: false,
      forceManualApprovalOverride,
      reason: reason.trim() || 'Night Audit No-Show processing',
      externalReference: trimmedRef,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600">
              <UserX className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Process No-Shows</h3>
              <p className="text-xs text-slate-500">
                Business Date {businessDate} • {candidatesCount} candidate(s)
              </p>
            </div>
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
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={forceManualApprovalOverride}
              onChange={(e) => setForceManualApprovalOverride(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B4EA2]"
            />
            <span>
              <span className="font-semibold text-slate-900">
                Force Manual Approval Override
              </span>
              <span className="mt-0.5 block text-slate-500">
                Also process candidates whose active No-Show policy requires manual approval.
              </span>
            </span>
          </label>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Reason *</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              External Reference *
            </label>
            <input
              type="text"
              value={externalReference}
              onChange={(e) => setExternalReference(e.target.value)}
              placeholder="e.g. NA-NOSHOW-20260919"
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
              className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {submitting ? 'Processing...' : 'Confirm & Process No-Shows'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
