import { useState, type FormEvent } from 'react'
import { useStore } from '../../lib/store'
import type { Card, CorrectionDraft, NewRideDraft } from '../../lib/agent'
import { RUSH_PENALTY } from '../../lib/agent'
import { computeJourneySummary, formatDate, formatDuration, formatFare } from '../../lib/selectors'
import type { Report, Segment, TransportMode } from '../../lib/types'
import { useCountUp } from '../../lib/useCountUp'
import { TrustPlate } from '../../components/TrustPlate'
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  FlagIcon,
  HeartIcon,
  ModeIcon,
  PinIcon,
  ThumbIcon,
  TransferIcon,
  XIcon,
  modeLabels,
} from '../../components/icons'
import type { Conversation } from './useConversation'

/* ------------------------------------------------------------ shared bits */

/** Old value struck through, new value painted on: history stays visible. */
function Painted({ before, after, fresh }: { before: string; after: string; fresh?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <s className="text-mist-600 decoration-alert decoration-[3px]">{before}</s>
      <span className={`rounded-md bg-green-300 px-1.5 font-extrabold text-ink ${fresh ? 'animate-paint-in' : ''}`}>{after}</span>
    </span>
  )
}

function Chip({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-mist-100 px-2.5 py-1 text-[13px] font-bold text-ink ${className}`}>
      {children}
    </span>
  )
}

function SmallButton({
  onClick,
  children,
  tone = 'line',
  disabled,
  label,
}: {
  onClick: () => void
  children: React.ReactNode
  tone?: 'line' | 'go' | 'soft'
  disabled?: boolean
  label?: string
}) {
  const tones = {
    line: 'border-ink bg-white text-ink hover:bg-green-100',
    go: 'border-ink bg-green-600 text-white hover:bg-green-700',
    soft: 'border-ink bg-green-300 text-ink hover:bg-green-200',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 px-3 text-[13px] font-extrabold transition-colors disabled:cursor-default disabled:border-mist-300 disabled:bg-mist-100 disabled:text-mist-600 ${tones[tone]}`}
    >
      {children}
    </button>
  )
}

/* ------------------------------------------------------------ routes */

function RoutesCard({ card, convo, selectedId }: { card: Extract<Card, { kind: 'routes' }>; convo: Conversation; selectedId?: string }) {
  const { data } = useStore()
  return (
    <ul className="space-y-2.5">
      {card.journeyIds.map((id) => {
        const j = data.journeys.find((x) => x.id === id)
        const s = j && computeJourneySummary(j, data.segments)
        if (!s) return null
        const penalty = card.rush ? (RUSH_PENALTY[id] ?? 0) : 0
        const mins = s.durationMin + penalty
        const active = selectedId === id
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => convo.ask(`Walk me through ${s.journey.name}`)}
              aria-label={`${s.journey.name}: ${formatDuration(mins)}, ${formatFare(s.fare)}, ${s.transfers} transfers, ${s.status}. Show the steps.`}
              className={`on-ink group block w-full rounded-[20px] border-[3px] bg-ink p-4 text-left text-white transition-colors ${
                active ? 'border-green-300' : 'border-ink hover:border-mist-600'
              }`}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-[17px] font-extrabold leading-tight">{s.journey.name}</span>
                <TrustPlate status={s.status} />
              </span>
              <span className="mt-3 flex items-end gap-4">
                <span className="font-sign text-[30px] leading-none text-green-300">{formatDuration(mins)}</span>
                <span className="font-sign text-[22px] leading-none">{formatFare(s.fare)}</span>
                <span className="pb-0.5 text-[13px] font-bold text-mist-300">
                  {s.transfers === 0 ? 'No transfers' : `${s.transfers} transfer${s.transfers > 1 ? 's' : ''}`}
                </span>
              </span>
              <span className="mt-3 flex flex-wrap items-center gap-1.5">
                {s.segments.map((seg, i) => (
                  <span key={seg.id} className="inline-flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden="true" className="h-0.5 w-3 rounded bg-mist-600" />}
                    <span className="inline-flex items-center gap-1 rounded-full bg-ink-600 px-2 py-1 text-[12px] font-bold">
                      <ModeIcon mode={seg.mode} className="h-4 w-4" />
                      {seg.mode === 'walk' ? `${seg.durationMin}′` : modeLabels[seg.mode]}
                    </span>
                  </span>
                ))}
                {penalty > 0 && (
                  <span className="ml-auto rounded-full bg-green-600 px-2 py-1 text-[12px] font-extrabold">+{penalty} min traffic</span>
                )}
              </span>
              <span className="mt-3 flex items-center gap-1 text-[13px] font-extrabold text-green-300">
                Steps <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/* ------------------------------------------------------------ steps */

function StepRow({ seg, index, last, focused, convo, journeyId }: {
  seg: Segment
  index: number
  last: boolean
  focused: boolean
  convo: Conversation
  journeyId: string
}) {
  const { data, lastUpdate } = useStore()
  const fresh = lastUpdate?.segmentId === seg.id
  const checked = data.checked.includes(seg.id)
  const thanked = data.thanked.includes(seg.id)
  const points = data.riders[seg.contributor]
  const landmarkLabel = index === 0 ? 'Look for' : seg.mode === 'walk' ? 'Via' : 'Get off at'
  return (
    <li className={`relative grid grid-cols-[2.25rem_1fr] gap-3 px-4 py-3.5 ${focused ? 'bg-green-100' : ''}`}>
      {!last && <span aria-hidden="true" className="absolute top-12 bottom-0 left-[2.1rem] w-[3px] rounded bg-mist-300" />}
      <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white">
        <ModeIcon mode={seg.mode} className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => convo.focusSegment(journeyId, seg.id)}
          className="text-left text-[15px] font-extrabold leading-snug hover:underline"
        >
          {seg.title}
        </button>
        <p className="mt-0.5 text-[13px] font-semibold text-mist-700">
          {seg.from} → {seg.to}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Chip>
            <ClockIcon className="h-3.5 w-3.5" />
            {formatDuration(seg.durationMin)}
          </Chip>
          <Chip>
            {seg.previous?.fare !== undefined ? (
              <Painted before={formatFare(seg.previous.fare)} after={formatFare(seg.fare)} fresh={fresh} />
            ) : (
              formatFare(seg.fare)
            )}
          </Chip>
          {seg.status !== 'confirmed' && <TrustPlate status={seg.status} />}
        </div>
        {seg.landmark && (
          <p className="mt-2 flex gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-[13px] font-semibold ring-2 ring-mist-200">
            <PinIcon className="mt-px h-4 w-4 shrink-0 text-green-600" />
            <span>
              <span className="font-extrabold">{landmarkLabel}: </span>
              {seg.previous?.landmark ? (
                <Painted before={seg.previous.landmark} after={seg.landmark} fresh={fresh} />
              ) : (
                seg.landmark
              )}
            </span>
          </p>
        )}
        {seg.status !== 'confirmed' && seg.note && (
          <p className="mt-2 text-[13px] font-semibold leading-relaxed text-ink">{seg.note}</p>
        )}
        <p className="mt-2 text-[12px] font-semibold text-mist-700">
          {seg.correctedBy ? (
            <>
              Fixed by <span className="font-brush text-[17px] text-green-700">{seg.correctedBy}</span> · {formatDate(seg.correctedAt ?? seg.updatedAt)}
            </>
          ) : (
            <>
              {seg.contributor} · checked {formatDate(seg.updatedAt)}
              {points !== undefined && ` · ${points} pts`}
            </>
          )}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <SmallButton onClick={() => convo.accurate(seg.id)} disabled={checked} label={checked ? 'You checked this step' : `Mark “${seg.title}” as still right`}>
            {checked ? <CheckIcon key="c" className="h-4 w-4 animate-stamp" /> : <ThumbIcon className="h-4 w-4" />}
            {checked ? 'You checked this' : 'Still right'}
          </SmallButton>
          <SmallButton onClick={() => convo.reportStep(seg.id)} label={`Report a problem on “${seg.title}”`}>
            <FlagIcon className="h-4 w-4" />
            Report
          </SmallButton>
          <SmallButton onClick={() => convo.thank(seg.id)} disabled={thanked} tone="soft" label={thanked ? 'Thanks sent' : `Thank ${seg.contributor}`}>
            <HeartIcon key={thanked ? 't' : 'n'} className={`h-4 w-4 ${thanked ? 'animate-stamp fill-current' : ''}`} />
            {thanked ? 'Thanked' : 'Salamat'}
          </SmallButton>
        </div>
      </div>
    </li>
  )
}

function StepsCard({ card, convo, focusSegmentId }: { card: Extract<Card, { kind: 'steps' }>; convo: Conversation; focusSegmentId?: string }) {
  const { data, lastUpdate } = useStore()
  const j = data.journeys.find((x) => x.id === card.journeyId)
  const s = j && computeJourneySummary(j, data.segments)
  const fare = useCountUp(s?.fare ?? 0, lastUpdate?.journeyId === card.journeyId ? lastUpdate.prevFare : undefined)
  if (!s) return null
  const mins = s.durationMin + (card.rush ? (RUSH_PENALTY[s.journey.id] ?? 0) : 0)
  return (
    <div className="overflow-hidden rounded-[20px] border-2 border-ink bg-white">
      <div className="on-ink bg-ink px-4 py-3.5 text-white">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-sign text-[18px] leading-tight text-green-300">{s.journey.name}</h3>
          <TrustPlate status={s.status} />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] font-bold">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-4 w-4 text-green-300" />
            {formatDuration(mins)}
            {card.rush && <span className="text-mist-300">at rush hour</span>}
          </span>
          <span className="tabular">{formatFare(fare)}</span>
          <span className="inline-flex items-center gap-1.5">
            <TransferIcon className="h-4 w-4 text-green-300" />
            {s.transfers === 0 ? 'No transfers' : `${s.transfers} transfer${s.transfers > 1 ? 's' : ''}`}
          </span>
        </p>
      </div>
      <ol>
        {s.segments.map((seg, i) => (
          <StepRow
            key={seg.id}
            seg={seg}
            index={i}
            last={i === s.segments.length - 1}
            focused={(focusSegmentId ?? card.focusSegmentId) === seg.id}
            convo={convo}
            journeyId={s.journey.id}
          />
        ))}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------ report drafts */

const ISSUES = ['Wrong fare', 'Wrong landmark', 'Route changed', 'Other'] as const
const MODES: TransportMode[] = ['jeepney', 'mrt', 'bus', 'tricycle', 'walk']
const fieldLabel = 'mb-1 block text-[13px] font-extrabold'

function CorrectionForm({ draft, onSend }: { draft: CorrectionDraft; onSend: (r: Report) => void }) {
  const { data } = useStore()
  const seg = data.segments[draft.segmentId]
  const journey = data.journeys.find((j) => j.id === draft.journeyId)
  const [issue, setIssue] = useState<string>(draft.issue)
  const [fare, setFare] = useState(draft.fare !== undefined ? String(draft.fare) : '')
  const [landmark, setLandmark] = useState('')
  const [desc, setDesc] = useState(draft.description)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  if (!seg) return null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const newFare = fare.trim() === '' ? undefined : Number(fare)
    if (newFare !== undefined && (!Number.isFinite(newFare) || newFare < 0)) {
      setError('Enter the fare as a number, like 15.')
      return
    }
    if (issue === 'Wrong fare' && newFare === undefined) {
      setError('What is the fare now? Add it so the reviewer can compare.')
      return
    }
    const newLandmark = issue === 'Wrong landmark' ? landmark.trim() || undefined : undefined
    if (!desc.trim() && issue !== 'Wrong fare' && !newLandmark) {
      setError('Add a line about what changed.')
      return
    }
    onSend({
      id: `rep-${Date.now().toString(36)}`,
      type: 'correction',
      status: 'pending',
      contributor: name.trim() || 'Anonymous rider',
      createdAt: new Date().toISOString().slice(0, 10),
      description:
        desc.trim() ||
        (newLandmark ? `${seg.title}: look for ${newLandmark} now.` : `${seg.title} now costs ₱${newFare}.`),
      journeyId: draft.journeyId,
      segmentId: seg.id,
      issue,
      proposal: { fare: issue === 'Wrong fare' ? newFare : undefined, landmark: newLandmark },
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div>
        <h3 className="text-[16px] font-extrabold leading-snug">Report: {seg.title}</h3>
        <p className="text-[13px] font-semibold text-mist-700">
          {journey?.name} · now {formatFare(seg.fare)}
        </p>
      </div>
      <fieldset>
        <legend className={fieldLabel}>What’s wrong?</legend>
        <div className="flex flex-wrap gap-1.5">
          {ISSUES.map((opt) => (
            <label
              key={opt}
              className={`cursor-pointer rounded-full border-2 border-ink px-3 py-1.5 text-[13px] font-extrabold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                issue === opt ? 'bg-ink text-white' : 'bg-white hover:bg-green-100'
              }`}
            >
              <input type="radio" name={`issue-${seg.id}`} value={opt} checked={issue === opt} onChange={() => setIssue(opt)} className="sr-only" />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>
      {issue === 'Wrong fare' && (
        <div>
          <label htmlFor={`fare-${seg.id}`} className={fieldLabel}>
            Fare now (₱)
          </label>
          <input id={`fare-${seg.id}`} inputMode="decimal" className="field max-w-[10rem]" value={fare} onChange={(e) => setFare(e.target.value)} placeholder={String(seg.fare)} />
        </div>
      )}
      {issue === 'Wrong landmark' && (
        <div>
          <label htmlFor={`landmark-${seg.id}`} className={fieldLabel}>
            Landmark now
          </label>
          <input id={`landmark-${seg.id}`} className="field" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder={seg.landmark ?? 'Optional'} />
        </div>
      )}
      <div>
        <label htmlFor={`desc-${seg.id}`} className={fieldLabel}>
          What changed?
        </label>
        <textarea id={`desc-${seg.id}`} rows={2} className="field field-box resize-none" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Fare went up after the latest hike…" />
      </div>
      <div>
        <label htmlFor={`name-${seg.id}`} className={fieldLabel}>
          Your name (for the credit)
        </label>
        <input id={`name-${seg.id}`} className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" autoComplete="nickname" />
      </div>
      {error && (
        <p role="alert" className="text-[13px] font-extrabold text-alert-600">
          {error}
        </p>
      )}
      <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-green-600 text-[15px] font-extrabold text-white hover:bg-green-700">
        <FlagIcon className="h-5 w-5" />
        Send for review
      </button>
    </form>
  )
}

function NewRideForm({ draft, onSend }: { draft: NewRideDraft; onSend: (r: Report) => void }) {
  const { data } = useStore()
  const [journeyId, setJourneyId] = useState('')
  const [insertAfterId, setInsertAfterId] = useState('')
  const routeSteps = (data.journeys.find((j) => j.id === journeyId)?.segmentIds ?? [])
    .map((sid) => data.segments[sid])
    .filter((s): s is Segment => Boolean(s))
  const [mode, setMode] = useState<TransportMode>(draft.segment.mode)
  const [from, setFrom] = useState(draft.segment.from)
  const [to, setTo] = useState(draft.segment.to)
  const [fare, setFare] = useState(draft.segment.fare ? String(draft.segment.fare) : '')
  const [mins, setMins] = useState(draft.segment.durationMin ? String(draft.segment.durationMin) : '')
  const [landmark, setLandmark] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const key = draft.description.length

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const f = fare.trim() === '' ? 0 : Number(fare)
    const m = Number(mins)
    if (!from.trim() || !to.trim()) return setError('Add where the ride starts and ends.')
    if (!Number.isFinite(m) || m <= 0) return setError('How many minutes does it take?')
    if (!Number.isFinite(f) || f < 0) return setError('Enter the fare as a number.')
    const label = modeLabels[mode]
    onSend({
      id: `rep-${Date.now().toString(36)}`,
      type: 'new-segment',
      status: 'pending',
      contributor: name.trim() || 'Anonymous rider',
      createdAt: new Date().toISOString().slice(0, 10),
      description: `New ride: ${label} from ${from.trim()} to ${to.trim()}.`,
      journeyId: journeyId || undefined,
      insertAfterId: journeyId ? insertAfterId : undefined,
      proposal: {
        segment: {
          mode,
          title: `${label} ${from.trim()} → ${to.trim()}`,
          from: from.trim(),
          to: to.trim(),
          landmark: landmark.trim() || undefined,
          fare: f,
          durationMin: Math.round(m),
        },
      },
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <h3 className="text-[16px] font-extrabold">New ride</h3>
      <fieldset>
        <legend className={fieldLabel}>Ride</legend>
        <div className="grid grid-cols-5 gap-1.5">
          {MODES.map((m) => (
            <label
              key={m}
              className={`on-ink flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-[3px] bg-ink py-2 text-[11px] font-extrabold text-white has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                mode === m ? 'border-green-300' : 'border-ink'
              }`}
            >
              <input type="radio" name={`mode-${key}`} value={m} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />
              <ModeIcon mode={m} className={`h-6 w-6 ${mode === m ? 'text-green-300' : ''}`} />
              {modeLabels[m]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={`nf-${key}`} className={fieldLabel}>From</label>
          <input id={`nf-${key}`} className="field" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Gateway Mall" />
        </div>
        <div>
          <label htmlFor={`nt-${key}`} className={fieldLabel}>To</label>
          <input id={`nt-${key}`} className="field" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Cubao MRT-3" />
        </div>
        <div>
          <label htmlFor={`nfa-${key}`} className={fieldLabel}>Fare (₱)</label>
          <input id={`nfa-${key}`} inputMode="decimal" className="field" value={fare} onChange={(e) => setFare(e.target.value)} placeholder="10" />
        </div>
        <div>
          <label htmlFor={`nm-${key}`} className={fieldLabel}>Minutes</label>
          <input id={`nm-${key}`} inputMode="numeric" className="field" value={mins} onChange={(e) => setMins(e.target.value)} placeholder="5" />
        </div>
      </div>
      <div>
        <label htmlFor={`nl-${key}`} className={fieldLabel}>Landmark to look for</label>
        <input id={`nl-${key}`} className="field" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Tricycle bay by the side entrance" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={`nr-${key}`} className={fieldLabel}>Add to route</label>
          <select
            id={`nr-${key}`}
            className="field"
            value={journeyId}
            onChange={(e) => {
              setJourneyId(e.target.value)
              setInsertAfterId('')
            }}
          >
            <option value="">Not on a route yet</option>
            {data.journeys.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
              </option>
            ))}
          </select>
        </div>
        {journeyId && (
          <div>
            <label htmlFor={`na-${key}`} className={fieldLabel}>Comes after</label>
            <select id={`na-${key}`} className="field" value={insertAfterId} onChange={(e) => setInsertAfterId(e.target.value)}>
              <option value="">At the start</option>
              {routeSteps.map((s, i) => (
                <option key={s.id} value={s.id}>
                  {i + 1}. {s.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div>
        <label htmlFor={`nn-${key}`} className={fieldLabel}>Your name (for the credit)</label>
        <input id={`nn-${key}`} className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" autoComplete="nickname" />
      </div>
      {error && (
        <p role="alert" className="text-[13px] font-extrabold text-alert-600">
          {error}
        </p>
      )}
      <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-green-600 text-[15px] font-extrabold text-white hover:bg-green-700">
        Send for review
      </button>
    </form>
  )
}

function DraftCard({ card, convo, messageId, index }: { card: Extract<Card, { kind: 'draft' }>; convo: Conversation; messageId: string; index: number }) {
  const send = (r: Report) => convo.sendDraft(messageId, index, r)
  return (
    <div className="rounded-[20px] border-2 border-ink bg-green-100 p-4">
      {card.sentId ? (
        <p className="flex items-center gap-3 text-[15px] font-extrabold">
          <span className="flex h-9 w-9 shrink-0 animate-stamp items-center justify-center rounded-full bg-ink text-green-300">
            <CheckIcon className="h-5 w-5" strokeWidth={3} />
          </span>
          Sent for review. It’s in the queue.
        </p>
      ) : card.draft.type === 'correction' ? (
        <CorrectionForm draft={card.draft} onSend={send} />
      ) : (
        <NewRideForm draft={card.draft} onSend={send} />
      )}
    </div>
  )
}

/* ------------------------------------------------------------ review */

function ReportPlate({ reportId, convo, lead }: { reportId: string; convo: Conversation; lead?: 'approve' | 'reject' }) {
  const { data } = useStore()
  const [reason, setReason] = useState('')
  const r = data.reports.find((x) => x.id === reportId)
  if (!r) return null
  const seg = r.segmentId ? data.segments[r.segmentId] : undefined
  const journey = data.journeys.find((j) => j.id === r.journeyId)
  const newSeg = r.proposal.segment
  const kind = r.type === 'new-segment' ? 'New ride' : r.proposal.fare !== undefined ? 'Fare fix' : r.proposal.landmark ? 'Landmark fix' : 'Fix'
  const points = data.riders[r.contributor]
  const approveBtn = (
    <SmallButton key="a" tone="go" onClick={() => convo.approve(r.id)} label={`Approve ${r.contributor}’s ${kind.toLowerCase()}`}>
      <CheckIcon className="h-4 w-4" strokeWidth={3} />
      Approve and repaint
    </SmallButton>
  )
  const rejectBtn = (
    <SmallButton key="r" onClick={() => convo.reject(r.id, reason)} label={`Reject ${r.contributor}’s ${kind.toLowerCase()}`}>
      <XIcon className="h-4 w-4" strokeWidth={3} />
      Reject
    </SmallButton>
  )
  return (
    <article className="rounded-[20px] border-2 border-ink bg-white p-4">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-[12px] font-extrabold uppercase tracking-[0.06em] ${r.type === 'new-segment' ? 'bg-white' : 'bg-green-100 text-green-700'}`}>
          {kind}
        </span>
        <span className="text-[14px] font-extrabold">{r.contributor}</span>
        <span className="text-[13px] font-semibold text-mist-700">
          {formatDate(r.createdAt)}
          {points !== undefined && ` · ${points} pts`}
        </span>
      </header>
      <p className="mt-2 text-[14px] font-medium leading-relaxed">{r.description}</p>
      {(journey || seg) && (
        <button
          type="button"
          onClick={() =>
            r.segmentId
              ? convo.focusSegment(r.journeyId, r.segmentId)
              : journey && convo.ask(`Walk me through ${journey.name}`)
          }
          className="mt-2 inline-flex items-center gap-1.5 text-left text-[13px] font-bold text-mist-700 hover:text-ink hover:underline"
        >
          {seg && <ModeIcon mode={seg.mode} className="h-4 w-4" />}
          {journey?.name}
          {seg && ` · ${seg.title}`}
        </button>
      )}
      {r.type === 'correction' && seg && (r.proposal.fare !== undefined || r.proposal.landmark || r.proposal.note) && (
        <dl className="mt-3 space-y-2 rounded-2xl bg-mist-100 p-3 text-[14px]">
          {r.proposal.fare !== undefined && (
            <div className="flex flex-wrap items-center gap-2">
              <dt className="w-[5.5rem] text-[12px] font-extrabold uppercase tracking-[0.06em] text-mist-700">Fare</dt>
              <dd>
                <Painted before={formatFare(r.status === 'approved' ? (seg.previous?.fare ?? seg.fare) : seg.fare)} after={formatFare(r.proposal.fare)} />
              </dd>
            </div>
          )}
          {r.proposal.landmark && (
            <div className="flex flex-wrap items-start gap-2">
              <dt className="w-[5.5rem] text-[12px] font-extrabold uppercase tracking-[0.06em] text-mist-700">Landmark</dt>
              <dd className="min-w-0 flex-1 font-semibold">
                <Painted before={(r.status === 'approved' ? seg.previous?.landmark : seg.landmark) ?? '—'} after={r.proposal.landmark} />
              </dd>
            </div>
          )}
          {r.proposal.note && (
            <div className="flex flex-wrap items-start gap-2">
              <dt className="w-[5.5rem] text-[12px] font-extrabold uppercase tracking-[0.06em] text-mist-700">Note</dt>
              <dd className="min-w-0 flex-1 font-semibold">
                <Painted before={(r.status === 'approved' ? seg.previous?.note : seg.note) ?? '—'} after={r.proposal.note} />
              </dd>
            </div>
          )}
        </dl>
      )}
      {newSeg && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-mist-100 p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <ModeIcon mode={newSeg.mode} className="h-5 w-5" />
          </span>
          <span className="text-[14px] font-semibold">
            <span className="block font-extrabold">{newSeg.title}</span>
            {formatFare(newSeg.fare)} · {newSeg.durationMin} min{newSeg.landmark ? ` · ${newSeg.landmark}` : ''}
            <span className={`mt-0.5 block text-[13px] font-bold ${journey ? 'text-mist-700' : 'text-alert-600'}`}>
              {journey
                ? r.insertAfterId
                  ? `Goes after: ${data.segments[r.insertAfterId]?.title ?? 'a step that was removed'}`
                  : 'Goes at the start of the route'
                : 'Not on a route: approving adds it to the pool only.'}
            </span>
          </span>
        </div>
      )}
      {r.status === 'pending' && (
        <div className="mt-3">
          <label htmlFor={`reason-${r.id}`} className="sr-only">
            Reason for rejecting (optional)
          </label>
          <input
            id={`reason-${r.id}`}
            className="field text-[14px]"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason if you reject (optional)"
          />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {r.status === 'pending' ? (
          lead === 'reject' ? [rejectBtn, approveBtn] : [approveBtn, rejectBtn]
        ) : r.status === 'approved' ? (
          <span className="inline-flex animate-stamp items-center gap-1.5 rounded-full border-2 border-ink bg-green-600 px-3 py-1 text-[13px] font-extrabold text-white">
            <CheckIcon className="h-4 w-4" strokeWidth={3} /> Approved · route repainted
          </span>
        ) : (
          <span className="inline-flex animate-stamp items-center gap-1.5 rounded-full border-2 border-dashed border-ink bg-white px-3 py-1 text-[13px] font-extrabold">
            <XIcon className="h-4 w-4" strokeWidth={3} /> Rejected
          </span>
        )}
        {r.status !== 'pending' && (r.resolvedAt || r.resolutionNote) && (
          <span className="text-[13px] font-semibold text-mist-700">
            {r.resolvedAt && formatDate(r.resolvedAt)}
            {r.resolvedAt && r.resolutionNote && ' · '}
            {r.resolutionNote}
          </span>
        )}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------ dispatcher */

export function CardView({
  card,
  convo,
  messageId,
  index,
  selectedId,
  focusSegmentId,
}: {
  card: Card
  convo: Conversation
  messageId: string
  index: number
  selectedId?: string
  focusSegmentId?: string
}) {
  switch (card.kind) {
    case 'routes':
      return <RoutesCard card={card} convo={convo} selectedId={selectedId} />
    case 'steps':
      return <StepsCard card={card} convo={convo} focusSegmentId={focusSegmentId} />
    case 'draft':
      return <DraftCard card={card} convo={convo} messageId={messageId} index={index} />
    case 'review':
      return (
        <div className="space-y-2.5">
          {card.reportIds.map((id) => (
            <ReportPlate key={id} reportId={id} convo={convo} />
          ))}
        </div>
      )
    case 'decision':
      return <ReportPlate reportId={card.reportId} convo={convo} lead={card.decision} />
  }
}
