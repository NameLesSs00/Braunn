import { useEffect, useMemo, useState } from 'react'
import { Modal } from '../../../shared/ui/Modal'
import { Step1Verification } from './Step1Verification'
import { Step2Payment } from './Step2Payment'
import { Step3Confirm } from './Step3Confirm'
import { LateCheckoutEvaluationStep } from './LateCheckoutEvaluationStep'
import { EarlyCheckoutEvaluationStep } from './EarlyCheckoutEvaluationStep'
import type { EvaluateEarlyCheckoutResponse, EvaluateLateCheckoutResponse, PmsReservation, PmsReservationDetails, PmsReservationFolio } from '../../../models/PmsReservation'
import { CheckCircle2 } from 'lucide-react'
import { showErrorToast, showSuccessToast } from '../../../shared/ui/toastFeedback'
import {
  checkOutReservationRoom,
  completeEarlyCheckout,
  completeLateCheckout,
  createReservationPayment,
  evaluateEarlyCheckout,
  evaluateLateCheckout,
  getPmsReservationById,
  getPmsReservationFolio,
} from '../../../shared/apis/PmsReservation'

export type CheckoutMode = 'regular' | 'early' | 'late'

type Props = {
  open: boolean
  onClose: () => void
  reservation: PmsReservation | null
  onSuccess?: () => void
  mode?: CheckoutMode
}

export type CheckoutPaymentData = {
  amount: string
  currency: string
  paymentMethod: 'Card' | 'Cash' | 'Online'
  paymentReference: string
  paymentDate: string
  paymentType: 'Deposit' | 'Payment'
  method: 'Card' | 'Cash' | 'Online'
}

function resolveReservationRoomId(details: PmsReservationDetails | null, folio: PmsReservationFolio | null) {
  if (details?.reservationRoomIds?.length) return details.reservationRoomIds[0]
  if (details?.reservationRooms?.length) return details.reservationRooms[0].reservationRoomId
  if (folio?.reservationRooms?.length) return folio.reservationRooms[0].reservationRoomId
  const chargeWithRoomId = folio?.charges?.find((charge) => charge.reservationRoomId)
  return chargeWithRoomId?.reservationRoomId || null
}

function lateCheckoutPaymentAmount(evaluation: EvaluateLateCheckoutResponse | null) {
  if (!evaluation) return 0
  return Math.max(0, evaluation.estimatedRemainingBalanceAfterPosting ?? evaluation.chargeAfterTax ?? 0)
}

function earlyCheckoutPaymentAmount(evaluation: EvaluateEarlyCheckoutResponse | null) {
  if (!evaluation) return 0
  return Math.max(0, Number(evaluation.estimatedRemainingBalanceAfterCredit) || 0)
}

function defaultPaymentReference(reservation: PmsReservation) {
  return `pay for ${reservation.guestName || 'guest'}`
}

export function CheckOutProcessPopup({ open, onClose, reservation, onSuccess, mode = 'regular' }: Props) {
  const [step, setStep] = useState(1)
  const [paymentData, setPaymentData] = useState<CheckoutPaymentData>({
    amount: '',
    currency: 'EUR',
    paymentMethod: 'Cash',
    paymentReference: '',
    paymentDate: new Date().toISOString().substring(0, 16),
    paymentType: 'Payment',
    method: 'Cash',
  })
  const [details, setDetails] = useState<PmsReservationDetails | null>(null)
  const [folio, setFolio] = useState<PmsReservationFolio | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false)
  const [isCompletingCheckout, setIsCompletingCheckout] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [lateCheckoutEvaluation, setLateCheckoutEvaluation] = useState<EvaluateLateCheckoutResponse | null>(null)
  const [earlyCheckoutEvaluation, setEarlyCheckoutEvaluation] = useState<EvaluateEarlyCheckoutResponse | null>(null)
  const [lateCheckoutError, setLateCheckoutError] = useState<string | null>(null)
  const [earlyCheckoutError, setEarlyCheckoutError] = useState<string | null>(null)

  const isLateCheckout = mode === 'late'
  const isEarlyCheckout = mode === 'early'

  const loadCheckoutData = async (reservationId: string, signal?: AbortSignal) => {
    const [detailsRes, folioRes] = await Promise.all([
      getPmsReservationById(reservationId, signal),
      getPmsReservationFolio(reservationId, signal),
    ])
    setDetails(detailsRes)
    setFolio(folioRes)
    return { details: detailsRes, folio: folioRes }
  }

  useEffect(() => {
    if (!open || !reservation) return

    const controller = new AbortController()
    setStep(1)
    setShowSuccess(false)
    setPaymentError(null)
    setLoadError(null)
    setDetails(null)
    setFolio(null)
    setLateCheckoutEvaluation(null)
    setEarlyCheckoutEvaluation(null)
    setLateCheckoutError(null)
    setEarlyCheckoutError(null)
    setLoading(true)

    void loadCheckoutData(reservation.id, controller.signal)
      .then(async ({ details, folio }) => {
        if (isLateCheckout || isEarlyCheckout) {
          const reservationRoomId = resolveReservationRoomId(details, folio)
          if (!reservationRoomId) {
            if (isLateCheckout) {
              setLateCheckoutError('No reservation room ID found for late check-out.')
            } else {
              setEarlyCheckoutError('No reservation room ID found for early check-out.')
            }
            return
          }

          const now = new Date().toISOString()
          try {
            const evaluation = isLateCheckout
              ? await evaluateLateCheckout({
                reservationRoomId,
                actualCheckoutDateTime: now,
                evaluationDateTime: now,
                forceManualApprovalOverride: true,
              }, controller.signal)
              : await evaluateEarlyCheckout({
                reservationRoomId,
                actualCheckoutDateTime: now,
                evaluationDateTime: now,
                forceManualApprovalOverride: true,
              }, controller.signal)

            const amountDue = isLateCheckout
              ? lateCheckoutPaymentAmount(evaluation as EvaluateLateCheckoutResponse)
              : earlyCheckoutPaymentAmount(evaluation as EvaluateEarlyCheckoutResponse)
            if (isLateCheckout) {
              setLateCheckoutEvaluation(evaluation as EvaluateLateCheckoutResponse)
            } else {
              setEarlyCheckoutEvaluation(evaluation as EvaluateEarlyCheckoutResponse)
            }
            setPaymentData({
              amount: String(amountDue),
              currency: evaluation.currency || folio.currency || 'EUR',
              paymentMethod: 'Cash',
              paymentReference: isLateCheckout ? defaultPaymentReference(reservation) : '',
              paymentDate: new Date().toISOString().substring(0, 16),
              paymentType: 'Payment',
              method: 'Cash',
            })
          } catch (e: unknown) {
            if (!controller.signal.aborted) {
              if (isLateCheckout) {
                setLateCheckoutError(e instanceof Error ? e.message : 'Failed to evaluate late check-out.')
              } else {
                setEarlyCheckoutError(e instanceof Error ? e.message : 'Failed to evaluate early check-out.')
              }
            }
          }
          return
        }

        setPaymentData({
          amount: String(Math.max(0, folio.remainingBalance || 0)),
          currency: folio.currency || 'EUR',
          paymentMethod: 'Cash',
          paymentReference: '',
          paymentDate: new Date().toISOString().substring(0, 16),
          paymentType: 'Payment',
          method: 'Cash',
        })
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(e instanceof Error ? e.message : 'Failed to load check-out data')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [open, reservation?.id, isLateCheckout, isEarlyCheckout])

  const remainingBalance = folio?.remainingBalance ?? reservation?.remainingAmount ?? 0
  const lateCheckoutAmountDue = lateCheckoutPaymentAmount(lateCheckoutEvaluation)
  const earlyCheckoutAmountDue = earlyCheckoutPaymentAmount(earlyCheckoutEvaluation)
  const requiredPaymentAmount = isLateCheckout ? lateCheckoutAmountDue : isEarlyCheckout ? earlyCheckoutAmountDue : remainingBalance
  const currency = lateCheckoutEvaluation?.currency || earlyCheckoutEvaluation?.currency || folio?.currency || details?.finance?.currency || reservation?.currency || 'EUR'

  const guestCount = useMemo(() => {
    if (!details) return 1
    return 1 + (details.companions?.length || 0)
  }, [details])

  const reservationRoomId = useMemo(() => {
    return resolveReservationRoomId(details, folio)
  }, [details, folio])

  const handleNext = () => {
    setStep((s) => s + 1)
  }

  const submitPaymentAndContinue = async () => {
    if (!reservation) return

    if (requiredPaymentAmount <= 0) {
      setStep(3)
      return
    }

    const amount = Number(paymentData.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      setPaymentError('Payment amount must be greater than 0.')
      return
    }

    if (amount < requiredPaymentAmount) {
      setPaymentError(isLateCheckout ? 'Payment amount must cover the late check-out amount before continuing.' : isEarlyCheckout ? 'Payment amount must cover the early check-out balance before continuing.' : 'Payment amount must cover the remaining balance before check-out.')
      return
    }

    setIsSubmittingPayment(true)
    setPaymentError(null)

    try {
      const paymentReference = paymentData.paymentReference.trim() || (isLateCheckout ? defaultPaymentReference(reservation) : '')
      await createReservationPayment(reservation.id, {
        amount,
        currency: paymentData.currency || currency,
        paymentMethod: paymentData.paymentMethod,
        paymentReference: paymentReference || null,
        paymentDate: paymentData.paymentDate ? new Date(paymentData.paymentDate).toISOString() : new Date().toISOString(),
        paymentType: paymentData.paymentType,
        method: paymentData.method,
        reference: paymentReference || null,
      })
      await loadCheckoutData(reservation.id)
      showSuccessToast('Check-out payment recorded')
      setStep(3)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to submit check-out payment.'
      setPaymentError(msg)
      showErrorToast(msg, 'Failed to submit check-out payment.')
    } finally {
      setIsSubmittingPayment(false)
    }
  }

  const completeCheckout = async () => {
    if (!reservation) return
    if (!reservationRoomId) {
      setPaymentError(isLateCheckout ? 'No reservation room ID found for late check-out.' : isEarlyCheckout ? 'No reservation room ID found for early check-out.' : 'No reservation room ID found for check-out.')
      setStep(2)
      return
    }

    setIsCompletingCheckout(true)
    try {
      if (isLateCheckout) {
        await completeLateCheckout(reservationRoomId, {
          actualCheckoutDateTime: new Date().toISOString(),
          reason: 'Late check-out completed from PMS',
          forceManualApprovalOverride: true,
        })
      } else if (isEarlyCheckout) {
        const suggestedRefundAmount = Math.max(0, earlyCheckoutEvaluation?.suggestedRefundAmount ?? 0)
        await completeEarlyCheckout(reservationRoomId, {
          actualCheckoutDate: new Date().toISOString(),
          reason: 'Early check-out completed from PMS',
          forceManualApprovalOverride: true,
          processRefund: suggestedRefundAmount > 0,
          manualPenaltyAmount: 0,
          manualRefundAmount: suggestedRefundAmount,
          externalReference: null,
          refundPaymentMethod: suggestedRefundAmount > 0 ? paymentData.paymentMethod : null,
          refundReference: suggestedRefundAmount > 0 ? paymentData.paymentReference || '' : null,
          originalPaymentId: suggestedRefundAmount > 0 ? folio?.payments?.[0]?.paymentId || null : null,
          refundExternalReference: null,
        })
      } else {
        await checkOutReservationRoom(reservationRoomId, {
          notes: '',
          checkedOutByUserId: localStorage.getItem('cashier_user_id') || localStorage.getItem('user_id') || '',
        })
      }
      await loadCheckoutData(reservation.id).catch(() => undefined)
      showSuccessToast(
        isLateCheckout ? 'Late check-out completed' : isEarlyCheckout ? 'Early check-out completed' : 'Check-out completed',
        reservation.guestName ? `Guest ${reservation.guestName} has been checked out.` : undefined,
      )
      setShowSuccess(true)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : isLateCheckout ? 'Failed to complete late check-out.' : isEarlyCheckout ? 'Failed to complete early check-out.' : 'Failed to complete check-out.'
      setPaymentError(msg)
      showErrorToast(msg, 'Failed to complete check-out')
      setStep(2)
    } finally {
      setIsCompletingCheckout(false)
    }
  }

  const handleBack = () => {
    if (step === 1) {
      onClose()
    } else {
      setStep((s) => s - 1)
    }
  }

  if (!reservation) return null

  const headerTitle = isLateCheckout ? 'Late Check-Out' : isEarlyCheckout ? 'Early Check-Out' : 'Guest Check-Out'
  const successTitle = isLateCheckout ? 'Late Check-Out Complete!' : isEarlyCheckout ? 'Early Check-Out Complete!' : 'Check-Out Complete!'
  const successBody = isLateCheckout
    ? `Guest ${reservation.guestName} has been successfully checked out.`
    : isEarlyCheckout
      ? `Guest ${reservation.guestName} has been successfully checked out early.`
    : `Guest ${reservation.guestName} has been successfully checked out.`

  return (
    <Modal open={open} onClose={onClose} lockScroll>
      <div
        className={[
          'flex h-[calc(100vh-2rem)] w-[94vw] flex-col overflow-y-auto rounded-2xl bg-white shadow-xl',
          isLateCheckout ? 'max-w-6xl' : 'max-w-4xl',
        ].join(' ')}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0B4EA2] px-8 py-5">
          <div>
            <div className="text-lg font-semibold text-white">{headerTitle}</div>
            <div className="text-sm text-white/80">Room {reservation.roomNumber || '---'} - {reservation.guestName}</div>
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

        {/* Stepper */}
        <div className="px-8 py-8">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-10">
            <StepIcon active={step === 1} completed={step > 1} label={isLateCheckout || isEarlyCheckout ? 'Evaluation' : 'Verification'} icon="user" />
            <div className={["h-[2px] flex-1 mx-4 transition-colors duration-500", step > 1 ? "bg-emerald-500" : "bg-slate-100"].join(' ')} />
            <StepIcon active={step === 2} completed={step > 2} label="Payment" icon="credit-card" />
            <div className={["h-[2px] flex-1 mx-4 transition-colors duration-500", step > 2 ? "bg-emerald-500" : "bg-slate-100"].join(' ')} />
            <StepIcon active={step === 3} completed={step > 3} label="Confirm" icon="check" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-8 pb-8">
          {loading ? (
            <div className="rounded-xl border border-slate-200 p-6 text-sm text-slate-600">Loading check-out data...</div>
          ) : loadError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{loadError}</div>
          ) : (
            <>
          {step === 1 && (
            isLateCheckout ? (
              <LateCheckoutEvaluationStep
                evaluation={lateCheckoutEvaluation}
                loading={false}
                error={lateCheckoutError}
                onNext={handleNext}
                onBack={handleBack}
              />
            ) : isEarlyCheckout ? (
              <EarlyCheckoutEvaluationStep
                evaluation={earlyCheckoutEvaluation}
                loading={false}
                error={earlyCheckoutError}
                onNext={handleNext}
                onBack={handleBack}
              />
            ) : (
              <Step1Verification
                reservation={reservation}
                details={details}
                folio={folio}
                guestCount={guestCount}
                onNext={handleNext}
                onBack={handleBack}
              />
            )
          )}
          {step === 2 && (
            <Step2Payment 
              reservation={reservation} 
              details={details}
              folio={folio}
              guestCount={guestCount}
              paymentData={paymentData}
              paymentError={paymentError}
              submitting={isSubmittingPayment}
              requiredAmount={isLateCheckout || isEarlyCheckout ? requiredPaymentAmount : undefined}
              requiredAmountLabel={isLateCheckout ? 'Late Check-out Amount Due' : isEarlyCheckout ? 'Early Check-out Balance Due' : undefined}
              lateCheckoutEvaluation={isLateCheckout ? lateCheckoutEvaluation : null}
              earlyCheckoutEvaluation={isEarlyCheckout ? earlyCheckoutEvaluation : null}
              onNext={submitPaymentAndContinue} 
              onBack={handleBack} 
              onPaymentChange={(data) => setPaymentData(prev => ({ ...prev, ...data }))}
            />
          )}
          {step === 3 && (
            <Step3Confirm 
              reservation={reservation} 
              details={details}
              folio={folio}
              guestCount={guestCount}
              paymentData={paymentData}
              completing={isCompletingCheckout}
              requiredAmount={isLateCheckout || isEarlyCheckout ? requiredPaymentAmount : undefined}
              requiredAmountLabel={isLateCheckout ? 'Late Check-out Amount Due' : isEarlyCheckout ? 'Early Check-out Balance Due' : undefined}
              completionLabel={isLateCheckout ? 'Complete Late Check-Out' : isEarlyCheckout ? 'Complete Early Check-Out' : undefined}
              lateCheckoutEvaluation={isLateCheckout ? lateCheckoutEvaluation : null}
              earlyCheckoutEvaluation={isEarlyCheckout ? earlyCheckoutEvaluation : null}
              onNext={completeCheckout} 
              onBack={handleBack} 
            />
          )}
            </>
          )}
        </div>
      </div>

      <Modal open={showSuccess} onClose={() => { setShowSuccess(false); onSuccess?.(); onClose(); }}>
        <div className="flex w-[480px] flex-col items-center rounded-[32px] bg-white p-12 text-center shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100/50">
              <CheckCircle2 className="h-10 w-10" strokeWidth={2.5} />
            </div>
          </div>
          
          <h3 className="mb-4 text-3xl font-extrabold text-slate-800 tracking-tight">{successTitle}</h3>
          <p className="mb-10 max-w-[380px] text-[15px] leading-relaxed text-slate-500 font-medium">
            {successBody}
          </p>
          
          <button
            type="button"
            className="w-full rounded-2xl bg-[#0B4EA2] py-4 text-[15px] font-bold text-white shadow-lg shadow-blue-900/20 transition-all hover:bg-[#093d81] active:scale-[0.98]"
            onClick={() => {
              setShowSuccess(false)
              onSuccess?.()
              onClose()
            }}
          >
            Done
          </button>
        </div>
      </Modal>
    </Modal>
  )
}

function StepIcon({ active, completed, label, icon }: { active: boolean; completed: boolean; label: string; icon: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className={[
          "grid h-10 w-10 place-items-center rounded-full text-lg shadow-sm transition-all duration-300",
          completed ? "bg-emerald-500 text-white" : active ? "bg-[#0B4EA2] text-white scale-110" : "bg-slate-100 text-slate-400"
        ].join(' ')}
      >
        {completed ? (
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        ) : icon === 'user' ? (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        ) : icon === 'credit-card' ? (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        ) : (
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className={["text-[12px] font-bold", active ? "text-[#0B4EA2]" : "text-slate-400"].join(' ')}>{label}</span>
    </div>
  )
}
