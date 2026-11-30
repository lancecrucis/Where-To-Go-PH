import type { SegmentStatus } from '../lib/types'

const styles: Record<SegmentStatus, { label: string; className: string; dot: string }> = {
  confirmed: {
    label: 'Community confirmed',
    className: 'bg-brand-50 text-brand-700 ring-brand-200',
    dot: 'bg-brand-500',
  },
  unverified: {
    label: 'Unverified',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
  },
  outdated: {
    label: 'Outdated',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
}

interface StatusBadgeProps {
  status: SegmentStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const s = styles[status]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${s.className} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  )
}

export function statusLabel(status: SegmentStatus): string {
  return styles[status].label
}
