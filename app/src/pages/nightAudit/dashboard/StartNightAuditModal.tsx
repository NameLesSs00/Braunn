import { useState } from 'react'
import { MoonStar, X } from 'lucide-react'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'

interface Props {
  open: boolean
  defaultBusinessDate: string
  submitting: boolean
  onClose: () => void
  onSubmit: (payload: { businessDate: string; notes: string }) => void
}

export function StartNightAuditModal({
  open,
  defaultBusinessDate,
  submitting,
  onClose,
  onSubmit,
}: Props) {
  const [businessDate, setBusinessDate] = useState(defaultBusinessDate)
  const [notes, setNotes] = useState('')

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const trimmedNotes = notes.trim()
    if (!trimmedNotes) return
    onSubmit({ businessDate: businessDate || defaultBusinessDate, notes: trimmedNotes })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EEF4FF] text-[#0B4EA2]">
              <MoonStar className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Start Night Audit</h3>
              <p className="text-xs text-slate-500">Initialize end-of-day audit session</p>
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
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Business Date
            </label>
            <NightAuditDatePicker
              value={businessDate || defaultBusinessDate}
              onChange={setBusinessDate}
              businessDate={defaultBusinessDate}
              align="left"
              className="w-full"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Auditor Notes *
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Shift handover notes or pre-audit remarks..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093e82] disabled:opacity-50"
            >
              {submitting ? 'Starting...' : 'Start Night Audit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
