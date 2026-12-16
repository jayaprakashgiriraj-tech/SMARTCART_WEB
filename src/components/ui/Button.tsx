import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#5050F0] text-white hover:bg-[#4F46E5] active:scale-[0.99] shadow-xs disabled:bg-[#5050F0]/50',
  secondary:
    'border border-[#E2E6F5] bg-white text-[#5050F0] hover:border-[#D0D7FF] hover:bg-[#FAFBFF] active:scale-[0.99] disabled:opacity-50',
  teal: 'bg-[#14B8A6] text-white hover:bg-[#0D9488] active:scale-[0.99] shadow-xs disabled:opacity-50',
  ghost:
    'bg-transparent text-[#7A8398] hover:bg-[#EEF0FF] hover:text-[#1E2135] disabled:opacity-50',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.99] disabled:opacity-50',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'h-11 px-4 text-sm rounded-2xl gap-2',
  lg: 'h-12 px-5 text-[15px] rounded-2xl gap-2',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5050F0] cursor-pointer disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading ? rightIcon : null}
    </button>
  )
}
