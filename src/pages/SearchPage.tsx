import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { useLang } from '../lib/i18n'
import { summarizeAll, formatDuration, formatFare } from '../lib/selectors'
import { CORRIDOR } from '../lib/seed'
import { DEMO_PLACES, filterPlaces } from '../lib/places'
import { StatusBadge } from '../components/StatusBadge'
import { SwapIcon, PinIcon } from '../components/icons'

interface PlaceDropdownProps {
  id: string
  label: string
  value: string
  open: boolean
  onOpen: () => void
  onClose: () => void
  onChange: (v: string) => void
}

function PlaceDropdown({
  id,
  label,
  value,
  open,
  onOpen,
  onClose,
  onChange,
}: PlaceDropdownProps) {
  const { t } = useLang()
  const places = filterPlaces(value)

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block text-sm font-extrabold text-gray-900">
        {label}
      </label>
      <input
        id={id}
        className="input-field"
        placeholder={t('search.ph')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onOpen}
        onBlur={onClose}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
      />
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-60 overflow-y-auto rounded-xl border-2 border-gray-200 bg-white py-1 shadow-xl"
        >
          {places.length === 0 && (
            <li className="px-4 py-3 text-sm font-semibold text-gray-500">
              {t('search.nomatch')}
            </li>
          )}
          {places.map((p) => (
            <li key={p}>
              <button
                type="button"
                // mousedown wins the race against input blur; click covers keyboard Enter
                onMouseDown={(e) => {
                  e.preventDefault()
                  onChange(p)
                  onClose()
                }}
                onClick={() => {
                  onChange(p)
                  onClose()
                }}
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-bold text-gray-900 hover:bg-mint-100"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <PinIcon className="h-4 w-4 shrink-0 text-brand-600" />
                  <span className="truncate">{p}</span>
                </span>
                {DEMO_PLACES.has(p) && (
                  <span className="shrink-0 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    {t('search.demo')}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function SearchPage() {
  const { data } = useStore()
  const { t } = useLang()
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [openField, setOpenField] = useState<'from' | 'to' | null>(null)
  const [error, setError] = useState('')

  const summaries = summarizeAll(data.journeys, data.segments)

  const runSearch = (a: string, b: string, journeyId?: string) => {
    if (!a.trim() || !b.trim()) {
      setError(t('search.err.both'))
      return
    }
    if (a.trim().toLowerCase() === b.trim().toLowerCase()) {
      setError(t('search.err.same'))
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
          {t('hero.title')}
        </h1>
        <p className="mt-3 text-lg font-medium text-brand-100">{t('hero.sub')}</p>

        {/* Search card */}
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            runSearch(from, to)
          }}
          className="card relative mt-7 p-5 sm:p-6"
        >
          <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr_auto]">
            <PlaceDropdown
              id="origin"
              label={t('search.from')}
              value={from}
              open={openField === 'from'}
              onOpen={() => setOpenField('from')}
              onClose={() => setOpenField(null)}
              onChange={(v) => {
                setFrom(v)
                if (error) setError('')
              }}
            />

            <button
              type="button"
              onClick={() => {
                setFrom(to)
                setTo(from)
              }}
              aria-label={t('search.swap')}
              className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-mint-100 text-gray-900 ring-2 ring-gray-200 transition-colors hover:bg-brand-100 md:mb-0"
            >
              <SwapIcon className="h-5 w-5 md:rotate-90" />
            </button>

            <PlaceDropdown
              id="destination"
              label={t('search.to')}
              value={to}
              open={openField === 'to'}
              onOpen={() => setOpenField('to')}
              onClose={() => setOpenField(null)}
              onChange={(v) => {
                setTo(v)
                if (error) setError('')
              }}
            />

            <button
              type="submit"
              className="h-[52px] rounded-xl bg-brand-600 px-8 text-base font-extrabold text-white transition-colors hover:bg-brand-700 active:scale-[0.98] md:mb-0"
            >
              {t('search.button')}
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
            {t('how.title')}
          </h2>
          <ol className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { tk: 'how.1.t', dk: 'how.1.d' },
              { tk: 'how.2.t', dk: 'how.2.d' },
              { tk: 'how.3.t', dk: 'how.3.d' },
              { tk: 'how.4.t', dk: 'how.4.d' },
            ].map((step, i) => (
              <li key={step.tk} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-gray-900">{t(step.tk)}</p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-gray-600">
                    {t(step.dk)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Suggested */}
      <section className="mx-auto max-w-5xl px-4 pt-8 pb-16 sm:px-6">
        <h2 className="mb-4 text-xl font-extrabold text-white">{t('suggested.title')}</h2>

        <div className="grid gap-4 md:grid-cols-3">
          {summaries.map((s) => (
            <button
              key={s.journey.id}
              onClick={() => runSearch(CORRIDOR.origin, CORRIDOR.destination, s.journey.id)}
              className={`card p-5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-white ${
                s.status === 'outdated' ? 'opacity-55' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="whitespace-nowrap text-lg font-extrabold text-gray-900">
                  {s.journey.name}
                </h3>
                <StatusBadge status={s.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-extrabold text-gray-900">
                <span className="rounded-lg bg-mint-100 px-2.5 py-1">
                  {formatDuration(s.durationMin)}
                </span>
                <span className="rounded-lg bg-mint-100 px-2.5 py-1">{formatFare(s.fare)}</span>
                <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-gray-700">
                  {s.transfers === 1 ? t('card.transfer1') : t('card.transferN', { n: s.transfers })}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
