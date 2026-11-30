import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import { useLang } from '../lib/i18n'
import { filterJourneys, summarizeAll } from '../lib/selectors'
import { CORRIDOR } from '../lib/seed'
import type { TransportMode } from '../lib/types'
import { JourneyCard } from '../components/JourneyCard'
import { CorridorMap, type MapRoute } from '../components/CorridorMap'
import { CarIcon, FlagIcon, SearchIcon, SunIcon } from '../components/icons'

/** Peak-hour penalties per route — creates a visible re-order (carousel drops behind jeepney). */
const PEAK_PENALTY: Record<string, number> = {
  'j-mrt-rapid': 8,
  'j-carousel': 28,
  'j-jeep-budget': 18,
}

function mainMode(segments: { mode: TransportMode }[]): TransportMode {
  return segments.find((s) => s.mode !== 'walk')?.mode ?? 'walk'
}

export function ResultsPage() {
  const { data, lastUpdate } = useStore()
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const [peak, setPeak] = useState(false)

  const from = params.get('from') || CORRIDOR.origin
  const to = params.get('to') || CORRIDOR.destination
  const focus = params.get('j')

  const matches = useMemo(() => {
    const list = filterJourneys(summarizeAll(data.journeys, data.segments), from, to).map((s) => {
      const penalty = PEAK_PENALTY[s.journey.id] ?? 0
      return { summary: s, penalty, duration: s.durationMin + penalty }
    })
    return list.sort((a, b) =>
      peak
        ? a.duration - b.duration
        : a.summary.durationMin - b.summary.durationMin,
    )
  }, [data, from, to, peak])

  const routes: MapRoute[] = matches.map((m) => ({
    id: m.summary.journey.id,
    name: m.summary.journey.name,
    mode: mainMode(m.summary.segments),
  }))

  const selectedId =
    focus && routes.some((r) => r.id === focus)
      ? focus
      : (routes[0]?.id ?? '')

  const selectRoute = (id: string) => {
    const next = new URLSearchParams(params)
    next.set('j', id)
    setParams(next, { replace: true })
  }

  return (
    <div className="animate-rise mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      {/* Header: route + rush-hour toggle + edit */}
      <div className="card mb-6 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <SearchIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold text-gray-900">
                {from} <span className="text-brand-600">→</span> {to}
              </p>
              <p className="text-sm font-semibold text-gray-600">
                {t(peak ? 'results.routes' : 'results.routes', { n: matches.length })} ·{' '}
                {peak ? t('results.rush') : t('results.now')} · {t('results.sample')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sliding Now / Rush hour toggle */}
            <div
              className="relative flex rounded-xl bg-gray-100 p-1"
              role="group"
              aria-label="Time of day"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-300 ease-out ${
                  peak ? 'translate-x-full bg-orange-600' : 'bg-brand-600'
                }`}
              />
              <button
                onClick={() => setPeak(false)}
                aria-pressed={!peak}
                className={`relative z-10 flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-extrabold transition-colors sm:px-3 sm:text-sm ${
                  !peak ? 'text-white' : 'text-gray-600'
                }`}
              >
                <SunIcon className="hidden h-4 w-4 sm:block" />
                {t('results.nowBtn')}
              </button>
              <button
                onClick={() => setPeak(true)}
                aria-pressed={peak}
                className={`relative z-10 flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-extrabold transition-colors sm:px-3 sm:text-sm ${
                  peak ? 'text-white' : 'text-orange-600'
                }`}
              >
                <CarIcon className="hidden h-4 w-4 sm:block" />
                {t('results.rushBtn')}
              </button>
            </div>
            <Link
              to="/"
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-extrabold text-gray-900 hover:bg-gray-200"
            >
              {t('results.edit')}
            </Link>
          </div>
        </div>
      </div>

      {matches.length > 0 ? (
        <>
          {/* Stylized corridor map */}
          <div className="mb-6">
            <CorridorMap routes={routes} selectedId={selectedId} onSelect={selectRoute} />
          </div>

          <div className="space-y-6">
            {matches.map((m) => {
              const id = m.summary.journey.id
              const isFocus = focus === id
              const justUpdated = lastUpdate?.journeyId === id
              return (
                <JourneyCard
                  key={id}
                  summary={m.summary}
                  highlighted={isFocus}
                  durationOverride={peak ? m.duration : undefined}
                  trafficPenalty={peak ? m.penalty : 0}
                  fareCountFrom={justUpdated ? lastUpdate?.prevFare : undefined}
                  flash={Boolean(isFocus && (justUpdated || m.summary.hasCorrection))}
                />
              )
            })}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/contribute"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-gray-900 ring-2 ring-gray-200 hover:bg-mint-50"
            >
              <FlagIcon className="h-4 w-4 text-brand-600" />
              {t('results.report')}
            </Link>
          </div>
        </>
      ) : (
        <div className="card px-6 py-12 text-center">
          <h2 className="text-xl font-extrabold text-gray-900">{t('results.empty.title')}</h2>
          <p className="mx-auto mt-2 max-w-sm text-base font-medium text-gray-600">
            {t('results.empty.body')} {CORRIDOR.label}.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setParams({ from: CORRIDOR.origin, to: CORRIDOR.destination })}
              className="rounded-xl bg-brand-600 px-6 py-3 text-base font-extrabold text-white hover:bg-brand-700"
            >
              {t('results.empty.try', { x: CORRIDOR.label })}
            </button>
            <Link
              to="/contribute"
              className="rounded-xl bg-gray-100 px-6 py-3 text-base font-extrabold text-gray-900 hover:bg-gray-200"
            >
              {t('results.empty.add')}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
