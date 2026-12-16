import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  maxWidthClass?: string
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = 'max-w-lg',
}: DialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smartcart-dialog-title"
    >
      <div
        className="fixed inset-0 bg-[#15203B]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative z-10 w-full ${maxWidthClass} rounded-[20px] border border-[#ECEFF8] bg-white shadow-xl animate-slide-up`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#ECEFF8] px-6 py-4">
          <div>
            <h2
              id="smartcart-dialog-title"
              className="text-base font-bold text-[#1E2135]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-[#7A8398]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-xl p-1.5 text-[#7A8398] transition-colors hover:bg-[#EEF0FF] hover:text-[#1E2135] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 text-sm text-[#1E2135]">{children}</div>

        {footer ? (
          <div className="flex items-center justify-end gap-2.5 border-t border-[#ECEFF8] bg-[#FAFBFF] px-6 py-3.5 rounded-b-[20px]">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
