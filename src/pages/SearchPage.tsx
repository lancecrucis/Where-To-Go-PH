import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { summarizeAll, formatDuration, formatFare } from '../lib/selectors'
import { CORRIDOR } from '../lib/seed'
import { StatusBadge } from '../components/StatusBadge'
import { SwapIcon } from '../components/icons'

export function SearchPage() {
  const { data } = useStore()
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [error, setError] = useState('')

  const summaries = summarizeAll(data.journeys, data.segments)

  const runSearch = (a: string, b: string, journeyId?: string) => {
    if (!a.trim() || !b.trim()) {
      setError('Enter both places.')
      return
    }
    if (a.trim().toLowerCase() === b.trim().toLowerCase()) {
      setError('Pick two different places.')
      return
    }
    setError('')
    const params = new URLSearchParams({ from: a.trim(), to: b.trim() })
    if (journeyId) params.set('j', journeyId)
    navigate(`/results?${params.toString()}`)
  }

  return (
    <div className="animate-rise">
      {/* Hero on green */}
      <section className="mx-auto max-w-5xl px-4 pt-12 pb-6 sm:px-6">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          Where to go?
        </h1>
        <p className="mt-3 text-lg font-medium text-brand-100">
          Step-by-step commutes, built by riders.
        </p>

        {/* Search card */}
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            runSearch(from, to)
          }}
          className="card mt-7 p-5 sm:p-6"
        >
          <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr_auto]">
            <div>
              <label htmlFor="origin" className="mb-1.5 block text-sm font-extrabold text-gray-900">
                From
              </label>
              <input
                id="origin"
                className="input-field"
                placeholder="Cubao, Quezon City"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="off"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setFrom(to)
                setTo(from)
              }}
              aria-label="Swap"
              className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-mint-100 text-gray-900 ring-2 ring-gray-200 transition-colors hover:bg-brand-100 md:mb-0"
            >
              <SwapIcon className="h-5 w-5 md:rotate-90" />
            </button>

            <div>
              <label htmlFor="destination" className="mb-1.5 block text-sm font-extrabold text-gray-900">
                To
              </label>
              <input
                id="destination"
                className="input-field"
                placeholder="Ayala Avenue, Makati"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value)
                  if (error) setError('')
                }}
                autoComplete="off"
              />
            </div>

            <button
              type="submit"
              className="h-[52px] rounded-xl bg-brand-600 px-8 text-base font-extrabold text-white transition-colors hover:bg-brand-700 active:scale-[0.98] md:mb-0"
            >
              Search
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm font-bold text-rose-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => runSearch(CORRIDOR.origin, CORRIDOR.destination)}
            className="mt-4 rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"
          >
            {CORRIDOR.origin} → {CORRIDOR.destination}
          </button>
        </form>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 pt-2 sm:px-6">
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-extrabold uppercase tracking-wide text-gray-900">
            How it works
          </h2>
          <ol className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Enter your trip',
                detail: 'Type where you start and where you’re going, or tap the demo route above.',
              },
              {
                title: 'Compare routes',
                detail: 'Each route shows total time, fare estimate and how many transfers.',
              },
              {
                title: 'Check the badges',
                detail: 'Green = community confirmed · Yellow = unverified · Red = outdated.',
              },
              {
                title: 'Fix what’s wrong',
                detail: 'Wrong fare or landmark? Send a fix in Contribute, then approve it in Review.',
              },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-gray-900">{step.title}</p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-gray-600">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Suggested */}
      <section className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6">
        <h2 className="mb-4 text-xl font-extrabold text-white">Suggested</h2>

        <div className="grid gap-4 md:grid-cols-3">
          {summaries.map((s) => (
            <button
              key={s.journey.id}
              onClick={() => runSearch(CORRIDOR.origin, CORRIDOR.destination, s.journey.id)}
              className="card p-5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-white"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="whitespace-nowrap text-lg font-extrabold text-gray-900">{s.journey.name}</h3>
                <StatusBadge status={s.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-extrabold text-gray-900">
                <span className="rounded-lg bg-mint-100 px-2.5 py-1">
                  {formatDuration(s.durationMin)}
                </span>
                <span className="rounded-lg bg-mint-100 px-2.5 py-1">{formatFare(s.fare)}</span>
                <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-gray-700">
                  {s.transfers} {s.transfers === 1 ? 'transfer' : 'transfers'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
