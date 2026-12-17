import { useEffect, useState } from 'react'
import { AppDatePicker } from '../../../shared/ui/AppDatePicker'
import {
  ArrowLeftRight,
  CalendarDays,
  CircleCheckBig,
  Clock3,
  Landmark,
  Plus,
  RotateCcw,
  ShieldCheck,
  Vault,
  Wallet,
  X,
  XCircle,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  createCashDrawerThunk,
  createTreasuryAccountThunk,
  createTreasuryBankDepositThunk,
  createTreasuryTransferThunk,
  createTreasuryWithdrawalThunk,
  fetchTreasuryOverviewThunk,
  fetchTreasurySnapshotsThunk,
  reconcileTreasuryAccountThunk,
  rejectSafeDropThunk,
  reverseTreasuryTransactionThunk,
  toggleCashDrawerActiveThunk,
  toggleTreasuryAccountActiveThunk,
  verifySafeDropThunk,
} from '../../../features/treasury/treasurySlice'
import { fetchBusinessDate } from '../../../features/shift/shiftSlice'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import { Modal } from '../../../shared/ui/Modal'
import { formatMoney, formatUtcDateTime } from '../../nightAudit/utils/nightAuditFormatters'
import { TreasuryReportsTab } from './TreasuryReportsTab'
import { AccountingLayout } from '../../../widgets/layout/AccountingLayout/AccountingLayout'
import type {
  TreasuryAccountDto,
  TreasuryAccountType,
  TreasuryTransactionDto,
} from '../../../models/Treasury'

type Tab = 'accounts' | 'transactions' | 'drawers' | 'snapshots' | 'reports'

export function TreasuryManagementPage() {
  const dispatch = useAppDispatch()
  const { accounts, transactions, snapshots, drawers, status, actionStatus } = useAppSelector(
    (state) => state.treasury
  )
  const { businessDate } = useAppSelector((state) => state.shift)

  const [tab, setTab] = useState<Tab>('accounts')
  const [snapshotDate, setSnapshotDate] = useState('')
  const selectedSnapshotDate = snapshotDate || businessDate || ''

  // Account modals
  const [createAccountOpen, setCreateAccountOpen] = useState(false)
  const [accountForm, setAccountForm] = useState({
    accountCode: '',
    accountName: '',
    accountType: 'HotelSafe' as TreasuryAccountType,
    currency: 'USD',
    initialBalance: '0',
    accountNumber: '',
    bankName: '',
  })

  const [reconcileTarget, setReconcileTarget] = useState<TreasuryAccountDto | null>(null)
  const [reconcileAmount, setReconcileAmount] = useState('')
  const [reconcileReason, setReconcileReason] = useState('')

  // Movement modals (transfer / bank-deposit / withdrawal)
  const [movementModal, setMovementModal] = useState<'transfer' | 'deposit' | 'withdrawal' | null>(null)
  const [mvSourceId, setMvSourceId] = useState('')
  const [mvDestId, setMvDestId] = useState('')
  const [mvAmount, setMvAmount] = useState('')
  const [mvReference, setMvReference] = useState('')
  const [mvNotes, setMvNotes] = useState('')

  // Safe drop & reverse modals
  const [verifyTarget, setVerifyTarget] = useState<TreasuryTransactionDto | null>(null)
  const [verifyActualAmount, setVerifyActualAmount] = useState('')
  const [verifyReference, setVerifyReference] = useState('')
  const [verifyNotes, setVerifyNotes] = useState('')

  const [rejectTarget, setRejectTarget] = useState<TreasuryTransactionDto | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const [reverseTarget, setReverseTarget] = useState<TreasuryTransactionDto | null>(null)
  const [reverseReason, setReverseReason] = useState('')

  // Cash drawer modal
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false)
  const [drawerForm, setDrawerForm] = useState({
    drawerNumber: '',
    terminalName: '',
    description: '',
  })

  useEffect(() => {
    void dispatch(fetchTreasuryOverviewThunk())
    void dispatch(fetchBusinessDate())
  }, [dispatch])

  useEffect(() => {
    if (selectedSnapshotDate) {
      void dispatch(fetchTreasurySnapshotsThunk(selectedSnapshotDate))
    }
  }, [selectedSnapshotDate, dispatch])

  const isBusy = status === 'loading' || actionStatus === 'loading'
  const activeAccounts = accounts.filter((account) => account.isActive).length
  const pendingSafeDrops = transactions.filter(
    (transaction) =>
      transaction.status === 'Pending' && transaction.transactionType === 'SafeDropDeposit'
  ).length
  const openDrawers = drawers.filter((drawer) => drawer.currentShiftId).length

  const handleCreateAccount = async () => {
    if (!accountForm.accountCode.trim() || !accountForm.accountName.trim()) {
      showErrorToast('Account code and name are required')
      return
    }
    const res = await dispatch(
      createTreasuryAccountThunk({
        accountCode: accountForm.accountCode.trim(),
        accountName: accountForm.accountName.trim(),
        accountType: accountForm.accountType,
        currency: accountForm.currency || 'USD',
        initialBalance: Number(accountForm.initialBalance) || 0,
        accountNumber: accountForm.accountNumber.trim() || null,
        bankName: accountForm.bankName.trim() || null,
      })
    )
    if (createTreasuryAccountThunk.fulfilled.match(res)) {
      showSuccessToast('Treasury account created')
      setCreateAccountOpen(false)
      setAccountForm({
        accountCode: '',
        accountName: '',
        accountType: 'HotelSafe',
        currency: 'USD',
        initialBalance: '0',
        accountNumber: '',
        bankName: '',
      })
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Failed to create treasury account')
    }
  }

  const handleToggleAccount = async (id: string) => {
    const res = await dispatch(toggleTreasuryAccountActiveThunk(id))
    if (toggleTreasuryAccountActiveThunk.fulfilled.match(res)) {
      showSuccessToast('Treasury account status updated')
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Failed to update account status')
    }
  }

  const handleReconcile = async () => {
    if (!reconcileTarget) return
    const res = await dispatch(
      reconcileTreasuryAccountThunk({
        id: reconcileTarget.id,
        payload: {
          physicalCountAmount: Number(reconcileAmount) || 0,
          reason: reconcileReason.trim() || null,
        },
      })
    )
    if (reconcileTreasuryAccountThunk.fulfilled.match(res)) {
      showSuccessToast('Treasury account reconciled')
      setReconcileTarget(null)
      setReconcileAmount('')
      setReconcileReason('')
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Failed to reconcile account')
    }
  }

  const handleMovementSubmit = async () => {
    const amount = Number(mvAmount)
    if (!mvSourceId || !Number.isFinite(amount) || amount <= 0) {
      showErrorToast('Please select a source account and enter a valid positive amount')
      return
    }
    const idempotencyKey = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`

    if (movementModal === 'transfer') {
      if (!mvDestId || mvDestId === mvSourceId) {
        showErrorToast('Please select a different destination account')
        return
      }
      const res = await dispatch(
        createTreasuryTransferThunk({
          sourceAccountId: mvSourceId,
          destinationAccountId: mvDestId,
          amount,
          currency: accounts.find((a) => a.id === mvSourceId)?.currency ?? 'USD',
          reference: mvReference.trim() || null,
          notes: mvNotes.trim() || null,
          idempotencyKey,
        })
      )
      if (createTreasuryTransferThunk.fulfilled.match(res)) {
        showSuccessToast('Treasury transfer completed')
        setMovementModal(null)
        void dispatch(fetchTreasuryOverviewThunk())
      } else {
        showErrorToast(res.payload, 'Transfer failed')
      }
    } else if (movementModal === 'deposit') {
      if (!mvDestId) {
        showErrorToast('Please select a destination bank account')
        return
      }
      const res = await dispatch(
        createTreasuryBankDepositThunk({
          sourceAccountId: mvSourceId,
          bankAccountId: mvDestId,
          amount,
          currency: accounts.find((a) => a.id === mvSourceId)?.currency ?? 'USD',
          reference: mvReference.trim() || null,
          notes: mvNotes.trim() || null,
          idempotencyKey,
        })
      )
      if (createTreasuryBankDepositThunk.fulfilled.match(res)) {
        showSuccessToast('Bank deposit recorded')
        setMovementModal(null)
        void dispatch(fetchTreasuryOverviewThunk())
      } else {
        showErrorToast(res.payload, 'Bank deposit failed')
      }
    } else if (movementModal === 'withdrawal') {
      const res = await dispatch(
        createTreasuryWithdrawalThunk({
          sourceAccountId: mvSourceId,
          amount,
          currency: accounts.find((a) => a.id === mvSourceId)?.currency ?? 'USD',
          transactionType: 'SafeFloatProvision',
          reference: mvReference.trim() || null,
          notes: mvNotes.trim() || null,
          idempotencyKey,
        })
      )
      if (createTreasuryWithdrawalThunk.fulfilled.match(res)) {
        showSuccessToast('Float withdrawal recorded')
        setMovementModal(null)
        void dispatch(fetchTreasuryOverviewThunk())
      } else {
        showErrorToast(res.payload, 'Withdrawal failed')
      }
    }
  }

  const handleVerifySafeDrop = async () => {
    if (!verifyTarget?.cashierMovementId && !verifyTarget?.id) return
    const movementId = verifyTarget.cashierMovementId || verifyTarget.id
    const res = await dispatch(
      verifySafeDropThunk({
        movementId,
        payload: {
          actualAmount: verifyActualAmount ? Number(verifyActualAmount) : null,
          reference: verifyReference.trim() || null,
          notes: verifyNotes.trim() || null,
        },
      })
    )
    if (verifySafeDropThunk.fulfilled.match(res)) {
      showSuccessToast('Safe drop verified')
      setVerifyTarget(null)
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Verification failed')
    }
  }

  const handleRejectSafeDrop = async () => {
    if (!rejectTarget) return
    const movementId = rejectTarget.cashierMovementId || rejectTarget.id
    if (!rejectReason.trim()) {
      showErrorToast('Rejection reason is required')
      return
    }
    const res = await dispatch(
      rejectSafeDropThunk({ movementId, payload: { reason: rejectReason.trim() } })
    )
    if (rejectSafeDropThunk.fulfilled.match(res)) {
      showSuccessToast('Safe drop rejected')
      setRejectTarget(null)
      setRejectReason('')
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Rejection failed')
    }
  }

  const handleReverseTransaction = async () => {
    if (!reverseTarget) return
    if (!reverseReason.trim()) {
      showErrorToast('Reversal reason is required')
      return
    }
    const res = await dispatch(
      reverseTreasuryTransactionThunk({
        id: reverseTarget.id,
        payload: { reason: reverseReason.trim() },
      })
    )
    if (reverseTreasuryTransactionThunk.fulfilled.match(res)) {
      showSuccessToast('Transaction reversed')
      setReverseTarget(null)
      setReverseReason('')
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Reversal failed')
    }
  }

  const handleCreateDrawer = async () => {
    if (!drawerForm.drawerNumber.trim() || !drawerForm.terminalName.trim()) {
      showErrorToast('Drawer number and terminal name are required')
      return
    }
    const res = await dispatch(
      createCashDrawerThunk({
        drawerNumber: drawerForm.drawerNumber.trim(),
        terminalName: drawerForm.terminalName.trim(),
        description: drawerForm.description.trim() || null,
      })
    )
    if (createCashDrawerThunk.fulfilled.match(res)) {
      showSuccessToast('Cash drawer created')
      setCreateDrawerOpen(false)
      setDrawerForm({ drawerNumber: '', terminalName: '', description: '' })
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Failed to create cash drawer')
    }
  }

  const handleToggleDrawer = async (id: string) => {
    const res = await dispatch(toggleCashDrawerActiveThunk(id))
    if (toggleCashDrawerActiveThunk.fulfilled.match(res)) {
      showSuccessToast('Cash drawer status updated')
      void dispatch(fetchTreasuryOverviewThunk())
    } else {
      showErrorToast(res.payload, 'Failed to toggle cash drawer')
    }
  }

  return (
    <AccountingLayout>
      <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
        {/* Header */}
        <section className="overflow-hidden rounded-2xl border border-[#0B4EA2]/15 bg-white shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 p-6">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0B4EA2] text-white shadow-lg shadow-blue-900/20">
                <Vault className="h-6 w-6" />
              </div>
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-[#163B6D]">Treasury &amp; Cash Drawers</h2>
                  {isBusy && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#0B4EA2]">
                      <Clock3 className="h-3 w-3 animate-pulse" /> Updating
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Manage safes, vaults, bank accounts, dual-control safe drops, and physical cash drawers.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 px-6 pb-6 lg:py-6">
              <button
                type="button"
                onClick={() => {
                  setMvSourceId(accounts[0]?.id ?? '')
                  setMvDestId(accounts[1]?.id ?? '')
                  setMvAmount('')
                  setMvReference('')
                  setMvNotes('')
                  setMovementModal('transfer')
                }}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B4EA2] bg-[#EEF4FF] px-3.5 py-2 text-xs font-semibold text-[#0B4EA2] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#DCEBFF] hover:shadow disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Transfer
              </button>
              <button
                type="button"
                onClick={() => {
                  setMvSourceId(accounts.find((a) => a.accountType !== 'BankAccount')?.id ?? '')
                  setMvDestId(accounts.find((a) => a.accountType === 'BankAccount')?.id ?? '')
                  setMvAmount('')
                  setMvReference('')
                  setMvNotes('')
                  setMovementModal('deposit')
                }}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-100 hover:shadow disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Landmark className="h-3.5 w-3.5" />
                Bank Deposit
              </button>
              <button
                type="button"
                onClick={() => setCreateAccountOpen(true)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-900/20 transition-all hover:-translate-y-0.5 hover:bg-[#093e82] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                New Account
              </button>
            </div>
          </div>
          <div className="grid border-t border-slate-100 bg-slate-50/70 sm:grid-cols-2 xl:grid-cols-4">
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4 sm:border-r xl:border-b-0">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-100 text-[#0B4EA2]"><Landmark className="h-4 w-4" /></span>
              <div><p className="text-xs font-medium text-slate-500">Active accounts</p><p className="text-lg font-bold text-slate-900">{activeAccounts}<span className="ml-1 text-xs font-medium text-slate-500">of {accounts.length}</span></p></div>
            </div>
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4 xl:border-b-0 xl:border-r">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-700"><Clock3 className="h-4 w-4" /></span>
              <div><p className="text-xs font-medium text-slate-500">Safe drops awaiting review</p><p className="text-lg font-bold text-slate-900">{pendingSafeDrops}</p></div>
            </div>
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4 sm:border-r sm:border-b-0 xl:border-r">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Wallet className="h-4 w-4" /></span>
              <div><p className="text-xs font-medium text-slate-500">Drawers with open shifts</p><p className="text-lg font-bold text-slate-900">{openDrawers}</p></div>
            </div>
            <div className="flex items-center gap-3 px-6 py-4">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-100 text-violet-700"><CircleCheckBig className="h-4 w-4" /></span>
              <div><p className="text-xs font-medium text-slate-500">Business date</p><p className="text-sm font-bold text-slate-900">{businessDate || 'Not available'}</p></div>
            </div>
          </div>
        </section>

        {/* Standard System Tabs */}
        <div className="flex w-full items-center justify-between overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {(
            [
              { key: 'accounts', label: `Accounts (${accounts.length})`, Icon: Landmark },
              {
                key: 'transactions',
                label: `Transactions & Safe Drops (${transactions.length})`,
                Icon: ArrowLeftRight,
              },
              { key: 'drawers', label: `Cash Drawers (${drawers.length})`, Icon: Wallet },
              { key: 'snapshots', label: 'Daily Snapshots', Icon: CalendarDays },
              { key: 'reports', label: 'Reports', Icon: ShieldCheck },
            ] as const
          ).map(({ key, label, Icon }) => {
            const isActive = tab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-3 text-[14px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#0B4EA2] text-white shadow-md shadow-blue-900/20'
                    : 'text-slate-500 hover:bg-[#EEF4FF] hover:text-[#0B4EA2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            )
          })}
        </div>

        {/* Accounts Tab */}
        {tab === 'accounts' && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Code / Name</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Bank / Account #</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {accounts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No treasury accounts configured.
                      </td>
                    </tr>
                  ) : (
                    accounts.map((acc) => (
                      <tr key={acc.id} className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-slate-900">{acc.accountName || '—'}</div>
                          <div className="text-xs text-slate-500">{acc.accountCode || '—'}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{acc.accountType}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {acc.bankName ? `${acc.bankName} • ${acc.accountNumber || ''}` : acc.accountNumber || '—'}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {formatMoney(acc.balance)} {acc.currency}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              acc.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-100 text-slate-600'
                            }`}
                          >
                            {acc.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReconcileTarget(acc)
                                setReconcileAmount(String(acc.balance))
                                setReconcileReason('')
                              }}
                              disabled={isBusy}
                              className="rounded-lg border border-[#0B4EA2]/30 bg-[#EEF4FF] px-2.5 py-1 text-xs font-semibold text-[#0B4EA2] transition-colors hover:bg-[#DCEBFF] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reconcile
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleAccount(acc.id)}
                              disabled={isBusy}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                acc.isActive
                                  ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              {acc.isActive ? 'Disable' : 'Enable'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Transactions & Safe Drops Tab */}
        {tab === 'transactions' && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="text-sm font-semibold text-slate-900">Treasury Ledger</div>
              <button
                type="button"
                onClick={() => {
                  setMvSourceId(accounts[0]?.id ?? '')
                  setMvAmount('')
                  setMvReference('')
                  setMvNotes('')
                  setMovementModal('withdrawal')
                }}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Float Withdrawal
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Tx #</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">From → To</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No treasury transactions found.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id} className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-slate-900">{tx.transactionNumber || '—'}</div>
                          <div className="text-xs text-slate-500">{tx.businessDate || ''}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{tx.transactionType}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {tx.sourceAccountCode || 'Drawer'} → {tx.destinationAccountCode || 'Target'}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {formatMoney(tx.amount)} {tx.currency}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              tx.status === 'Completed'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : tx.status === 'Pending'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-rose-200 bg-rose-50 text-rose-700'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {tx.status === 'Pending' && tx.transactionType === 'SafeDropDeposit' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVerifyTarget(tx)
                                    setVerifyActualAmount(String(tx.amount))
                                    setVerifyReference('')
                                    setVerifyNotes('')
                                  }}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  Verify
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRejectTarget(tx)
                                    setRejectReason('')
                                  }}
                                  disabled={isBusy}
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Reject
                                </button>
                              </>
                            )}
                            {tx.status === 'Completed' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReverseTarget(tx)
                                  setReverseReason('')
                                }}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reverse
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Cash Drawers Tab */}
        {tab === 'drawers' && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="text-sm font-semibold text-slate-900">Physical Cash Drawers</div>
              <button
                type="button"
                onClick={() => setCreateDrawerOpen(true)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4EA2] px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-900/20 transition-all hover:-translate-y-0.5 hover:bg-[#093e82] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Drawer
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Drawer #</th>
                    <th className="px-4 py-3">Terminal</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Shift State</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {drawers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No cash drawers configured.
                      </td>
                    </tr>
                  ) : (
                    drawers.map((d) => (
                      <tr key={d.id} className="transition-colors hover:bg-blue-50/40">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{d.drawerNumber || '—'}</td>
                        <td className="px-4 py-3.5 text-slate-700">{d.terminalName || '—'}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">{d.description || '—'}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                          {d.currentShiftId ? 'Shift Open' : 'Idle'}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              d.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-100 text-slate-600'
                            }`}
                          >
                            {d.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleDrawer(d.id)}
                            disabled={isBusy}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                              d.isActive
                                ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {d.isActive ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Daily Snapshots Tab */}
        {tab === 'snapshots' && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div className="text-sm font-semibold text-slate-900">Daily Treasury Snapshots</div>
              <div className="flex items-center gap-2">
                <AppDatePicker
                  value={selectedSnapshotDate}
                  onChange={(val) => {
                    setSnapshotDate(val)
                    if (val) void dispatch(fetchTreasurySnapshotsThunk(val))
                  }}
                  size="sm"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Account</th>
                    <th className="px-4 py-3">Opening</th>
                    <th className="px-4 py-3">Credits</th>
                    <th className="px-4 py-3">Debits</th>
                    <th className="px-4 py-3">Closing</th>
                    <th className="px-6 py-3">Captured At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {snapshots.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No snapshots found for {selectedSnapshotDate || 'selected date'}.
                      </td>
                    </tr>
                  ) : (
                    snapshots.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-slate-900">{s.accountName || '—'}</div>
                          <div className="text-xs text-slate-500">{s.accountCode || ''}</div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {formatMoney(s.openingBalance)} {s.currency}
                        </td>
                        <td className="px-4 py-3.5 text-emerald-700">+{formatMoney(s.totalCredits)}</td>
                        <td className="px-4 py-3.5 text-rose-700">-{formatMoney(s.totalDebits)}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {formatMoney(s.closingBalance)} {s.currency}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {formatUtcDateTime(s.snapshotAtUtc)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'reports' && <TreasuryReportsTab />}
      </div>

      {/* Create Treasury Account Modal */}
      <Modal open={createAccountOpen} onClose={() => setCreateAccountOpen(false)}>
        <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
          <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
            <h2 className="text-lg font-semibold text-white">Create Treasury Account</h2>
            <button
              type="button"
              onClick={() => setCreateAccountOpen(false)}
              aria-label="Close"
              className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-4 overflow-y-auto p-6 text-sm">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Account Code *</label>
              <input
                placeholder="e.g. SAFE-01"
                value={accountForm.accountCode}
                onChange={(e) => setAccountForm({ ...accountForm, accountCode: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Account Name *</label>
              <input
                placeholder="e.g. Main Front Desk Safe"
                value={accountForm.accountName}
                onChange={(e) => setAccountForm({ ...accountForm, accountName: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Account Type</label>
                <select
                  value={accountForm.accountType}
                  onChange={(e) =>
                    setAccountForm({ ...accountForm, accountType: e.target.value as TreasuryAccountType })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                >
                  <option value="HotelSafe">HotelSafe</option>
                  <option value="MainVault">MainVault</option>
                  <option value="BankAccount">BankAccount</option>
                  <option value="PettyCashVault">PettyCashVault</option>
                  <option value="GeneralTreasury">GeneralTreasury</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Currency</label>
                <input
                  placeholder="USD"
                  value={accountForm.currency}
                  onChange={(e) => setAccountForm({ ...accountForm, currency: e.target.value })}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Initial Balance</label>
              <input
                type="number"
                placeholder="0.00"
                value={accountForm.initialBalance}
                onChange={(e) => setAccountForm({ ...accountForm, initialBalance: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
            {accountForm.accountType === 'BankAccount' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Bank Name</label>
                  <input
                    placeholder="Bank Name"
                    value={accountForm.bankName}
                    onChange={(e) => setAccountForm({ ...accountForm, bankName: e.target.value })}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Account Number</label>
                  <input
                    placeholder="Account Number"
                    value={accountForm.accountNumber}
                    onChange={(e) => setAccountForm({ ...accountForm, accountNumber: e.target.value })}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                  />
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
            <button
              type="button"
              onClick={() => setCreateAccountOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionStatus === 'loading'}
              onClick={handleCreateAccount}
              className="rounded-lg bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B4EA2]/90 disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </div>
      </Modal>

      {/* Reconcile Account Modal */}
      <Modal open={Boolean(reconcileTarget)} onClose={() => setReconcileTarget(null)}>
        {reconcileTarget && (
          <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
              <h2 className="text-lg font-semibold text-white">
                Reconcile {reconcileTarget.accountName}
              </h2>
              <button
                type="button"
                onClick={() => setReconcileTarget(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6 text-sm">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                Ledger Balance:{' '}
                <span className="font-bold text-slate-900">
                  {formatMoney(reconcileTarget.balance)} {reconcileTarget.currency}
                </span>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Physical Count Amount *
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={reconcileAmount}
                  onChange={(e) => setReconcileAmount(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Reconciliation Reason / Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional notes"
                  value={reconcileReason}
                  onChange={(e) => setReconcileReason(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setReconcileTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionStatus === 'loading'}
                onClick={handleReconcile}
                className="rounded-lg bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B4EA2]/90 disabled:opacity-50"
              >
                Confirm Reconcile
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Movement Modal (Transfer / Bank Deposit / Withdrawal) */}
      <Modal open={Boolean(movementModal)} onClose={() => setMovementModal(null)}>
        {movementModal && (
          <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
              <h2 className="text-lg font-semibold text-white">
                {movementModal === 'transfer'
                  ? 'Treasury Transfer'
                  : movementModal === 'deposit'
                    ? 'Bank Deposit'
                    : 'Float Withdrawal'}
              </h2>
              <button
                type="button"
                onClick={() => setMovementModal(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6 text-sm">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Source Account *</label>
                <select
                  value={mvSourceId}
                  onChange={(e) => setMvSourceId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                >
                  <option value="">Select Source Account</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.accountName} ({formatMoney(a.balance)} {a.currency})
                    </option>
                  ))}
                </select>
              </div>
              {movementModal !== 'withdrawal' && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Destination Account *
                  </label>
                  <select
                    value={mvDestId}
                    onChange={(e) => setMvDestId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                  >
                    <option value="">Select Destination Account</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.accountName} ({a.accountType})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Amount *</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={mvAmount}
                  onChange={(e) => setMvAmount(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Reference</label>
                <input
                  placeholder="Optional reference"
                  value={mvReference}
                  onChange={(e) => setMvReference(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional notes"
                  value={mvNotes}
                  onChange={(e) => setMvNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setMovementModal(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionStatus === 'loading'}
                onClick={handleMovementSubmit}
                className="rounded-lg bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B4EA2]/90 disabled:opacity-50"
              >
                Submit
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Verify Safe Drop Modal */}
      <Modal open={Boolean(verifyTarget)} onClose={() => setVerifyTarget(null)}>
        {verifyTarget && (
          <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
              <h2 className="text-lg font-semibold text-white">Verify Safe Drop</h2>
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6 text-sm">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Declared / Actual Amount
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={verifyActualAmount}
                  onChange={(e) => setVerifyActualAmount(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Reference</label>
                <input
                  placeholder="Optional reference"
                  value={verifyReference}
                  onChange={(e) => setVerifyReference(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Verification Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional notes"
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionStatus === 'loading'}
                onClick={handleVerifySafeDrop}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Verify Drop
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Safe Drop / Reverse Transaction Modal */}
      <Modal
        open={Boolean(rejectTarget || reverseTarget)}
        onClose={() => {
          setRejectTarget(null)
          setReverseTarget(null)
        }}
      >
        {(rejectTarget || reverseTarget) && (
          <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
              <h2 className="text-lg font-semibold text-white">
                {rejectTarget ? 'Reject Safe Drop' : 'Reverse Treasury Transaction'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null)
                  setReverseTarget(null)
                }}
                aria-label="Close"
                className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-6 text-sm">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Reason *</label>
                <textarea
                  rows={3}
                  placeholder="Enter reason"
                  value={rejectTarget ? rejectReason : reverseReason}
                  onChange={(e) =>
                    rejectTarget ? setRejectReason(e.target.value) : setReverseReason(e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null)
                  setReverseTarget(null)
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionStatus === 'loading'}
                onClick={rejectTarget ? handleRejectSafeDrop : handleReverseTransaction}
                className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Cash Drawer Modal */}
      <Modal open={createDrawerOpen} onClose={() => setCreateDrawerOpen(false)}>
        <div className="flex max-h-[90vh] w-[500px] max-w-[92vw] flex-col overflow-hidden rounded-xl bg-white shadow-xl">
          <div className="flex items-center justify-between bg-[#0B4EA2] px-6 py-4">
            <h2 className="text-lg font-semibold text-white">Add Cash Drawer</h2>
            <button
              type="button"
              onClick={() => setCreateDrawerOpen(false)}
              aria-label="Close"
              className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-4 overflow-y-auto p-6 text-sm">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Drawer Number *</label>
              <input
                placeholder="e.g. DRW-01"
                value={drawerForm.drawerNumber}
                onChange={(e) => setDrawerForm({ ...drawerForm, drawerNumber: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Terminal Name *</label>
              <input
                placeholder="e.g. Front Desk 1"
                value={drawerForm.terminalName}
                onChange={(e) => setDrawerForm({ ...drawerForm, terminalName: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
              <textarea
                rows={2}
                placeholder="Optional description"
                value={drawerForm.description}
                onChange={(e) => setDrawerForm({ ...drawerForm, description: e.target.value })}
                className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none transition-all focus:border-[#0B4EA2] focus:ring-1 focus:ring-[#0B4EA2]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
            <button
              type="button"
              onClick={() => setCreateDrawerOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={actionStatus === 'loading'}
              onClick={handleCreateDrawer}
              className="rounded-lg bg-[#0B4EA2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0B4EA2]/90 disabled:opacity-50"
            >
              Create Drawer
            </button>
          </div>
        </div>
      </Modal>
    </AccountingLayout>
  )
}
