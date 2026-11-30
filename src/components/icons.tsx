import type { JSX, SVGProps } from 'react'
import type { TransportMode } from '../lib/types'

type IconProps = SVGProps<SVGSVGElement>

/** One drawn family: 24px grid, 2.25 stroke, round joins. */
function base(props: IconProps) {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  }
}

export function WalkIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="13.5" cy="4" r="2.2" fill="currentColor" stroke="none" />
      <path d="M12.6 8.4 9.8 13l3 3.2-1.3 5.3" />
      <path d="M9.8 13 6.6 11.6" />
      <path d="m12.9 9.8 3.9 2 .6 4" />
    </svg>
  )
}

export function JeepneyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 16.2V9.8c0-1 .8-1.8 1.8-1.8h12.4l3.1 3.4c.5.5.7 1.1.7 1.8v3H2.5Z" />
      <path d="M3.5 5.6h11.2" />
      <path d="M5.6 11.4h2.6M10.2 11.4h2.6" />
      <circle cx="6.8" cy="17.6" r="1.9" fill="currentColor" />
      <circle cx="16.8" cy="17.6" r="1.9" fill="currentColor" />
    </svg>
  )
}

export function TrainIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="3" width="14" height="14.2" rx="3.4" />
      <path d="M5 10.6h14" />
      <circle cx="9.1" cy="13.9" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.9" cy="13.9" r="1.2" fill="currentColor" stroke="none" />
      <path d="m8.4 17.2-2.2 3.6M15.6 17.2l2.2 3.6" />
    </svg>
  )
}

export function BusIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.4" y="3.6" width="17.2" height="13.6" rx="2.8" />
      <path d="M3.4 10.2h17.2M12 3.6v6.6" />
      <circle cx="7.6" cy="18.8" r="1.7" fill="currentColor" />
      <circle cx="16.4" cy="18.8" r="1.7" fill="currentColor" />
    </svg>
  )
}

export function TricycleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="6.8" cy="17" r="2.5" />
      <circle cx="17.6" cy="17" r="2.5" />
      <path d="M2.6 13.8V8.4c0-.8.6-1.4 1.4-1.4h6v6.8H2.6Z" />
      <path d="m10 13.8 3.2-6h2.6l1.8 9.2" />
    </svg>
  )
}

const modeIcons: Record<TransportMode, (p: IconProps) => JSX.Element> = {
  walk: WalkIcon,
  jeepney: JeepneyIcon,
  mrt: TrainIcon,
  bus: BusIcon,
  tricycle: TricycleIcon,
}

export const modeLabels: Record<TransportMode, string> = {
  walk: 'Walk',
  jeepney: 'Jeepney',
  mrt: 'MRT-3',
  bus: 'Bus',
  tricycle: 'Tricycle',
}

export function ModeIcon({ mode, ...props }: IconProps & { mode: TransportMode }) {
  const Icon = modeIcons[mode]
  return <Icon {...props} />
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="10.5" cy="10.5" r="6.2" />
      <path d="m15.2 15.2 5 5" />
    </svg>
  )
}

export function SwapIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4v15M3.6 7.4 7 4l3.4 3.4" />
      <path d="M17 20V5M13.6 16.6 17 20l3.4-3.4" />
    </svg>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3.2 2" />
    </svg>
  )
}

export function TransferIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 8h13.4M14 4.6 17.4 8 14 11.4" />
      <path d="M20 16H6.6M10 12.6 6.6 16l3.4 3.4" />
    </svg>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 21.2s-6.6-6-6.6-11.2a6.6 6.6 0 0 1 13.2 0c0 5.2-6.6 11.2-6.6 11.2Z" />
      <circle cx="12" cy="10" r="2.3" fill="currentColor" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m4.6 12.6 4.6 4.6L19.4 7" />
    </svg>
  )
}

export function XIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function FlagIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 21V4" />
      <path d="M5 4.6c4.6-2.4 8.8 2.4 14 0v9.4c-5.2 2.4-9.4-2.4-14 0" />
    </svg>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M19 12H5.4M11 6l-6 6 6 6" />
    </svg>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 12h13.6M13 6l6 6-6 6" />
    </svg>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 20s-7.6-4.6-7.6-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.6 2.6C19.6 15.4 12 20 12 20Z" />
    </svg>
  )
}

export function QuestionIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8.8 8.8a3.3 3.3 0 1 1 4.6 3c-.9.4-1.4 1.2-1.4 2.2v.6" />
      <circle cx="12" cy="18.6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 5v9" />
      <circle cx="12" cy="18.6" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4.6 12a7.4 7.4 0 1 0 2.2-5.3" />
      <path d="M4.4 3.8v4.4h4.4" />
    </svg>
  )
}

export function ThumbIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7.4 10.6v9.2H4.2v-9.2h3.2Z" />
      <path d="M7.4 10.6 11 4.2c1.6 0 2.6 1.2 2.2 2.8l-.8 3.2h5.4c1.3 0 2.2 1.2 1.9 2.4l-1.5 5.4c-.3 1-1.1 1.8-2.2 1.8H7.4" />
    </svg>
  )
}

/**
 * The same mode glyphs as plain SVG markup, for map markers that are HTML strings
 * (keeps react-dom/server out of the bundle). Keep in step with the components above.
 */
const MODE_INNER: Record<TransportMode, string> = {
  walk: '<circle cx="13.5" cy="4" r="2.2" fill="currentColor" stroke="none"/><path d="M12.6 8.4 9.8 13l3 3.2-1.3 5.3"/><path d="M9.8 13 6.6 11.6"/><path d="m12.9 9.8 3.9 2 .6 4"/>',
  jeepney:
    '<path d="M2.5 16.2V9.8c0-1 .8-1.8 1.8-1.8h12.4l3.1 3.4c.5.5.7 1.1.7 1.8v3H2.5Z"/><path d="M3.5 5.6h11.2"/><path d="M5.6 11.4h2.6M10.2 11.4h2.6"/><circle cx="6.8" cy="17.6" r="1.9" fill="currentColor"/><circle cx="16.8" cy="17.6" r="1.9" fill="currentColor"/>',
  mrt: '<rect x="5" y="3" width="14" height="14.2" rx="3.4"/><path d="M5 10.6h14"/><circle cx="9.1" cy="13.9" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.9" cy="13.9" r="1.2" fill="currentColor" stroke="none"/><path d="m8.4 17.2-2.2 3.6M15.6 17.2l2.2 3.6"/>',
  bus: '<rect x="3.4" y="3.6" width="17.2" height="13.6" rx="2.8"/><path d="M3.4 10.2h17.2M12 3.6v6.6"/><circle cx="7.6" cy="18.8" r="1.7" fill="currentColor"/><circle cx="16.4" cy="18.8" r="1.7" fill="currentColor"/>',
  tricycle:
    '<circle cx="6.8" cy="17" r="2.5"/><circle cx="17.6" cy="17" r="2.5"/><path d="M2.6 13.8V8.4c0-.8.6-1.4 1.4-1.4h6v6.8H2.6Z"/><path d="m10 13.8 3.2-6h2.6l1.8 9.2"/>',
}

export function modeIconMarkup(mode: TransportMode, size = 20, color = 'currentColor'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" style="color:${color}" aria-hidden="true">${MODE_INNER[mode]}</svg>`
}
