import { useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import type { Report, Segment, SegmentDraft, TransportMode } from '../lib/types'
import { modeLabels, CheckIcon } from '../components/icons'

type Tab = 'segment' | 'correction'

const issueOptions = ['Wrong fare', 'Wrong landmark', 'Route changed', 'Other'] as const

const labelClass = 'mb-1.5 block text-sm font-extrabold text-gray-900'

export function ContributePage() {
  const { data, addReport, showToast } = useStore()
  const [params] = useSearchParams()
  const presetJourney = params.get('journey') ?? ''

  const [tab, setTab] = useState<Tab>('segment')
  const [submitted, setSubmitted] = useState(false)

  const [mode, setMode] = useState<TransportMode>('jeepney')
  const [segTitle, setSegTitle] = useState('')
  const [segFrom, setSegFrom] = useState('')
  const [segTo, setSegTo] = useState('')
  const [segLandmark, setSegLandmark] = useState('')
  const [segFare, setSegFare] = useState('')
  const [segDuration, setSegDuration] = useState('')
  const [segName, setSegName] = useState('')

  const [journeyId, setJourneyId] = useState(
    presetJourney && data.journeys.some((j) => j.id === presetJourney)
      ? presetJourney
      : data.journeys[0]?.id ?? '',
  )
  const [insertAfterId, setInsertAfterId] = useState('')
  const [segmentId, setSegmentId] = useState('')
  const [issue, setIssue] = useState<string>(issueOptions[0])
  const [correctionDesc, setCorrectionDesc] = useState('')
  const [suggestedFare, setSuggestedFare] = useState('')
  const [suggestedLandmark, setSuggestedLandmark] = useState('')
  const [formError, setFormError] = useState('')

  const journeySegments = useMemo(() => {
    const journey = data.journeys.find((j) => j.id === journeyId)
    if (!journey) return []
    return journey.segmentIds
      .map((id) => data.segments[id])
      .filter((s): s is Segment => Boolean(s))
  }, [data, journeyId])

  const resetForms = () => {
    setSegTitle('')
    setSegFrom('')
    setSegTo('')
    setSegLandmark('')
    setSegFare('')
    setSegDuration('')
    setSegName('')
    setCorrectionDesc('')
    setSuggestedFare('')
    setSuggestedLandmark('')
    setInsertAfterId('')
    setSegmentId('')
    setFormError('')
  }

  const submitSegment = (e: FormEvent) => {
    e.preventDefault()
    if (!segTitle.trim() || !segFrom.trim() || !segTo.trim() || !segDuration.trim()) {
      setFormError('Fill in the required fields.')
      return
    }
    const duration = Number(segDuration)
    const fare = segFare.trim() === '' ? 0 : Number(segFare)
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(fare) || fare < 0) {
      setFormError('Enter valid numbers.')
      return
    }

    const draft: SegmentDraft = {
      mode,
      title: segTitle.trim(),
      from: segFrom.trim(),
      to: segTo.trim(),
      landmark: segLandmark.trim() || undefined,
      fare,
      durationMin: Math.round(duration),
    }

    const report: Report = {
      id: `rep-${Date.now().toString(36)}`,
      type: 'new-segment',
      status: 'pending',
      contributor: segName.trim() || 'Anonymous',
      createdAt: new Date().toISOString().slice(0, 10),
      description: `${modeLabels[draft.mode]}: ${draft.title} (${draft.from} → ${draft.to})`,
      journeyId,
      insertAfterId,
      proposal: { segment: draft },
    }

    addReport(report)
    setSubmitted(true)
    showToast('Submitted', 'Added to the review queue.')
  }

  const submitCorrection = (e: FormEvent) => {
    e.preventDefault()
    if (!segmentId || !correctionDesc.trim()) {
      setFormError('Pick a step and describe the problem.')
      return
    }
    const fare = suggestedFare.trim() === '' ? undefined : Number(suggestedFare)
    if (fare !== undefined && (!Number.isFinite(fare) || fare < 0)) {
      setFormError('Enter a valid fare.')
      return
    }

    const report: Report = {
      id: `rep-${Date.now().toString(36)}`,
      type: 'correction',
      status: 'pending',
      contributor: segName.trim() || 'Anonymous',
      createdAt: new Date().toISOString().slice(0, 10),
      description: correctionDesc.trim(),
      journeyId,
      segmentId,
      issue,
      proposal: { fare, landmark: suggestedLandmark.trim() || undefined },
    }

    addReport(report)
    setSubmitted(true)
    showToast('Reported', 'Sent to the review queue.')
  }

  if (submitted) {
    return (
      <div className="animate-rise mx-auto max-w-xl px-4 pt-12 pb-16 sm:px-6">
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white">
            <CheckIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-gray-900">Sent for review</h2>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/review"
              className="rounded-xl bg-brand-600 px-6 py-3 text-base font-extrabold text-white hover:bg-brand-700"
            >
              Open Review
            </Link>
            <button
              onClick={() => {
                resetForms()
                setSubmitted(false)
              }}
              className="rounded-xl bg-gray-100 px-6 py-3 text-base font-extrabold text-gray-900 hover:bg-gray-200"
            >
              Add another
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-rise mx-auto max-w-2xl px-4 pt-10 pb-16 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-white">Contribute</h1>
      <p className="mt-2 text-base font-medium text-brand-100">
        Add a route or fix something wrong.
      </p>

      <div className="mt-6 flex gap-2 rounded-2xl bg-white/15 p-1.5 ring-1 ring-white/20">
        {(
          [
            { id: 'segment' as Tab, label: 'New segment' },
            { id: 'correction' as Tab, label: 'Fix a step' },
          ]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id)
              setFormError('')
            }}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors ${
              tab === t.id ? 'bg-white text-gray-900' : 'text-white hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'segment' ? (
        <form onSubmit={submitSegment} className="card mt-5 space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seg-journey" className={labelClass}>
                Route
              </label>
              <select
                id="seg-journey"
                className="input-field"
                value={journeyId}
                onChange={(e) => {
                  setJourneyId(e.target.value)
                  setInsertAfterId('')
                }}
              >
                {data.journeys.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="seg-after" className={labelClass}>
                Add after
              </label>
              <select
                id="seg-after"
                className="input-field"
                value={insertAfterId}
                onChange={(e) => setInsertAfterId(e.target.value)}
              >
                <option value="">At the start</option>
                {journeySegments.map((s, i) => (
                  <option key={s.id} value={s.id}>
                    {i + 1}. {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mode" className={labelClass}>
                Mode
              </label>
              <select
                id="mode"
                className="input-field"
                value={mode}
                onChange={(e) => setMode(e.target.value as TransportMode)}
              >
                {(Object.keys(modeLabels) as TransportMode[]).map((m) => (
                  <option key={m} value={m}>
                    {modeLabels[m]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="seg-duration" className={labelClass}>
                Minutes *
              </label>
              <input
                id="seg-duration"
                type="number"
                min={1}
                className="input-field"
                placeholder="15"
                value={segDuration}
                onChange={(e) => setSegDuration(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="seg-title" className={labelClass}>
              Title *
            </label>
            <input
              id="seg-title"
              className="input-field"
              placeholder="Jeepney Cubao → Ortigas"
              value={segTitle}
              onChange={(e) => setSegTitle(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seg-from" className={labelClass}>
                From *
              </label>
              <input
                id="seg-from"
                className="input-field"
                placeholder="Cubao"
                value={segFrom}
                onChange={(e) => setSegFrom(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="seg-to" className={labelClass}>
                To *
              </label>
              <input
                id="seg-to"
                className="input-field"
                placeholder="Ortigas"
                value={segTo}
                onChange={(e) => setSegTo(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seg-landmark" className={labelClass}>
                Landmark
              </label>
              <input
                id="seg-landmark"
                className="input-field"
                placeholder="SM Megamall underpass"
                value={segLandmark}
                onChange={(e) => setSegLandmark(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="seg-fare" className={labelClass}>
                Fare ₱
              </label>
              <input
                id="seg-fare"
                type="number"
                min={0}
                step="0.5"
                className="input-field"
                placeholder="13"
                value={segFare}
                onChange={(e) => setSegFare(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="seg-name" className={labelClass}>
              Your name
            </label>
            <input
              id="seg-name"
              className="input-field"
              placeholder="Rosa D."
              value={segName}
              onChange={(e) => setSegName(e.target.value)}
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm font-bold text-rose-600">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-brand-600 py-3.5 text-base font-extrabold text-white transition-colors hover:bg-brand-700 active:scale-[0.99]"
          >
            Submit
          </button>
        </form>
      ) : (
        <form onSubmit={submitCorrection} className="card mt-5 space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cor-journey" className={labelClass}>
                Route
              </label>
              <select
                id="cor-journey"
                className="input-field"
                value={journeyId}
                onChange={(e) => {
                  setJourneyId(e.target.value)
                  setSegmentId('')
                }}
              >
                {data.journeys.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cor-segment" className={labelClass}>
                Step *
              </label>
              <select
                id="cor-segment"
                className="input-field"
                value={segmentId}
                onChange={(e) => setSegmentId(e.target.value)}
              >
                <option value="">Pick a step…</option>
                {journeySegments.map((s, i) => (
                  <option key={s.id} value={s.id}>
                    {i + 1}. {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cor-issue" className={labelClass}>
                Problem
              </label>
              <select
                id="cor-issue"
                className="input-field"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
              >
                {issueOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cor-fare" className={labelClass}>
                New fare ₱
              </label>
              <input
                id="cor-fare"
                type="number"
                min={0}
                step="0.5"
                className="input-field"
                placeholder="Optional"
                value={suggestedFare}
                onChange={(e) => setSuggestedFare(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cor-landmark" className={labelClass}>
              New landmark
            </label>
            <input
              id="cor-landmark"
              className="input-field"
              placeholder="Optional"
              value={suggestedLandmark}
              onChange={(e) => setSuggestedLandmark(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="cor-desc" className={labelClass}>
              What's wrong? *
            </label>
            <textarea
              id="cor-desc"
              rows={3}
              className="input-field"
              placeholder="Fare is now ₱15, not ₱12…"
              value={correctionDesc}
              onChange={(e) => setCorrectionDesc(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="cor-name" className={labelClass}>
              Your name
            </label>
            <input
              id="cor-name"
              className="input-field"
              placeholder="Paolo M."
              value={segName}
              onChange={(e) => setSegName(e.target.value)}
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm font-bold text-rose-600">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-brand-600 py-3.5 text-base font-extrabold text-white transition-colors hover:bg-brand-700 active:scale-[0.99]"
          >
            Send report
          </button>
        </form>
      )}
    </div>
  )
}
