import type { ReactNode } from 'react'
import { Card } from './Card'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#5050F0]">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-bold text-[#1E2135]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#7A8398]">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </Card>
  )
}
