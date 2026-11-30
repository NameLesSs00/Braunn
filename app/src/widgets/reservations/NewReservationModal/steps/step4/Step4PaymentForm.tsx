import { IconImage } from '../../../../../shared/ui/IconImage'

import type { ReservationDraft } from '../../../../../features/reservations/draftSlice'

import type { Pricing } from '../../../CheckInProcessModal/types'
import { formatMoney } from '../../../CheckInProcessModal/utils'
import { LuIdCard } from 'react-icons/lu'

type Props = {
  value: ReservationDraft
  onChange: (patch: Partial<ReservationDraft>) => void
  nights: number
  guestsTotal: number
  pricing: Pricing
  validationErrors?: Record<string, string>
}

export function Step4PaymentForm({ nights, guestsTotal, pricing }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-[#F2F8FF] p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-blue-100">
            <IconImage src={LuIdCard} alt="" className="h-4 w-4" />
          </div>
          <div className="text-sm font-semibold text-slate-800">Reservation Financial Summary</div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 text-[12px] text-slate-600">
            <div className="flex items-center justify-between">
              <span>Number of nights</span>
              <span className="font-semibold text-slate-800">{nights || '-'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Number of Guest</span>
              <span className="font-semibold text-slate-800">{guestsTotal || '-'}</span>
            </div>
          </div>

          <div className="space-y-2 text-[12px] text-slate-600">
            {pricing.baseTotal > 0 && (
              <div className="flex items-center justify-between">
                <span>Base Rate:</span>
                <span className="font-semibold text-slate-800">{formatMoney(pricing.baseTotal, pricing.currency)}</span>
              </div>
            )}
            {pricing.extraAdultTotal > 0 && (
              <div className="flex items-center justify-between">
                <span>Extra Adults:</span>
                <span className="font-semibold text-slate-800">{formatMoney(pricing.extraAdultTotal, pricing.currency)}</span>
              </div>
            )}
            {pricing.childTotal > 0 && (
              <div className="flex items-center justify-between">
                <span>Children:</span>
                <span className="font-semibold text-slate-800">{formatMoney(pricing.childTotal, pricing.currency)}</span>
              </div>
            )}
            {pricing.mealPlansTotal > 0 && (
              <div className="flex items-center justify-between">
                <span>Meal Plans:</span>
                <span className="font-semibold text-slate-800">{formatMoney(pricing.mealPlansTotal, pricing.currency)}</span>
              </div>
            )}
            {pricing.extrasTotal > 0 && (
              <div className="flex items-center justify-between">
                <span>Additional Services:</span>
                <span className="font-semibold text-slate-800">{formatMoney(pricing.extrasTotal, pricing.currency)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>Taxes & Fees:</span>
              <span className="font-semibold text-slate-800">{formatMoney(pricing.taxesAmount, pricing.currency)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Discount:</span>
              <span className="font-semibold text-slate-800">
                {pricing.discountValue ? `-${formatMoney(pricing.discountValue, pricing.currency)}` : 'None'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#0B4EA2]">
              <span>Total Amount:</span>
              <span className="font-semibold">{formatMoney(pricing.totalAmount, pricing.currency)}</span>
            </div>
            <div className="flex items-center justify-between text-[#0B4EA2]">
              <span>Required Deposit (25%):</span>
              <span className="font-semibold">{formatMoney(pricing.requiredDeposit, pricing.currency)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
