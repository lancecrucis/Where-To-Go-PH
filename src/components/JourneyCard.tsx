import { useEffect, useState } from 'react'
import type { JourneySummary, Segment } from '../lib/types'
import { formatDuration, formatFareBare } from '../lib/selectors'
import { StatusBadge } from './StatusBadge'
import { useLang } from '../lib/i18n'
import { ClockIcon, ModeIcon, PinIcon, PesoIcon, TransferIcon } from './icons'

/** Animates a fare from the pre-approval value to the corrected one. */
function useCountUp(target: number, from?: number): number {
  const [value, setValue] = useState(from ?? target)

  useEffect(() => {
    if (from === undefined || from === target) {
      setValue(target)
      return
    }
    const start = performance.now()
    const duration = 900
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(from + (target - from) * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [from, target])

  return value
}

function StepRow({ segment, index, isLast }: { segment: Segment; index: number; isLast: boolean }) {
  const { t } = useLang()
  const landmarkLabel =
    index === 0 ? t('step.landmark') : segment.mode === 'walk' ? t('step.via') : t('step.transfer')
  const ringClass =
    segment.status === 'outdated'
      ? 'bg-rose-50 text-rose-700 ring-rose-200'
      : segment.status === 'unverified'
        ? 'bg-amber-50 text-amber-700 ring-amber-200'
        : 'bg-brand-50 text-brand-700 ring-brand-200'

  return (
    <li className="relative flex gap-3.5 pb-6 last:pb-0">
      {!isLast && (
        <span aria-hidden="true" className="absolute left-[19px] top-5 bottom-0 w-0.5 bg-brand-100" />
      )}

      <span
        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-2 ${ringClass}`}
        aria-hidden="true"
      >
        <ModeIcon mode={segment.mode} className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
          <p className="text-[15px] font-extrabold text-gray-900">
            <span className="text-gray-400">{index + 1}.</span> {segment.title}
          </p>
          {/* Only flag problem steps — confirmed is the default */}
          {segment.status !== 'confirmed' && <StatusBadge status={segment.status} />}
        </div>

        <p className="mt-1 text-sm font-medium text-gray-700">
          {segment.from} <span className="font-bold text-brand-600">→</span> {segment.to}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-sm font-extrabold text-gray-900">
            <ClockIcon className="h-4 w-4" />
            {formatDuration(segment.durationMin)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-sm font-extrabold text-gray-900">
            <PesoIcon className="h-4 w-4" />
            {formatFareBare(segment.fare)}
          </span>
          {segment.landmark && (
            <span className="inline-flex max-w-full items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-800 ring-1 ring-brand-200">
              <PinIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {landmarkLabel}: {segment.landmark}
              </span>
            </span>
          )}
          {segment.correctedAt && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1 text-sm font-bold text-white">
              <TransferIcon className="h-4 w-4" />
              {t('card.fixed')}
            </span>
          )}
        </div>

        {segment.status !== 'confirmed' && segment.note && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
            {segment.note}
          </p>
        )}
      </div>
    </li>
  )
}

interface JourneyCardProps {
  summary: JourneySummary
  highlighted?: boolean
  /** Rush-hour adjusted duration (overrides summary.durationMin). */
  durationOverride?: number
  /** Extra minutes added by rush-hour traffic. */
  trafficPenalty?: number
  /** When set, the fare counts up from this value (post-approval delta). */
  fareCountFrom?: number
  /** Pulses the card after a moderator approval. */
  flash?: boolean
}

export function JourneyCard({
  summary,
  highlighted = false,
  durationOverride,
  trafficPenalty = 0,
  fareCountFrom,
  flash = false,
}: JourneyCardProps) {
  const { t } = useLang()
  const { journey, segments, fare, durationMin, transfers, status, hasCorrection } = summary
  const displayDuration = durationOverride ?? durationMin
  const displayFare = useCountUp(fare, fareCountFrom)

  return (
    <article
      className={`card overflow-hidden transition-opacity ${
        highlighted ? 'ring-4 ring-white' : ''
      } ${flash ? 'flash-update' : ''} ${status === 'outdated' ? 'opacity-55' : ''}`}
    >
      <div className="border-b border-black/5 bg-mint-50 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-extrabold text-gray-900">{journey.name}</h3>
            {highlighted && (
              <span className="rounded-full bg-gray-900 px-2.5 py-1 text-xs font-extrabold uppercase text-white">
                {t('card.pick')}
              </span>
            )}
            {hasCorrection && (
              <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-extrabold uppercase text-white">
                {t('card.updated')}
              </span>
            )}
          </div>
          <StatusBadge status={status} />
        </div>

        <dl className="mt-3 flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 ring-1 ring-gray-200">
            <ClockIcon className="h-4 w-4 text-brand-600" />
            <dt className="sr-only">{t('card.duration')}</dt>
            <dd className="text-sm font-extrabold text-gray-900">
              {formatDuration(displayDuration)}
            </dd>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 ring-1 ring-gray-200">
            <PesoIcon className="h-4 w-4 text-brand-600" />
            <dt className="sr-only">{t('card.fare')}</dt>
            <dd className="text-sm font-extrabold text-gray-900">
              {formatFareBare(displayFare)}
            </dd>
          </div>
          <div
            className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 ring-1 ring-gray-200"
            title="Times you switch vehicles along the way — 0 means one ride all the way"
          >
            <TransferIcon className="h-4 w-4 text-brand-600" />
            <dt className="sr-only">{t('card.transfers')}</dt>
            <dd className="whitespace-nowrap text-sm font-extrabold text-gray-900">
              {transfers === 1 ? t('card.transfer1') : t('card.transferN', { n: transfers })}
            </dd>
          </div>
          {trafficPenalty > 0 && (
            <div className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-orange-100 px-3 py-1.5 ring-1 ring-orange-200">
              <dt className="sr-only">{t('card.traffic', { n: trafficPenalty })}</dt>
              <dd className="text-sm font-extrabold text-orange-700">
                {t('card.traffic', { n: trafficPenalty })}
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <ol>
          {segments.map((seg, i) => (
            <StepRow key={seg.id} segment={seg} index={i} isLast={i === segments.length - 1} />
          ))}
        </ol>
      </div>
    </article>
  )
}
