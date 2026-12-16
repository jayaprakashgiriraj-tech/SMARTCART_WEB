import type { ReactNode } from 'react'
import type { DecisionTag } from '../../types'

export type BadgeTone = 'indigo' | 'teal' | 'amber' | 'rose' | 'neutral'

interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  indigo: 'bg-[#EEF0FF] text-[#4F46E5] border-[#D0D7FF]/60',
  teal: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  amber: 'bg-[#FFFBEB] text-[#B45309] border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-[#F1F5F9] text-[#475569] border-slate-200',
}

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function DecisionBadge({ tag }: { tag: DecisionTag }) {
  const tone: BadgeTone =
    tag === 'BUY' ? 'teal' : tag === 'CONSIDER' ? 'amber' : 'neutral'
  return <Badge tone={tone}>{tag}</Badge>
}

export function MatchBadge({ percentage }: { percentage: number }) {
  return <Badge tone="indigo">{percentage}% match</Badge>
}

export function StockBadge({ available }: { available: boolean }) {
  return (
    <Badge tone={available ? 'teal' : 'rose'}>
      {available ? 'In Stock' : 'Unavailable'}
    </Badge>
  )
}
