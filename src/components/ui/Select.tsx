import type { SelectHTMLAttributes } from 'react'

interface SelectOption {
  label: string
  value: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  error?: string
}

export function Select({
  label,
  options,
  error,
  id,
  className = '',
  ...props
}: SelectProps) {
  const selectId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold tracking-wide text-[#1E2135]"
        >
          {label}
        </label>
      ) : null}

      <select
        id={selectId}
        className={`h-11 w-full rounded-2xl border bg-white px-3.5 text-sm font-medium text-[#1E2135] transition-colors duration-150 focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
            : 'border-[#D0D7FF] focus:border-[#5050F0] focus:ring-[#5050F0]/15'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}
    </div>
  )
}
