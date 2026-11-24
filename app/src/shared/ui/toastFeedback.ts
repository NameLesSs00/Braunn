import { toast } from 'sonner'
import { translateAppText } from '../lib/appTranslation'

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
  toast.success(translateAppText(message), {
    description: description ? translateAppText(description) : undefined,
    duration: 3500,
  })
}

export function showErrorToast(error: unknown, fallback: string = 'Operation failed', description?: string) {
  toast.error(getErrorMessage(error, fallback), {
    description: description ? translateAppText(description) : undefined,
    duration: 5000,
  })
}

export function showWarningToast(message: string, description?: string) {
  toast.warning(translateAppText(message), {
    description: description ? translateAppText(description) : undefined,
    duration: 4000,
  })
}

export function showInfoToast(message: string, description?: string) {
  toast.info(translateAppText(message), {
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
  toast.promise(promise, {
    loading: translateAppText(messages.loading),
    success: translateAppText(messages.success),
    error: (error) => getErrorMessage(error, messages.error),
  })

  return await promise
}

export { toast }
