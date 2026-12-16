import type { InputHTMLAttributes, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: ReactNode
  rightElement?: ReactNode
}

export function Input({
  label,
  helperText,
  error,
  leftIcon,
  rightElement,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold tracking-wide text-[#1E2135]"
        >
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3.5 text-[#5050F0]">
            {leftIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          className={`h-11 w-full rounded-2xl border bg-white text-sm text-[#1E2135] placeholder:text-[#A0A7B8] transition-colors duration-150 focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-[#D0D7FF] focus:border-[#5050F0] focus:ring-[#5050F0]/15'
          } ${leftIcon ? 'pl-10' : 'pl-3.5'} ${rightElement ? 'pr-11' : 'pr-3.5'} ${className}`}
          {...props}
        />

        {rightElement ? (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        ) : null}
      </div>

      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#7A8398]">{helperText}</p>
      ) : null}
    </div>
  )
}
