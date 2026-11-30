import type { SegmentStatus } from '../lib/types'
import { AlertIcon, CheckIcon, QuestionIcon } from './icons'

const PLATES: Record<SegmentStatus, { label: string; className: string; Icon: typeof CheckIcon }> = {
  confirmed: { label: 'Confirmed', className: 'bg-green-600 text-white border-ink', Icon: CheckIcon },
  unverified: { label: 'Unverified', className: 'bg-white text-ink border-ink border-dashed', Icon: QuestionIcon },
  outdated: { label: 'Outdated', className: 'bg-alert text-white border-ink', Icon: AlertIcon },
}

interface TrustPlateProps {
  status: SegmentStatus
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/** Trust as a painted plate: shape, icon and word, never colour alone. */
export function TrustPlate({ status, size = 'sm', className = '' }: TrustPlateProps) {
  const p = PLATES[status]
  const sizing =
    size === 'lg'
      ? 'gap-2 px-4 py-2 text-base'
      : size === 'md'
        ? 'gap-1.5 px-3 py-1 text-sm'
        : 'gap-1 px-2 py-[3px] text-xs'
  const icon = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border-2 font-extrabold uppercase tracking-[0.06em] ${sizing} ${p.className} ${className}`}
    >
      <p.Icon className={icon} strokeWidth={3} />
      {p.label}
    </span>
  )
}

export function trustLabel(status: SegmentStatus): string {
  return PLATES[status].label
}
