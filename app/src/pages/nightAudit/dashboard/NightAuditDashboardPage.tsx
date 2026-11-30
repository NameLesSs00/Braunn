import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Clock,
  DollarSign,
  MoonStar,
  Play,
  Receipt,
  ShieldAlert,
  Wallet,
  X,
  XCircle,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  cancelNightAuditThunk,
  completeNightAuditThunk,
  fetchCurrentNightAudit,
  fetchNightAuditHistoryThunk,
  startNightAuditThunk,
  validateNightAuditThunk,
} from '../../../features/nightAudit/nightAuditSlice'
import { fetchBusinessDate } from '../../../features/shift/shiftSlice'
import { routes } from '../../../shared/lib/routes'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import { Modal } from '../../../shared/ui/Modal'
import {
  formatMoney,
  formatUtcDateTime,
  getAuditStatusBadgeClasses,
  getNightAuditStepMeta,
  getStepStatusBadgeClasses,
} from '../utils/nightAuditFormatters'
import { StartNightAuditModal } from './StartNightAuditModal'
import { CompleteNightAuditModal } from './CompleteNightAuditModal'
import type { NightAuditStepStatus } from '../../../models/NightAudit'

function StepStatusIcon({ status }: { status: NightAuditStepStatus }) {
  switch (status) {
    case 'Passed':
    case 'Completed':
      return <CheckCircle2 className="h-5 w-5 text-emerald-600" />
    case 'Warning':
      return <AlertTriangle className="h-5 w-5 text-amber-500" />
    case 'Blocked':
    case 'Failed':
      return <XCircle className="h-5 w-5 text-rose-600" />
    default:
      return <Clock className="h-5 w-5 text-slate-400" />
  }
}

export function NightAuditDashboardPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const { currentAudit, auditStatus, actionStatus, auditHistory, businessDateHistory, historyStatus } = useAppSelector((state) => state.nightAudit)
  const { businessDate, lastClosedBusinessDate } = useAppSelector((state) => state.shift)

  const [startModalOpen, setStartModalOpen] = useState(false)
  const [completeModalOpen, setCompleteModalOpen] = useState(false)
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [historyTab, setHistoryTab] = useState<'audits' | 'dates'>('audits')

  useEffect(() => {
    void dispatch(fetchBusinessDate())
    void dispatch(fetchCurrentNightAudit())
    void dispatch(fetchNightAuditHistoryThunk())
  }, [dispatch])

  const activeBusinessDate =
    currentAudit?.currentBusinessDate ?? businessDate ?? new Date().toISOString().slice(0, 10)
  const closedDate = currentAudit?.lastClosedBusinessDate ?? lastClosedBusinessDate ?? null
  const isBusy = auditStatus === 'loading' || actionStatus === 'loading'

  const handleStartAudit = async (payload: { businessDate: string; notes: string }) => {
    const res = await dispatch(
      startNightAuditThunk({
        businessDate: payload.businessDate,
        notes: payload.notes || null,
      })
    )
    if (startNightAuditThunk.fulfilled.match(res)) {
      showSuccessToast('Night Audit started successfully')
      setStartModalOpen(false)
    } else {
      showErrorToast(res.payload, 'Failed to start Night Audit')
    }
  }

  const handleValidateAudit = async () => {
    if (!currentAudit) return
    const res = await dispatch(validateNightAuditThunk(currentAudit.id))
    if (validateNightAuditThunk.fulfilled.match(res)) {
      showSuccessToast('Night Audit validation completed')
    } else {
      showErrorToast(res.payload, 'Failed to validate Night Audit')
    }
  }

  const handleCompleteAudit = async (payload: {
    managerOverride: boolean
    overrideReason: string | null
    autoProcessNoShows: boolean
  }) => {
    if (!currentAudit) return
    const res = await dispatch(
      completeNightAuditThunk({
        id: currentAudit.id,
        payload,
      })
    )
    if (completeNightAuditThunk.fulfilled.match(res)) {
      showSuccessToast('Night Audit completed and business date rolled over')
      setCompleteModalOpen(false)
      void dispatch(fetchCurrentNightAudit())
      void dispatch(fetchNightAuditHistoryThunk())
    } else {
      showErrorToast(res.payload, 'Night Audit completion blocked')
    }
  }

  const handleCancelAudit = async () => {
    if (!currentAudit) return
    if (!cancelReason.trim()) {
      showErrorToast('Please enter a cancellation reason')
      return
    }
    const res = await dispatch(
      cancelNightAuditThunk({ id: currentAudit.id, reason: cancelReason.trim() })
    )
    if (cancelNightAuditThunk.fulfilled.match(res)) {
      showSuccessToast('Night Audit cancelled')
      setCancelModalOpen(false)
      setCancelReason('')
      void dispatch(fetchCurrentNightAudit())
      void dispatch(fetchNightAuditHistoryThunk())
    } else {
      showErrorToast(res.payload, 'Failed to cancel Night Audit')
    }
  }

  const blockedCount = (currentAudit?.steps ?? []).filter(
    (s) => s.status === 'Blocked' || s.status === 'Failed'
  ).length

  return (
    <>
      <div className="space-y-6 py-6">
      {/* Top Hero Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#EEF4FF] text-[#0B4EA2]">
              <MoonStar className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">
                  Night Audit — {activeBusinessDate}
                </h2>
                <span
                  className={[
                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                    getAuditStatusBadgeClasses(currentAudit?.status ?? 'NotStarted'),
                  ].join(' ')}
                >
                  {currentAudit ? currentAudit.status : 'Not Started'}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {currentAudit
                  ? `Started ${formatUtcDateTime(currentAudit.startedAt)}${
                      currentAudit.completedAt
                        ? ` • Completed ${formatUtcDateTime(currentAudit.completedAt)}`
                        : ''
                    }${closedDate ? ` • Last Closed: ${closedDate}` : ''}`
                  : 'No active night audit session for the current business date. Start a new audit to run pre-rollover validations.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!currentAudit || currentAudit.status === 'Completed' || currentAudit.status === 'Cancelled' ? (
              <button
                type="button"
                onClick={() => setStartModalOpen(true)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093e82] disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                Start Night Audit
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleValidateAudit}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B4EA2] bg-[#EEF4FF] px-4 py-2 text-sm font-semibold text-[#0B4EA2] transition-colors hover:bg-sky-100 disabled:opacity-50"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Re-Validate Audit
                </button>
                <button
                  type="button"
                  onClick={() => setCompleteModalOpen(true)}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#093e82] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Complete &amp; Roll Business Date
                </button>
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(true)}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Audit
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Revenue
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">
            {formatMoney(currentAudit?.totalRevenue ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Room {formatMoney(currentAudit?.roomRevenue ?? 0)} • Service{' '}
            {formatMoney(currentAudit?.serviceRevenue ?? 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Net Collections &amp; Balance
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-[#0B4EA2]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">
            {formatMoney(currentAudit?.netCollections ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Outstanding Balance:{' '}
            <span className="font-semibold text-amber-700">
              {formatMoney(currentAudit?.outstandingBalance ?? 0)}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Room Charge Postings
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">
            {currentAudit?.roomChargesPostedCount ?? 0}
            <span className="ml-1.5 text-sm font-normal text-slate-400">posted</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Skipped: {currentAudit?.roomChargesSkippedCount ?? 0} • Failed:{' '}
            <span
              className={
                (currentAudit?.roomChargesFailedCount ?? 0) > 0 ? 'font-semibold text-rose-600' : ''
              }
            >
              {currentAudit?.roomChargesFailedCount ?? 0}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              House Count
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <BedDouble className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">
            {currentAudit?.inHouseGuests ?? 0}
            <span className="ml-1.5 text-sm font-normal text-slate-400">in-house</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Arrivals: {currentAudit?.expectedArrivals ?? 0} • Departures:{' '}
            {currentAudit?.expectedDepartures ?? 0}
          </p>
        </div>
      </section>

      {/* Main Content Grid: 5-Step Validation Pipeline + Warnings */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Validation Steps */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Validation Pipeline</h3>
              <p className="text-xs text-slate-500">
                Real-time backend verification checks executed prior to date rollover
              </p>
            </div>
            {blockedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                <XCircle className="h-3.5 w-3.5" />
                {blockedCount} Blocking Check{blockedCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {!currentAudit || !currentAudit.steps || currentAudit.steps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
              <MoonStar className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">No validation steps recorded yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Click &ldquo;Start Night Audit&rdquo; or &ldquo;Re-Validate Audit&rdquo; to evaluate property readiness.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {currentAudit.steps.map((step, index) => {
                const meta = getNightAuditStepMeta(step.stepName)
                return (
                  <div
                    key={`${step.stepName ?? 'step'}-${index}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        <StepStatusIcon status={step.status} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{meta.title}</span>
                          <span
                            className={[
                              'inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                              getStepStatusBadgeClasses(step.status),
                            ].join(' ')}
                          >
                            {step.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {step.message || meta.description}
                        </p>
                        {step.completedAtUtc && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            Checked: {formatUtcDateTime(step.completedAtUtc)}
                          </p>
                        )}
                      </div>
                    </div>

                    {meta.actionRoute && meta.actionLabel && (
                      <button
                        type="button"
                        onClick={() => navigate(meta.actionRoute!)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B4EA2] transition-colors hover:bg-[#EEF4FF]"
                      >
                        {meta.actionLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Warnings & Quick Links */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Active Warnings</h3>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                {currentAudit?.warnings?.length ?? 0}
              </span>
            </div>

            {!currentAudit?.warnings || currentAudit.warnings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                No active warnings reported for {activeBusinessDate}.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {currentAudit.warnings.map((warning, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3 text-xs text-amber-900"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="mb-3 text-sm font-bold text-slate-800">Audit Shortcuts</h4>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => navigate(routes.nightAudit.cashierReconciliation)}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>Cashier Shift Reconciliation</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0B4EA2]" />
              </button>
              <button
                type="button"
                onClick={() => navigate(routes.nightAudit.noShows)}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>No-Show Dry Run &amp; Processing</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0B4EA2]" />
              </button>
              <button
                type="button"
                onClick={() => navigate(routes.nightAudit.trialBalance)}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>Daily Trial Balance &amp; Excel Export</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#0B4EA2]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Night Audit & Business Date History */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">Audit &amp; Business Date History</h3>
          <p className="text-xs text-slate-500">Recent Night Audit runs and Business Date open/close log</p>
        </div>

        {/* Standard system tab bar */}
        <div className="flex w-full items-center overflow-x-auto border-b border-slate-200 bg-slate-50/50">
          <button
            type="button"
            onClick={() => setHistoryTab('audits')}
            className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap border-b-[3px] px-4 py-3.5 text-[14px] font-semibold transition-colors ${
              historyTab === 'audits'
                ? 'border-[#0B4EA2] bg-white text-[#0B4EA2] shadow-sm'
                : 'border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            Night Audit Runs ({auditHistory.length})
          </button>
          <button
            type="button"
            onClick={() => setHistoryTab('dates')}
            className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap border-b-[3px] px-4 py-3.5 text-[14px] font-semibold transition-colors ${
              historyTab === 'dates'
                ? 'border-[#0B4EA2] bg-white text-[#0B4EA2] shadow-sm'
                : 'border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            Business Dates ({businessDateHistory.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          {historyStatus === 'loading' ? (
            <div className="px-6 py-8 text-center text-sm text-slate-500">Loading history...</div>
          ) : historyTab === 'audits' ? (
            auditHistory.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-slate-500">No Night Audit runs recorded yet.</div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Business Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Total Revenue</th>
                    <th className="px-4 py-3">Collections</th>
                    <th className="px-4 py-3">Started</th>
                    <th className="px-6 py-3">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3 font-semibold text-slate-900">{item.businessDate}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getAuditStatusBadgeClasses(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(item.totalRevenue)}</td>
                      <td className="px-4 py-3 text-slate-700">{formatMoney(item.totalPaymentsCollected)}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatUtcDateTime(item.startedAt)}</td>
                      <td className="px-6 py-3 text-xs text-slate-500">
                        {item.completedAt ? formatUtcDateTime(item.completedAt) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : businessDateHistory.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-slate-500">No Business Date history recorded yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3">Business Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Opened At</th>
                  <th className="px-6 py-3">Closed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {businessDateHistory.map((bd) => (
                  <tr key={bd.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3 font-semibold text-slate-900">{bd.businessDate}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          bd.status === 'Open'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {bd.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatUtcDateTime(bd.openedAtUtc)}</td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {bd.closedAtUtc ? formatUtcDateTime(bd.closedAtUtc) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
      </div>

      <StartNightAuditModal
        open={startModalOpen}
        defaultBusinessDate={activeBusinessDate}
        submitting={actionStatus === 'loading'}
        onClose={() => setStartModalOpen(false)}
        onSubmit={handleStartAudit}
      />

      {currentAudit && (
        <CompleteNightAuditModal
          open={completeModalOpen}
          audit={currentAudit}
          submitting={actionStatus === 'loading'}
          onClose={() => setCompleteModalOpen(false)}
          onGoToCashier={() => navigate(routes.nightAudit.cashierReconciliation)}
          onConfirm={handleCompleteAudit}
        />
      )}

      <Modal
        open={Boolean(cancelModalOpen && currentAudit)}
        onClose={() => {
          setCancelModalOpen(false)
          setCancelReason('')
        }}
      >
        {currentAudit && (
          <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
              <h2 className="text-lg font-semibold text-white">Cancel Night Audit</h2>
              <button
                type="button"
                onClick={() => {
                  setCancelModalOpen(false)
                  setCancelReason('')
                }}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6">
              <p className="text-sm text-slate-600">
                Cancel the active Night Audit run for <span className="font-semibold text-slate-900">{currentAudit.businessDate}</span>? Please provide a reason.
              </p>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Cancellation Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Why is this Night Audit run being cancelled?"
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                disabled={actionStatus === 'loading'}
                onClick={() => {
                  setCancelModalOpen(false)
                  setCancelReason('')
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep Running
              </button>
              <button
                type="button"
                disabled={actionStatus === 'loading' || !cancelReason.trim()}
                onClick={handleCancelAudit}
                className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {actionStatus === 'loading' ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
