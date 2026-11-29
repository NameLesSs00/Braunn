import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Eye, Lock } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  clearSelectedShiftSummary,
  closeShiftInAuditThunk,
  fetchCashierAuditReportThunk,
  fetchCurrentNightAudit,
  fetchShiftSummaryThunk,
  recordShiftMovementThunk,
  validateNightAuditThunk,
} from '../../../features/nightAudit/nightAuditSlice'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import type { CashierAuditShiftDetail } from '../../../models/NightAudit'
import type { CashierMovementType } from '../../../models/CashierShift'
import { formatMoney, formatUtcDateTime } from '../utils/nightAuditFormatters'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'
import { ShiftAuditDrawer } from './ShiftAuditDrawer'
import { CloseShiftAuditModal } from './CloseShiftAuditModal'
import { RecordMovementModal } from './RecordMovementModal'

export function CashierReconciliationPage() {
  const dispatch = useAppDispatch()
  const {
    cashierAudit,
    cashierAuditStatus,
    selectedShiftSummary,
    shiftSummaryStatus,
    actionStatus,
    currentAudit,
  } = useAppSelector((state) => state.nightAudit)
  const businessDate = useAppSelector((state) => state.shift.businessDate)

  const [selectedDate, setSelectedDate] = useState(
    businessDate ?? currentAudit?.currentBusinessDate ?? ''
  )
  const [filter, setFilter] = useState<'all' | 'open' | 'closed' | 'variance'>('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [closingShift, setClosingShift] = useState<CashierAuditShiftDetail | null>(null)
  const [isClosingShift, setIsClosingShift] = useState(false)
  const [movementModalOpen, setMovementModalOpen] = useState(false)

  useEffect(() => {
    const targetDate = selectedDate || businessDate || currentAudit?.currentBusinessDate || undefined
    if (!selectedDate && targetDate) {
      setSelectedDate(targetDate)
    }
    void dispatch(fetchCashierAuditReportThunk(targetDate))
  }, [dispatch, businessDate, currentAudit?.currentBusinessDate, selectedDate])

  const shifts = cashierAudit?.shifts ?? []
  const filteredShifts = shifts.filter((s) => {
    if (filter === 'open') return s.shiftStatus === 'Open'
    if (filter === 'closed') return s.shiftStatus === 'Closed'
    if (filter === 'variance') return Math.abs(s.differenceAmount) > 0.005
    return true
  })

  const handleInspectShift = (shiftId: string) => {
    setDrawerOpen(true)
    void dispatch(fetchShiftSummaryThunk(shiftId))
  }

  const handleCloseShift = async (payload: {
    actualCashAmount: number
    varianceReason?: string
    notes?: string
  }) => {
    if (!closingShift || isClosingShift) return
    setIsClosingShift(true)
    try {
      const res = await dispatch(
        closeShiftInAuditThunk({
          shiftId: closingShift.shiftId,
          payload,
          businessDate: selectedDate || undefined,
        })
      )
      if (closeShiftInAuditThunk.fulfilled.match(res)) {
        showSuccessToast('Cashier shift closed successfully')
        setClosingShift(null)
        if (currentAudit && currentAudit.status !== 'Completed') {
          void dispatch(validateNightAuditThunk(currentAudit.id))
        } else {
          void dispatch(fetchCurrentNightAudit())
        }
      } else {
        showErrorToast(res.payload, 'Failed to close shift')
      }
    } finally {
      setIsClosingShift(false)
    }
  }

  const handleRecordMovement = async (payload: {
    movementType: CashierMovementType
    amount: number
    currency: string
    reference?: string
    description?: string
  }) => {
    if (!selectedShiftSummary) return
    const res = await dispatch(
      recordShiftMovementThunk({
        shiftId: selectedShiftSummary.id,
        payload,
      })
    )
    if (recordShiftMovementThunk.fulfilled.match(res)) {
      showSuccessToast('Cashier movement recorded')
      setMovementModalOpen(false)
      void dispatch(fetchCashierAuditReportThunk(selectedDate || undefined))
    } else {
      showErrorToast(res.payload, 'Failed to record movement')
    }
  }

  return (
    <>
      <div className="space-y-6 py-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cashier Shift Reconciliation</h2>
          <p className="mt-1 text-sm text-slate-500">
            Verify all open drawers, inspect cash movements, and close shifts before Night Audit rollover.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NightAuditDatePicker
            label="Business Date"
            value={selectedDate}
            onChange={setSelectedDate}
            businessDate={businessDate ?? currentAudit?.currentBusinessDate}
          />
        </div>
      </div>

      {/* Blocking Banner */}
      {cashierAudit?.hasOpenShifts ? (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">
              {cashierAudit.openShiftsCount} Open Cashier Shift
              {cashierAudit.openShiftsCount > 1 ? 's' : ''} Blocking Night Audit
            </p>
            <p className="mt-0.5 text-xs text-rose-700">
              Close all open shifts below. Once closed, Night Audit validation will automatically clear the
              open-shift blocker.
            </p>
          </div>
        </div>
      ) : cashierAudit ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          All cashier shifts for {cashierAudit.businessDate} are closed.
        </div>
      ) : null}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Shifts (Open / Closed)</div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            <span className={cashierAudit?.openShiftsCount ? 'text-rose-600' : 'text-emerald-600'}>
              {cashierAudit?.openShiftsCount ?? 0}
            </span>
            <span className="mx-1 text-slate-300">/</span>
            <span>{cashierAudit?.closedShiftsCount ?? 0}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Opening Float</div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {formatMoney(cashierAudit?.totalOpeningFloat ?? 0)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Payments</div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {formatMoney(cashierAudit?.totalPayments ?? 0)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Cash {formatMoney(cashierAudit?.totalCashPayments ?? 0)} • Card{' '}
            {formatMoney(cashierAudit?.totalCardPayments ?? 0)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Expected vs Actual Cash</div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {formatMoney(cashierAudit?.totalExpectedCash ?? 0)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            Actual: {formatMoney(cashierAudit?.totalActualCash ?? 0)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Variance</div>
          <div
            className={[
              'mt-2 text-xl font-bold',
              Math.abs(cashierAudit?.totalVarianceAmount ?? 0) > 0.005
                ? 'text-rose-600'
                : 'text-emerald-600',
            ].join(' ')}
          >
            {formatMoney(cashierAudit?.totalVarianceAmount ?? 0)}
          </div>
        </div>
      </div>

      {/* Filter Pills + Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${shifts.length})` },
                {
                  id: 'open',
                  label: `Open Shifts (${shifts.filter((s) => s.shiftStatus === 'Open').length})`,
                },
                {
                  id: 'closed',
                  label: `Closed Shifts (${shifts.filter((s) => s.shiftStatus === 'Closed').length})`,
                },
                {
                  id: 'variance',
                  label: `With Variance (${
                    shifts.filter((s) => Math.abs(s.differenceAmount) > 0.005).length
                  })`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={[
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  filter === f.id
                    ? 'bg-[#0B4EA2] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                ].join(' ')}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Shift</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Opened / Closed</th>
                <th className="px-4 py-3 text-right">Float</th>
                <th className="px-4 py-3 text-right">Cash / Card</th>
                <th className="px-4 py-3 text-right">Expected</th>
                <th className="px-4 py-3 text-right">Actual</th>
                <th className="px-4 py-3 text-right">Variance</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredShifts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-slate-400">
                    {cashierAuditStatus === 'loading'
                      ? 'Loading cashier shifts...'
                      : 'No cashier shifts match the selected filter.'}
                  </td>
                </tr>
              ) : (
                filteredShifts.map((shift) => {
                  const isOpen = shift.shiftStatus === 'Open'
                  return (
                    <tr key={shift.shiftId} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {shift.shiftType ? `${shift.shiftType} Shift` : 'Cashier Shift'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {shift.currency || 'USD'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={[
                            'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                            isOpen
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700',
                          ].join(' ')}
                        >
                          {shift.shiftStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        <div>{formatUtcDateTime(shift.openedAtUtc)}</div>
                        {shift.closedAtUtc && (
                          <div className="text-[11px] text-slate-400">
                            Closed: {formatUtcDateTime(shift.closedAtUtc)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                        {formatMoney(shift.openingCashAmount, shift.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-700">
                        <div>{formatMoney(shift.cashPaymentsAmount, shift.currency)}</div>
                        <div className="text-[11px] text-slate-400">
                          Card: {formatMoney(shift.cardPaymentsAmount, shift.currency)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                        {formatMoney(shift.expectedCashAmount, shift.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-700">
                        {shift.actualCashAmount !== null
                          ? formatMoney(shift.actualCashAmount, shift.currency)
                          : '—'}
                      </td>
                      <td
                        className={[
                          'px-4 py-3.5 text-right font-bold',
                          Math.abs(shift.differenceAmount) > 0.005
                            ? 'text-rose-600'
                            : 'text-emerald-600',
                        ].join(' ')}
                      >
                        {formatMoney(shift.differenceAmount, shift.currency)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleInspectShift(shift.shiftId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect / Audit
                          </button>
                          {isOpen && (
                            <button
                              type="button"
                              disabled={isClosingShift || actionStatus === 'loading'}
                              onClick={() => setClosingShift(shift)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0B4EA2] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Close Shift
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      <ShiftAuditDrawer
        open={drawerOpen}
        loading={shiftSummaryStatus === 'loading'}
        summary={selectedShiftSummary}
        onClose={() => {
          setDrawerOpen(false)
          dispatch(clearSelectedShiftSummary())
        }}
        onOpenRecordMovement={() => setMovementModalOpen(true)}
      />

      <CloseShiftAuditModal
        shift={closingShift}
        submitting={isClosingShift || actionStatus === 'loading'}
        onClose={() => setClosingShift(null)}
        onSubmit={handleCloseShift}
      />

      <RecordMovementModal
        open={movementModalOpen}
        currency={selectedShiftSummary?.currency ?? 'USD'}
        submitting={actionStatus === 'loading'}
        onClose={() => setMovementModalOpen(false)}
        onSubmit={handleRecordMovement}
      />
    </>
  )
}
