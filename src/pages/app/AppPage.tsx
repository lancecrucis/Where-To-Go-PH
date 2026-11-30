import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../../lib/store'
import { RUSH_PENALTY, type MapFocus } from '../../lib/agent'
import { computeJourneySummary, formatDuration, formatFare } from '../../lib/selectors'
import { CorridorMap } from '../../components/CorridorMap'
import { TrustPlate } from '../../components/TrustPlate'
import { Wordmark } from '../../components/Wordmark'
import { FlagIcon, ResetIcon } from '../../components/icons'
import { AgentPanel } from './AgentPanel'
import { useConversation } from './useConversation'

const FOCUS_KEY = 'wheretogo.focus.v1'

type SheetSize = 'peek' | 'half' | 'full'
const SHEET_ORDER: SheetSize[] = ['half', 'full', 'peek']
const SHEET_LABEL: Record<SheetSize, string> = { peek: 'Map', half: 'Split', full: 'Chat' }
/** Phone map height per conversation position (the conversation fills the rest). */
const MAP_HEIGHT: Record<SheetSize, string> = { peek: 'h-[64dvh]', half: 'h-[38dvh]', full: 'h-0' }

/** The painted route board in the map's corner: what the map is showing right now. */
function RouteBoard({ focus }: { focus: MapFocus }) {
  const { data } = useStore()
  const j = data.journeys.find((x) => x.id === focus.selectedId)
  const s = j && computeJourneySummary(j, data.segments)
  if (!s) {
    return (
      <div className="rounded-[18px] border-2 border-ink bg-green-600 px-4 py-3 text-white">
        <p className="font-sign text-[20px] leading-none sign-shade-ink">Cubao — Ayala</p>
        <p className="mt-1.5 text-[13px] font-bold">Three rides along EDSA. Ask Kabayo, or tap a line.</p>
      </div>
    )
  }
  const mins = s.durationMin + (focus.rush ? (RUSH_PENALTY[s.journey.id] ?? 0) : 0)
  return (
    <div className="rounded-[18px] border-2 border-ink bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="font-sign text-[18px] leading-tight">{s.journey.name}</p>
        <TrustPlate status={s.status} />
      </div>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 text-[14px] font-bold">
        <span className="font-sign text-[24px] leading-none text-green-700">{formatDuration(mins)}</span>
        <span className="tabular">{formatFare(s.fare)}</span>
        <span className="text-mist-700">
          {s.transfers === 0 ? 'No transfers' : `${s.transfers} transfer${s.transfers > 1 ? 's' : ''}`}
          {focus.rush ? ' · rush hour' : ''}
        </span>
      </p>
    </div>
  )
}

function Legend() {
  const item = 'flex items-center gap-2 text-[12px] font-extrabold'
  const line = (stroke: string, casing = true) => (
    <svg width="30" height="12" aria-hidden="true">
      {casing && <line x1="4" y1="6" x2="26" y2="6" stroke="#0a2416" strokeWidth="10" strokeLinecap="round" />}
      <line x1="4" y1="6" x2="26" y2="6" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border-2 border-ink bg-white px-3 py-2" aria-label="Map legend">
      <span className={item}>
        <svg width="30" height="12" aria-hidden="true">
          <line x1="4" y1="6" x2="26" y2="6" stroke="#0a2416" strokeWidth="8" strokeLinecap="round" />
          <line x1="4" y1="6" x2="26" y2="6" stroke="#fff" strokeWidth="2" strokeDasharray="2 5" />
        </svg>
        MRT-3
      </span>
      <span className={item}>{line('#1f9e57')}Carousel bus</span>
      <span className={item}>{line('#8ed8a9')}Jeepney</span>
      <span className={item}>
        <svg width="30" height="12" aria-hidden="true">
          <line x1="4" y1="6" x2="26" y2="6" stroke="#0a2416" strokeWidth="4" strokeDasharray="0.1 7" strokeLinecap="round" />
        </svg>
        Walk
      </span>
      <span className={item}>
        <svg width="30" height="12" aria-hidden="true">
          <line x1="4" y1="6" x2="26" y2="6" stroke="#0e7a42" strokeWidth="4" strokeDasharray="5 4" strokeLinecap="round" />
        </svg>
        Proposed
      </span>
    </div>
  )
}

export function AppPage() {
  const { data, pendingCount } = useStore()
  const [focus, setFocus] = useState<MapFocus>(() => {
    try {
      const saved = sessionStorage.getItem(FOCUS_KEY)
      if (saved) return JSON.parse(saved) as MapFocus
    } catch {
      // fall through to the whole corridor
    }
    return { journeyIds: data.journeys.map((j) => j.id) }
  })
  useEffect(() => sessionStorage.setItem(FOCUS_KEY, JSON.stringify(focus)), [focus])
  const convo = useConversation(setFocus)
  const [sheet, setSheet] = useState<SheetSize>('half')
  const [params, setParams] = useSearchParams()
  const started = useRef(false)

  // Arriving from the landing page or an old link: ask the question it carried, once.
  useEffect(() => {
    if (started.current) return
    started.current = true
    const ask = params.get('ask')
    const from = params.get('from')
    const to = params.get('to')
    const q = ask ?? (from && to ? `How do I get from ${from} to ${to}?` : null)
    if (q) {
      setParams({}, { replace: true })
      window.setTimeout(() => convo.ask(q), 250)
    }
  }, [params, setParams, convo])

  const onSelectJourney = useCallback(
    (id: string) => {
      const name = data.journeys.find((j) => j.id === id)?.name
      if (name) convo.ask(`Walk me through ${name}`)
    },
    [data.journeys, convo],
  )

  const nextSheet = () => setSheet((s) => SHEET_ORDER[(SHEET_ORDER.indexOf(s) + 1) % SHEET_ORDER.length])

  const handle = (
    <button
      type="button"
      onClick={nextSheet}
      aria-label={`Conversation size: ${SHEET_LABEL[sheet]}. Tap to change.`}
      className="flex w-full items-center justify-center gap-3 border-b-2 border-ink bg-mist-50 py-2 lg:hidden"
    >
      <span aria-hidden="true" className="h-1.5 w-12 rounded-full bg-mist-400" />
      <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-mist-700">{SHEET_LABEL[sheet]}</span>
    </button>
  )

  return (
    <div className="flex h-dvh flex-col bg-mist-100">
      <header className="on-ink relative z-20 bg-ink text-white">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link to="/" aria-label="Where To Go PH home" className="rounded-lg">
            <Wordmark tone="light" />
          </Link>
          <nav className="flex items-center gap-2" aria-label="App">
            <button
              type="button"
              onClick={() => convo.ask('Show fixes waiting for review')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-green-300 px-3.5 text-[13px] font-extrabold text-ink hover:bg-green-200"
            >
              <FlagIcon className="h-4 w-4" />
              {pendingCount === 0 ? 'No fixes waiting' : `${pendingCount} fix${pendingCount > 1 ? 'es' : ''} waiting`}
            </button>
            <button
              type="button"
              onClick={convo.reset}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-mist-600 px-3 text-[13px] font-extrabold text-white hover:border-white"
            >
              <ResetIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Reset demo</span>
              <span className="sm:hidden">Reset</span>
            </button>
          </nav>
        </div>
        <div aria-hidden="true" className="flex flex-col">
          <span className="h-[5px] bg-green-500" />
          <span className="h-[5px] bg-white" />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <AgentPanel
          convo={convo}
          focus={focus}
          handle={handle}
          className="order-2 min-h-0 flex-1 lg:order-1 lg:w-[480px] lg:flex-none lg:border-r-2 lg:border-ink xl:w-[520px]"
        />

        <section
          aria-label="Corridor map"
          className={`relative order-1 shrink-0 overflow-hidden transition-[height] duration-300 lg:order-2 lg:h-auto lg:flex-1 ${MAP_HEIGHT[sheet]}`}
        >
          <CorridorMap focus={focus} onSelectJourney={onSelectJourney} onPin={convo.fromPin} />
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex justify-start pr-14 lg:inset-x-5 lg:top-5">
            <div className="pointer-events-auto w-full max-w-[22rem]">
              <RouteBoard focus={focus} />
            </div>
          </div>
          <div className="pointer-events-none absolute bottom-6 left-5 z-[500] hidden lg:block">
            <div className="pointer-events-auto">
              <Legend />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
