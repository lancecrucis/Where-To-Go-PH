import type { SegmentStatus } from '../lib/types'
import { useLang } from '../lib/i18n'

const styles: Record<SegmentStatus, { key: string; className: string; dot: string }> = {
  confirmed: {
    key: 'status.confirmed',
    className: 'bg-brand-50 text-brand-700 ring-brand-200',
    dot: 'bg-brand-500',
  },
  unverified: {
    key: 'status.unverified',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
  },
  outdated: {
    key: 'status.outdated',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
}

interface StatusBadgeProps {
  status: SegmentStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { t } = useLang()
  const s = styles[status]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${s.className} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {t(s.key)}
    </span>
  )
}