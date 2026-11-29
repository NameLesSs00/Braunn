import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from 'lucide-react'
import type { NightAuditSummary } from '../../../models/NightAudit'

interface Props {
  open: boolean
  audit: NightAuditSummary
  submitting: boolean
  onClose: () => void
  onGoToCashier: () => void
  onConfirm: (payload: {
    managerOverride: boolean
    overrideReason: string | null
    autoProcessNoShows: boolean
  }) => void
}

export function CompleteNightAuditModal({
  open,
  audit,
  submitting,
  onClose,
  onGoToCashier,
  onConfirm,
}: Props) {
  const [autoProcessNoShows, setAutoProcessNoShows] = useState(true)
  const [managerOverride, setManagerOverride] = useState(false)
  const [overrideReason, setOverrideReason] = useState('')
  const [confirmChecked, setConfirmChecked] = useState(false)

  if (!open) return null

  const blockedSteps = (audit.steps ?? []).filter(
    (s) => s.status === 'Blocked' || s.status === 'Failed'
  )
  const hasCashierBlock = blockedSteps.some(
    (s) => s.stepName === 'ValidateOpenCashierShifts'
  )
  const canSubmit =
    confirmChecked &&
    !submitting &&
    (!managerOverride || overrideReason.trim().length >= 3)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    onConfirm({
      managerOverride,
      overrideReason: managerOverride ? overrideReason.trim() : null,
      autoProcessNoShows,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Complete Night Audit &amp; Roll Business Date
              </h3>
              <p className="text-xs text-slate-500">
                Closing business date <span className="font-semibold text-slate-700">{audit.businessDate}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {hasCashierBlock && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div className="space-y-2">
                  <p className="font-semibold">
                    Open Cashier Shift Detected (Hard Backend Gate)
                  </p>
                  <p className="leading-relaxed">
                    All cashier shifts on or before <strong>{audit.businessDate}</strong> must be closed
                    and balanced before the backend permits Night Audit completion.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onGoToCashier()
                    }}
                    className="inline-flex items-center rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Go to Cashier Reconciliation
                  </button>
                </div>
              </div>
            </div>
          )}

          {audit.warnings && audit.warnings.length > 0 && (
            <div className="max-h-36 overflow-y-auto rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <div className="mb-1.5 font-semibold">
                Active Warnings ({audit.warnings.length})
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {audit.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={autoProcessNoShows}
                onChange={(e) => setAutoProcessNoShows(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B4EA2] focus:ring-[#0B4EA2]"
              />
              <span>
                <span className="font-semibold">Auto-process No-Shows</span>
                <span className="block text-xs text-slate-500">
                  Automatically mark eligible unarrived reservations as No-Show and post applicable penalties.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-800">
              <input
                type="checkbox"
                checked={managerOverride}
                onChange={(e) => setManagerOverride(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B4EA2] focus:ring-[#0B4EA2]"
              />
              <span>
                <span className="font-semibold">Apply Manager Override</span>
                <span className="block text-xs text-slate-500">
                  Override non-blocking operational warnings and record an audit reason.
                </span>
              </span>
            </label>

            {managerOverride && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Override Reason *
                </label>
                <textarea
                  rows={2}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Explain why manager override is authorized..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
                  required
                />
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={confirmChecked}
              onChange={(e) => setConfirmChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B4EA2] focus:ring-[#0B4EA2]"
            />
            <span>
              I understand that completing Night Audit posts room charges, locks{' '}
              <strong>{audit.businessDate}</strong> against backdated postings, releases expired corporate
              allotments, and rolls the property business date forward.
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Completing...' : 'Complete & Roll Business Date'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
