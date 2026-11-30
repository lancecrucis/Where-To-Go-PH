import type {
  Journey,
  JourneySummary,
  Segment,
  SegmentStatus,
} from './types'
import { translate } from './i18n'

export function computeJourneySummary(
  journey: Journey,
  segmentsById: Record<string, Segment>,
): JourneySummary | null {
  const segments: Segment[] = []
  for (const id of journey.segmentIds) {
    const seg = segmentsById[id]
    if (!seg) return null
    segments.push(seg)
  }

  const fare = segments.reduce((sum, s) => sum + s.fare, 0)
  const durationMin = segments.reduce((sum, s) => sum + s.durationMin, 0)
  const transfers = segments.filter((s) => s.mode !== 'walk').length - 1

  let status: SegmentStatus = 'confirmed'
  if (segments.some((s) => s.status === 'outdated')) status = 'outdated'
  else if (segments.some((s) => s.status === 'unverified')) status = 'unverified'

  return {
    journey,
    segments,
    fare,
    durationMin,
    transfers: Math.max(0, transfers),
    status,
    hasCorrection: segments.some((s) => Boolean(s.correctedAt)),
  }
}

export function summarizeAll(
  journeys: Journey[],
  segmentsById: Record<string, Segment>,
): JourneySummary[] {
  return journeys
    .map((j) => computeJourneySummary(j, segmentsById))
    .filter((s): s is JourneySummary => s !== null)
}

function matches(text: string, aliases: string[]): boolean {
  const q = text.trim().toLowerCase()
  if (!q) return true
  if (aliases.some((a) => a.includes(q) || q.includes(a))) return true
  return text
    .toLowerCase()
    .split(/[\s,]+/)
    .filter((w) => w.length > 1)
    .some((w) => aliases.some((a) => a.includes(w) || w.includes(a)))
}

export function filterJourneys(
  summaries: JourneySummary[],
  from: string,
  to: string,
): JourneySummary[] {
  return summaries.filter(
    (s) =>
      matches(from, s.journey.originAliases) &&
      matches(to, s.journey.destinationAliases),
  )
}

export function formatFare(fare: number): string {
  if (fare <= 0) return translate('fare.free')
  return `₱${fare.toLocaleString('en-PH')}`
}

/** Bare amount for chips that already show a ₱ icon (avoids a doubled sign). */
export function formatFareBare(fare: number): string {
  if (fare <= 0) return translate('fare.free')
  return fare.toLocaleString('en-PH')
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} hr ${m} min` : `${h} hr`
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
