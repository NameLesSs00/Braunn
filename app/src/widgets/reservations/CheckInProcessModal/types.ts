export type Pricing = {
  currency: string
  baseTotal: number
  extraAdultTotal: number
  adultTotal: number
  childTotal: number
  infantTotal: number
  extrasTotal: number
  mealPlansTotal: number
  subtotal: number
  taxesAmount: number
  discountValue: number
  totalAmount: number
  requiredDeposit: number
  paidAmount?: number
  remainingBalance?: number
}
