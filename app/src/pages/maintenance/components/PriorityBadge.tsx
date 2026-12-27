import type { PriorityLevel } from '../../../models/MaintenanceRequest'

const priorityMap: Record<PriorityLevel, string> = {
  High: 'bg-rose-100 text-rose-600',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-emerald-100 text-emerald-700',
  Critical: 'bg-red-100 text-red-700',
  Emergency: 'bg-red-200 text-red-800',
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${priorityMap[priority] ?? 'bg-slate-100 text-slate-600'}`}>
      {priority}
    </span>
  )
}
