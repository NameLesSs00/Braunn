import { useState } from 'react'
import { TreasuryReportView, type TreasuryReportKind } from './TreasuryReportView'

const REPORT_TABS: Array<{ id: TreasuryReportKind; label: string }> = [
  { id: 'balances', label: 'Balances' },
  { id: 'dailySummary', label: 'Daily Summary' },
  { id: 'depositsWithdrawals', label: 'Deposits & Withdrawals' },
  { id: 'safeTransfers', label: 'Safe Transfers' },
  { id: 'statement', label: 'Statement' },
  { id: 'transactions', label: 'Transactions' },
]

export function TreasuryReportsTab() {
  const [activeReport, setActiveReport] = useState<TreasuryReportKind>('balances')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-slate-200" role="tablist" aria-label="Treasury reports">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.id}
            id={`treasury-report-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeReport === tab.id}
            aria-controls={`treasury-report-panel-${tab.id}`}
            onClick={() => setActiveReport(tab.id)}
            className={[
              'border-b-2 px-4 py-3 text-sm font-semibold transition-colors',
              activeReport === tab.id
                ? 'border-[#0B4EA2] text-[#0B4EA2]'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id={`treasury-report-panel-${activeReport}`}
        role="tabpanel"
        aria-labelledby={`treasury-report-tab-${activeReport}`}
      >
        <TreasuryReportView key={activeReport} reportKind={activeReport} />
      </div>
    </div>
  )
}
