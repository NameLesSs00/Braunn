import { useState, useMemo } from 'react'
import { X, Calendar, DollarSign, Users, ChevronDown, Layers, AlertCircle, Loader2, Percent } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { saveLocalARIRates } from '../../../../features/localAri/localAriSlice'
import { showSuccessToast, showErrorToast } from '../../../../shared/ui/toastFeedback'

interface BulkEditPricingPopupProps {
  onClose: () => void
  initialStartDate?: string
  initialEndDate?: string
  initialRoomTypeId?: string
  initialRatePlanCode?: string
  onSuccess?: () => void
}

const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)' },
  { code: 'SAR', symbol: 'SAR', label: 'SAR' },
  { code: 'AED', symbol: 'AED', label: 'AED' },
  { code: 'EGP', symbol: 'EGP', label: 'EGP' },
]

export function BulkEditPricingPopup({
  onClose,
  initialStartDate,
  initialEndDate,
  initialRoomTypeId,
  initialRatePlanCode,
  onSuccess,
}: BulkEditPricingPopupProps) {
  const dispatch = useAppDispatch()
  const roomTypes = useAppSelector((state) => state.roomTypes.items)
  const ratePlans = useAppSelector((state) => state.ratePlans.items)

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], [])

  // Form State
  const [roomTypeId, setRoomTypeId] = useState<string>(() => {
    if (initialRoomTypeId && roomTypes.some((rt) => rt.id === initialRoomTypeId)) {
      return initialRoomTypeId
    }
    return roomTypes[0]?.id || ''
  })
  const [dateFrom, setDateFrom] = useState(initialStartDate || todayStr)
  const [dateTo, setDateTo] = useState(initialEndDate || todayStr)
  const [ratePlanCode, setRatePlanCode] = useState(
    initialRatePlanCode || ratePlans[0]?.code || 'BAR'
  )
  const [currency, setCurrency] = useState('USD')
  const [basePrice, setBasePrice] = useState<number | string>('')
  const [numberOfGuests, setNumberOfGuests] = useState<number>(2)

  // Direct pricing options (always visible, no collapsible menu)
  const [extraAdultPrice, setExtraAdultPrice] = useState<number | string>(0)
  const [childrenPrice, setChildrenPrice] = useState<number | string>(0)
  const [taxPercentage, setTaxPercentage] = useState<number | string>(0)

  // Feedback State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Calculate nights/days
  const nightCount = useMemo(() => {
    if (!dateFrom || !dateTo) return 0
    const start = new Date(dateFrom).getTime()
    const end = new Date(dateTo).getTime()
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0
    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
  }, [dateFrom, dateTo])

  // Active currency details
  const activeCurrency = useMemo(
    () => CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0],
    [currency]
  )

  // Selected room type name
  const selectedRoomTypeName = useMemo(() => {
    const found = roomTypes.find((rt) => rt.id === roomTypeId)
    return found ? found.name : 'Selected Room'
  }, [roomTypes, roomTypeId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!roomTypeId) {
      setFormError('Please select a Room Type.')
      return
    }
    if (!dateFrom || !dateTo) {
      setFormError('Please select both Start Date and End Date.')
      return
    }
    if (dateTo < dateFrom) {
      setFormError('End Date cannot be earlier than Start Date.')
      return
    }
    const numPrice = Number(basePrice)
    if (!basePrice || Number.isNaN(numPrice) || numPrice <= 0) {
      setFormError('Please enter a valid Base Price greater than 0.')
      return
    }
    if (!ratePlanCode) {
      setFormError('Please select a Rate Plan.')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        roomTypeId,
        dateFrom,
        dateTo,
        ratePlanCode,
        currency,
        basePrice: numPrice,
        numberOfGuests: Number(numberOfGuests) || 1,
        extraAdultPrice: Number(extraAdultPrice) || 0,
        childrenPrice: Number(childrenPrice) || 0,
        taxPercentage: Number(taxPercentage) || 0,
        childPolicies: [],
      }

      await dispatch(saveLocalARIRates(payload)).unwrap()

      showSuccessToast(
        'Price override saved successfully!',
        `${selectedRoomTypeName} • ${activeCurrency.symbol}${numPrice.toFixed(2)} (${ratePlanCode}) • ${nightCount} ${nightCount === 1 ? 'day' : 'days'}`
      )

      onSuccess?.()
      onClose()
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err || 'Failed to update rates')
      setFormError(errMsg)
      showErrorToast(errMsg, 'Failed to update rates')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#004bb4] text-white rounded-t-xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-white/10">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Bulk Edit Prices (Special Override)</h2>
              <p className="text-xs text-blue-100">Set or override nightly room prices for a custom date range</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-sm text-red-700 animate-in fade-in duration-150">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
              <div className="flex-1 font-medium">{formError}</div>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="text-red-400 hover:text-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Room Type & Rate Plan (Single Room Selection) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                Room Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={roomTypeId}
                  onChange={(e) => setRoomTypeId(e.target.value)}
                  className="w-full h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3.5 pr-9 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                  required
                >
                  <option value="">Select Room Type</option>
                  {roomTypes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Rate Plan <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={ratePlanCode}
                  onChange={(e) => setRatePlanCode(e.target.value)}
                  className="w-full h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3.5 pr-9 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  {ratePlans.length === 0 && <option value="BAR">Best Available Rate (BAR)</option>}
                  {ratePlans.map((rp) => (
                    <option key={rp.id} value={rp.code}>
                      {rp.name ? `${rp.name} (${rp.code})` : rp.code}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Custom Date Range */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Custom Override Date Range <span className="text-red-500">*</span>
              </span>
              {nightCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#004bb4]">
                  {nightCount} {nightCount === 1 ? 'day' : 'days'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Date From</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Date To</label>
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>
          </div>

          {/* Pricing & Guests Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Currency
              </label>
              <div className="relative">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-10 appearance-none rounded-lg border border-slate-200 bg-white px-3.5 pr-9 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Base Price ({activeCurrency.symbol}) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  {activeCurrency.symbol}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 1200.00"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-8 pr-3.5 text-sm font-bold text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                Base Guests
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(Number(e.target.value || 1))}
                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Pricing Options (Directly visible inputs, no dropdown or collapsible menu) */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Additional Pricing Options
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Extra Adult Price ({activeCurrency.symbol})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {activeCurrency.symbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={extraAdultPrice}
                    onChange={(e) => setExtraAdultPrice(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Children Price ({activeCurrency.symbol})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {activeCurrency.symbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={childrenPrice}
                    onChange={(e) => setChildrenPrice(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5 text-slate-400" />
                  Tax Percentage (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="0"
                  value={taxPercentage}
                  onChange={(e) => setTaxPercentage(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 outline-none focus:border-[#004bb4] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          {/* Live Summary Preview */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 text-xs space-y-1.5">
            <div className="font-bold text-[#004bb4]">
              Override Summary Preview
            </div>
            <p className="text-slate-600 leading-relaxed">
              Will override <strong>{selectedRoomTypeName}</strong> with rate{' '}
              <strong className="text-slate-900">
                {activeCurrency.symbol}
                {Number(basePrice || 0).toFixed(2)}/day
              </strong>{' '}
              under plan <strong>{ratePlanCode}</strong> from{' '}
              <strong>{dateFrom || '—'}</strong> to <strong>{dateTo || '—'}</strong> ({nightCount} {nightCount === 1 ? 'day' : 'days'}).
            </p>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !roomTypeId}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#004bb4] hover:bg-blue-800 text-white text-sm font-semibold transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'Saving Override...' : 'Apply Price Override'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
