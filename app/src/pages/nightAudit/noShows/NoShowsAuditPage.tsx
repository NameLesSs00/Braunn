import { useEffect, useState } from 'react'
import { FlaskConical, UserX } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  clearNoShowDryRun,
  fetchNoShowsDataThunk,
  processNoShowsThunk,
} from '../../../features/nightAudit/nightAuditSlice'
import { showErrorToast, showInfoToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import { formatDateOnly, formatMoney } from '../utils/nightAuditFormatters'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'
import { ProcessNoShowsModal } from './ProcessNoShowsModal'

export function NoShowsAuditPage() {
  const dispatch = useAppDispatch()
  const {
    noShowCandidates,
    noShowDryRunResult,
    noShowAnalytics,
    noShowsStatus,
    actionStatus,
    currentAudit,
  } = useAppSelector((state) => state.nightAudit)
  const businessDate = useAppSelector((state) => state.shift.businessDate)

  const [selectedDate, setSelectedDate] = useState(
    businessDate ?? currentAudit?.currentBusinessDate ?? ''
  )
  const [processModalOpen, setProcessModalOpen] = useState(false)

  useEffect(() => {
    const targetDate = selectedDate || businessDate || currentAudit?.currentBusinessDate || undefined
    if (!selectedDate && targetDate) setSelectedDate(targetDate)
    dispatch(clearNoShowDryRun())
    void dispatch(fetchNoShowsDataThunk(targetDate))
  }, [dispatch, businessDate, currentAudit?.currentBusinessDate, selectedDate])

  const handleDryRun = async () => {
    const targetDate = selectedDate || businessDate || currentAudit?.currentBusinessDate || undefined
    const res = await dispatch(
      processNoShowsThunk({
        businessDate: targetDate,
        dryRun: true,
        forceManualApprovalOverride: false,
        reason: 'Night Audit Dry-Run Simulation',
      })
    )
    if (processNoShowsThunk.fulfilled.match(res)) {
      showInfoToast(
        `Dry-run complete: ${res.payload.candidatesCount} candidate(s), estimated penalty ${formatMoney(
          res.payload.totalPenaltyAmount
        )}`
      )
    } else {
      showErrorToast(res.payload, 'Dry-run simulation failed')
    }
  }

  const handleLiveProcess = async (payload: {
    businessDate: string
    dryRun: false
    forceManualApprovalOverride: boolean
    reason: string
    externalReference: string | null
  }) => {
    const res = await dispatch(processNoShowsThunk(payload))
    if (processNoShowsThunk.fulfilled.match(res)) {
      showSuccessToast(`Processed ${res.payload.processedCount} no-show reservation(s)`)
      setProcessModalOpen(false)
      void dispatch(fetchNoShowsDataThunk(selectedDate || undefined))
    } else {
      showErrorToast(res.payload, 'Failed to process no-shows')
    }
  }

  const displayRows =
    noShowDryRunResult && noShowDryRunResult.results.length > 0
      ? noShowDryRunResult.results
      : noShowCandidates

  return (
    <>
      <div className="space-y-6 py-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">No-Show Candidates &amp; Processing</h2>
          <p className="mt-1 text-sm text-slate-500">
            Simulate penalty postings via Dry Run before marking unarrived reservations as No-Show.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NightAuditDatePicker
            label="Business Date"
            value={selectedDate}
            onChange={setSelectedDate}
            businessDate={businessDate ?? currentAudit?.currentBusinessDate}
          />
          <button
            type="button"
            onClick={handleDryRun}
            disabled={actionStatus === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B4EA2] bg-[#EEF4FF] px-4 py-2 text-sm font-semibold text-[#0B4EA2] hover:bg-sky-100 disabled:opacity-50"
          >
            <FlaskConical className="h-4 w-4" />
            Run Dry-Run Simulation
          </button>
          <button
            type="button"
            onClick={() => setProcessModalOpen(true)}
            disabled={actionStatus === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            <UserX className="h-4 w-4" />
            Process No-Shows
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Eligible Candidates</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{noShowCandidates.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Last Simulation / Run</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {noShowDryRunResult ? noShowDryRunResult.processedCount : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {noShowDryRunResult ? `Skipped: ${noShowDryRunResult.skippedCount}` : 'Run Dry-Run to preview'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Estimated Total Penalties</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatMoney(
              noShowDryRunResult?.totalPenaltyAmount ??
                noShowCandidates.reduce((acc, item) => acc + (item.penaltyAmount || 0), 0)
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">MTD No-Show Rate</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {noShowAnalytics ? `${noShowAnalytics.noShowRate.toFixed(1)}%` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {noShowAnalytics
              ? `${noShowAnalytics.noShowCount} / ${noShowAnalytics.eligibleArrivals} arrivals`
              : 'Monthly management rollup'}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/70 font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Booking Ref</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Stay Dates</th>
                <th className="px-4 py-3 text-right">Penalty</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3">Warnings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    {noShowsStatus === 'loading'
                      ? 'Loading no-show candidates...'
                      : `No eligible no-show candidates for ${selectedDate || 'this business date'}.`}
                  </td>
                </tr>
              ) : (
                displayRows.map((row) => (
                  <tr key={row.reservationId} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      {row.bookingReference || '—'}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      {row.guestName || 'Guest'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDateOnly(row.checkInDate)} → {formatDateOnly(row.checkOutDate)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                      {formatMoney(row.penaltyAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.requiresManualApproval ? (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                          Manual Approval
                        </span>
                      ) : (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Auto-Eligible
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      {row.status || (row.processed ? 'Processed' : 'Pending')}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {row.warnings?.length ? row.warnings.join('; ') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      <ProcessNoShowsModal
        open={processModalOpen}
        businessDate={selectedDate || businessDate || new Date().toISOString().slice(0, 10)}
        candidatesCount={noShowCandidates.length}
        submitting={actionStatus === 'loading'}
        onClose={() => setProcessModalOpen(false)}
        onConfirm={handleLiveProcess}
      />
    </>
  )
}
