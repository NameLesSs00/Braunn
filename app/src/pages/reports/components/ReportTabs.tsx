import React from 'react'
import {
  MdDashboard,
  MdShowChart,
  MdApartment,
  MdSpeed,
  MdCellTower,
  MdCancel,
  MdEventNote,
  MdAttachMoney,
  MdBusiness,
  MdSummarize,
} from 'react-icons/md'
import type { MouseEventHandler } from 'react'

const REPORT_TABS = [
  { id: 'kpi', label: 'KPI Dashboard' },
  { id: 'revenue', label: 'Revenue Analytics' },
  { id: 'occupancy', label: 'Occupancy & Forecast' },
  { id: 'pace', label: 'Pace Report' },
  { id: 'channel', label: 'Channel Performance' },
  { id: 'cancellation', label: 'Cancellation & No Show' },
  { id: 'reservations', label: 'Reservations' },
  { id: 'dailyRevenue', label: 'Daily Revenue' },
  { id: 'departmentPerformance', label: 'Department Performance' },
  { id: 'reservationsWithoutDeposit', label: 'Reservations Without Deposit' },
  { id: 'hotelDailySummary', label: 'Hotel Daily Summary' },
]

const tabIcons: Record<string, React.ElementType> = {
  kpi: MdDashboard,
  revenue: MdShowChart,
  occupancy: MdApartment,
  pace: MdSpeed,
  channel: MdCellTower,
  cancellation: MdCancel,
  reservations: MdEventNote,
  dailyRevenue: MdAttachMoney,
  departmentPerformance: MdBusiness,
  reservationsWithoutDeposit: MdEventNote,
  hotelDailySummary: MdSummarize,
}

interface ReportTabsProps {
  activeTab: string
  onTabChange: MouseEventHandler<HTMLButtonElement>
}

export function ReportTabs({ activeTab, onTabChange }: ReportTabsProps) {
  return (
    <div className="flex w-full items-center justify-between border-b border-slate-200 overflow-x-auto bg-slate-50/50 rounded-t-xl">
      {REPORT_TABS.map((tab) => {
        const Icon = tabIcons[tab.id]
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            data-tab-id={tab.id}
            onClick={onTabChange}
            className={`flex min-w-max flex-none items-center justify-center gap-2 px-4 py-3.5 text-[14px] font-semibold transition-colors relative ${
              isActive ? 'bg-white text-[#0B4EA2] border-b-[3px] border-[#0B4EA2] shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100 border-b-[3px] border-transparent'
            }`}
          >
            {Icon && <Icon size={16} />}
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
