import { toast } from 'sonner'
import { translateAppText } from '../lib/appTranslation'

type ToastKind = 'success' | 'error' | 'warning' | 'info'
type AutoToastSource = 'api' | 'redux'

interface PendingAutoToast {
  timer: ReturnType<typeof setTimeout>
  source: AutoToastSource
  kind: 'success' | 'error'
}

let batchDepth = 0
let lastManualSuccessAt = 0
let lastManualErrorAt = 0
let pendingSuccessAuto: PendingAutoToast | null = null
let pendingErrorAuto: PendingAutoToast | null = null
const recentToasts = new Map<string, number>()

const DEDUPE_WINDOW_MS = 800
const MANUAL_PRIORITY_WINDOW_MS = 350

function shouldDedupe(kind: ToastKind, message: string): boolean {
  const key = `${kind}:${message}`
  const now = Date.now()
  const prev = recentToasts.get(key)
  if (prev && now - prev < DEDUPE_WINDOW_MS) {
    return true
  }
  recentToasts.set(key, now)
  if (recentToasts.size > 50) {
    for (const [k, ts] of recentToasts.entries()) {
      if (now - ts > DEDUPE_WINDOW_MS * 2) recentToasts.delete(k)
    }
  }
  return false
}

export function clearPendingAutoToast(kind?: 'success' | 'error') {
  if ((!kind || kind === 'success') && pendingSuccessAuto) {
    clearTimeout(pendingSuccessAuto.timer)
    pendingSuccessAuto = null
  }
  if ((!kind || kind === 'error') && pendingErrorAuto) {
    clearTimeout(pendingErrorAuto.timer)
    pendingErrorAuto = null
  }
}

export function markManualToastFired(kind: ToastKind) {
  const now = Date.now()
  if (kind === 'success' || kind === 'info') {
    lastManualSuccessAt = now
    clearPendingAutoToast('success')
  }
  if (kind === 'error' || kind === 'warning') {
    lastManualErrorAt = now
    clearPendingAutoToast('error')
  }
}

export async function withBatchFeedback<T>(fn: () => Promise<T>): Promise<T> {
  batchDepth += 1
  clearPendingAutoToast()
  try {
    return await fn()
  } finally {
    batchDepth = Math.max(0, batchDepth - 1)
  }
}

export function scheduleAutoSuccessToast(
  message: string,
  source: AutoToastSource,
  description?: string,
) {
  if (batchDepth > 0) return
  if (Date.now() - lastManualSuccessAt < MANUAL_PRIORITY_WINDOW_MS) return

  // Redux middleware messages are more specific than raw API path labels; never let 'api' overwrite 'redux'
  if (pendingSuccessAuto) {
    if (pendingSuccessAuto.source === 'redux' && source === 'api') return
    clearTimeout(pendingSuccessAuto.timer)
    pendingSuccessAuto = null
  }

  const delayMs = source === 'api' ? 160 : 110
  const timer = setTimeout(() => {
    pendingSuccessAuto = null
    if (batchDepth > 0) return
    if (Date.now() - lastManualSuccessAt < MANUAL_PRIORITY_WINDOW_MS) return
    const translated = translateAppText(message)
    if (shouldDedupe('success', translated)) return
    toast.success(translated, {
      description: description ? translateAppText(description) : undefined,
      duration: 3500,
    })
  }, delayMs)

  pendingSuccessAuto = { timer, source, kind: 'success' }
}

export function scheduleAutoErrorToast(
  error: unknown,
  fallback: string,
  source: AutoToastSource,
  description?: string,
) {
  if (Date.now() - lastManualErrorAt < MANUAL_PRIORITY_WINDOW_MS) return

  if (pendingErrorAuto) {
    if (pendingErrorAuto.source === 'redux' && source === 'api') return
    clearTimeout(pendingErrorAuto.timer)
    pendingErrorAuto = null
  }

  const delayMs = source === 'api' ? 160 : 110
  const timer = setTimeout(() => {
    pendingErrorAuto = null
    if (Date.now() - lastManualErrorAt < MANUAL_PRIORITY_WINDOW_MS) return
    const msg = getErrorMessage(error, fallback)
    if (shouldDedupe('error', msg)) return
    toast.error(msg, {
      description: description ? translateAppText(description) : undefined,
      duration: 5000,
    })
  }, delayMs)

  pendingErrorAuto = { timer, source, kind: 'error' }
}

export function getErrorMessage(error: unknown, fallback: string = 'Operation failed'): string {
  if (error instanceof Error && error.message) return translateAppText(error.message)
  if (typeof error === 'string' && error.trim()) return translateAppText(error.trim())
  if (error && typeof error === 'object') {
    const err = error as any
    if (typeof err.message === 'string') return translateAppText(err.message)
    if (typeof err.title === 'string') return translateAppText(err.title)
    if (typeof err.error === 'string') return translateAppText(err.error)
    if (Array.isArray(err.errors) && err.errors.length > 0) return translateAppText(err.errors.join('\n'))
  }
  return translateAppText(fallback)
}

export function showSuccessToast(message: string, description?: string) {
  markManualToastFired('success')
  const translated = translateAppText(message)
  if (shouldDedupe('success', translated)) return
  toast.success(translated, {
    description: description ? translateAppText(description) : undefined,
    duration: 3500,
  })
}

export function showErrorToast(error: unknown, fallback: string = 'Operation failed', description?: string) {
  markManualToastFired('error')
  const msg = getErrorMessage(error, fallback)
  if (shouldDedupe('error', msg)) return
  toast.error(msg, {
    description: description ? translateAppText(description) : undefined,
    duration: 5000,
  })
}

export function showWarningToast(message: string, description?: string) {
  markManualToastFired('warning')
  const translated = translateAppText(message)
  if (shouldDedupe('warning', translated)) return
  toast.warning(translated, {
    description: description ? translateAppText(description) : undefined,
    duration: 4000,
  })
}

export function showInfoToast(message: string, description?: string) {
  markManualToastFired('info')
  const translated = translateAppText(message)
  if (shouldDedupe('info', translated)) return
  toast.info(translated, {
    description: description ? translateAppText(description) : undefined,
    duration: 4000,
  })
}

export async function showPromiseToast<T>(
  promise: Promise<T>,
  messages: {
    loading: string
    success: string
    error: string
  },
) {
  markManualToastFired('success')
  markManualToastFired('error')
  toast.promise(promise, {
    loading: translateAppText(messages.loading),
    success: translateAppText(messages.success),
    error: (error) => getErrorMessage(error, messages.error),
  })

  return await promise
}

export { toast }
