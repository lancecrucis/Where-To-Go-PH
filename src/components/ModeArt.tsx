import type { TransportMode } from '../lib/types'

/**
 * Bold side-view illustrations for the dark-green mode tiles, in greens and white.
 * Built for a dark ground: no outlines, shapes separate by colour.
 */
const BODY = '#ffffff'
const TRIM = '#8db59b'
const GLASS = '#1b4a2e'
const PAINT = '#1f9e57'
const LIGHT = '#8ed8a9'
const WHITE = '#ddf3e5'

function Wheel({ cx, cy, r = 17 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#06170d" stroke={TRIM} strokeWidth="3.5" />
      <circle cx={cx} cy={cy} r={r * 0.38} fill={BODY} />
    </g>
  )
}

function Jeepney() {
  return (
    <g>
      {/* roof + route board */}
      <rect x="18" y="34" width="176" height="12" rx="6" fill={PAINT} />
      <rect x="128" y="18" width="62" height="16" rx="4" fill={LIGHT} />
      <rect x="136" y="24" width="46" height="4" rx="2" fill={GLASS} />
      {/* body */}
      <path d="M22 46h170v66H30a8 8 0 0 1-8-8Z" fill={BODY} />
      {/* hood */}
      <path d="M192 70h26c6 0 10 4 10 10v32h-36Z" fill={BODY} />
      <rect x="220" y="84" width="8" height="20" rx="2" fill={TRIM} />
      <circle cx="222" cy="78" r="4.5" fill={LIGHT} />
      {/* windows */}
      {[30, 57, 84, 111, 138, 165].map((x) => (
        <rect key={x} x={x} y="54" width="21" height="22" rx="6" fill={GLASS} />
      ))}
      {/* windshield */}
      <path d="M192 54h6l14 16h-20Z" fill={GLASS} />
      {/* stripes */}
      <rect x="22" y="84" width="206" height="7" fill={LIGHT} />
      <rect x="22" y="94" width="206" height="5" fill={PAINT} />
      {/* chrome horse on the hood */}
      <path d="M206 70v-9l4-7 2 3 4-1 3 5-4 2-2 7Z" fill={WHITE} />
      <Wheel cx={60} cy={114} />
      <Wheel cx={190} cy={114} />
    </g>
  )
}

function Train() {
  return (
    <g>
      {/* elevated guideway */}
      <rect x="0" y="120" width="240" height="11" fill={PAINT} />
      <rect x="44" y="131" width="16" height="22" fill={PAINT} />
      <rect x="170" y="131" width="16" height="22" fill={PAINT} />
      {/* pantograph */}
      <path d="M96 40l14-14h22l-14 14" fill="none" stroke={TRIM} strokeWidth="3.5" strokeLinejoin="round" />
      {/* car */}
      <path d="M20 44h168c18 0 32 14 32 32v28a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8Z" fill={BODY} />
      <rect x="30" y="54" width="150" height="26" rx="8" fill={GLASS} />
      <path d="M190 54h6c9 0 16 7 18 16v10h-24Z" fill={GLASS} />
      {[78, 128].map((x) => (
        <rect key={x} x={x} y="54" width="4" height="26" fill={BODY} />
      ))}
      <rect x="20" y="88" width="200" height="8" fill={LIGHT} />
      {[60, 108, 156].map((x) => (
        <rect key={x} x={x} y="56" width="14" height="52" rx="3" fill="none" stroke={TRIM} strokeWidth="2.5" />
      ))}
      <circle cx="208" cy="100" r="4" fill={LIGHT} />
      {[50, 74, 166, 190].map((x) => (
        <circle key={x} cx={x} cy={116} r="6" fill="#06170d" stroke={TRIM} strokeWidth="2.5" />
      ))}
    </g>
  )
}

function Bus() {
  return (
    <g>
      <path d="M16 40h192c10 0 18 8 18 18v50a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6Z" fill={WHITE} />
      <rect x="26" y="50" width="130" height="30" rx="7" fill={GLASS} />
      {[66, 108].map((x) => (
        <rect key={x} x={x} y="50" width="4" height="30" fill={WHITE} />
      ))}
      {/* door */}
      <rect x="164" y="50" width="26" height="58" rx="5" fill={GLASS} />
      <rect x="176" y="50" width="2.5" height="58" fill={WHITE} />
      {/* windshield */}
      <path d="M198 50h8c6 0 10 4 10 10v20h-18Z" fill={GLASS} />
      <rect x="16" y="88" width="148" height="10" fill={PAINT} />
      <rect x="190" y="88" width="36" height="10" fill={PAINT} />
      <rect x="30" y="30" width="76" height="10" rx="3" fill={LIGHT} />
      <circle cx="218" cy="100" r="4" fill={LIGHT} />
      <Wheel cx={56} cy={114} r={16} />
      <Wheel cx={192} cy={114} r={16} />
    </g>
  )
}

function Tricycle() {
  return (
    <g>
      {/* motorcycle behind */}
      <path d="M150 100l22-44h14" fill="none" stroke={PAINT} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M176 58l-4-10h16" fill="none" stroke={TRIM} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="190" cy="66" r="5" fill={LIGHT} />
      <Wheel cx={196} cy={112} r={17} />
      {/* sidecar cab */}
      <rect x="22" y="36" width="138" height="14" rx="7" fill={PAINT} />
      <path d="M30 50h120v52a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8Z" fill={LIGHT} />
      <rect x="42" y="58" width="44" height="26" rx="7" fill={GLASS} />
      <rect x="94" y="58" width="44" height="26" rx="7" fill={GLASS} />
      <rect x="30" y="92" width="120" height="6" fill={WHITE} />
      <Wheel cx={72} cy={114} r={16} />
    </g>
  )
}

function Walker() {
  return (
    <g>
      {/* crosswalk */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={18 + i * 36} y="124" width="24" height="16" rx="3" fill={WHITE} />
      ))}
      {/* figure mid-stride */}
      <circle cx="128" cy="26" r="13" fill={LIGHT} />
      <path d="M124 46l-12 36" stroke={LIGHT} strokeWidth="18" strokeLinecap="round" />
      <path d="M112 82l-22 34M112 82l26 16 4 20" fill="none" stroke={LIGHT} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M122 52l-24 18M124 52l24 14" fill="none" stroke={LIGHT} strokeWidth="10" strokeLinecap="round" />
      {/* backpack */}
      <rect x="98" y="44" width="18" height="28" rx="6" fill={PAINT} transform="rotate(18 107 58)" />
    </g>
  )
}

const ART: Record<TransportMode, () => React.JSX.Element> = {
  jeepney: Jeepney,
  mrt: Train,
  bus: Bus,
  tricycle: Tricycle,
  walk: Walker,
}

export function ModeArt({ mode, className = 'w-full' }: { mode: TransportMode; className?: string }) {
  const Art = ART[mode]
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  )
}
