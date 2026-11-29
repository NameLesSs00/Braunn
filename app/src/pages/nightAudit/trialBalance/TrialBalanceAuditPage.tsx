import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { fetchTrialBalanceAndArThunk } from '../../../features/nightAudit/nightAuditSlice'
import { downloadDailyTrialBalanceExcel } from '../../../shared/apis/nightAuditApi'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import { formatDateOnly, formatMoney, formatUtcDateTime } from '../utils/nightAuditFormatters'
import { NightAuditDatePicker } from '../components/NightAuditDatePicker'

type TrialTab = 'summary' | 'debits' | 'credits' | 'arAging'

export function TrialBalanceAuditPage() {
  const dispatch = useAppDispatch()
  const { trialBalance, arAging, currentAudit } = useAppSelector(
    (state) => state.nightAudit
  )
  const businessDate = useAppSelector((state) => state.shift.businessDate)

  const [selectedDate, setSelectedDate] = useState(
    businessDate ?? currentAudit?.currentBusinessDate ?? ''
  )
  const [activeTab, setActiveTab] = useState<TrialTab>('summary')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const targetDate = selectedDate || businessDate || currentAudit?.currentBusinessDate || undefined
    if (!selectedDate && targetDate) setSelectedDate(targetDate)
    void dispatch(fetchTrialBalanceAndArThunk({ businessDate: targetDate }))
  }, [dispatch, businessDate, currentAudit?.currentBusinessDate, selectedDate])

  const handleExportExcel = async () => {
    setExporting(true)
    try {
      const { blob, filename } = await downloadDailyTrialBalanceExcel({
        businessDate: selectedDate || undefined,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      showSuccessToast(`Exported ${filename}`)
    } catch (err) {
      showErrorToast(err, 'Failed to export Daily Trial Balance')
    } finally {
      setExporting(false)
    }
  }

  const currency = trialBalance?.currency ?? arAging?.currency ?? 'USD'

  return (
    <div className="space-y-6 py-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Daily Trial Balance &amp; AR Aging</h2>
          <p className="mt-1 text-sm text-slate-500">
            Verify debits, credits, departmental postings, corporate AR transfers, and export the Excel ledger.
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
            onClick={handleExportExcel}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#093e82] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export Excel (.xlsx)'}
          </button>
        </div>
      </div>

      {/* Balance Status Banner */}
      {trialBalance && (
        <div
          className={[
            'flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm',
            trialBalance.isBalanced
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-900',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5 font-semibold">
            {trialBalance.isBalanced ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            )}
            <span>
              Trial Balance for {trialBalance.businessDate}:{' '}
              {trialBalance.isBalanced ? 'Balanced' : 'Unbalanced'}
            </span>
          </div>
          <span className="text-xs opacity-80">
            Generated: {formatUtcDateTime(trialBalance.generatedAtUtc)}
          </span>
        </div>
      )}

      {/* Totals KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Debits</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatMoney(trialBalance?.totalDebits ?? 0, currency)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Credits</div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {formatMoney(trialBalance?.totalCredits ?? 0, currency)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">AR Transfers</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatMoney(trialBalance?.totalArTransfers ?? 0, currency)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Net Variance</div>
          <div
            className={[
              'mt-2 text-2xl font-bold',
              Math.abs(trialBalance?.netVariance ?? 0) > 0.005
                ? 'text-amber-700'
                : 'text-emerald-600',
            ].join(' ')}
          >
            {formatMoney(trialBalance?.netVariance ?? 0, currency)}
          </div>
        </div>
      </div>

      {/* Tabs Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 px-6 py-4">
          {(
            [
              { id: 'summary', label: 'Summary' },
              {
                id: 'debits',
                label: `Debit Lines (${trialBalance?.debitLines?.length ?? 0})`,
              },
              {
                id: 'credits',
                label: `Credit Lines (${trialBalance?.creditLines?.length ?? 0})`,
              },
              {
                id: 'arAging',
                label: `AR Aging Rollup (${arAging?.accounts?.length ?? 0})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={[
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                activeTab === tab.id
                  ? 'bg-[#0B4EA2] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              ].join(' ')}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'summary' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-800">Department Charges</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Department</th>
                        <th className="px-3 py-2.5 text-right">Count</th>
                        <th className="px-3 py-2.5 text-right">Net</th>
                        <th className="px-3 py-2.5 text-right">Tax</th>
                        <th className="px-4 py-2.5 text-right">Total Debit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {trialBalance?.departmentCharges?.length ? (
                        trialBalance.departmentCharges.map((d, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2.5 font-semibold text-slate-800">
                              {d.department || 'General'}
                            </td>
                            <td className="px-3 py-2.5 text-right text-slate-600">
                              {d.chargeCount}
                            </td>
                            <td className="px-3 py-2.5 text-right text-slate-700">
                              {formatMoney(d.netAmount, currency)}
                            </td>
                            <td className="px-3 py-2.5 text-right text-slate-700">
                              {formatMoney(d.taxAmount, currency)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                              {formatMoney(d.totalDebitAmount, currency)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                            No department charges posted.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-800">Payment Methods</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Payment Method</th>
                        <th className="px-3 py-2.5 text-right">Transactions</th>
                        <th className="px-4 py-2.5 text-right">Total Credit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {trialBalance?.paymentMethods?.length ? (
                        trialBalance.paymentMethods.map((p, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2.5 font-semibold text-slate-800">
                              {p.paymentMethod || 'Other'}
                            </td>
                            <td className="px-3 py-2.5 text-right text-slate-600">
                              {p.transactionCount}
                            </td>
                            <td className="px-4 py-2.5 text-right font-bold text-emerald-700">
                              {formatMoney(p.totalCreditAmount, currency)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                            No payment transactions recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'debits' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Service Date</th>
                    <th className="px-4 py-2.5">Department / Category</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5 text-right">Net</th>
                    <th className="px-4 py-2.5 text-right">Tax</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trialBalance?.debitLines?.length ? (
                    trialBalance.debitLines.map((line) => (
                      <tr key={line.chargeId}>
                        <td className="px-4 py-2.5 text-slate-600">
                          {formatDateOnly(line.serviceDate)}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-slate-800">
                            {line.department || '—'}
                          </div>
                          <div className="text-[11px] text-slate-400">{line.category || '—'}</div>
                        </td>
                        <td className="px-4 py-2.5 text-slate-700">{line.description || '—'}</td>
                        <td className="px-4 py-2.5 text-right text-slate-700">
                          {formatMoney(line.amount, line.currency ?? currency)}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-700">
                          {formatMoney(line.taxAmount, line.currency ?? currency)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                          {formatMoney(line.totalAmount, line.currency ?? currency)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No debit lines for this date.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'credits' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Processed At</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Description</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {trialBalance?.creditLines?.length ? (
                    trialBalance.creditLines.map((line) => (
                      <tr key={line.transactionId}>
                        <td className="px-4 py-2.5 text-slate-600">
                          {formatUtcDateTime(line.processedAtUtc)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-800">
                          {line.creditType || 'Payment'}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700">{line.paymentMethod || '—'}</td>
                        <td className="px-4 py-2.5 text-slate-700">{line.description || '—'}</td>
                        <td className="px-4 py-2.5 text-right font-bold text-emerald-700">
                          {formatMoney(line.amount, line.currency ?? currency)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                        No credit lines for this date.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'arAging' && (
            <div className="space-y-4">
              {arAging && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: 'Current', val: arAging.totalCurrent },
                    { label: '1–30 Days', val: arAging.totalDays1To30 },
                    { label: '31–60 Days', val: arAging.totalDays31To60 },
                    { label: '61–90 Days', val: arAging.totalDays61To90 },
                    { label: '91+ Days', val: arAging.totalDays91Plus },
                    { label: 'Total AR', val: arAging.totalOutstandingAr },
                  ].map((b) => (
                    <div key={b.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="text-[11px] font-semibold text-slate-500">{b.label}</div>
                      <div className="mt-1 text-sm font-bold text-slate-900">
                        {formatMoney(b.val, arAging.currency ?? currency)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Corporate Account</th>
                      <th className="px-3 py-2.5 text-right">Current</th>
                      <th className="px-3 py-2.5 text-right">1–30</th>
                      <th className="px-3 py-2.5 text-right">31–60</th>
                      <th className="px-3 py-2.5 text-right">61–90</th>
                      <th className="px-3 py-2.5 text-right">91+</th>
                      <th className="px-4 py-2.5 text-right">Total Outstanding</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {arAging?.accounts?.length ? (
                      arAging.accounts.map((acc) => (
                        <tr key={acc.corporateAccountId}>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">
                            {acc.corporateAccountName || 'Corporate Account'}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatMoney(acc.current, currency)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatMoney(acc.days1To30, currency)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatMoney(acc.days31To60, currency)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatMoney(acc.days61To90, currency)}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {formatMoney(acc.days91Plus, currency)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                            {formatMoney(acc.totalOutstanding, currency)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                          No corporate AR aging balances as of {selectedDate || 'this date'}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
