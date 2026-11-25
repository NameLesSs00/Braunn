import { useEffect, useMemo, useState } from 'react'
import { Plus, CheckCircle2, AlertCircle, Trash2, CreditCard, Loader2, ChevronDown } from 'lucide-react'

import { Modal } from '../../../shared/ui/Modal'
import { IconImage } from '../../../shared/ui/IconImage'
import { useAppDispatch } from '../../../shared/apis/hooks'

import type { ReservationDraft } from '../../../features/reservations/draftSlice'
import { assignReservationRoom } from '../../../features/ops/opsSlice'
import { SuccessAlertModal } from '../../../shared/ui/SuccessAlertModal'
import { withBatchFeedback } from '../../../shared/ui/toastFeedback'

import { FaCheck } from 'react-icons/fa'
import { LuKey } from 'react-icons/lu'
import { MdOutlineWarningAmber } from 'react-icons/md'

import { InfoRow } from './InfoRow'
import type { Pricing } from './types'
import { formatDateForDisplay, formatMoney, parseNumberOrZero } from './utils'
import type { ReservationPaymentMethod, ReservationPaymentType } from '../../../shared/apis/PmsReservation'

export type CheckInPaymentSubmission = {
  method: ReservationPaymentMethod
  paymentType: ReservationPaymentType
  amount: number
  reference: string
}

type CheckInPaymentRow = {
  id: number
  method: ReservationPaymentMethod
  paymentType: ReservationPaymentType
  amount: string
  reference: string
}

function createEmptyPaymentRow(id: number = Date.now()): CheckInPaymentRow {
  return {
    id,
    method: 'Cash',
    paymentType: 'Payment',
    amount: '',
    reference: '',
  }
}

type CheckInRoomAssignmentRow = {
  reservationRoomId: string
  roomTypeId: string
  roomTypeName: string
  roomId: string | null
  roomNumber: string | null
  checkInDate: string
  checkOutDate: string
  adults?: number
  children?: number
  status?: string | null
}

type CheckInRoomAvailability = {
  roomId: string
  roomNumber: string
  roomTypeId: string
  roomTypeName: string
}

type Props = {
  open: boolean
  onClose: () => void
  value: ReservationDraft
  onChange: (patch: Partial<ReservationDraft>) => void
  pricing: Pricing
  onRoomAssigned?: () => void
  onSubmitPayments?: (payments: CheckInPaymentSubmission[]) => Promise<void>
  submittingPayments?: boolean
  onSubmitCheckIn?: (notes?: string) => Promise<void>
  submittingCheckIn?: boolean
  checkInBlockedReason?: string
  roomAssignmentRows?: CheckInRoomAssignmentRow[]
  roomAvailabilityByReservationRoom?: Record<string, CheckInRoomAvailability[]>
  loadingRoomAssignments?: boolean
  reservationDetails?: {
    reservationId: string
    reservationRoomId?: string
    guestName: string
    roomTypeId?: string
    roomTypeName: string
    checkInDate: string
    checkOutDate: string
    roomView: string
    extras: string
    totalAmount: number
    companions: string
    guestsCount: number
    roomNumber?: string | null
  }
}

export function CheckInProcessModal({
  open,
  onClose,
  value,
  onChange,
  pricing,
  reservationDetails,
  onRoomAssigned,
  onSubmitPayments,
  submittingPayments = false,
  onSubmitCheckIn,
  submittingCheckIn = false,
  checkInBlockedReason,
  roomAssignmentRows = [],
  roomAvailabilityByReservationRoom = {},
  loadingRoomAssignments = false,
}: Props) {
  const dispatch = useAppDispatch()

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [idVerified, setIdVerified] = useState(false)
  const [guestInfoConfirmed, setGuestInfoConfirmed] = useState(false)
  const [assignAlertOpen, setAssignAlertOpen] = useState(false)
  const [assignAlertVariant, setAssignAlertVariant] = useState<'success' | 'error'>('success')
  const [assignAlertMessage, setAssignAlertMessage] = useState('')
  const [selectedRoomsByReservationRoom, setSelectedRoomsByReservationRoom] = useState<Record<string, string>>({})
  const [multiAssigning, setMultiAssigning] = useState(false)
  const [paymentRows, setPaymentRows] = useState<CheckInPaymentRow[]>(() => [createEmptyPaymentRow()])
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [recordedSessionTotal, setRecordedSessionTotal] = useState(0)

  useEffect(() => {
    if (!open) return
    setStep(1)
    setIdVerified(false)
    setGuestInfoConfirmed(false)
    setSelectedRoomsByReservationRoom({})
    setPaymentRows([createEmptyPaymentRow()])
    setPaymentError(null)
    setRecordedSessionTotal(0)

    // Only populate fallback dates when no stay dates are already loaded
    if (!value.checkInDate && !reservationDetails?.checkInDate) {
      const now = new Date()
      const formatDate = (date: Date) => {
        const y = date.getFullYear()
        const m = String(date.getMonth() + 1).padStart(2, '0')
        const d = String(date.getDate()).padStart(2, '0')
        return `${y}-${m}-${d}`
      }
      const today = formatDate(now)
      const tomorrow = formatDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
      onChange({
        checkInDate: today,
        checkOutDate: value.checkOutDate || tomorrow,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const hasFolioRoomRows = roomAssignmentRows.length > 0

  const assignedRoomCount = useMemo(
    () => roomAssignmentRows.filter((room) => room.roomId || (room.roomNumber && room.roomNumber !== 'N/A') || selectedRoomsByReservationRoom[room.reservationRoomId]).length,
    [roomAssignmentRows, selectedRoomsByReservationRoom],
  )

  const pendingMultiAssignments = useMemo(
    () => roomAssignmentRows.filter((room) => {
      const selectedRoomId = selectedRoomsByReservationRoom[room.reservationRoomId]
      return selectedRoomId && selectedRoomId !== room.roomId
    }),
    [roomAssignmentRows, selectedRoomsByReservationRoom],
  )

  const getAvailableRoomsForRow = (row: CheckInRoomAssignmentRow) => {
    const selectedOrAssignedByOtherRows = new Set(roomAssignmentRows.flatMap((other) => {
      if (other.reservationRoomId === row.reservationRoomId) return []
      return selectedRoomsByReservationRoom[other.reservationRoomId] || other.roomId || []
    }))
    return (roomAvailabilityByReservationRoom[row.reservationRoomId] ?? []).filter((room) => !selectedOrAssignedByOtherRows.has(room.roomId))
  }

  const assignSelectedRooms = async () => {
    if (pendingMultiAssignments.length === 0) return
    setMultiAssigning(true)
    try {
      await withBatchFeedback(async () => {
        for (const row of pendingMultiAssignments) {
          const roomId = selectedRoomsByReservationRoom[row.reservationRoomId]
          if (!roomId) continue
          await dispatch(assignReservationRoom({
            reservationRoomId: row.reservationRoomId,
            roomId,
            notes: '',
          })).unwrap()
        }
      })
      setAssignAlertVariant('success')
      setAssignAlertMessage('Rooms have been allocated successfully!')
      setSelectedRoomsByReservationRoom({})
      onRoomAssigned?.()
    } catch (e) {
      setAssignAlertVariant('error')
      setAssignAlertMessage(typeof e === 'string' ? e : e instanceof Error ? e.message : 'Failed to allocate rooms.')
    } finally {
      setMultiAssigning(false)
      setAssignAlertOpen(true)
    }
  }

  const fullName = useMemo(() => {
    if (reservationDetails?.guestName) return reservationDetails.guestName
    return [value.firstName, value.surName].filter(Boolean).join(' ')
  }, [reservationDetails?.guestName, value.firstName, value.surName])

  const roomNumber = reservationDetails?.roomNumber || value.rooms[0]?.roomNumber || 'Not assigned'
  const roomType = reservationDetails?.roomTypeName || value.rooms[0]?.roomType || 'double'
  const extrasText = value.extras.length ? value.extras.map((e) => `${e.qty} ${e.item}`).join(', ') : 'No extras'

  const reservationExtrasText = reservationDetails?.extras || '-----'
  const companionsText = reservationDetails?.companions || '-----'
  const guestsCount = reservationDetails?.guestsCount ?? (value.adultCount || 0)
  const checkInDateText = reservationDetails?.checkInDate ? formatDateForDisplay(reservationDetails.checkInDate) : formatDateForDisplay(value.checkInDate)
  const checkOutDateText = reservationDetails?.checkOutDate ? formatDateForDisplay(reservationDetails.checkOutDate) : formatDateForDisplay(value.checkOutDate)
  const currency = pricing.currency || '$'
  const totalAmountText = reservationDetails ? formatMoney(reservationDetails.totalAmount, currency) : formatMoney(pricing.totalAmount, currency)

  const amountAlreadyPaid = useMemo(() => {
    return Math.max(0, pricing.paidAmount ?? pricing.requiredDeposit ?? 0)
  }, [pricing.paidAmount, pricing.requiredDeposit])

  const balanceDue = useMemo(() => {
    if (pricing.remainingBalance !== undefined) {
      return Math.max(0, pricing.remainingBalance)
    }
    return Math.max(0, pricing.totalAmount - amountAlreadyPaid)
  }, [amountAlreadyPaid, pricing.remainingBalance, pricing.totalAmount])

  const payingNowTotal = useMemo(() => {
    return paymentRows.reduce((sum, row) => sum + Math.max(0, parseNumberOrZero(row.amount)), 0)
  }, [paymentRows])

  const remainingAfterPayment = useMemo(() => {
    return Math.max(0, balanceDue - payingNowTotal)
  }, [balanceDue, payingNowTotal])

  const addPaymentRow = () => {
    setPaymentError(null)
    setPaymentRows((prev) => [...prev, createEmptyPaymentRow(Date.now() + prev.length)])
  }

  const updatePaymentRow = (id: number, patch: Partial<CheckInPaymentRow>) => {
    setPaymentError(null)
    setPaymentRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  const removePaymentRow = (id: number) => {
    setPaymentError(null)
    setPaymentRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : [createEmptyPaymentRow()]))
  }

  const handlePayFullBalance = () => {
    setPaymentError(null)
    if (balanceDue <= 0) return
    setPaymentRows([
      {
        id: Date.now(),
        method: paymentRows[0]?.method || 'Cash',
        paymentType: 'Payment',
        amount: balanceDue.toFixed(2),
        reference: paymentRows[0]?.reference || '',
      },
    ])
  }

  const handleClearPayments = () => {
    setPaymentError(null)
    setPaymentRows([createEmptyPaymentRow()])
  }

  const handleContinueFromPayment = async () => {
    setPaymentError(null)

    const nonEmptyRows = paymentRows.filter((row) => parseNumberOrZero(row.amount) > 0)
    const hasInvalidNegative = paymentRows.some((row) => {
      const trimmed = row.amount.trim()
      if (!trimmed) return false
      const parsed = Number(trimmed)
      return !Number.isFinite(parsed) || parsed < 0
    })

    if (hasInvalidNegative) {
      setPaymentError('Please enter valid positive payment amounts.')
      return
    }

    if (nonEmptyRows.length > 0 && payingNowTotal > balanceDue + 0.01) {
      setPaymentError(`Total payment (${formatMoney(payingNowTotal, currency)}) cannot exceed remaining balance (${formatMoney(balanceDue, currency)}).`)
      return
    }

    if (nonEmptyRows.length > 0 && onSubmitPayments) {
      const submissions: CheckInPaymentSubmission[] = nonEmptyRows.map((row) => ({
        method: row.method,
        paymentType: row.paymentType,
        amount: Number(parseNumberOrZero(row.amount).toFixed(2)),
        reference: row.reference,
      }))

      try {
        await onSubmitPayments(submissions)
        setRecordedSessionTotal((prev) => prev + payingNowTotal)
        setPaymentRows([createEmptyPaymentRow()])
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to record payment. Please try again.'
        setPaymentError(message)
        return
      }
    }

    setStep(3)
  }

  const accessCode = useMemo(() => {
    const base = [value.phone, value.idNumber, value.email].filter(Boolean).join('-')
    const digits = base.replace(/\D/g, '')
    const padded = (digits + '0000000000000000').slice(0, 16)
    return `${padded.slice(0, 4)}-${padded.slice(4, 8)}-${padded.slice(8, 12)}-${padded.slice(12, 16)}`
  }, [value.email, value.idNumber, value.phone])

  const handleDownloadCredentials = () => {
    const payload = {
      guestName: fullName,
      roomNumber,
      roomType,
      checkInDate: reservationDetails?.checkInDate || value.checkInDate,
      checkOutDate: reservationDetails?.checkOutDate || value.checkOutDate,
      accessCode,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `key-card-credentials-${roomNumber}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePrintKeyCard = () => {
    window.print()
  }

  return (
    <>
      <Modal open={open} onClose={onClose}>
      <div className="flex h-[92vh] w-[92vw] max-w-5xl flex-col overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between bg-[#0B4EA2] px-8 py-5">
          <div>
            <div className="text-lg font-semibold text-white">{step === 4 ? 'Key Card Ready' : 'Check-In Process'}</div>
            <div className="mt-1 text-sm text-white/80">
              {step === 4 ? 'Check-in completed successfully' : `Room ${roomNumber} - ${fullName || 'Guest'}`}
            </div>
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

        <div className="px-8 py-7">
          {/* Relative wrapper defines the maximum width bounds */}
          <div className="relative mx-auto flex w-full max-w-xl items-center justify-between">

            {/* 1. The connecting line track placed underneath the circles */}
            <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-slate-200 z-0" />

            {/* 2. Map through your steps */}
            {[1, 2, 3].map((s) => (
              <div key={s} className="relative z-10 flex items-center justify-center">
                {s < step ? (
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-sm">
                    ✓
                  </div>
                ) : (
                  <div
                    className={[
                      'grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold border transition-colors',
                      s === step
                        ? 'border-[#0B4EA2] bg-[#0B4EA2] text-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-500',
                    ].join(' ')}
                  >
                    {s}
                  </div>
                )}
              </div>
            ))}

          </div>
        </div>

        <div className="flex-1 px-8 pb-8">
          {step === 1 ? (
            <div className="mx-auto w-full max-w-4xl">
              <div className="rounded-2xl border border-slate-200 bg-[#F2F8FF] p-6">
                <div className="mb-4 text-sm font-semibold text-slate-800">Reservation Details</div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <div className="text-[12px] text-slate-500">Guest Name</div>
                      <div className="text-sm font-semibold text-slate-800">{fullName || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Check-in Date</div>
                      <div className="text-sm font-semibold text-slate-800">{checkInDateText || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Number of Guests</div>
                      <div className="text-sm font-semibold text-slate-800">{guestsCount || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Rate plan</div>
                      <div className="text-sm font-semibold text-slate-800">{value.ratePlan || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Companions</div>
                      <div className="text-sm font-semibold text-slate-800">{companionsText}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-[12px] text-slate-500">Room Type</div>
                      <div className="text-sm font-semibold text-slate-800">{roomType}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Check-out Date</div>
                      <div className="text-sm font-semibold text-slate-800">{checkOutDateText || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Extras</div>
                      <div className="text-sm font-semibold text-slate-800">{reservationDetails ? reservationExtrasText : extrasText}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Total Amount</div>
                      <div className="text-sm font-semibold text-slate-800">{totalAmountText}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Booking source</div>
                      <div className="text-sm font-semibold text-slate-800">{value.bookingSource || '—'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Room allocation area — deterministic, no toggle dependency */}
              {hasFolioRoomRows ? (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-800">Room Assignment</div>
                      <div className="mt-1 text-xs font-semibold text-slate-500">
                        {assignedRoomCount}/{roomAssignmentRows.length} required rooms assigned
                      </div>
                    </div>
                    {loadingRoomAssignments ? (
                      <div className="text-xs font-semibold text-slate-400">Loading rooms...</div>
                    ) : null}
                  </div>

                  <div className="space-y-3">
                    {roomAssignmentRows.map((row, index) => {
                      const selectedRoomIdForRow = selectedRoomsByReservationRoom[row.reservationRoomId] ?? ''
                      const availableRoomsForRow = getAvailableRoomsForRow(row)
                      const selectedRoom = availableRoomsForRow.find((room) => room.roomId === selectedRoomIdForRow)
                      const assignedRoomLabel = selectedRoom?.roomNumber || row.roomNumber || 'Not assigned'
                      const backendAssigned = Boolean(row.roomId || (row.roomNumber && row.roomNumber !== 'N/A'))
                      const rowAssigned = Boolean(backendAssigned || selectedRoomIdForRow)
                      return (
                        <div key={row.reservationRoomId} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-bold text-slate-800">Room {index + 1}</div>
                              <div className="mt-1 text-xs font-semibold text-slate-500">{row.roomTypeName || 'Room Type'}</div>
                            </div>
                            <span className={[
                              'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                              rowAssigned ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700',
                            ].join(' ')}>
                              {rowAssigned ? 'Assigned' : 'Missing'}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_2fr]">
                            <div className="rounded-lg bg-white px-3 py-2">
                              <div className="text-[11px] font-semibold text-slate-500">Current Room</div>
                              <div className="mt-1 text-sm font-bold text-slate-800">{assignedRoomLabel}</div>
                            </div>
                            <label className="block">
                              <span className={['mb-1 block text-[11px] font-semibold', backendAssigned ? 'text-slate-400' : 'text-slate-600'].join(' ')}>
                                Assign Room
                              </span>
                              <select
                                value={selectedRoomIdForRow}
                                disabled={backendAssigned || loadingRoomAssignments || availableRoomsForRow.length === 0}
                                onChange={(event) => {
                                  const nextRoomId = event.target.value
                                  setSelectedRoomsByReservationRoom((prev) => ({ ...prev, [row.reservationRoomId]: nextRoomId }))
                                }}
                                className={[
                                  'h-10 w-full rounded-lg border px-3 text-sm outline-none disabled:cursor-not-allowed',
                                  backendAssigned
                                    ? 'border-slate-200 bg-slate-100 text-slate-400'
                                    : 'border-slate-200 bg-white text-slate-700 disabled:bg-slate-100',
                                ].join(' ')}
                              >
                                <option value="">
                                  {backendAssigned ? 'Already assigned' : availableRoomsForRow.length ? 'Select available room' : 'No available rooms'}
                                </option>
                                {availableRoomsForRow.map((room) => (
                                  <option key={room.roomId} value={room.roomId}>
                                    {room.roomNumber} - {room.roomTypeName}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="text-xs font-semibold text-slate-500">
                      {assignedRoomCount === roomAssignmentRows.length
                        ? 'All rooms are ready for check-in.'
                        : `Assign ${roomAssignmentRows.length - assignedRoomCount} more room${roomAssignmentRows.length - assignedRoomCount === 1 ? '' : 's'} before check-in.`}
                    </div>
                    <button
                      type="button"
                      disabled={pendingMultiAssignments.length === 0 || multiAssigning}
                      onClick={assignSelectedRooms}
                      className="inline-flex h-10 items-center rounded-xl bg-[#0B4EA2] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {multiAssigning ? 'Assigning...' : 'Confirm Room Assignments'}
                    </button>
                  </div>
                </div>
              ) : reservationDetails?.roomNumber ? (
                // Already assigned from backend
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">Room Assigned</div>
                    <div className="text-sm font-bold text-emerald-800">Room {reservationDetails.roomNumber}</div>
                  </div>
                </div>
              ) : (
                // Folio-driven assignment data should be present before this modal is shown.
                <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                  Room assignment data is not available yet. Please refresh or reopen the check-in process.
                </div>
              )}

              <div className="mt-8 space-y-5">
                <div className="rounded-2xl bg-[#FFECC2] px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <IconImage
                      src={MdOutlineWarningAmber}
                      alt=""
                      className="h-4 w-4"
                      style={{ filter: 'brightness(0) saturate(100%)' }}
                    />
                    Important: Verify guest identity before check-in
                  </div>
                  <div className="mt-1 text-[12px] text-slate-700">
                    Please check government-issued ID matches the reservation details
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 text-sm font-semibold text-slate-800">Guest Information</div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <InfoRow label="Full Name:" value={fullName} />
                    <InfoRow label="Email:" value={value.email} />
                    <InfoRow label="Phone:" value={value.phone} />
                    <InfoRow label="ID Number:" value={value.idNumber} />
                    <InfoRow label="Nationality:" value={value.nationality} />
                  </div>
                </div>

                <button
                  type="button"
                  className="flex w-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left"
                  onClick={() => setIdVerified((p) => !p)}
                >
                  <div
                    className={[
                      'mt-1 grid h-5 w-5 place-items-center rounded-md border',
                      idVerified ? 'border-[#0B4EA2] bg-[#0B4EA2] text-white' : 'border-slate-300 bg-white text-transparent',
                    ].join(' ')}
                  >
                   {idVerified ? <FaCheck className="h-2.5 w-2.5" /> : null}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">ID Verification Complete</div>
                    <div className="mt-1 text-[12px] text-slate-500">
                      I have verified the guest's government-issued ID matches the reservation
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  className="flex w-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left"
                  onClick={() => setGuestInfoConfirmed((p) => !p)}
                >
                  <div
                    className={[
                      'mt-1 grid h-5 w-5 place-items-center rounded-md border',
                      guestInfoConfirmed
                        ? 'border-[#0B4EA2] bg-[#0B4EA2] text-white'
                        : 'border-slate-300 bg-white text-transparent',
                    ].join(' ')}
                  >
                    {guestInfoConfirmed ? <FaCheck className="h-2.5 w-2.5" /> : null}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">Guest Information Confirmed</div>
                    <div className="mt-1 text-[12px] text-slate-500">
                      Guest has confirmed contact details and reservation information
                    </div>
                  </div>
                </button>
              </div>
            </div>
          ) : step === 2 ? (
            <div className="mx-auto w-full max-w-4xl">
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-[#F2F8FF] p-6">
                  <div className="mb-4 text-sm font-semibold text-slate-800">Reservation Details</div>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <div className="text-[12px] text-slate-500">Guest Name</div>
                        <div className="text-sm font-semibold text-slate-800">{fullName || '—'}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Check-in Date</div>
                        <div className="text-sm font-semibold text-slate-800">{checkInDateText || '—'}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Number of Guests</div>
                        <div className="text-sm font-semibold text-slate-800">{guestsCount || '—'}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Rate plan</div>
                        <div className="text-sm font-semibold text-slate-800">{value.ratePlan || '—'}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Companions</div>
                        <div className="text-sm font-semibold text-slate-800">{companionsText}</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="text-[12px] text-slate-500">Room Type</div>
                        <div className="text-sm font-semibold text-slate-800">{roomType}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Check-out Date</div>
                        <div className="text-sm font-semibold text-slate-800">{checkOutDateText || '—'}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Extras</div>
                        <div className="text-sm font-semibold text-slate-800">{reservationDetails ? reservationExtrasText : extrasText}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Total Amount</div>
                        <div className="text-sm font-semibold text-slate-800">{totalAmountText}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-slate-500">Booking source</div>
                        <div className="text-sm font-semibold text-slate-800">{value.bookingSource || '—'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Summary Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="text-sm font-semibold text-slate-800">Payment Summary</div>
                  <div className="mt-4 grid grid-cols-1 gap-3 text-[13px] text-slate-600 md:grid-cols-2">
                    {pricing.baseTotal > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Room Charges</span>
                        <span className="font-semibold text-slate-800">{formatMoney(pricing.baseTotal, currency)}</span>
                      </div>
                    )}
                    {pricing.extraAdultTotal > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Extra Adults</span>
                        <span className="font-semibold text-slate-800">{formatMoney(pricing.extraAdultTotal, currency)}</span>
                      </div>
                    )}
                    {pricing.childTotal > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Children</span>
                        <span className="font-semibold text-slate-800">{formatMoney(pricing.childTotal, currency)}</span>
                      </div>
                    )}
                    {pricing.mealPlansTotal > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Meal Plans</span>
                        <span className="font-semibold text-slate-800">{formatMoney(pricing.mealPlansTotal, currency)}</span>
                      </div>
                    )}
                    {pricing.extrasTotal > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Additional Services</span>
                        <span className="font-semibold text-slate-800">{formatMoney(pricing.extrasTotal, currency)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span>Taxes &amp; Fees</span>
                      <span className="font-semibold text-slate-800">{formatMoney(pricing.taxesAmount, currency)}</span>
                    </div>
                    {pricing.discountValue > 0 && (
                      <div className="flex items-center justify-between">
                        <span>Discounts</span>
                        <span className="font-semibold text-emerald-600">-{formatMoney(pricing.discountValue, currency)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between md:col-span-2 mt-2 pt-3 border-t border-slate-100">
                      <span className="font-semibold text-slate-700">Total Amount</span>
                      <span className="font-bold text-slate-900">{formatMoney(pricing.totalAmount, currency)}</span>
                    </div>
                    <div className="flex items-center justify-between md:col-span-2">
                      <span>Amount Already Paid</span>
                      <span className="font-semibold text-emerald-600">{formatMoney(amountAlreadyPaid, currency)}</span>
                    </div>
                    <div className="flex items-center justify-between md:col-span-2">
                      <span className="font-medium text-slate-700">Remaining Balance</span>
                      <span className={['font-bold', balanceDue > 0 ? 'text-amber-600' : 'text-emerald-600'].join(' ')}>
                        {formatMoney(balanceDue, currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Collect Payment Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#0B4EA2]">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-800">Collect Payment (Optional)</h3>
                          {recordedSessionTotal > 0 && (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Recorded: {formatMoney(recordedSessionTotal, currency)}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Guest can settle part or all of the balance now, or pay at check-out
                        </p>
                      </div>
                    </div>

                    {balanceDue > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handlePayFullBalance}
                          disabled={submittingPayments}
                          className="h-8 rounded-lg border border-[#0B4EA2]/30 bg-blue-50 px-3 text-xs font-semibold text-[#0B4EA2] transition-colors hover:bg-blue-100 disabled:opacity-50"
                        >
                          Pay Full Balance ({formatMoney(balanceDue, currency)})
                        </button>
                        {payingNowTotal > 0 && (
                          <button
                            type="button"
                            onClick={handleClearPayments}
                            disabled={submittingPayments}
                            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {balanceDue <= 0 ? (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <div className="text-sm font-bold text-emerald-800">Fully Paid</div>
                        <div className="text-xs text-emerald-700">
                          This reservation has no outstanding balance due at check-in.
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {paymentError && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          <span>{paymentError}</span>
                        </div>
                      )}

                      <div className="space-y-3">
                        {paymentRows.map((row) => (
                          <div
                            key={row.id}
                            className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.1fr_1.2fr_auto] lg:items-end"
                          >
                            <div>
                              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Payment Method
                              </label>
                              <div className="relative">
                                <select
                                  value={row.method}
                                  disabled={submittingPayments}
                                  onChange={(e) =>
                                    updatePaymentRow(row.id, { method: e.target.value as ReservationPaymentMethod })
                                  }
                                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-800 outline-none focus:border-[#0B4EA2] disabled:bg-slate-100"
                                >
                                  <option value="Cash">Cash</option>
                                  <option value="Card">Card</option>
                                  <option value="Online">Online</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Payment Type
                              </label>
                              <div className="relative">
                                <select
                                  value={row.paymentType}
                                  disabled={submittingPayments}
                                  onChange={(e) =>
                                    updatePaymentRow(row.id, { paymentType: e.target.value as ReservationPaymentType })
                                  }
                                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-800 outline-none focus:border-[#0B4EA2] disabled:bg-slate-100"
                                >
                                  <option value="Payment">Payment</option>
                                  <option value="Deposit">Deposit</option>
                                </select>
                                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Amount ({currency})
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                disabled={submittingPayments}
                                value={row.amount}
                                onChange={(e) => updatePaymentRow(row.id, { amount: e.target.value })}
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0B4EA2] disabled:bg-slate-100"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Reference (Optional)
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Receipt #1042"
                                disabled={submittingPayments}
                                value={row.reference}
                                onChange={(e) => updatePaymentRow(row.id, { reference: e.target.value })}
                                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0B4EA2] disabled:bg-slate-100"
                              />
                            </div>

                            {paymentRows.length > 1 ? (
                              <button
                                type="button"
                                disabled={submittingPayments}
                                onClick={() => removePaymentRow(row.id)}
                                className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-rose-500 transition-colors hover:bg-rose-50 disabled:opacity-50"
                                aria-label="Remove payment row"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          disabled={submittingPayments}
                          onClick={addPaymentRow}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4EA2] hover:text-[#093d81] disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" />
                          Add Split Payment
                        </button>

                        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs">
                          <div>
                            <span className="text-slate-500">Balance Due: </span>
                            <span className="font-bold text-slate-800">{formatMoney(balanceDue, currency)}</span>
                          </div>
                          <span className="text-slate-300">|</span>
                          <div>
                            <span className="text-slate-500">Paying Now: </span>
                            <span className="font-bold text-[#0B4EA2]">{formatMoney(payingNowTotal, currency)}</span>
                          </div>
                          <span className="text-slate-300">|</span>
                          <div>
                            <span className="text-slate-500">After Payment: </span>
                            <span className={['font-bold', remainingAfterPayment > 0 ? 'text-amber-600' : 'text-emerald-600'].join(' ')}>
                              {formatMoney(remainingAfterPayment, currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : step === 3 ? (
            <div className="mx-auto w-full max-w-4xl space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-[#F2F8FF] p-6">
                <div className="mb-4 text-sm font-semibold text-slate-800">Reservation Details</div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <div className="text-[12px] text-slate-500">Guest Name</div>
                      <div className="text-sm font-semibold text-slate-800">{fullName || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Check-in Date</div>
                      <div className="text-sm font-semibold text-slate-800">{checkInDateText || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Number of Guests</div>
                      <div className="text-sm font-semibold text-slate-800">{guestsCount || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Rate plan</div>
                      <div className="text-sm font-semibold text-slate-800">{value.ratePlan || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Companions</div>
                      <div className="text-sm font-semibold text-slate-800">{companionsText}</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-[12px] text-slate-500">Room Type</div>
                      <div className="text-sm font-semibold text-slate-800">{roomType}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Check-out Date</div>
                      <div className="text-sm font-semibold text-slate-800">{checkOutDateText || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Extras</div>
                      <div className="text-sm font-semibold text-slate-800">{reservationDetails ? reservationExtrasText : extrasText}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Total Amount</div>
                      <div className="text-sm font-semibold text-slate-800">{totalAmountText}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-slate-500">Booking source</div>
                      <div className="text-sm font-semibold text-slate-800">{value.bookingSource || '—'}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50 px-6 py-10 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-200">
                  <LuKey className="h-8 w-8 text-emerald-600" />
                </div>
                <div className="mt-5 text-base font-semibold text-slate-800">Ready to Complete Check-In</div>
                <div className="mt-2 text-[13px] text-slate-600">
                  Guest will be checked in to Room
                  <div className="font-semibold text-slate-800">{roomNumber}</div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-6">
                <div className="space-y-3 text-[13px]">
                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 text-slate-400">✓</div>
                    Guest identity verified
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 text-slate-400">✓</div>
                    Total paid on folio: {formatMoney(amountAlreadyPaid, currency)}
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 text-slate-400">✓</div>
                    Room assignment: {roomNumber}
                  </div>
                  <div className={['flex items-center gap-3', balanceDue > 0 ? 'text-[#0B4EA2]' : 'text-emerald-600'].join(' ')}>
                    <div className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 text-slate-500">
                      {balanceDue > 0 ? '!' : '✓'}
                    </div>
                    Outstanding balance: {formatMoney(balanceDue, currency)}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="text-sm font-semibold text-slate-800">Check-In Instructions</div>
                <div className="mt-3 space-y-2 text-[12px] text-slate-400">
                  <div>Provide room key to guest</div>
                  <div>Explain hotel facilities and breakfast timings</div>
                  <div>Inform about check-out time: 12:00 PM</div>
                  <div>Provide WiFi password if applicable</div>
                </div>
              </div>
            </div>
          ) : step === 4 ? (
            <div className="mx-auto w-full max-w-4xl space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-500">
                    <span className="text-lg leading-none">≡</span>
                  </div>
                  <div className="text-[13px] text-slate-600">
                    The key card has been generated. Please print or download the access credentials and provide them to the guest.
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0B4EA2] p-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  <div className="text-white">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-items-center rounded-full bg-[#FFB000]">
                        <span className="text-lg font-semibold text-white">▭</span>
                      </div>
                      <div>
                        <div className="text-base font-semibold">Grand Hotel</div>
                        <div className="text-[12px] text-white/70">Digital Access Card</div>
                      </div>
                    </div>

                    <div className="my-6 h-px w-full bg-white/20" />

                    <div className="grid grid-cols-2 gap-x-10 gap-y-5 text-[12px]">
                      <div>
                        <div className="text-white/70">Guest Name</div>
                        <div className="mt-1 text-sm font-semibold text-white">{fullName || '—'}</div>
                      </div>
                      <div>
                        <div className="text-white/70">Room Type</div>
                        <div className="mt-1 text-sm font-semibold text-white">{roomType}</div>
                      </div>
                      <div>
                        <div className="text-white/70">Room Number</div>
                        <div className="mt-1 text-sm font-semibold text-white">{roomNumber}</div>
                      </div>
                      <div>
                        <div className="text-white/70">Check-out</div>
                        <div className="mt-1 text-sm font-semibold text-white">{checkOutDateText || '—'}</div>
                      </div>
                      <div>
                        <div className="text-white/70">Check-in</div>
                        <div className="mt-1 text-sm font-semibold text-white">{checkInDateText || '—'}</div>
                      </div>
                    </div>

                    <div className="my-7 h-px w-full bg-white/20" />

                    <div className="text-center text-[11px] text-white/70">Please keep this card safe during your stay</div>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className="w-full rounded-2xl bg-white/10 p-5">
                      <div className="rounded-2xl bg-white p-6">
                        <svg viewBox="0 0 120 120" className="mx-auto h-28 w-28">
                          {Array.from({ length: 11 }).map((_, y) =>
                            Array.from({ length: 11 }).map((__, x) => {
                              const on = (x * 17 + y * 31 + accessCode.length * 13) % 7 < 3
                              return on ? (
                                <circle key={`${x}-${y}`} cx={10 + x * 10} cy={10 + y * 10} r={2.2} fill="#0B4EA2" />
                              ) : null
                            }),
                          )}
                        </svg>
                      </div>
                      <div className="mt-3 text-center text-[11px] text-white/70">Scan for room access</div>
                    </div>

                    <div className="mt-5 w-full rounded-xl bg-black/25 px-5 py-3 text-center">
                      <div className="text-[11px] text-white/70">Access Code</div>
                      <div className="mt-1 text-sm font-semibold text-white">{accessCode}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-8 py-6">
          {step === 4 ? (
            <div className="flex w-full items-center justify-between gap-4">
              <button
                type="button"
                className="h-12 rounded-xl border border-[#0B4EA2] bg-white px-12 text-sm font-semibold text-[#0B4EA2]"
                onClick={handleDownloadCredentials}
              >
                Download Credentials
              </button>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  className="h-12 rounded-xl border border-slate-200 bg-white px-12 text-sm font-semibold text-slate-600"
                  onClick={onClose}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="h-12 rounded-xl bg-[#0B4EA2] px-16 text-sm font-semibold text-white"
                  onClick={handlePrintKeyCard}
                >
                  Print Key Card
                </button>
              </div>
            </div>
          ) : (
            <>
              {step === 3 && checkInBlockedReason ? (
                <div className="max-w-md rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                  {checkInBlockedReason}
                </div>
              ) : null}
              <button
                type="button"
                disabled={submittingPayments || submittingCheckIn}
                className="h-12 rounded-xl border border-[#0B4EA2] bg-white px-16 text-sm font-semibold text-[#0B4EA2] disabled:opacity-50"
                onClick={() => {
                  if (step === 1) {
                    onClose()
                    return
                  }
                  setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))
                }}
              >
                Back
              </button>

              <button
                type="button"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0B4EA2] px-14 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                disabled={
                  (step === 2 && submittingPayments) ||
                  (step === 3 && (submittingCheckIn || Boolean(checkInBlockedReason)))
                }
                onClick={async () => {
                  if (step === 1) {
                    setStep(2)
                  } else if (step === 2) {
                    await handleContinueFromPayment()
                  } else if (step === 3) {
                    if (onSubmitCheckIn) {
                      try {
                        await onSubmitCheckIn('')
                      } catch (err) {
                        console.error('Check-in submission failed:', err)
                        return
                      }
                    }
                    setStep(4)
                  }
                }}
              >
                {step === 2 && submittingPayments ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {step === 3 && submittingCheckIn ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {step === 1
                  ? 'Continue to Payment'
                  : step === 2
                    ? submittingPayments
                      ? 'Recording Payment...'
                      : payingNowTotal > 0
                        ? 'Record Payment & Continue'
                        : 'Skip Payment & Continue'
                    : submittingCheckIn
                      ? 'Completing...'
                      : 'Complete Check-In'}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>

      {/* Assignment Status Alert */}
      <SuccessAlertModal
        open={assignAlertOpen}
        onClose={() => setAssignAlertOpen(false)}
        icon={
          assignAlertVariant === 'success' ? (
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          ) : (
            <AlertCircle className="h-12 w-12 text-rose-600" />
          )
        }
        message={assignAlertMessage}
      />
    </>
  )
}
