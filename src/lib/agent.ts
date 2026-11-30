/**
 * Kabayo's conversation engine. Replies are composed on-device from the live route data:
 * trip planning, rush-hour re-ranking, step-by-step explanations, rider reports, and review.
 */
import type { AppData, JourneySummary, Report, Segment, SegmentDraft, TransportMode } from './types'
import { filterJourneys, formatDuration, formatFare, formatDate, summarizeAll } from './selectors'
import { CORRIDOR } from './seed'

/** Peak-hour queue and traffic minutes per route. */
export const RUSH_PENALTY: Record<string, number> = {
  'j-mrt-rapid': 8,
  'j-carousel': 28,
  'j-jeep-budget': 18,
}

export type KabayoMood = 'wave' | 'cheer' | 'puzzled' | 'sleep'

export interface CorrectionDraft {
  type: 'correction'
  journeyId: string
  segmentId: string
  issue: string
  fare?: number
  description: string
}

export interface NewRideDraft {
  type: 'new-segment'
  segment: SegmentDraft
  description: string
}

export type Card =
  | { kind: 'routes'; journeyIds: string[]; rush: boolean }
  | { kind: 'steps'; journeyId: string; focusSegmentId?: string; rush: boolean }
  | { kind: 'draft'; draft: CorrectionDraft | NewRideDraft; sentId?: string }
  | { kind: 'review'; reportIds: string[] }
  | { kind: 'decision'; reportId: string; decision: 'approve' | 'reject' }

export interface MapFocus {
  journeyIds: string[]
  selectedId?: string
  segmentId?: string
  rush?: boolean
}

export interface AgentMemory {
  from?: string
  to?: string
  journeyId?: string
  rush?: boolean
  lastShown?: string[]
}

export interface AgentTurn {
  text: string
  cards: Card[]
  chips: string[]
  map?: MapFocus
  mood?: KabayoMood
  memory: AgentMemory
}

export const STARTER_CHIPS = [
  'Cubao to Ayala, fastest way?',
  'What about rush hour?',
  'The Ortigas–Ayala jeep is ₱15 now',
  'Show fixes waiting for review',
]

/* ---------------------------------------------------------------- helpers */

const ALL_IDS = (data: AppData) => data.journeys.map((j) => j.id)

function nice(place: string): string {
  const head = place.split(',')[0].trim()
  return head.replace(/\b\w/g, (c) => c.toUpperCase())
}

function summaries(data: AppData): JourneySummary[] {
  return summarizeAll(data.journeys, data.segments)
}

function duration(s: JourneySummary, rush: boolean): number {
  return s.durationMin + (rush ? (RUSH_PENALTY[s.journey.id] ?? 0) : 0)
}

function transfersText(n: number): string {
  return n === 0 ? 'no transfers' : n === 1 ? 'one transfer' : `${n} transfers`
}

function statusTail(s: JourneySummary): string {
  if (s.status === 'confirmed') return 'every step confirmed by riders'
  if (s.status === 'unverified') return 'though one fare is still unverified'
  return 'but one step is outdated'
}

function pendingFor(data: AppData, segmentId: string): Report | undefined {
  return data.reports.find((r) => r.status === 'pending' && r.segmentId === segmentId)
}

function journeyOf(data: AppData, segmentId: string): string | undefined {
  return data.journeys.find((j) => j.segmentIds.includes(segmentId))?.id
}

const MODE_WORDS: [RegExp, TransportMode][] = [
  [/\b(jeep|jeepney|jeepneys|dyip)\b/, 'jeepney'],
  [/\b(mrt|mrt-?3|train|tren|rail|station)\b/, 'mrt'],
  [/\b(bus|carousel|busway)\b/, 'bus'],
  [/\b(tricycle|trike|traysikel)\b/, 'tricycle'],
  [/\b(walk|walking|lakad)\b/, 'walk'],
]

const PLACE_WORDS = [
  'cubao',
  'aurora',
  'gateway',
  'araneta',
  'ortigas',
  'megamall',
  'ayala',
  'makati',
  'glorietta',
  'paseo',
  'gil puyat',
  'mckinley',
  'main ave',
  'santolan',
  'shaw',
  'guadalupe',
  'buendia',
]

function modesIn(t: string): TransportMode[] {
  return MODE_WORDS.filter(([re]) => re.test(t)).map(([, m]) => m)
}

function parseFare(t: string): number | undefined {
  const m =
    t.match(/(?:₱|php|\bp)\s?(\d{1,4}(?:\.\d+)?)/i) ??
    t.match(/(\d{1,4}(?:\.\d+)?)\s?(?:pesos?|php|na\b)/i) ??
    t.match(/\b(?:is now|now|costs?|charges?)\s+(\d{1,4})\b/i)
  return m ? Number(m[1]) : undefined
}

function parseMinutes(t: string): number | undefined {
  const m = t.match(/(\d{1,3})\s?(?:min|mins|minutes|minuto)/i)
  return m ? Number(m[1]) : undefined
}

/** Best-matching segment for a free-text description of a step. */
function findSegment(data: AppData, t: string, memory: AgentMemory): Segment | undefined {
  const modes = modesIn(t)
  const places = PLACE_WORDS.filter((p) => t.includes(p))
  let best: { seg: Segment; score: number } | undefined
  for (const seg of Object.values(data.segments)) {
    const hay = `${seg.title} ${seg.from} ${seg.to} ${seg.landmark ?? ''}`.toLowerCase()
    let score = 0
    if (modes.includes(seg.mode)) score += 3
    for (const p of places) if (hay.includes(p)) score += 2
    if (/elevator|exit|underpass|escalator/.test(t) && /exit|underpass|station/.test(hay)) score += 1
    if (memory.journeyId && journeyOf(data, seg.id) === memory.journeyId) score += 1
    if (!best || score > best.score) best = { seg, score }
  }
  return best && best.score >= 4 ? best.seg : undefined
}

function journeyFromText(t: string, data: AppData, memory: AgentMemory): string | undefined {
  const ids = ALL_IDS(data)
  if (/\b(mrt|train|rail|rapid)\b/.test(t)) return 'j-mrt-rapid'
  if (/\b(carousel|bus)\b/.test(t)) return 'j-carousel'
  if (/\b(jeep|jeepney|via ortigas|budget)\b/.test(t)) return 'j-jeep-budget'
  const shown = memory.lastShown ?? ids
  if (/\b(first|1st|top|fastest one|una)\b/.test(t)) return shown[0]
  if (/\b(second|2nd|pangalawa)\b/.test(t)) return shown[1]
  if (/\b(third|3rd|last one|pangatlo)\b/.test(t)) return shown[2]
  return undefined
}

function parseTrip(raw: string): { from?: string; to?: string } {
  const text = raw.replace(/[?!.]+$/, '').trim()
  const stop = '(?=$|[?!.,]| during | at | in the | by | tonight| tomorrow| now)'
  const a = text.match(new RegExp(`\\bfrom\\s+(.+?)\\s+(?:to|papunta(?:ng)?(?: sa)?)\\s+(.+?)${stop}`, 'i'))
  if (a) return { from: a[1], to: a[2] }
  const b = text.match(
    new RegExp(`\\b(?:get|go|going|head(?:ing)?|papunta|pupunta)\\s+(?:to|sa)\\s+(.+?)(?= from |${stop.slice(3)}`, 'i'),
  )
  const fromOnly = text.match(new RegExp(`\\bfrom\\s+(.+?)${stop}`, 'i'))
  if (b) return { to: b[1], from: fromOnly?.[1] }
  const head = text.split(',')[0]
  const c = head.match(/^(.{2,40}?)\s+(?:to|→|->|papuntang|papunta sa)\s+(.{2,40})$/i)
  if (c && !/\b(how|what|where|which|is|are)\b/i.test(c[1])) return { from: c[1], to: c[2] }
  return {}
}

const KNOWN = /(cubao|aurora|quezon city|gateway|araneta|ayala|makati|paseo|glorietta|cbd|ortigas)/

/* ---------------------------------------------------------------- replies */

function planTrip(
  data: AppData,
  memory: AgentMemory,
  fromIn: string | undefined,
  toIn: string | undefined,
  opts: { rush: boolean; by: 'time' | 'fare'; assumedFrom?: boolean },
): AgentTurn {
  const from = fromIn ?? memory.from ?? CORRIDOR.origin
  const to = toIn ?? memory.to ?? CORRIDOR.destination
  const matches = filterJourneys(summaries(data), from, to)

  if (!matches.length || !KNOWN.test(from.toLowerCase()) || !KNOWN.test(to.toLowerCase())) {
    return {
      text: `I don't have rides from **${nice(from)}** to **${nice(to)}** yet. Right now I know EDSA between Cubao and Ayala, every leg checked by riders. If you ride that trip often, teach me: tell me the ride, the fare and how many minutes.`,
      cards: [],
      chips: ['Cubao to Ayala', 'Add a ride I know'],
      mood: 'puzzled',
      map: { journeyIds: ALL_IDS(data) },
      memory,
    }
  }

  const sorted = [...matches].sort((a, b) =>
    opts.by === 'fare' ? a.fare - b.fare || duration(a, opts.rush) - duration(b, opts.rush) : duration(a, opts.rush) - duration(b, opts.rush),
  )
  const top = sorted[0]
  const cheapest = [...matches].sort((a, b) => a.fare - b.fare)[0]
  const count = sorted.length === 1 ? 'One way' : sorted.length === 2 ? 'Two ways' : 'Three ways'
  const lines: string[] = []

  lines.push(
    `${count} from **${nice(from)}** to **${nice(to)}**${opts.assumedFrom ? ' (I’m assuming you start in Cubao)' : ''}.`,
  )
  if (opts.by === 'fare') {
    lines.push(
      `Cheapest is **${top.journey.name}** at ${formatFare(top.fare)}, ${formatDuration(duration(top, opts.rush))} with ${transfersText(top.transfers)}, ${statusTail(top)}.`,
    )
  } else {
    lines.push(
      `Fastest is **${top.journey.name}**: ${formatDuration(duration(top, opts.rush))} and ${formatFare(top.fare)}, ${transfersText(top.transfers)}, ${statusTail(top)}.`,
    )
    if (cheapest.journey.id !== top.journey.id) {
      lines.push(`Cheapest is **${cheapest.journey.name}** at ${formatFare(cheapest.fare)}.`)
    }
  }

  const stale = sorted.flatMap((s) => s.segments).find((seg) => seg.status === 'outdated')
  if (stale) {
    const rep = pendingFor(data, stale.id)
    lines.push(
      rep && rep.proposal.fare !== undefined
        ? `Heads up: the **${stale.title}** fare looks outdated. ${rep.contributor} says it’s ₱${rep.proposal.fare} now; that fix is waiting for review.`
        : `Heads up: **${stale.title}** was last checked ${formatDate(stale.updatedAt)}, so treat its fare as a guess.`,
    )
  }

  const shown = sorted.map((s) => s.journey.id)
  return {
    text: lines.join(' '),
    cards: [{ kind: 'routes', journeyIds: shown, rush: opts.rush }],
    chips: [`Walk me through ${top.journey.name}`, opts.rush ? 'Back to normal times' : 'What about rush hour?', 'Where do I get off?'],
    map: { journeyIds: shown, selectedId: top.journey.id, rush: opts.rush },
    mood: 'wave',
    memory: { ...memory, from, to, journeyId: top.journey.id, rush: opts.rush, lastShown: shown },
  }
}

function rushHour(data: AppData, memory: AgentMemory, on: boolean): AgentTurn {
  const base = planTrip(data, memory, undefined, undefined, { rush: on, by: 'time' })
  if (!on) return { ...base, text: `Off-peak again. ${base.text}` }
  const all = filterJourneys(summaries(data), memory.from ?? CORRIDOR.origin, memory.to ?? CORRIDOR.destination)
  const normal = [...all].sort((a, b) => duration(a, false) - duration(b, false)).map((s) => s.journey.id)
  const rush = [...all].sort((a, b) => duration(a, true) - duration(b, true))
  const top = rush[0]
  const lines = [
    `At rush hour the board changes. **${top.journey.name}** still leads at ${formatDuration(duration(top, true))}, about ${RUSH_PENALTY[top.journey.id]} minutes slower with platform queues.`,
  ]
  const movedUp = rush.find((s, i) => normal.indexOf(s.journey.id) > i)
  const movedDown = rush.find((s, i) => normal.indexOf(s.journey.id) < i)
  if (movedUp && movedDown) {
    lines.push(
      `The **${movedDown.journey.name}** loses roughly ${RUSH_PENALTY[movedDown.journey.id]} minutes in traffic, so the **${movedUp.journey.name}** moves ahead of it.`,
    )
  }
  const queueNote = top.segments.find((s) => s.note && /queue|rush|AM/i.test(s.note))?.note
  if (queueNote) lines.push(`Rider tip: ${queueNote.charAt(0).toLowerCase()}${queueNote.slice(1)}`)
  return { ...base, text: lines.join(' '), chips: ['Back to normal times', `Walk me through ${top.journey.name}`, 'Where do I get off?'] }
}

function steps(data: AppData, memory: AgentMemory, journeyId: string, focus?: string): AgentTurn {
  const s = summaries(data).find((x) => x.journey.id === journeyId)
  if (!s) return fallback(data, memory)
  const rush = Boolean(memory.rush)
  const first = s.segments[0]
  const lines = [
    `Here’s **${s.journey.name}**, step by step: ${s.segments.length} steps, ${formatDuration(duration(s, rush))}, ${formatFare(s.fare)}.`,
    `Start at ${first.from}${first.landmark ? `; look for the ${first.landmark.charAt(0).toLowerCase()}${first.landmark.slice(1)}` : ''}.`,
  ]
  const problem = s.segments.find((x) => x.status !== 'confirmed')
  if (problem?.note) lines.push(`On “${problem.title}”: ${problem.note}`)
  return {
    text: lines.join(' '),
    cards: [{ kind: 'steps', journeyId, focusSegmentId: focus, rush }],
    chips: ['Where do I get off?', 'Something’s wrong on this route', 'Compare all routes'],
    map: { journeyIds: memory.lastShown ?? ALL_IDS(data), selectedId: journeyId, segmentId: focus, rush },
    memory: { ...memory, journeyId },
  }
}

function getOff(data: AppData, memory: AgentMemory, journeyId: string): AgentTurn {
  const s = summaries(data).find((x) => x.journey.id === journeyId)
  if (!s) return fallback(data, memory)
  const rides = s.segments.filter((x) => x.mode !== 'walk')
  const last = rides[rides.length - 1]
  const after = s.segments[s.segments.indexOf(last) + 1]
  const lines: string[] = []
  if (rides.length > 1) {
    const transfer = s.segments.find((x) => x.mode === 'walk' && s.segments.indexOf(x) > 0 && x !== after)
    if (transfer) lines.push(`On **${s.journey.name}** you change rides at **${transfer.from}**${transfer.landmark ? ` (${transfer.landmark})` : ''}.`)
  }
  lines.push(`Get off at **${last.to}**${last.landmark ? `, then look for **${last.landmark}**` : ''}.`)
  if (after) {
    lines.push(`From there it’s a ${after.durationMin}-minute walk to **${after.to}**${after.landmark ? ` via the ${after.landmark.charAt(0).toLowerCase()}${after.landmark.slice(1)}` : ''}.`)
  }
  const rep = pendingFor(data, last.id)
  if (rep) lines.push(`Heads up: ${rep.contributor} reported, “${rep.description}” It’s waiting for review.`)
  return {
    text: lines.join(' '),
    cards: [{ kind: 'steps', journeyId, focusSegmentId: last.id, rush: Boolean(memory.rush) }],
    chips: ['Something’s wrong on this route', 'How much is it?', 'Compare all routes'],
    map: { journeyIds: memory.lastShown ?? ALL_IDS(data), selectedId: journeyId, segmentId: last.id },
    memory: { ...memory, journeyId },
  }
}

function fareOrTime(data: AppData, memory: AgentMemory, journeyId: string | undefined, kind: 'fare' | 'time'): AgentTurn {
  const all = summaries(data)
  if (!journeyId) {
    const list = all
      .map((s) => `**${s.journey.name}** ${kind === 'fare' ? formatFare(s.fare) : formatDuration(duration(s, Boolean(memory.rush)))}`)
      .join(', ')
    return {
      text: `${kind === 'fare' ? 'Fares' : 'Travel times'} from Cubao to Ayala: ${list}.`,
      cards: [{ kind: 'routes', journeyIds: all.map((s) => s.journey.id), rush: Boolean(memory.rush) }],
      chips: ['Cheapest way?', 'What about rush hour?'],
      map: { journeyIds: all.map((s) => s.journey.id), selectedId: all[0]?.journey.id },
      memory: { ...memory, lastShown: all.map((s) => s.journey.id) },
    }
  }
  const s = all.find((x) => x.journey.id === journeyId)!
  const paid = s.segments.filter((x) => (kind === 'fare' ? x.fare > 0 : true))
  const parts = paid.map((x) =>
    kind === 'fare' ? `${formatFare(x.fare)} for ${x.title}` : `${x.durationMin} min for ${x.title.charAt(0).toLowerCase()}${x.title.slice(1)}`,
  )
  const head =
    kind === 'fare'
      ? `**${s.journey.name}** costs ${formatFare(s.fare)} in total`
      : `**${s.journey.name}** takes ${formatDuration(duration(s, Boolean(memory.rush)))}${memory.rush ? ' at rush hour' : ''}`
  const doubt = s.segments.find((x) => x.status !== 'confirmed')
  return {
    text: `${head}: ${parts.join(', ')}.${doubt && kind === 'fare' ? ` The ${doubt.title} fare is ${doubt.status === 'outdated' ? 'outdated' : 'unverified'}, so bring a little extra.` : ''}`,
    cards: [],
    chips: [`Walk me through ${s.journey.name}`, 'Cheapest way?', 'Something’s wrong on this route'],
    map: { journeyIds: memory.lastShown ?? ALL_IDS(data), selectedId: journeyId },
    memory: { ...memory, journeyId },
  }
}

function correction(data: AppData, memory: AgentMemory, t: string, raw: string): AgentTurn {
  const seg = findSegment(data, t, memory)
  if (!seg && memory.journeyId) {
    const base = steps(data, memory, memory.journeyId)
    return {
      ...base,
      text: 'Which step is off? Tap **Report** on it below, or tell me what changed, like “the jeep is ₱15 now”.',
      chips: ['The Ortigas–Ayala jeep is ₱15 now', 'The Ayala station elevator is closed'],
      mood: 'puzzled',
    }
  }
  if (!seg) {
    return {
      text: 'Which step is it? Tell me the ride and the stretch, like “the Ortigas to Ayala jeep” or “the MRT to Ayala”, and what changed.',
      cards: [],
      chips: ['The Ortigas–Ayala jeep is ₱15 now', 'The Ayala station elevator is closed'],
      mood: 'puzzled',
      memory,
    }
  }
  const journeyId = journeyOf(data, seg.id) ?? memory.journeyId ?? data.journeys[0].id
  const fare = parseFare(t)
  const issue =
    fare !== undefined
      ? 'Wrong fare'
      : /(elevator|exit|underpass|escalator|landmark|stop moved|closed|sarado)/.test(t)
        ? 'Wrong landmark'
        : /(route changed|no longer|doesn'?t pass|iba na)/.test(t)
          ? 'Route changed'
          : 'Other'
  const same = pendingFor(data, seg.id)
  const lines: string[] = []
  if (fare !== undefined) {
    lines.push(`Got it: **${seg.title}** is ₱${fare} now, not ₱${seg.fare}.`)
  } else if (issue === 'Other') {
    lines.push(`What changed on **${seg.title}**? Pick the problem in the draft below and add a line about it.`)
  } else {
    lines.push(`Thanks for flagging **${seg.title}**.`)
  }
  lines.push('I drafted the fix below. Add your name if you want the credit, then send it.')
  if (same) lines.push(`${same.contributor} reported this on ${formatDate(same.createdAt)} too, so a second report helps the reviewer.`)
  return {
    text: lines.join(' '),
    cards: [
      {
        kind: 'draft',
        draft: {
          type: 'correction',
          journeyId,
          segmentId: seg.id,
          issue,
          fare,
          description: issue === 'Other' ? '' : raw.trim(),
        },
      },
    ],
    chips: ['Show fixes waiting for review'],
    map: { journeyIds: ALL_IDS(data), selectedId: journeyId, segmentId: seg.id },
    memory: { ...memory, journeyId },
  }
}

function newRide(data: AppData, memory: AgentMemory, t: string, raw: string): AgentTurn {
  const mode = modesIn(t).find((m) => m !== 'walk') ?? 'jeepney'
  const trip = parseTrip(raw)
  const fare = parseFare(t)
  const mins = parseMinutes(t)
  const label = { walk: 'walk', jeepney: 'jeepney', mrt: 'MRT', bus: 'bus', tricycle: 'tricycle' }[mode]
  const from = trip.from ? nice(trip.from) : ''
  const to = trip.to ? nice(trip.to.replace(/\s*(₱|php|\d).*/i, '')) : ''
  const text =
    from && to
      ? `Nice find. I drafted a new **${label}** ride from **${from}** to **${to}** below. Check the fare and minutes, then send it for review. New rides start unverified until other riders confirm them.`
      : `Happy to add it. Fill in where it starts and ends below, or say it like “tricycle from Gateway Mall to Cubao MRT, ₱10, 5 minutes.”`
  return {
    text,
    cards: [
      {
        kind: 'draft',
        draft: {
          type: 'new-segment',
          description: raw.trim(),
          segment: {
            mode,
            title: from && to ? `${label.charAt(0).toUpperCase()}${label.slice(1)} ${from} → ${to}` : '',
            from,
            to,
            fare: fare ?? 0,
            durationMin: mins ?? 0,
          },
        },
      },
    ],
    chips: ['Show fixes waiting for review', 'Cubao to Ayala'],
    map: { journeyIds: ALL_IDS(data) },
    memory,
  }
}

function reviewQueue(data: AppData, memory: AgentMemory): AgentTurn {
  const pending = data.reports.filter((r) => r.status === 'pending')
  if (!pending.length) {
    return {
      text: 'All clear. Nothing is waiting for review, so every route on the map is as riders last confirmed it.',
      cards: [],
      chips: ['Cubao to Ayala', 'The Ortigas–Ayala jeep is ₱15 now'],
      mood: 'sleep',
      map: { journeyIds: ALL_IDS(data) },
      memory,
    }
  }
  const first = pending[0]
  const j = data.journeys.find((x) => x.id === first.journeyId)
  const n = pending.length
  const lines = [`${n === 1 ? 'One fix is' : `${n} fixes are`} waiting.`]
  if (j && first.segmentId) {
    lines.push(`The newest-first one is ${first.contributor}’s ${first.issue?.toLowerCase() ?? 'report'} on **${j.name}**; approving it repaints that route for everyone.`)
  }
  const firstName = first.contributor.split(' ')[0]
  return {
    text: lines.join(' '),
    cards: [{ kind: 'review', reportIds: pending.map((r) => r.id) }],
    chips: [`Approve ${firstName}’s fix`, 'Show me the route first'],
    map: { journeyIds: ALL_IDS(data), selectedId: first.journeyId, segmentId: first.segmentId },
    memory: { ...memory, journeyId: first.journeyId ?? memory.journeyId },
  }
}

function decision(data: AppData, memory: AgentMemory, t: string, kind: 'approve' | 'reject'): AgentTurn {
  const pending = data.reports.filter((r) => r.status === 'pending')
  if (!pending.length) return reviewQueue(data, memory)
  const byName = pending.find((r) => t.includes(r.contributor.split(' ')[0].toLowerCase()))
  const byKind =
    /\b(fare|price|peso|₱)\b/.test(t)
      ? pending.find((r) => r.proposal.fare !== undefined)
      : /(landmark|elevator|exit|underpass)/.test(t)
        ? pending.find((r) => r.proposal.landmark)
        : /(tricycle|new ride|new segment|gateway)/.test(t)
          ? pending.find((r) => r.type === 'new-segment')
          : undefined
  const report = byName ?? byKind ?? (pending.length === 1 || /\b(it|that|this|first)\b/.test(t) ? pending[0] : undefined)
  if (!report) {
    const base = reviewQueue(data, memory)
    return { ...base, text: `Which one? ${base.text}`, mood: 'puzzled' }
  }
  const who = report.contributor
  const text =
    kind === 'approve'
      ? `Here’s what approving **${who}’s** ${report.type === 'new-segment' ? 'new ride' : 'fix'} changes. Confirm and I’ll repaint the route.`
      : `Rejecting **${who}’s** report keeps the route as it is. Confirm below.`
  return {
    text,
    cards: [{ kind: 'decision', reportId: report.id, decision: kind }],
    chips: ['Show fixes waiting for review'],
    map: { journeyIds: ALL_IDS(data), selectedId: report.journeyId, segmentId: report.segmentId },
    memory: { ...memory, journeyId: report.journeyId ?? memory.journeyId },
  }
}

function greeting(data: AppData, memory: AgentMemory): AgentTurn {
  return {
    text: 'Kumusta! I’m Kabayo. Tell me where you’re headed on EDSA and I’ll find the ride, the fare and the landmarks to look for. Tell me when something has changed, too.',
    cards: [],
    chips: STARTER_CHIPS,
    mood: 'wave',
    map: { journeyIds: ALL_IDS(data) },
    memory,
  }
}

function help(memory: AgentMemory): AgentTurn {
  return {
    text: 'Here’s what I can do:\n• find rides between Cubao and Ayala, fastest or cheapest\n• re-rank them for rush hour\n• walk you through every step and where to get off\n• take a report when a fare or landmark changes\n• show reviewers what’s waiting and repaint the routes they approve',
    cards: [],
    chips: STARTER_CHIPS,
    mood: 'wave',
    memory,
  }
}

function fallback(data: AppData, memory: AgentMemory): AgentTurn {
  return {
    text: 'I’m best with rides along EDSA between Cubao and Ayala right now. Try one of these:',
    cards: [],
    chips: STARTER_CHIPS,
    mood: 'puzzled',
    map: { journeyIds: ALL_IDS(data) },
    memory,
  }
}

/* ---------------------------------------------------------------- router */

export function respond(input: string, data: AppData, memory: AgentMemory): AgentTurn {
  const raw = input.trim().replace(/[’‘]/g, "'")
  const t = raw.toLowerCase()

  if (/^(hi|hello|hey|kumusta|musta|yo|good (morning|afternoon|evening))\b/.test(t) && t.length < 30) {
    return greeting(data, memory)
  }
  if (/\b(thank|thanks|salamat|ty)\b/.test(t) && t.length < 40 && !/\b(approve|reject)\b/.test(t)) {
    return { text: 'Walang anuman! Ingat sa biyahe.', cards: [], chips: STARTER_CHIPS, mood: 'cheer', memory }
  }
  if (/(what can you do|^help\b|how do(es)? (this|you) work|paano ka)/.test(t)) return help(memory)

  const approve = /\b(approve|accept|i-approve|okay(?:in)?)\b/.test(t)
  const reject = /\b(reject|decline|deny)\b/.test(t)
  if (approve || reject) return decision(data, memory, t, approve ? 'approve' : 'reject')

  if (/(review|pending|queue|waiting|moderat)/.test(t)) return reviewQueue(data, memory)
  if (/show me the route first/.test(t)) {
    const first = data.reports.find((r) => r.status === 'pending' && r.journeyId)
    if (first?.journeyId) return steps(data, memory, first.journeyId, first.segmentId)
  }

  if (/(new (ride|route|segment)|add (a |my )?(ride|route)|teach you|there'?s (a|also a) (tricycle|jeep|bus)|may (tricycle|jeep))/.test(t)) {
    return newRide(data, memory, t, raw)
  }

  const fare = parseFare(t)
  const reportish = /(wrong|changed|outdated|closed|sarado|mali|sira|no longer|report|something'?s wrong|is now|went up|increase|hike|tumaas)/.test(t)
  if (reportish || (fare !== undefined && modesIn(t).length > 0)) return correction(data, memory, t, raw)

  if (/(rush hour|traffic|trapik|peak|morning rush|evening rush|\b[5-9] ?(am|pm)\b)/.test(t) && !/(not|off)[ -]peak|normal/.test(t)) {
    return rushHour(data, memory, true)
  }
  if (/(normal times|off[ -]peak|not rush|back to normal)/.test(t)) return rushHour(data, memory, false)

  const journeyId = journeyFromText(t, data, memory)
  if (/(where do i (get off|go down|alight|transfer)|saan (ako )?(bababa|baba)|get off|alight)/.test(t)) {
    return getOff(data, memory, journeyId ?? memory.journeyId ?? 'j-mrt-rapid')
  }
  if (/(walk me through|steps|step by step|explain|details|show me (the )?(route|way)|how do i (take|ride))/.test(t) && journeyId) {
    return steps(data, memory, journeyId)
  }
  if (/(compare all|all routes|show all|other routes)/.test(t)) {
    return planTrip(data, memory, undefined, undefined, { rush: Boolean(memory.rush), by: 'time' })
  }
  if (/(how much|magkano|fare|pamasahe|cost|price)/.test(t) && !parseTrip(raw).to) {
    return fareOrTime(data, memory, journeyId ?? memory.journeyId, 'fare')
  }
  if (/(how long|gaano katagal|duration|travel time)/.test(t) && !parseTrip(raw).to) {
    return fareOrTime(data, memory, journeyId ?? memory.journeyId, 'time')
  }

  const trip = parseTrip(raw)
  const by = /(cheap|mura|budget|tipid|lowest fare)/.test(t) ? 'fare' : 'time'
  if (trip.to || trip.from || /(route|ride|commute|get to|go to|papunta|fastest|cheapest|way to)/.test(t) || KNOWN.test(t)) {
    const assumedFrom = Boolean(trip.to && !trip.from && !memory.from)
    return planTrip(data, memory, trip.from, trip.to, { rush: Boolean(memory.rush), by, assumedFrom })
  }
  if (journeyId) return steps(data, memory, journeyId)

  return fallback(data, memory)
}

/* ---------------------------------------------------------------- direct turns (map pins, Report buttons) */

export function draftTurn(data: AppData, memory: AgentMemory, segmentId: string): AgentTurn {
  const seg = data.segments[segmentId]
  const journeyId = journeyOf(data, segmentId) ?? memory.journeyId ?? data.journeys[0].id
  return {
    text: `What changed on **${seg.title}**? Pick the problem, add a line about it, and send it. A reviewer checks it before the route changes.`,
    cards: [{ kind: 'draft', draft: { type: 'correction', journeyId, segmentId, issue: 'Wrong fare', description: '' } }],
    chips: [],
    map: { journeyIds: memory.lastShown ?? ALL_IDS(data), selectedId: journeyId, segmentId },
    mood: 'wave',
    memory: { ...memory, journeyId },
  }
}

export function pinTurn(data: AppData, memory: AgentMemory, segmentId: string): AgentTurn {
  const seg = data.segments[segmentId]
  const journeyId = journeyOf(data, segmentId) ?? memory.journeyId ?? data.journeys[0].id
  const pending = data.reports.filter((r) => r.status === 'pending' && r.segmentId === segmentId)
  const state =
    seg.status === 'outdated'
      ? `is marked outdated (last checked ${formatDate(seg.updatedAt)})`
      : seg.status === 'unverified'
        ? 'is still unverified'
        : 'is confirmed by riders'
  const lines = [`**${seg.title}** ${state}.${seg.note ? ` ${seg.note}` : ''}`]
  for (const r of pending) lines.push(`${r.contributor} reported: “${r.description}”`)
  if (pending.length) lines.push('That report is waiting for review.')
  const first = pending[0]?.contributor.split(' ')[0]
  return {
    text: lines.join(' '),
    cards: [{ kind: 'steps', journeyId, focusSegmentId: segmentId, rush: Boolean(memory.rush) }],
    chips: first ? [`Approve ${first}’s fix`, 'Show fixes waiting for review'] : ['Something’s wrong on this route', 'Compare all routes'],
    map: { journeyIds: memory.lastShown ?? ALL_IDS(data), selectedId: journeyId, segmentId },
    mood: seg.status === 'confirmed' ? 'wave' : 'puzzled',
    memory: { ...memory, journeyId },
  }
}

/* ---------------------------------------------------------------- narration for card actions */

export function narrateApproval(r: {
  headline: string
  change: string
  allConfirmed: boolean
  contributor: string
  prevFare?: number
  nextFare?: number
}, journeyName?: string): string {
  const fareLine =
    journeyName && r.prevFare !== undefined && r.nextFare !== undefined && r.prevFare !== r.nextFare
      ? `**${journeyName}** is now ${formatFare(r.nextFare)} (was ${formatFare(r.prevFare)})`
      : journeyName
        ? `**${journeyName}** is updated`
        : r.change
  return `Repainted. ${fareLine}${r.allConfirmed ? ', and every step is confirmed' : ''}. Salamat, ${r.contributor}, +10 points.`
}
