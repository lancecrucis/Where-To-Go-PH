import type { SVGProps } from 'react'
import type { TransportMode } from '../lib/types'

type IconProps = SVGProps<SVGSVGElement>

function base(props: IconProps) {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...props,
  }
}

export function WalkIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="13.2" cy="4.2" r="2.1" fill="currentColor" stroke="none" />
      <path d="M12.8 8.2 10.2 12.8l2.7 2.9-1.1 5" />
      <path d="M10.2 12.8 7.2 11.4" />
      <path d="M12.9 9.6 16.6 11.4l.7 3.9" />
    </svg>
  )
}

export function JeepneyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M3 16v-4.3c0-.9.7-1.6 1.6-1.6h7.4l2.9-3H19c.9 0 1.6.7 1.6 1.6V16H3Z" />
      <path d="M12 10.1V6.4" />
      <path d="M5.4 12.6h2.4M9.6 12.6h2.2" />
      <circle cx="7.2" cy="17.6" r="1.7" />
      <circle cx="17.2" cy="17.6" r="1.7" />
    </svg>
  )
}

export function TrainIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="3.5" width="14" height="14" rx="3.2" />
      <path d="M5 11.2h14" />
      <circle cx="9.2" cy="14.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="14.4" r="1.1" fill="currentColor" stroke="none" />
      <path d="m8.6 17.5-2 3M15.4 17.5l2 3" />
      <path d="M4 20.8h16" />
    </svg>
  )
}

export function BusIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3.5" y="3.8" width="17" height="13.4" rx="2.6" />
      <path d="M3.5 10.4h17" />
      <path d="M9.4 6.6v3.8M14.6 6.6v3.8" />
      <circle cx="7.4" cy="18.6" r="1.6" />
      <circle cx="16.6" cy="18.6" r="1.6" />
    </svg>
  )
}

export function TricycleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="7.4" cy="16.8" r="2.4" />
      <circle cx="17" cy="16.8" r="2.4" />
      <path d="M7.4 16.8 10.6 9.6h3.2" />
      <path d="m13.4 9.6 3.6 7.2" />
      <path d="M12.2 7.2h3.2" />
      <rect x="3.2" y="11.2" width="6.4" height="5.6" rx="1.2" />
    </svg>
  )
}

const modeIcons: Record<TransportMode, (p: IconProps) => React.JSX.Element> = {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}

export function SwapIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4v16m0 0-3.2-3.2M7 20l3.2-3.2" />
      <path d="M17 20V4m0 0-3.2 3.2M17 4l3.2 3.2" />
    </svg>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.6V12l3 1.8" />
    </svg>
  )
}

export function PesoIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 19V5h5.2a3.6 3.6 0 0 1 0 7.2H8" />
      <path d="M8 9.6h5" />
      <path d="M8 13h5" />
    </svg>
  )
}

export function TransferIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 8h13m0 0-3.2-3.2M17 8l-3.2 3.2" />
      <path d="M20 16H7m0 0 3.2-3.2M7 16l3.2 3.2" />
    </svg>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 21s6.5-5.6 6.5-10.4A6.5 6.5 0 0 0 5.5 10.6C5.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.4" r="2.3" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 12.8 4.6 4.6L19 7.4" />
    </svg>
  )
}

export function XIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
    </svg>
  )
}

export function FlagIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 21V4.5" />
      <path d="M5 5.2h11.5l-2.2 3.6 2.2 3.6H5" />
    </svg>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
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

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3.2 5 6v5.4c0 4.3 2.9 7.6 7 9.4 4.1-1.8 7-5.1 7-9.4V6l-7-2.8Z" />
      <path d="m9 12 2.2 2.2L15.4 10" />
    </svg>
  )
}

export function RouteIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="6" cy="18" r="2.4" />
      <circle cx="18" cy="6" r="2.4" />
      <path d="M8.4 18H12a4 4 0 0 0 0-8h-.4a4 4 0 0 1 0-8H15.6" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
    </svg>
  )
}

export function CarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 16v-3.2l1.9-4.6a1.6 1.6 0 0 1 1.5-1h9.2a1.6 1.6 0 0 1 1.5 1L20 12.8V16" />
      <path d="M4 12.8h16" />
      <path d="M12 7.2v5.6" />
      <circle cx="8" cy="16.6" r="1.7" />
      <circle cx="16" cy="16.6" r="1.7" />
    </svg>
  )
}
