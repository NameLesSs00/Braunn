import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import type { CashierShiftSummary } from '../../../models/CashierShift'
import { formatMoney, formatUtcDateTime } from '../utils/nightAuditFormatters'

interface Props {
  open: boolean
  loading: boolean
  summary: CashierShiftSummary | null
  onClose: () => void
  onOpenRecordMovement: () => void
}

export function ShiftAuditDrawer({
  open,
  loading,
  summary,
  onClose,
  onOpenRecordMovement,
}: Props) {
  const [tab, setTab] = useState<'movements' | 'payments' | 'transactions'>('movements')

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      <div className="flex h-dvh w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Shift Audit Detail {summary ? `— ${summary.shiftType}` : ''}
            </h3>
            {summary && (
              <p className="text-xs text-slate-500">
                Opened {formatUtcDateTime(summary.openedAtUtc)} • Status:{' '}
                <span className="font-semibold text-slate-700">{summary.status}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {summary?.status === 'Open' && (
              <button
                type="button"
                onClick={onOpenRecordMovement}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0B4EA2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#093e82]"
              >
                <Plus className="h-3.5 w-3.5" />
                Record Movement
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading || !summary ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading shift summary...
            </div>
          ) : (
            <div className="space-y-5">
              {/* Mini Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Opening Float</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {formatMoney(summary.openingFloat, summary.currency)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Cash / Card</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {formatMoney(summary.totalCashPayments, summary.currency)} /{' '}
                    {formatMoney(summary.totalCardPayments, summary.currency)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Expected Cash</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {formatMoney(summary.expectedCashAmount, summary.currency)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-[11px] font-medium text-slate-500">Cash Drops</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {formatMoney(summary.totalCashDrops, summary.currency)}
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 border-b border-slate-200">
                {(
                  [
                    { id: 'movements', label: `Movements (${summary.movements?.length ?? 0})` },
                    { id: 'payments', label: `Payments (${summary.payments?.length ?? 0})` },
                    {
                      id: 'transactions',
                      label: `Transactions (${summary.transactions?.length ?? 0})`,
                    },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={[
                      'border-b-2 px-3 py-2 text-xs font-semibold transition-colors',
                      tab === t.id
                        ? 'border-[#0B4EA2] text-[#0B4EA2]'
                        : 'border-transparent text-slate-500 hover:text-slate-800',
                    ].join(' ')}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tab === 'movements' && (
                <div className="space-y-2">
                  {summary.movements && summary.movements.length > 0 ? (
                    summary.movements.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{m.movementType}</div>
                          <div className="mt-0.5 text-slate-500">
                            {m.description || m.reference || '—'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {formatUtcDateTime(m.createdAtUtc)}
                          </div>
                        </div>
                        <div className="text-right font-bold text-slate-900">
                          {formatMoney(m.amount, m.currency ?? summary.currency)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-slate-400">No cash movements recorded.</p>
                  )}
                </div>
              )}

              {tab === 'payments' && (
                <div className="space-y-2">
                  {summary.payments && summary.payments.length > 0 ? (
                    summary.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">
                            {p.paymentMethod || 'Payment'}
                          </div>
                          <div className="mt-0.5 text-slate-500">
                            Ref: {p.transactionReference || '—'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {formatUtcDateTime(p.paymentDate)}
                          </div>
                        </div>
                        <div className="font-bold text-emerald-700">
                          {formatMoney(p.amount, summary.currency)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-slate-400">No payments in this shift.</p>
                  )}
                </div>
              )}

              {tab === 'transactions' && (
                <div className="space-y-2">
                  {summary.transactions && summary.transactions.length > 0 ? (
                    summary.transactions.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{t.type || 'Transaction'}</div>
                          <div className="mt-0.5 text-slate-500">{t.description || '—'}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {formatUtcDateTime(t.transactionDate)}
                          </div>
                        </div>
                        <div className="font-bold text-slate-900">
                          {formatMoney(t.amount, summary.currency)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No transactions in this shift.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
