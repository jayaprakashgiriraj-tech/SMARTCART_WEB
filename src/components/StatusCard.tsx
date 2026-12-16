import type { ReactNode } from 'react'

interface StatusCardProps {
  title: string
  value: string
  subtitle?: string
  icon: ReactNode
}

export function StatusCard({ title, value, subtitle, icon }: StatusCardProps) {
  return (
    <div className="rounded-2xl border border-[#ECEFF8] bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#7A8398]">
            {title}
          </p>
          <p className="mt-1.5 text-xl font-semibold text-[#1E2135]">{value}</p>
          {subtitle ? (
            <p className="mt-1 text-xs text-[#7A8398]">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5050F0]/10 text-[#5050F0]">
          {icon}
        </div>
      </div>
    </div>
  )
}
