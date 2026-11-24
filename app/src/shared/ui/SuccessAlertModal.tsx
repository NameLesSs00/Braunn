import { ReactNode, useEffect } from 'react'
import { toast } from 'sonner'
import { translateAppText } from '../lib/appTranslation'

type Props = {
  open: boolean
  onClose: () => void
  icon?: ReactNode
  message: string
}

export function SuccessAlertModal({ open, onClose, icon, message }: Props) {
  useEffect(() => {
    if (!open || !message) return

    const translated = translateAppText(message)
    const isError =
      (icon && typeof icon === 'object' && 'props' in icon && String((icon as any).props?.className || '').includes('rose')) ||
      /fail|error|invalid/i.test(message)

    if (isError) {
      toast.error(translated, { duration: 5000 })
    } else {
      toast.success(translated, { duration: 3500 })
    }
    onClose()
  }, [open, message, icon, onClose])

  return null
}
