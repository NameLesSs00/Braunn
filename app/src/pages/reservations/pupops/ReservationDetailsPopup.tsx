import { useCallback, useEffect, useState } from 'react'

import { Modal } from '../../../shared/ui/Modal'

import { createReservationPayment, getPmsReservationFolio } from '../../../shared/apis/PmsReservation'

import type { PmsReservationFolio } from '../../../models/PmsReservation'

import { IconImage } from '../../../shared/ui/IconImage'
import { InfoRow } from '../../../widgets/reservations/CheckInProcessModal/InfoRow'
import { Step4Card } from '../../../widgets/reservations/NewReservationModal/steps/step4/Step4Card'
import { formatMoney } from '../../../widgets/reservations/CheckInProcessModal/utils'
import { MdMeetingRoom, MdDateRange, MdAdd } from 'react-icons/md'
import { LuClock, LuIdCard, LuReceipt, LuCreditCard, LuTag, LuUtensilsCrossed, LuConciergeBell, LuUser, LuUsers, LuBriefcase, LuShieldCheck, LuMessageSquare } from 'react-icons/lu'

import { getAdditionalServices } from '../../../shared/apis/AdditionalServices'
import { postFrontOfficeCharge } from '../../../shared/apis/FrontOfficeApi'
import type { AdditionalService } from '../../../models/AdditionalService'
import { useAppSelector } from '../../../shared/apis/hooks'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'

type Props = {
  open: boolean
  onClose: () => void
  reservationId: string | null
  reservationStatus?: string | null
  onOpenExtendStay?: (reservationId: string) => void
  onPaymentSuccess?: () => void | Promise<void>
}

const PAYMENT_METHODS = ['Card', 'Cash', 'Online'] as const
const PAYMENT_TYPES = ['Deposit', 'Payment'] as const
const CURRENCIES = ['EUR', 'USD', 'GBP', 'EGP', 'SAR', 'AED', 'JOD', 'KWD'] as const

function formatDisplayDate(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-US')
}

function PaymentStatusBadge({ status }: { status: string }) {
  const s = (status || '').toLowerCase()
  const cls =
    s === 'paid' || s === 'fullypaid' || s === 'fully paid'
      ? 'bg-emerald-50 text-emerald-700'
      : s === 'overdue'
        ? 'bg-rose-50 text-rose-600'
        : 'bg-orange-50 text-orange-600'
  return (
    <span className={`inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold ${cls}`}>
      {status || 'Pending'}
    </span>
  )
}

function ReservationStatusBadge({ status }: { status: string }) {
  const normalized = status.replace(/[\s_-]/g, '').toLowerCase()
  const className =
    normalized === 'checkedin'
      ? 'bg-emerald-100 text-emerald-700'
      : normalized === 'checkedout' || normalized === 'completed'
        ? 'bg-slate-100 text-slate-700'
        : normalized === 'cancelled' || normalized === 'canceled'
          ? 'bg-rose-100 text-rose-700'
          : normalized === 'confirmed' || normalized === 'reserved' || normalized === 'definite'
            ? 'bg-blue-100 text-[#0B4EA2]'
            : 'bg-amber-100 text-amber-700'

  const label = status.replace(/([a-z])([A-Z])/g, '$1 $2')
  return (
    <span className={`inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold ${className}`}>
      {label}
    </span>
  )
}

function normalizeStatus(value?: string | null) {
  return (value || '').replace(/[\s_-]/g, '').toLowerCase()
}

function isPaidStatus(value?: string | null) {
  const normalized = normalizeStatus(value)
  return normalized === 'paid' || normalized === 'fullypaid'
}

export function ReservationDetailsPopup({
  open,
  onClose,
  reservationId,
  reservationStatus,
  onOpenExtendStay,
  onPaymentSuccess,
}: Props) {
  const [folio, setFolio] = useState<PmsReservationFolio | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [reservationRoomId, setReservationRoomId] = useState<string | null>(null)
  const [services, setServices] = useState<AdditionalService[]>([])
  const [showAddService, setShowAddService] = useState(false)
  const [selectedServiceId, setSelectedServiceId] = useState<string>('')
  const [isPostingCharge, setIsPostingCharge] = useState(false)
  const [chargeError, setChargeError] = useState<string | null>(null)

  const [showPay, setShowPay] = useState(false)
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    currency: 'EUR',
    paymentMethod: 'Card',
    paymentReference: '',
    paymentDate: new Date().toISOString().substring(0, 16),
    paymentType: 'Payment',
    method: 'Card',
  })

  const [chargeForm, setChargeForm] = useState({
    department: 'RoomService',
    description: '',
    amount: 0,
    taxAmount: 0,
    externalReference: '',
    sourceSystem: '',
    paymentMode: 'PostToRoom',
    paymentMethod: 'Card',
    paymentAmount: 0,
    paymentReference: '',
    paymentDate: new Date().toISOString().substring(0, 16)
  })

  const currentShift = useAppSelector((s) => s.shift.currentShift)

  const currentResStatus = normalizeStatus(folio?.reservationStatus || reservationStatus)
  const canAddService = currentResStatus !== 'cancelled' && currentResStatus !== 'canceled' && currentResStatus !== 'checkedout' && currentResStatus !== 'completed'

  const loadReservationDetails = useCallback(async (id: string, signal?: AbortSignal) => {
    const [folioRes, servicesRes] = await Promise.all([
      getPmsReservationFolio(id, signal),
      getAdditionalServices(signal),
    ])

    setFolio(folioRes)
    setReservationRoomId(null)
    // Prefer reservationRooms from the folio (new endpoint), fall back to charges
    if (folioRes.reservationRooms && folioRes.reservationRooms.length > 0) {
      setReservationRoomId(folioRes.reservationRooms[0].reservationRoomId)
    } else if (folioRes.charges && folioRes.charges.length > 0) {
      const chargeWithRoomId = folioRes.charges.find(c => c.reservationRoomId)
      if (chargeWithRoomId && chargeWithRoomId.reservationRoomId) {
        setReservationRoomId(chargeWithRoomId.reservationRoomId)
      }
    }
    setServices(servicesRes.filter(s => s.isActive))
  }, [])

  useEffect(() => {
    if (!open || !reservationId) return

    const controller = new AbortController()

    setLoading(true)
    setError(null)
    setFolio(null)

    void loadReservationDetails(reservationId, controller.signal)
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setError(e instanceof Error ? e.message : 'Failed to load reservation details')
      })
      .finally(() => {
        if (controller.signal.aborted) return
        setLoading(false)
      })

    return () => controller.abort()
  }, [loadReservationDetails, open, reservationId])

  const currency = folio?.currency || '€'

  useEffect(() => {
    if (!folio) return
    setPaymentForm(prev => ({
      ...prev,
      amount: Math.max(0, folio.remainingBalance || 0),
      currency: folio.currency || prev.currency || 'EUR',
      paymentDate: new Date().toISOString().substring(0, 16),
    }))
    setPaymentError(null)
  }, [folio])

  const handleSubmitPayment = async () => {
    if (!reservationId) return
    if (!Number.isFinite(paymentForm.amount) || paymentForm.amount <= 0) {
      setPaymentError('Payment amount must be greater than 0.')
      return
    }

    setIsSubmittingPayment(true)
    setPaymentError(null)

    try {
      const paymentDate = paymentForm.paymentDate ? new Date(paymentForm.paymentDate).toISOString() : new Date().toISOString()
      await createReservationPayment(reservationId, {
        amount: Number(paymentForm.amount),
        currency: paymentForm.currency || null,
        paymentMethod: paymentForm.paymentMethod as 'Card' | 'Cash' | 'Online',
        paymentReference: paymentForm.paymentReference || null,
        paymentDate,
        paymentType: paymentForm.paymentType as 'Deposit' | 'Payment',
        method: paymentForm.method as 'Card' | 'Cash' | 'Online',
        reference: paymentForm.paymentReference || null,
      })

      setShowPay(false)
      await loadReservationDetails(reservationId)
      await onPaymentSuccess?.()
    } catch (e: unknown) {
      setPaymentError(e instanceof Error ? e.message : 'Failed to submit payment.')
    } finally {
      setIsSubmittingPayment(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} lockScroll>
      <div className="relative flex h-[calc(100vh-2rem)] w-[94vw] max-w-6xl flex-col overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* ── Header ── */}
        <div className="flex items-center justify-between bg-[#0B4EA2] px-8 py-5">
          <div className="flex items-center gap-3">
            <div className="text-lg font-semibold text-white">Reservation Details</div>
            {folio && (
              <PaymentStatusBadge status={folio.paymentStatus} />
            )}
            {reservationStatus ? <ReservationStatusBadge status={reservationStatus} /> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full text-white/90 hover:bg-white/10"
            aria-label="Close"
          >
            <span className="text-2xl leading-none">×</span>
          </button>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 px-8 pb-8 pt-7">
          {loading ? (
            <div className="rounded-xl border border-slate-200 p-6 text-sm text-slate-600">Loading…</div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>
          ) : !folio ? (
            <div className="rounded-xl border border-slate-200 p-6 text-sm text-slate-600">No reservation selected</div>
          ) : (
            <div className="space-y-6">

              {/* ── Guest + Status header row ── */}
              <div className="flex items-center justify-between">
                <div className="text-xl font-bold text-slate-800">{folio.guestName}</div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-[#0B4EA2]">
                    {folio.roomTypeName}
                  </span>
                  <PaymentStatusBadge status={folio.paymentStatus} />
                </div>
              </div>

              {/* ── Row 1: Stay Details + Booking Info ── */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Step4Card title="Stay Details" titleIconSrc={MdDateRange} titleIconBgClassName="bg-orange-100">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <InfoRow label="Check-in Date" value={formatDisplayDate(folio.checkInDate)} />
                    <InfoRow label="Check-out Date" value={formatDisplayDate(folio.checkOutDate)} />
                    <InfoRow label="Nights" value={`${folio.numberOfNights}`} />
                    <InfoRow label="Room" value={folio.roomNumber || '—'} />
                    <InfoRow label="Room Type" value={folio.roomTypeName || '—'} />
                    <InfoRow label="Channel" value={folio.channelName || '—'} />
                  </div>
                </Step4Card>

                <Step4Card title="Booking Info" titleIconSrc={LuBriefcase} titleIconBgClassName="bg-violet-100">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {folio.bookingReference && <InfoRow label="Booking Ref." value={folio.bookingReference} />}
                    {folio.reservationStatus && <InfoRow label="Status" value={folio.reservationStatus.replace(/([a-z])([A-Z])/g, '$1 $2')} />}
                    {folio.reservationType && <InfoRow label="Type" value={folio.reservationType} />}
                    {folio.bookingSource && <InfoRow label="Source" value={folio.bookingSource} />}
                    {folio.sourceType && <InfoRow label="Source Type" value={folio.sourceType} />}
                    {folio.groupName && <InfoRow label="Group" value={folio.groupName} />}
                    {folio.couponCode && <InfoRow label="Coupon" value={folio.couponCode} />}
                    {folio.externalReservationId && <InfoRow label="External Ref." value={folio.externalReservationId} />}
                    {folio.rateTigerConfirmedId && <InfoRow label="RateTiger ID" value={folio.rateTigerConfirmedId} />}
                  </div>
                </Step4Card>
              </div>

              {/* ── Guest Information ── */}
              {folio.guest && (
                <Step4Card title="Guest Information" titleIconSrc={LuUser} titleIconBgClassName="bg-sky-100">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {folio.guest.fullName && <InfoRow label="Full Name" value={folio.guest.fullName} />}
                    {folio.guest.salutation && <InfoRow label="Salutation" value={folio.guest.salutation} />}
                    {folio.guest.dateOfBirth && <InfoRow label="Date of Birth" value={formatDisplayDate(folio.guest.dateOfBirth)} />}
                    {folio.guest.nationality && <InfoRow label="Nationality" value={folio.guest.nationality} />}
                    {folio.guest.idType && <InfoRow label="ID Type" value={folio.guest.idType} />}
                    {folio.guest.idNumber && <InfoRow label="ID Number" value={folio.guest.idNumber} />}
                    {folio.guest.phone && <InfoRow label="Phone" value={folio.guest.phone} />}
                    {folio.guest.email && <InfoRow label="Email" value={folio.guest.email} />}
                    {folio.guest.streetAddress && <InfoRow label="Address" value={folio.guest.streetAddress} />}
                    {folio.guest.city && <InfoRow label="City" value={folio.guest.city} />}
                    {folio.guest.country && <InfoRow label="Country" value={folio.guest.country} />}
                    {folio.guest.emergencyContactName && <InfoRow label="Emergency Contact" value={folio.guest.emergencyContactName} />}
                    {folio.guest.emergencyContactPhone && <InfoRow label="Emergency Phone" value={folio.guest.emergencyContactPhone} />}
                  </div>
                </Step4Card>
              )}

              {/* ── Companions ── */}
              {folio.companions && folio.companions.length > 0 && (
                <Step4Card title={`Companions (${folio.companions.length})`} titleIconSrc={LuUsers} titleIconBgClassName="bg-indigo-100">
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-[12px] text-slate-700">
                      <thead>
                        <tr className="bg-[#EAF2FF] text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-2 text-left">Name</th>
                          <th className="px-4 py-2 text-left">Relationship</th>
                          <th className="px-4 py-2 text-left">Gender</th>
                          <th className="px-4 py-2 text-left">Nationality</th>
                          <th className="px-4 py-2 text-left">ID Type</th>
                          <th className="px-4 py-2 text-left">ID Number</th>
                          <th className="px-4 py-2 text-left">Date of Birth</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folio.companions.map((c, i) => (
                          <tr key={i} className={i % 2 === 1 ? 'bg-[#F4F9FF]' : 'bg-white'}>
                            <td className="px-4 py-2 font-medium">{[c.firstName, c.lastName].filter(Boolean).join(' ') || '—'}</td>
                            <td className="px-4 py-2">{c.relationshipToPrimary || '—'}</td>
                            <td className="px-4 py-2">{c.gender || '—'}</td>
                            <td className="px-4 py-2">{c.nationality || '—'}</td>
                            <td className="px-4 py-2">{c.idType || '—'}</td>
                            <td className="px-4 py-2">{c.idNumber || '—'}</td>
                            <td className="px-4 py-2">{c.dateOfBirth ? formatDisplayDate(c.dateOfBirth) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Step4Card>
              )}

              {/* ── Room Details ── */}
              {folio.reservationRooms && folio.reservationRooms.length > 0 && (
                <Step4Card title="Room Details" titleIconSrc={MdMeetingRoom} titleIconBgClassName="bg-violet-100">
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-[12px] text-slate-700">
                      <thead>
                        <tr className="bg-[#EAF2FF] text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-2 text-left">Room</th>
                          <th className="px-4 py-2 text-left">Type</th>
                          <th className="px-4 py-2 text-left">Check-in</th>
                          <th className="px-4 py-2 text-left">Check-out</th>
                          <th className="px-4 py-2 text-left">Actual In</th>
                          <th className="px-4 py-2 text-left">Actual Out</th>
                          <th className="px-4 py-2 text-center">Adults</th>
                          <th className="px-4 py-2 text-center">Children</th>
                          <th className="px-4 py-2 text-right">Rate/Night</th>
                          <th className="px-4 py-2 text-right">Total</th>
                          <th className="px-4 py-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folio.reservationRooms.map((room, i) => (
                          <tr key={i} className={i % 2 === 1 ? 'bg-[#F4F9FF]' : 'bg-white'}>
                            <td className="px-4 py-2 font-semibold">{room.roomNumber || '—'}</td>
                            <td className="px-4 py-2">{room.roomTypeName || '—'}</td>
                            <td className="px-4 py-2">{formatDisplayDate(room.checkInDate)}</td>
                            <td className="px-4 py-2">{formatDisplayDate(room.checkOutDate)}</td>
                            <td className="px-4 py-2">{room.actualCheckInAt ? formatDisplayDate(room.actualCheckInAt) : '—'}</td>
                            <td className="px-4 py-2">{room.actualCheckOutAt ? formatDisplayDate(room.actualCheckOutAt) : '—'}</td>
                            <td className="px-4 py-2 text-center">{room.adults}</td>
                            <td className="px-4 py-2 text-center">{room.children}</td>
                            <td className="px-4 py-2 text-right">{formatMoney(room.pricePerNight, currency)}</td>
                            <td className="px-4 py-2 text-right font-semibold">{formatMoney(room.totalPrice, currency)}</td>
                            <td className="px-4 py-2 text-center">
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                (room.status || '').toLowerCase().includes('checkedin') ? 'bg-emerald-50 text-emerald-700'
                                : (room.status || '').toLowerCase().includes('checkedout') ? 'bg-slate-100 text-slate-600'
                                : 'bg-amber-50 text-amber-700'
                              }`}>{room.status ? room.status.replace(/([a-z])([A-Z])/g, '$1 $2') : '—'}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Step4Card>
              )}

              {/* ── Room Rate Lines ── */}
              {folio.roomRateLines && folio.roomRateLines.length > 0 && (
                <Step4Card title="Room Rate Breakdown" titleIconSrc={LuIdCard} titleIconBgClassName="bg-slate-100">
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-[12px] text-slate-700">
                      <thead>
                        <tr className="bg-[#EAF2FF] text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-2 text-left">Rate Plan</th>
                          <th className="px-4 py-2 text-left">Start</th>
                          <th className="px-4 py-2 text-left">End</th>
                          <th className="px-4 py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folio.roomRateLines.map((line, i) => (
                          <tr key={i} className={i % 2 === 1 ? 'bg-[#F4F9FF]' : 'bg-white'}>
                            <td className="px-4 py-2 font-medium">{line.ratePlanCode}</td>
                            <td className="px-4 py-2">{formatDisplayDate(line.startDate)}</td>
                            <td className="px-4 py-2">{formatDisplayDate(line.endDate)}</td>
                            <td className="px-4 py-2 text-right font-semibold text-slate-800">
                              {formatMoney(line.amountAfterTax, currency)}
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t border-slate-200 bg-slate-50">
                          <td colSpan={3} className="px-4 py-2 font-semibold text-slate-700">Total Room Rate</td>
                          <td className="px-4 py-2 text-right font-bold text-slate-900">
                            {formatMoney(folio.totalRoomRate, currency)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Step4Card>
              )}

              {/* ── Charges ── */}
              {folio.charges && folio.charges.length > 0 && (
                <Step4Card title="Charges" titleIconSrc={LuReceipt} titleIconBgClassName="bg-blue-100">
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-[12px] text-slate-700">
                      <thead>
                        <tr className="bg-[#EAF2FF] text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-2 text-left">Department</th>
                          <th className="px-4 py-2 text-left">Description</th>
                          <th className="px-4 py-2 text-left">Date</th>
                          <th className="px-4 py-2 text-center">Qty</th>
                          <th className="px-4 py-2 text-right">Unit</th>
                          <th className="px-4 py-2 text-right">Tax</th>
                          <th className="px-4 py-2 text-right">Total</th>
                          <th className="px-4 py-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folio.charges.map((charge, i) => (
                          <tr
                            key={i}
                            className={[
                              i % 2 === 1 ? 'bg-[#F4F9FF]' : 'bg-white',
                              charge.isVoided ? 'opacity-50' : '',
                            ].join(' ')}
                          >
                            <td className="px-4 py-2 font-medium">{charge.department}</td>
                            <td className="px-4 py-2">{charge.description}</td>
                            <td className="px-4 py-2 text-slate-500">{formatDisplayDate(charge.postingDate)}</td>
                            <td className="px-4 py-2 text-center">{charge.quantity}</td>
                            <td className="px-4 py-2 text-right">{formatMoney(charge.unitAmount, currency)}</td>
                            <td className="px-4 py-2 text-right">{formatMoney(charge.taxAmount, currency)}</td>
                            <td className="px-4 py-2 text-right font-semibold text-slate-800">
                              {formatMoney(charge.amountAfterTax, currency)}
                            </td>
                            <td className="px-4 py-2 text-center">
                              {charge.isVoided ? (
                                <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                                  Voided
                                </span>
                              ) : charge.isPostedToFolio ? (
                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  Posted
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                  Pending
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Step4Card>
              )}

              {/* ── Guarantee ── */}
              {folio.hasGuarantee && folio.guarantee && (
                <Step4Card title="Guarantee" titleIconSrc={LuShieldCheck} titleIconBgClassName="bg-amber-100">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {folio.guarantee.guaranteeType && <InfoRow label="Type" value={folio.guarantee.guaranteeType} />}
                    {folio.guarantee.cardType && <InfoRow label="Card Type" value={folio.guarantee.cardType} />}
                    {folio.guarantee.cardHolderName && <InfoRow label="Card Holder" value={folio.guarantee.cardHolderName} />}
                    {folio.guarantee.maskedCardNumber && <InfoRow label="Card Number" value={folio.guarantee.maskedCardNumber} />}
                    {folio.guarantee.expirationDate && <InfoRow label="Expiry" value={folio.guarantee.expirationDate} />}
                  </div>
                </Step4Card>
              )}

              {/* ── Special Requests & Comments ── */}
              {(folio.specialRequests || folio.comments) && (
                <Step4Card title="Notes & Requests" titleIconSrc={LuMessageSquare} titleIconBgClassName="bg-yellow-100">
                  <div className="space-y-4">
                    {folio.specialRequests && (
                      <div>
                        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Special Requests</div>
                        <p className="text-[13px] text-slate-700 leading-relaxed">{folio.specialRequests}</p>
                      </div>
                    )}
                    {folio.comments && (
                      <div>
                        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Comments</div>
                        <p className="text-[13px] text-slate-700 leading-relaxed">{folio.comments}</p>
                      </div>
                    )}
                  </div>
                </Step4Card>
              )}

              {/* ── Payments ── */}
              <Step4Card title="Payments" titleIconSrc={LuCreditCard} titleIconBgClassName="bg-emerald-100">
                {folio.payments && folio.payments.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-[12px] text-slate-700">
                      <thead>
                        <tr className="bg-[#EAF2FF] text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-2 text-left">Method</th>
                          <th className="px-4 py-2 text-left">Type</th>
                          <th className="px-4 py-2 text-left">Date</th>
                          <th className="px-4 py-2 text-left">Reference</th>
                          <th className="px-4 py-2 text-left">Currency</th>
                          <th className="px-4 py-2 text-center">Status</th>
                          {folio.payments.some(p => p.reason) && <th className="px-4 py-2 text-left">Reason</th>}
                          <th className="px-4 py-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folio.payments.map((pay, i) => (
                          <tr key={i} className={i % 2 === 1 ? 'bg-[#F4F9FF]' : 'bg-white'}>
                            <td className="px-4 py-2 font-medium">{pay.paymentMethod || '—'}</td>
                            <td className="px-4 py-2">{pay.type || '—'}</td>
                            <td className="px-4 py-2 text-slate-500">{formatDisplayDate(pay.paymentDate)}</td>
                            <td className="px-4 py-2 text-slate-500">{pay.reference || '—'}</td>
                            <td className="px-4 py-2 text-slate-500">{pay.currency || currency}</td>
                            <td className="px-4 py-2 text-center">
                              <PaymentStatusBadge status={pay.status || ''} />
                            </td>
                            {folio.payments.some(p => p.reason) && (
                              <td className="px-4 py-2 text-slate-500">{pay.reason || '—'}</td>
                            )}
                            <td className="px-4 py-2 text-right font-semibold text-emerald-700">
                              {formatMoney(pay.amount, pay.currency || currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    <LuCreditCard className="h-4 w-4 shrink-0 opacity-40" />
                    No payments recorded
                  </div>
                )}
              </Step4Card>

              {/* ── Meal Plans ── */}
              {folio.mealPlans && folio.mealPlans.length > 0 && (
                <Step4Card title="Meal Plans" titleIconSrc={LuUtensilsCrossed} titleIconBgClassName="bg-teal-100">
                  <div className="space-y-3">
                    {folio.mealPlans.map((mp, i) => (
                      <div key={i} className="flex items-start justify-between rounded-xl bg-slate-50 px-4 py-3 text-[12px] text-slate-700">
                        <div>
                          <div className="font-semibold text-slate-800">{mp.mealPlanName || mp.mealPlanCode}</div>
                          <div className="mt-1 text-slate-500">
                            {formatDisplayDate(mp.serviceDateStart)} → {formatDisplayDate(mp.serviceDateEnd)}
                            {mp.numberOfNights ? ` · ${mp.numberOfNights} night(s)` : ''}
                            {mp.pricePerDay ? ` · ${formatMoney(mp.pricePerDay, currency)}/night` : ''}
                          </div>
                        </div>
                        <span className="font-bold text-slate-800">{formatMoney(mp.totalCost, currency)}</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 text-[12px] font-semibold text-slate-700">
                      <span>Total Meal Plans</span>
                      <span>{formatMoney(folio.totalMealPlanCost, currency)}</span>
                    </div>
                  </div>
                </Step4Card>
              )}

              {/* ── Additional Services ── */}
              {folio.services && folio.services.length > 0 && (
                <Step4Card title="Additional Services" titleIconSrc={LuConciergeBell} titleIconBgClassName="bg-purple-100">
                  <div className="space-y-3">
                    {folio.services.map((svc, i) => (
                      <div key={i} className="flex items-start justify-between rounded-xl bg-slate-50 px-4 py-3 text-[12px] text-slate-700">
                        <div>
                          <div className="font-semibold text-slate-800">{svc.serviceName}</div>
                          <div className="mt-1 text-slate-500">
                            Qty: {svc.quantity} · {formatDisplayDate(svc.serviceDate)}
                            {svc.unitPrice ? ` · ${formatMoney(svc.unitPrice, currency)} each` : ''}
                          </div>
                        </div>
                        <span className="font-bold text-slate-800">{formatMoney(svc.totalPrice, currency)}</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 text-[12px] font-semibold text-slate-700">
                      <span>Total Services</span>
                      <span>{formatMoney(folio.totalAdditionalServices, currency)}</span>
                    </div>
                  </div>
                </Step4Card>
              )}

              {/* ── Discounts ── */}
              {folio.discounts && folio.discounts.length > 0 && (
                <Step4Card title="Discounts" titleIconSrc={LuTag} titleIconBgClassName="bg-rose-100">
                  <div className="space-y-3">
                    {folio.discounts.map((disc, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-[12px] text-slate-700">
                        <span className="font-semibold text-slate-800">{disc.discountName}</span>
                        <span className="font-bold text-emerald-600">-{formatMoney(disc.calculatedAmount, currency)}</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 text-[12px] font-semibold text-slate-700">
                      <span>Total Discounts</span>
                      <span className="text-emerald-600">-{formatMoney(folio.totalDiscounts, currency)}</span>
                    </div>
                  </div>
                </Step4Card>
              )}

              {/* ── Add Service (Post Charge) ── */}
              {canAddService && (
                <div className="rounded-xl border border-[#0B4EA2] bg-blue-50/30 p-5">
                  <div className="flex items-center justify-between">
                  <div>
                    <div className="text-base font-bold text-[#0B4EA2]">Post a Charge (Add Service)</div>
                    <div className="mt-1 text-sm text-slate-600">Add an additional service to this reservation's folio</div>
                  </div>
                  {!showAddService && (
                    <button
                      type="button"
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0B4EA2] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#093d81]"
                      onClick={() => setShowAddService(true)}
                    >
                      <MdAdd className="h-5 w-5" />
                      Add Service
                    </button>
                  )}
                </div>

                {showAddService && (
                  <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    {chargeError && (
                      <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                        {chargeError}
                      </div>
                    )}
                    {!reservationRoomId && (
                      <div className="mb-4 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
                        Warning: No Reservation Room ID found. You cannot post charges to this reservation.
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="space-y-2 lg:col-span-1">
                        <label className="text-[12px] font-semibold text-slate-700">Select Service <span className="text-red-500">*</span></label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={selectedServiceId}
                          onChange={(e) => {
                            const id = e.target.value
                            setSelectedServiceId(id)
                            const svc = services.find((s) => s.id === id)
                            if (svc) {
                              setChargeForm(prev => ({
                                ...prev,
                                description: svc.name,
                                amount: svc.price
                              }))
                            }
                          }}
                          disabled={isPostingCharge}
                        >
                          <option value="" disabled>Select a service...</option>
                          {services.map((svc) => (
                            <option key={svc.id} value={svc.id}>{svc.name} — {formatMoney(svc.price, currency)}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Department</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-500 outline-none"
                          value={chargeForm.department}
                          readOnly
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Description</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.description}
                          onChange={(e) => setChargeForm({...chargeForm, description: e.target.value})}
                          disabled={isPostingCharge}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Amount</label>
                        <input
                          type="number"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-500 outline-none"
                          value={chargeForm.amount}
                          readOnly
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Tax Amount</label>
                        <input
                          type="number"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.taxAmount}
                          onChange={(e) => setChargeForm({...chargeForm, taxAmount: Number(e.target.value)})}
                          disabled={isPostingCharge}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">External Reference</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.externalReference}
                          onChange={(e) => setChargeForm({...chargeForm, externalReference: e.target.value})}
                          disabled={isPostingCharge}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Source System</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.sourceSystem}
                          onChange={(e) => setChargeForm({...chargeForm, sourceSystem: e.target.value})}
                          disabled={isPostingCharge}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Mode</label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={chargeForm.paymentMode}
                          onChange={(e) => setChargeForm({...chargeForm, paymentMode: e.target.value})}
                          disabled={isPostingCharge}
                        >
                          <option value="PostToRoom">PostToRoom</option>
                          <option value="PayNow">PayNow</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Method</label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={chargeForm.paymentMethod}
                          onChange={(e) => setChargeForm({...chargeForm, paymentMethod: e.target.value})}
                          disabled={isPostingCharge || chargeForm.paymentMode === 'PostToRoom'}
                        >
                          <option value="Card">Card</option>
                          <option value="Cash">Cash</option>
                          <option value="Online">Online</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Amount</label>
                        <input
                          type="number"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-400"
                          value={chargeForm.paymentMode === 'PostToRoom' ? 0 : chargeForm.paymentAmount}
                          onChange={(e) => setChargeForm({...chargeForm, paymentAmount: Number(e.target.value)})}
                          disabled={isPostingCharge || chargeForm.paymentMode === 'PostToRoom'}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Reference</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.paymentReference}
                          onChange={(e) => setChargeForm({...chargeForm, paymentReference: e.target.value})}
                          disabled={isPostingCharge}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Date</label>
                        <input
                          type="datetime-local"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none"
                          value={chargeForm.paymentDate}
                          onChange={(e) => setChargeForm({...chargeForm, paymentDate: e.target.value})}
                          disabled={isPostingCharge}
                        />
                      </div>
                    </div>
                    
                    <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        className="h-10 rounded-xl px-5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                        onClick={() => {
                          setShowAddService(false)
                          setSelectedServiceId('')
                          setChargeError(null)
                        }}
                        disabled={isPostingCharge}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="h-10 rounded-xl bg-[#0B4EA2] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#093d81] disabled:opacity-60"
                        disabled={isPostingCharge || !selectedServiceId || !reservationRoomId}
                        title={!reservationRoomId ? 'No reservation room ID found' : ''}
                        onClick={async () => {
                          if (!reservationRoomId) {
                            setChargeError('No reservation room ID found to post charge against.')
                            return
                          }
                          
                          if (chargeForm.paymentMode === 'PayNow' && chargeForm.paymentAmount !== chargeForm.amount) {
                            setChargeError('Payment Amount must be equal to Amount when Payment Mode is PayNow.')
                            return
                          }
                          
                          const cashierUserId = localStorage.getItem('cashier_user_id') || ''
                          const shiftId = currentShift?.id || ''
                          
                          setIsPostingCharge(true)
                          setChargeError(null)
                          
                          try {
                            const dateValue = chargeForm.paymentDate ? new Date(chargeForm.paymentDate).toISOString() : new Date().toISOString()
                            
                            const finalPaymentAmount = chargeForm.paymentMode === 'PostToRoom' ? 0 : chargeForm.paymentAmount

                            await postFrontOfficeCharge(reservationRoomId, {
                              department: chargeForm.department,
                              description: chargeForm.description,
                              amount: chargeForm.amount,
                              taxAmount: chargeForm.taxAmount,
                              externalReference: chargeForm.externalReference || undefined,
                              sourceSystem: chargeForm.sourceSystem || undefined,
                              paymentMode: chargeForm.paymentMode,
                              paymentMethod: chargeForm.paymentMethod || undefined,
                              paymentAmount: finalPaymentAmount,
                              paymentReference: chargeForm.paymentReference || undefined,
                              paymentDate: dateValue,
                              cashierUserId,
                              shiftId
                            })
                            
                            // Success! Hide form and refresh folio
                            setShowAddService(false)
                            setSelectedServiceId('')
                            
                            if (reservationId) {
                              await loadReservationDetails(reservationId)
                            }
                          } catch (e: any) {
                            setChargeError(e.message || 'Failed to post charge.')
                          } finally {
                            setIsPostingCharge(false)
                          }
                        }}
                      >
                        {isPostingCharge ? 'Posting...' : 'Post Charge'}
                      </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Financial Summary ── */}
              <Step4Card title="Financial Summary" titleIconBgClassName="bg-emerald-100">
                <div className="flex flex-col gap-4">
                  {/* Charge breakdown from totals */}
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="space-y-2 text-[12px] text-slate-600">
                      {folio.totals.roomChargesTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Room Charges</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.roomChargesTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totals.serviceChargesTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Service Charges</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.serviceChargesTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totals.mealChargesTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Meal Charges</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.mealChargesTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totals.packageChargesTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Package Charges</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.packageChargesTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totals.manualChargesTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Manual Charges</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.manualChargesTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totals.taxTotal > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Tax</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.taxTotal, currency)}</span>
                        </div>
                      )}
                      {folio.totalDiscounts > 0 && (
                        <div className="flex items-center justify-between">
                          <span>Discounts</span>
                          <span className="font-semibold text-emerald-600">-{formatMoney(folio.totalDiscounts, currency)}</span>
                        </div>
                      )}

                      <div className="mt-3 border-t border-slate-200 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700">Charges Total</span>
                          <span className="font-semibold text-slate-800">{formatMoney(folio.totals.chargesTotal, currency)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700">Grand Total</span>
                          <span className="text-base font-bold text-slate-900">{formatMoney(folio.grandTotal, currency)}</span>
                        </div>
                      </div>

                      <div className="mt-3 border-t border-slate-200 pt-3 space-y-2">
                        {folio.totals.grossPaymentsTotal > 0 && (
                          <div className="flex items-center justify-between">
                            <span>Gross Payments</span>
                            <span className="font-semibold text-emerald-600">{formatMoney(folio.totals.grossPaymentsTotal, currency)}</span>
                          </div>
                        )}
                        {folio.totals.refundsTotal > 0 && (
                          <div className="flex items-center justify-between">
                            <span>Refunds</span>
                            <span className="font-semibold text-rose-500">-{formatMoney(folio.totals.refundsTotal, currency)}</span>
                          </div>
                        )}
                        {folio.totals.netPaymentsTotal > 0 && (
                          <div className="flex items-center justify-between">
                            <span>Net Payments</span>
                            <span className="font-semibold text-emerald-600">{formatMoney(folio.totals.netPaymentsTotal, currency)}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span>Amount Paid</span>
                          <span className="font-semibold text-emerald-600">{formatMoney(folio.paidAmount, currency)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Remaining Balance</span>
                          <span className="font-semibold text-orange-600">{formatMoney(folio.remainingBalance, currency)}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span>Payment Status</span>
                          <PaymentStatusBadge status={folio.paymentStatus} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Step4Card>

              {/* ── Footer Actions ── */}
              {showPay && (
                <div className="rounded-xl border border-[#0B4EA2] bg-blue-50/30 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-base font-bold text-[#0B4EA2]">Pay Reservation</div>
                      <div className="mt-1 text-sm text-slate-600">Record a payment against this reservation's balance</div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    {paymentError && (
                      <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                        {paymentError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Amount <span className="text-red-500">*</span></label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[#0B4EA2]"
                          value={paymentForm.amount}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                          disabled={isSubmittingPayment}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Currency</label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={paymentForm.currency}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, currency: e.target.value }))}
                          disabled={isSubmittingPayment}
                        >
                          {CURRENCIES.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Method</label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={paymentForm.paymentMethod}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMethod: e.target.value, method: e.target.value }))}
                          disabled={isSubmittingPayment}
                        >
                          {PAYMENT_METHODS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Type</label>
                        <select
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none"
                          value={paymentForm.paymentType}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentType: e.target.value }))}
                          disabled={isSubmittingPayment}
                        >
                          {PAYMENT_TYPES.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Date</label>
                        <input
                          type="datetime-local"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[#0B4EA2]"
                          value={paymentForm.paymentDate}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentDate: e.target.value }))}
                          disabled={isSubmittingPayment}
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[12px] font-semibold text-slate-700">Payment Reference</label>
                        <input
                          type="text"
                          className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-[#0B4EA2]"
                          value={paymentForm.paymentReference}
                          onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentReference: e.target.value }))}
                          disabled={isSubmittingPayment}
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        className="h-10 rounded-xl px-5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                        onClick={() => {
                          setShowPay(false)
                          setPaymentError(null)
                        }}
                        disabled={isSubmittingPayment}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="h-10 rounded-xl bg-[#0B4EA2] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#093d81] disabled:opacity-60"
                        onClick={handleSubmitPayment}
                        disabled={isSubmittingPayment}
                      >
                        {isSubmittingPayment ? 'Paying...' : 'Pay'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 md:flex-row md:items-center md:justify-between">
                <button
                  type="button"
                  className="h-12 rounded-xl border border-slate-300 px-16 text-sm font-semibold text-slate-700"
                  onClick={onClose}
                >
                  Cancel
                </button>

                <div className="flex flex-col gap-3 md:flex-row">
                  <button
                    type="button"
                    className="h-12 rounded-xl border border-[#0B4EA2] px-12 text-sm font-semibold text-[#0B4EA2]"
                    onClick={() => {
                      setPaymentError(null)
                      setShowPay(true)
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <IconImage src={LuCreditCard} alt="" className="h-4 w-4 opacity-80" />
                      Pay
                    </span>
                  </button>

                  {onOpenExtendStay ? <button
                    type="button"
                    className="h-12 rounded-xl bg-[#0B4EA2] px-12 text-sm font-semibold text-white transition-colors hover:bg-[#093d81]"
                    onClick={() => {
                      if (!reservationId) return
                      onOpenExtendStay(reservationId)
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <IconImage src={LuClock} alt="" className="h-4 w-4 opacity-80" />
                      Extend Stay
                    </span>
                  </button> : null}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
