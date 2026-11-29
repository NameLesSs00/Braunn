import { routes } from '../../../shared/lib/routes'
import type { NightAuditStatus, NightAuditStepStatus } from '../../../models/NightAudit'

/**
 * Safely parses backend UTC timestamps that may arrive as "YYYY-MM-DD HH:mm:ss"
 * (space-separated, no trailing Z) or standard ISO-8601 strings.
 */
export function parseBackendUtcDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}T00:00:00Z`)
    return Number.isNaN(d.getTime()) ? null : d
  }
  const normalized = trimmed.includes('T')
    ? trimmed
    : trimmed.replace(' ', 'T')
  const withZone = /[zZ]|[+-]\d{2}:?\d{2}$/.test(normalized) ? normalized : `${normalized}Z`
  const d = new Date(withZone)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatUtcDateTime(value: string | null | undefined): string {
  const d = parseBackendUtcDate(value)
  if (!d) return '—'
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateOnly(value: string | null | undefined): string {
  if (!value) return '—'
  const datePart = value.slice(0, 10)
  const d = parseBackendUtcDate(datePart)
  if (!d) return value
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  })
}

export function formatMoney(amount: number | null | undefined, currency?: string | null): string {
  const val = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0
  const code = currency && currency.trim().length === 3 ? currency.trim().toUpperCase() : 'USD'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val)
  } catch {
    return `${code} ${val.toFixed(2)}`
  }
}

export function getAuditStatusBadgeClasses(status: NightAuditStatus | 'NotStarted'): string {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'Validated':
      return 'bg-sky-50 text-sky-700 border-sky-200'
    case 'Started':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'Failed':
      return 'bg-rose-50 text-rose-700 border-rose-200'
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200'
  }
}

export function getStepStatusBadgeClasses(status: NightAuditStepStatus): string {
  switch (status) {
    case 'Passed':
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'Warning':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'Blocked':
    case 'Failed':
      return 'bg-rose-50 text-rose-700 border-rose-200'
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200'
  }
}

export interface StepUiMeta {
  title: string
  description: string
  actionLabel?: string
  actionRoute?: string
}

export function getNightAuditStepMeta(stepName: string | null | undefined): StepUiMeta {
  switch (stepName) {
    case 'ValidateOpenCashierShifts':
      return {
        title: 'Cashier Shifts & Drawer Closure',
        description: 'Ensures all cashier shifts on or before the current business date are closed and reconciled.',
        actionLabel: 'Reconcile Cashier Shifts',
        actionRoute: routes.nightAudit.cashierReconciliation,
      }
    case 'ValidateArrivalsDeparturesBalances':
      return {
        title: 'Arrivals, Departures & In-House Balances',
        description: 'Checks pending check-ins, overdue departures, and unsettled in-house guest balances.',
        actionLabel: 'Review Pre-Audit Exceptions',
        actionRoute: routes.nightAudit.exceptions,
      }
    case 'RoomAssignments':
      return {
        title: 'Physical Room Assignments',
        description: 'Verifies active reservations have physical rooms assigned before room charge posting.',
        actionLabel: 'Review Unassigned Rooms',
        actionRoute: `${routes.nightAudit.exceptions}?tab=unassigned`,
      }
    case 'CorporateAllotmentScan':
      return {
        title: 'Corporate Allotment Cut-Off Scan',
        description: 'Scans corporate contract room allocations eligible for cut-off release during rollover.',
        actionLabel: 'Manage Corporate Allotments',
        actionRoute: routes.nightAudit.corporateAllotments,
      }
    case 'AvailabilityConsistency':
      return {
        title: 'Room Type Availability Consistency',
        description: 'Checks availability cache integrity across all active room types for the business date.',
        actionLabel: 'Inspect Trial Balance',
        actionRoute: routes.nightAudit.trialBalance,
      }
    default:
      return {
        title: stepName || 'Validation Step',
        description: 'Automated server-side night audit verification step.',
      }
  }
}
