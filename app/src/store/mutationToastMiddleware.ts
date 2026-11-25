import type { Middleware } from '@reduxjs/toolkit'
import { scheduleAutoErrorToast, scheduleAutoSuccessToast } from '../shared/ui/toastFeedback'

const DOMAIN_LABELS: Record<string, string> = {
  owners: 'Owner',
  roomManagementContracts: 'Management contract',
  additionalServices: 'Additional service',
  mealPlans: 'Meal plan',
  financialSettings: 'Financial setting',
  corporateAccounts: 'Corporate account',
  corporateContract: 'Corporate contract',
  frontOfficeComplaints: 'Complaint',
  groupContract: 'Group contract',
  groupPricing: 'Group pricing rule',
  guests: 'Guest',
  hkmInventoryCategories: 'Housekeeping category',
  hkmInventoryItems: 'Housekeeping item',
  hkmInventoryUnits: 'Housekeeping unit',
  hkmIssues: 'Housekeeping stock issue',
  hkmPurchases: 'Housekeeping purchase',
  hkmReceptionAssignments: 'Cleaning assignment',
  lostAndFound: 'Lost & found item',
  lostFoundCategories: 'Lost & found category',
  housekeeping: 'Room status',
  bonuses: 'Bonus',
  deductions: 'Deduction',
  departments: 'Department',
  hrEmployees: 'Employee',
  hrLeaves: 'Leave request',
  hrPayroll: 'Payroll',
  positions: 'Position',
  shiftAssignments: 'Shift assignment',
  hrShifts: 'Shift',
  hrTerminations: 'Termination',
  laundryInventoryCategories: 'Laundry category',
  laundryInventoryItems: 'Laundry item',
  laundryInventoryUnits: 'Laundry unit',
  laundryIssues: 'Laundry stock issue',
  laundryPurchases: 'Laundry purchase',
  laundryTypes: 'Laundry type',
  localAri: 'Rates & availability',
  localReservations: 'Reservation',
  maintenanceCategories: 'Maintenance category',
  maintenanceIssues: 'Maintenance issue',
  maintenanceItems: 'Maintenance item',
  maintenancePurchases: 'Maintenance purchase',
  maintenanceRequests: 'Maintenance request',
  preventiveMaintenance: 'Preventive maintenance',
  ops: 'Room operation',
  packages: 'Package',
  perPersonPricing: 'Per-person pricing rule',
  pms: 'Reservation',
  corporateCancellationPolicies: 'Cancellation policy',
  inventoryTransfers: 'Inventory transfer',
  purchasingAdvances: 'Supplier advance',
  purchasingInstallments: 'Installment plan',
  purchasingPayments: 'Supplier payment',
  supplierPurchases: 'Supplier purchase',
  suppliers: 'Supplier',
  ratePlans: 'Rate plan',
  requests: 'Service request',
  optionalReservations: 'Optional reservation',
  reservations: 'Reservation',
  restaurantCoupons: 'Coupon',
  restaurantMaterialRequests: 'Material request',
  restaurantMaterials: 'Material',
  restaurantMeals: 'Meal',
  restaurantProducts: 'Product',
  restaurantRestaurants: 'Restaurant',
  restaurantUnits: 'Unit',
  restaurantWarehouses: 'Warehouse',
  roomTypes: 'Room type',
  shift: 'Cashier shift',
}

const SPECIFIC_ACTION_MESSAGES: Record<string, string> = {
  'ops/assignRoom': 'Room assigned successfully',
  'ops/assignReservationRoom': 'Room assigned successfully',
  'ops/earlyCheckOut': 'Early check-out completed',
  'ops/checkInRoom': 'Room checked in successfully',
  'shift/openShift': 'Cashier shift opened',
  'shift/closeShift': 'Cashier shift closed',
  'hkmReceptionAssignments/complete': 'Cleaning task completed',
  'hkmReceptionAssignments/reassign': 'Cleaning task reassigned',
  'hrPayroll/process': 'Payroll processed successfully',
  'hrPayroll/generate': 'Payroll generated successfully',
  'hrPayroll/review': 'Payroll reviewed successfully',
  'optionalReservations/convert': 'Reservation confirmed successfully',
  'optionalReservations/extendExpiry': 'Reservation hold extended',
}

function isQueryOrExcludedThunk(typePrefix: string): boolean {
  if (typePrefix.startsWith('auth/') || typePrefix.startsWith('notifications/')) return true
  const actionPart = typePrefix.split('/').slice(1).join('/')
  return /^(fetch|get|load|list|search|preview|evaluate|check|calculate|clear|reset|set|open|closeModal|updateDraft)/i.test(
    actionPart,
  )
}

function formatActionSuccessMessage(typePrefix: string): string {
  if (SPECIFIC_ACTION_MESSAGES[typePrefix]) {
    return SPECIFIC_ACTION_MESSAGES[typePrefix]
  }

  const [domain, actionRaw = ''] = typePrefix.split('/')
  const subject = DOMAIN_LABELS[domain] || 'Changes'
  const lower = actionRaw.toLowerCase()

  if (lower.includes('delete') || lower.includes('remove')) return `${subject} deleted successfully`
  if (lower.includes('create') || lower.includes('add')) return `${subject} created successfully`
  if (lower.includes('update') || lower.includes('edit') || lower.includes('save')) {
    return `${subject} updated successfully`
  }
  if (lower.includes('assign')) return `${subject} assigned successfully`
  if (lower.includes('complete')) return `${subject} completed successfully`
  if (lower.includes('cancel')) return `${subject} cancelled successfully`
  if (lower.includes('approve')) return `${subject} approved successfully`
  if (lower.includes('reject')) return `${subject} rejected`
  if (lower.includes('toggle') || lower.includes('activate') || lower.includes('deactivate')) {
    return `${subject} status updated`
  }
  if (lower.includes('claim')) return `${subject} claimed successfully`
  if (lower.includes('release')) return `${subject} released successfully`
  if (lower.includes('process') || lower.includes('pay')) return `${subject} processed successfully`

  return `${subject} saved successfully`
}

export const mutationToastMiddleware: Middleware = () => (next) => (action: any) => {
  const result = next(action)

  if (!action || typeof action.type !== 'string') return result
  const isFulfilled = action.type.endsWith('/fulfilled')
  const isRejected = action.type.endsWith('/rejected')
  if (!isFulfilled && !isRejected) return result

  const typePrefix = action.type.replace(/\/(fulfilled|rejected)$/, '')
  if (isQueryOrExcludedThunk(typePrefix)) return result

  if (action.meta?.aborted || action.meta?.condition) return result
  if (action.error?.name === 'AbortError') return result

  if (isFulfilled) {
    const serverMsg =
      action.payload &&
      typeof action.payload === 'object' &&
      typeof action.payload.message === 'string' &&
      action.payload.message.trim() &&
      action.payload.message.trim().toLowerCase() !== 'success'
        ? action.payload.message.trim()
        : undefined

    scheduleAutoSuccessToast(
      serverMsg || formatActionSuccessMessage(typePrefix),
      'redux',
    )
  } else if (isRejected) {
    const errPayload = action.payload ?? action.error?.message ?? 'Operation failed'
    scheduleAutoErrorToast(errPayload, 'Operation failed', 'redux')
  }

  return result
}
