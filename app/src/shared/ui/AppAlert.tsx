import { ReactNode } from 'react'
import { toast } from 'sonner'
import { translateAppText } from '../lib/appTranslation'
import { markManualToastFired } from './toastFeedback'

export type AlertIcon = 'success' | 'error' | 'warning' | 'info' | 'question'

export type AlertOptions = {
  icon?: AlertIcon
  title?: ReactNode
  text?: ReactNode
  html?: ReactNode
  timer?: number
  showConfirmButton?: boolean
  confirmButtonText?: string
  showCancelButton?: boolean
  cancelButtonText?: string
  toast?: boolean
  position?: string
}

export type AlertResult = {
  isConfirmed: boolean
  isDismissed: boolean
}

export type FireArgs = [AlertOptions] | [ReactNode, ReactNode?, AlertIcon?]

function normalizeArgs(args: FireArgs): AlertOptions {
  if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && !Array.isArray(args[0])) {
    return args[0] as AlertOptions
  }

  const [title, text, icon] = args
  return { title, text, icon }
}

function translateNode(node: ReactNode): ReactNode {
  return typeof node === 'string' ? translateAppText(node) : node
}

function nodeToString(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  return ''
}

export const appAlert = {
  fire: (...args: FireArgs): Promise<AlertResult> => {
    const rawOptions = normalizeArgs(args)
    const options: AlertOptions = {
      ...rawOptions,
      title: translateNode(rawOptions.title),
      text: translateNode(rawOptions.text),
      html: translateNode(rawOptions.html),
      confirmButtonText: rawOptions.confirmButtonText
        ? translateAppText(rawOptions.confirmButtonText)
        : rawOptions.confirmButtonText,
      cancelButtonText: rawOptions.cancelButtonText
        ? translateAppText(rawOptions.cancelButtonText)
        : rawOptions.cancelButtonText,
    }

    const titleStr = nodeToString(options.title)
    const textStr = nodeToString(options.text ?? options.html)
    const heading = titleStr || textStr || 'Notification'
    const description = titleStr && textStr ? textStr : undefined

    // Check if this alert requires user confirmation (e.g. Yes/No, Delete, Cancel with action button)
    const isConfirmation =
      Boolean(options.showCancelButton) ||
      (Boolean(options.confirmButtonText) &&
        !['ok', 'okay', 'close', 'dismiss'].includes(String(options.confirmButtonText).toLowerCase().trim())) ||
      options.icon === 'question'

    if (isConfirmation) {
      return new Promise<AlertResult>((resolve) => {
        const confirmLabel = options.confirmButtonText || 'Confirm'
        const cancelLabel = options.cancelButtonText || 'Cancel'

        toast(heading, {
          description,
          duration: options.timer ?? 12000,
          action: {
            label: confirmLabel,
            onClick: () => resolve({ isConfirmed: true, isDismissed: false }),
          },
          cancel: {
            label: cancelLabel,
            onClick: () => resolve({ isConfirmed: false, isDismissed: true }),
          },
          onDismiss: () => resolve({ isConfirmed: false, isDismissed: true }),
          onAutoClose: () => resolve({ isConfirmed: false, isDismissed: true }),
        })
      })
    }

    // Standard notification toasts
    const duration = options.timer ?? (options.icon === 'error' ? 5000 : 3500)

    switch (options.icon) {
      case 'success':
        markManualToastFired('success')
        toast.success(heading, { description, duration })
        break
      case 'error':
        markManualToastFired('error')
        toast.error(heading, { description, duration })
        break
      case 'warning':
        markManualToastFired('warning')
        toast.warning(heading, { description, duration })
        break
      case 'info':
      default:
        markManualToastFired('info')
        toast.info(heading, { description, duration })
        break
    }

    return Promise.resolve({ isConfirmed: true, isDismissed: false })
  },
}

export function AppAlertProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}
