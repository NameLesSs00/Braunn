import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion } from 'motion/react'
import { Download, Filter, AlertCircle, Loader2 } from 'lucide-react'
import { TabNav } from './components/TabNav'
import { RevenueByBookingType } from './components/RevenueByBookingType'
import { TopRevenueSources } from './components/TopRevenueSources'
import { AppDatePicker } from '../../shared/ui/AppDatePicker'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { fetchProductionReport } from '../../features/reports/reportsSlice'
import { fetchCorporateAccounts } from '../../features/corporateAccounts/corporateAccountsSlice'
import { fetchRoomTypes } from '../../features/roomTypes/roomTypesSlice'
import { exportProductionReport } from '../../shared/apis/Reports'
import { showErrorToast, showSuccessToast } from '../../shared/ui/toastFeedback'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 24 },
  },
}

const BOOKING_TYPE_OPTIONS = ['Corporate', 'Direct', 'OTA', 'Walk-in', 'Group']

export function ProductionReportPage() {
  const dispatch = useAppDispatch()

  const productionData = useAppSelector((s) => s.reports.productionReport.data)
  const productionStatus = useAppSelector((s) => s.reports.productionReport.status)
  const productionError = useAppSelector((s) => s.reports.productionReport.error)

  const corporateAccounts = useAppSelector((s) => s.corporateAccounts.items)
  const roomTypes = useAppSelector((s) => s.roomTypes.items)

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [corporateAccountId, setCorporateAccountId] = useState('')
  const [roomTypeId, setRoomTypeId] = useState('')
  const [bookingType, setBookingType] = useState('')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    void dispatch(fetchCorporateAccounts())
    void dispatch(fetchRoomTypes())
  }, [dispatch])

  const queryParams = useMemo(
    () => ({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      corporateAccountId: corporateAccountId || undefined,
      roomTypeId: roomTypeId || undefined,
      bookingType: bookingType || undefined,
    }),
    [startDate, endDate, corporateAccountId, roomTypeId, bookingType]
  )

  useEffect(() => {
    void dispatch(fetchProductionReport(queryParams))
  }, [dispatch, queryParams])

  const handleExport = useCallback(async () => {
    if (exporting) return
    setExporting(true)
    try {
      const { blob, filename } = await exportProductionReport(queryParams)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      showSuccessToast('Production report exported successfully.')
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to export production report.')
    } finally {
      setExporting(false)
    }
  }, [exporting, queryParams])

  const rows = productionData?.rows ?? []
  const isLoading = productionStatus === 'loading' || productionStatus === 'idle'

  const getBookingTypeBadge = (type: string) => {
    const normalized = type.toLowerCase()
    if (normalized.includes('corporate')) {
      return <span className="px-3 py-1 font-semibold text-blue-600 bg-blue-100/50 rounded-full text-xs box-border inline-block min-w-[70px] text-center">{type}</span>
    }
    if (normalized.includes('direct')) {
      return <span className="px-3 py-1 font-semibold text-emerald-600 bg-emerald-100/50 rounded-full text-xs box-border inline-block min-w-[70px] text-center">{type}</span>
    }
    if (normalized.includes('ota')) {
      return <span className="px-3 py-1 font-semibold text-orange-600 bg-orange-100/50 rounded-full text-xs box-border inline-block min-w-[70px] text-center">{type}</span>
    }
    if (normalized.includes('walk')) {
      return <span className="px-3 py-1 font-semibold text-purple-600 bg-purple-100/50 rounded-full text-xs box-border inline-block min-w-[70px] text-center">{type}</span>
    }
    return <span className="px-3 py-1 font-semibold text-slate-600 bg-slate-100/50 rounded-full text-xs box-border inline-block min-w-[70px] text-center">{type}</span>
  }

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num)
  }

  return (
    <motion.div
      className="space-y-8 pb-10"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants}>
        <TabNav />
      </motion.div>

      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-[#1e293b]">Production Report</h1>
          <p className="text-slate-500 mt-1">Revenue breakdown by source and booking type</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#004bb4] text-white rounded-xl hover:bg-blue-800 transition-colors font-medium text-sm shadow-sm disabled:opacity-60"
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {exporting ? 'Exporting...' : 'Export to Excel'}
        </button>
      </motion.div>

      {/* Filters Section */}
      <motion.div variants={itemVariants} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-semibold text-slate-600">From Date</label>
            <AppDatePicker
              value={startDate}
              onChange={(val) => setStartDate(val)}
              allowClear
              size="sm"
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-semibold text-slate-600">To Date</label>
            <AppDatePicker
              value={endDate}
              onChange={(val) => setEndDate(val)}
              allowClear
              size="sm"
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-semibold text-slate-600">Company</label>
            <div className="relative">
              <select
                value={corporateAccountId}
                onChange={(e) => setCorporateAccountId(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-slate-700 rounded-xl px-3.5 py-2 pr-9 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer text-sm"
              >
                <option value="">All Companies</option>
                {corporateAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.companyName}
                  </option>
                ))}
              </select>
              <Filter className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-semibold text-slate-600">Room Type</label>
            <div className="relative">
              <select
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-slate-700 rounded-xl px-3.5 py-2 pr-9 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer text-sm"
              >
                <option value="">All Room Types</option>
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
              <Filter className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="block text-xs font-semibold text-slate-600">Booking Type</label>
            <div className="relative">
              <select
                value={bookingType}
                onChange={(e) => setBookingType(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 text-slate-700 rounded-xl px-3.5 py-2 pr-9 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer text-sm"
              >
                <option value="">All Booking Types</option>
                {BOOKING_TYPE_OPTIONS.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
              <Filter className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </motion.div>

      {productionStatus === 'failed' && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{productionError ?? 'Failed to load production report.'}</span>
        </div>
      )}

      {/* Summary Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-slate-500 font-medium text-sm">Total Revenue</h3>
          <p className="text-[32px] leading-tight font-bold text-[#1e293b] mt-1">
            {isLoading ? '—' : formatCurrency(productionData?.totalRevenue ?? 0)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-slate-500 font-medium text-sm">Total Room Nights</h3>
          <p className="text-[32px] leading-tight font-bold text-[#1e293b] mt-1">
            {isLoading ? '—' : (productionData?.totalRoomNights ?? 0)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-slate-500 font-medium text-sm">Average ADR</h3>
          <p className="text-[32px] leading-tight font-bold text-[#1e293b] mt-1">
            {isLoading ? '—' : formatCurrency(productionData?.averageADR ?? 0)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-slate-500 font-medium text-sm">Sources</h3>
          <p className="text-[32px] leading-tight font-bold text-[#1e293b] mt-1">
            {isLoading ? '—' : (productionData?.totalSources ?? 0)}
          </p>
        </div>
      </motion.div>

      {/* Table Section */}
      <motion.div variants={itemVariants} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-200 bg-[#f4f7fb]">
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm">Company / Source</th>
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm">Booking Type</th>
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm text-center">Room Nights</th>
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm text-center">ADR</th>
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm text-right">Revenue</th>
                <th className="px-6 py-5 font-semibold text-slate-700 text-sm w-44">
                  <div className="ml-4">% Contribution</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#004bb4]" />
                      Loading production report...
                    </span>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">
                    No production data found for the selected filters.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
                  const contribution = row.contributionPercentage ?? 0
                  return (
                    <tr key={`${row.sourceName}-${row.bookingType}-${idx}`} className="hover:bg-slate-50/50 transition-colors bg-white group">
                      <td className="px-6 py-5 font-semibold text-[#1e293b] text-sm">{row.sourceName}</td>
                      <td className="px-6 py-5">
                        {getBookingTypeBadge(row.bookingType)}
                      </td>
                      <td className="px-6 py-5 text-slate-600 text-sm text-center">{row.roomNights}</td>
                      <td className="px-6 py-5 text-slate-600 text-sm text-center">{formatCurrency(row.adr)}</td>
                      <td className="px-6 py-5 font-bold text-[#1e293b] text-sm text-right">{formatCurrency(row.revenue)}</td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3 ml-4">
                          <span className="text-sm font-semibold text-blue-600 w-[42px]">
                            {contribution.toFixed(1)}%
                          </span>
                          <div className="w-[60px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${Math.min(100, Math.max(0, contribution))}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}

              {/* Dynamic Totals Footer */}
              {!isLoading && (
                <tr className="bg-[#f8fafc] border-t-2 border-slate-200">
                  <td className="px-6 py-5 font-bold text-[#1e293b] text-sm">Total</td>
                  <td className="px-6 py-5"></td>
                  <td className="px-6 py-5 font-bold text-[#1e293b] text-sm text-center">{productionData?.totalRoomNights ?? 0}</td>
                  <td className="px-6 py-5 font-bold text-[#1e293b] text-sm text-center">{formatCurrency(productionData?.averageADR ?? 0)}</td>
                  <td className="px-6 py-5 font-bold text-[#1e293b] text-sm text-right">{formatCurrency(productionData?.totalRevenue ?? 0)}</td>
                  <td className="px-6 py-5 font-bold text-[#1e293b] text-sm">
                    <div className="ml-4">
                      {rows.length > 0 ? '100%' : '0%'}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Shared Dashboard Components */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueByBookingType rows={rows} startDate={startDate} endDate={endDate} />
        <TopRevenueSources rows={rows} onExport={handleExport} />
      </motion.div>
    </motion.div>
  )
}
