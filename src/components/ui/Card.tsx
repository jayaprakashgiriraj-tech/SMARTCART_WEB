import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  children: ReactNode
}

export function Card({
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[20px] border border-[#ECEFF8] bg-white shadow-xs ${
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D0D7FF] hover:shadow-md'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#ECEFF8] px-5 py-4">
      <div>
        <h3 className="text-base font-bold text-[#1E2135]">{title}</h3>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-[#7A8398]">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function CardBody({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={`p-5 ${className}`}>{children}</div>
}

export function CardFooter({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`border-t border-[#ECEFF8] bg-[#FAFBFF]/70 px-5 py-3.5 rounded-b-[20px] ${className}`}
    >
      {children}
    </div>
  )
}
