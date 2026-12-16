import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

export type ToastTone = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: string
  title: string
  message?: string
  tone: ToastTone
}

const TONE_STYLES: Record<ToastTone, { border: string; icon: typeof Info; iconColor: string }> = {
  success: { border: 'border-emerald-200', icon: CheckCircle2, iconColor: 'text-emerald-600' },
  error: { border: 'border-rose-200', icon: XCircle, iconColor: 'text-rose-600' },
  warning: { border: 'border-amber-200', icon: AlertTriangle, iconColor: 'text-amber-600' },
  info: { border: 'border-[#D0D7FF]', icon: Info, iconColor: 'text-[#5050F0]' },
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}) {
  if (toasts.length === 0) return null

  return (
    <div
      className="fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2.5 md:bottom-5 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone]
        const IconComponent = style.icon
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-lg animate-slide-up ${style.border}`}
          >
            <IconComponent className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#1E2135]">{toast.title}</p>
              {toast.message ? (
                <p className="mt-0.5 text-xs text-[#7A8398]">{toast.message}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#7A8398] hover:bg-[#FAFBFF] hover:text-[#1E2135] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
