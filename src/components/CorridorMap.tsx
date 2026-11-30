import type { TransportMode } from '../lib/types'
import { useLang } from '../lib/i18n'
import { ModeIcon } from './icons'

export interface MapRoute {
  id: string
  name: string
  mode: TransportMode
}

/** Stylized EDSA corridor geometry — intentionally not to scale. */
export const ROUTE_PATHS: Record<string, { d: string; dash?: string }> = {
  'j-mrt-rapid': { d: 'M140 48 L500 240' },
  'j-carousel': { d: 'M156 36 L516 228', dash: '16 10' },
  'j-jeep-budget': {
    d: 'M140 48 C215 74 258 126 320 148 C396 172 444 206 500 240',
    dash: '1 11',
  },
}

const NODES = [
  { x: 140, y: 48, label: 'Cubao', lx: 16, ly: 5 },
  { x: 320, y: 148, label: 'Ortigas', lx: 16, ly: 5 },
  { x: 500, y: 240, label: 'Ayala', lx: -74, ly: 30 },
]

interface CorridorMapProps {
  routes: MapRoute[]
  selectedId: string
  onSelect: (id: string) => void
}

export function CorridorMap({ routes, selectedId, onSelect }: CorridorMapProps) {
  const { t } = useLang()
  const selected = routes.find((r) => r.id === selectedId) ?? routes[0]
  if (!selected) return null
  const others = routes.filter((r) => r.id !== selected.id)
  const selectedPath = ROUTE_PATHS[selected.id]

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-black/5 bg-mint-50 px-5 py-3">
        <p className="text-sm font-extrabold uppercase tracking-wide text-gray-900">
          {t('map.title')}
        </p>
        <p className="text-xs font-semibold text-gray-500">{t('map.caption')}</p>
      </div>

      <svg
        viewBox="0 0 640 280"
        className="block w-full"
        role="img"
        aria-label="Stylized map of the EDSA corridor from Cubao to Ayala"
      >
        <rect x="0" y="0" width="640" height="280" fill="#f4fcf8" />

        {/* Unselected routes */}
        {others.map((r) => {
          const p = ROUTE_PATHS[r.id]
          if (!p) return null
          return (
            <g key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer">
              <path
                d={p.d}
                fill="none"
                stroke="#d1d5db"
                strokeWidth={5}
                strokeDasharray={p.dash}
                strokeLinecap="round"
              />
              <path d={p.d} fill="none" stroke="transparent" strokeWidth={22} />
            </g>
          )
        })}

        {/* Selected route on top */}
        <path
          id={`route-${selected.id}`}
          d={selectedPath.d}
          fill="none"
          stroke="#116b48"
          strokeWidth={7}
          strokeDasharray={selectedPath.dash}
          strokeLinecap="round"
        />

        {/* EDSA label along the spine */}
        <text
          x="352"
          y="106"
          fill="#9ca3af"
          fontSize="15"
          fontWeight="800"
          letterSpacing="3"
          transform="rotate(28 352 106)"
        >
          EDSA
        </text>

        {/* Nodes */}
        {NODES.map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r={9} fill="#fff" stroke="#116b48" strokeWidth={4} />
            <text
              x={n.x + n.lx}
              y={n.y + n.ly}
              fill="#0a0a0a"
              fontSize="15"
              fontWeight="800"
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Vehicle gliding along the selected route */}
        <g key={selected.id}>
          <animateMotion dur="5s" repeatCount="indefinite">
            <mpath href={`#route-${selected.id}`} />
          </animateMotion>
          <circle r="16" fill="#fff" stroke="#116b48" strokeWidth={3.5} />
          <ModeIcon
            mode={selected.mode}
            x={-9}
            y={-9}
            width={18}
            height={18}
            style={{ color: '#116b48' }}
          />
        </g>
      </svg>

      {/* Legend doubles as route selector */}
      <div className="flex flex-wrap gap-2 border-t border-black/5 px-4 py-3">
        {routes.map((r) => {
          const active = r.id === selected.id
          return (
            <button
              key={r.id}
              onClick={() => onSelect(r.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                active
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <ModeIcon mode={r.mode} className="h-4 w-4" />
              {r.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
