import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { CORRIDOR, createSeedData } from '../lib/seed'
import { formatDate, formatFare } from '../lib/selectors'
import { prefersReducedMotion } from '../lib/useCountUp'
import type { TransportMode } from '../lib/types'
import { Kabayo } from '../components/Kabayo'
import { ModeArt } from '../components/ModeArt'
import { TrustPlate } from '../components/TrustPlate'
import { Wordmark } from '../components/Wordmark'
import { ArrowRightIcon, FlagIcon, ModeIcon, SwapIcon } from '../components/icons'

const SEED = createSeedData()
const short = (s: string) => s.split(',')[0].trim().toUpperCase()

/* ------------------------------------------------------------ scroll reveal */

/**
 * Content is visible by default. On mount, anything below the fold is parked (faded and
 * lowered, or clipped for painted headings) and released as it scrolls into view.
 */
function useReveal() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
    const fold = window.innerHeight * 0.92
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            ;(e.target as HTMLElement).dataset.reveal = 'shown'
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' },
    )
    for (const el of els) {
      if (el.getBoundingClientRect().top > fold) {
        el.dataset.reveal = 'waiting'
        io.observe(el)
      }
    }
    return () => io.disconnect()
  }, [])
}

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as React.CSSProperties

/* ------------------------------------------------------------ trip form (hero windows + close) */

function TripForm({ from, to, setFrom, setTo, tone, onDepart }: {
  from: string
  to: string
  setFrom: (v: string) => void
  setTo: (v: string) => void
  tone: 'windows' | 'board'
  /** Plays a departure before navigating; calls go() when done. */
  onDepart?: (go: () => void) => void
}) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [turns, setTurns] = useState(0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!from.trim() || !to.trim()) return setError('Add where you start and where you’re going.')
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) return setError('Pick two different places.')
    setError('')
    const go = () => navigate(`/app?${new URLSearchParams({ from: from.trim(), to: to.trim() }).toString()}`)
    if (onDepart && !prefersReducedMotion()) onDepart(go)
    else go()
  }

  const win = tone === 'windows' ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-ink'
  const sub = tone === 'windows' ? 'text-green-300' : 'text-mist-700'
  const cta =
    tone === 'windows'
      ? 'bg-white text-green-700 hover:bg-green-100'
      : 'bg-ink text-white hover:bg-ink-700'
  const id = tone

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
        <label className={`on-ink flex h-[76px] min-w-0 flex-1 flex-col justify-center rounded-full border-2 px-7 lg:h-[88px] ${win} has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-white`}>
          <span className={`text-[12px] font-extrabold uppercase tracking-[0.1em] ${sub}`}>From</span>
          <input
            id={`${id}-from`}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            autoComplete="off"
            placeholder="Cubao, Quezon City"
            className="w-full bg-transparent text-[20px] font-extrabold outline-none placeholder:text-mist-400 lg:text-[22px]"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setFrom(to)
            setTo(from)
            setTurns((t) => t + 1)
          }}
          aria-label="Swap start and destination"
          className="z-10 mx-auto -my-5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white hover:bg-green-100 lg:-mx-6 lg:my-0"
        >
          <SwapIcon
            className="h-5 w-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:rotate-90"
            style={{ transform: `rotate(${turns * 180 + 90}deg)` }}
          />
        </button>
        <label className={`on-ink flex h-[76px] min-w-0 flex-1 flex-col justify-center rounded-full border-2 px-7 lg:h-[88px] ${win} has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-white`}>
          <span className={`text-[12px] font-extrabold uppercase tracking-[0.1em] ${sub}`}>To</span>
          <input
            id={`${id}-to`}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            autoComplete="off"
            placeholder="Ayala Avenue, Makati"
            className="w-full bg-transparent text-[20px] font-extrabold outline-none placeholder:text-mist-400 lg:text-[22px]"
          />
        </label>
        <button
          type="submit"
          className={`group flex h-[76px] shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink px-9 text-[20px] font-extrabold lg:h-[88px] lg:text-[22px] ${cta}`}
        >
          Find my route
          <ArrowRightIcon className="h-6 w-6 transition-transform group-hover:translate-x-1" strokeWidth={2.75} />
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-[14px] font-extrabold text-alert-600 ring-2 ring-ink">
          {error}
        </p>
      )}
    </form>
  )
}

/* ------------------------------------------------------------ hero: the jeepney flank */

function Wheel({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`absolute ${className}`}>
      <svg viewBox="0 0 100 100" className="scroll-wheel h-full w-full">
        <circle cx="50" cy="50" r="48" fill="#0a2416" />
        <circle cx="50" cy="50" r="27" fill="#fff" />
        <g stroke="#0a2416" strokeWidth="5" strokeLinecap="round">
          <path d="M50 27v46M27 50h46M34 34l32 32M66 34L34 66" />
        </g>
        <circle cx="50" cy="50" r="8" fill="#0e7a42" stroke="#0a2416" strokeWidth="3" />
      </svg>
    </span>
  )
}

function Hero() {
  const { pendingCount } = useStore()
  const [from, setFrom] = useState<string>(CORRIDOR.origin)
  const [to, setTo] = useState<string>(CORRIDOR.destination)
  const [departing, setDeparting] = useState(false)
  const board = `${short(from) || 'FROM'} — ${short(to) || 'TO'}`
  const size =
    board.length <= 14
      ? 'text-[clamp(2.6rem,6vw,5rem)]'
      : board.length <= 22
        ? 'text-[clamp(2.2rem,4.4vw,3.9rem)]'
        : 'text-[clamp(1.8rem,3.2vw,2.9rem)]'

  const depart = (go: () => void) => {
    setDeparting(true)
    window.setTimeout(go, 720)
  }

  return (
    <section className="relative overflow-x-clip pb-20 lg:h-[684px] lg:pb-0">
      {/* outer: the departure on click; inner: the drive as the page scrolls */}
      <div
        className={`relative mx-4 mt-4 transition-transform duration-700 ease-[cubic-bezier(0.55,0,0.8,0.2)] lg:absolute lg:top-5 lg:right-[-16rem] lg:left-10 lg:m-0 lg:h-[560px] ${
          departing ? '-translate-x-[130vw]' : ''
        }`}
      >
        <div className="scroll-drive rivets relative h-full rounded-[32px] border-2 border-ink px-5 pt-5 pb-24 lg:rounded-tl-[120px] lg:rounded-tr-none lg:rounded-br-none lg:rounded-bl-[40px] lg:border-r-0 lg:px-0 lg:pt-0 lg:pb-0">
          <div className="relative z-10 grid gap-5 lg:grid-cols-[150px_minmax(0,1fr)_220px] lg:gap-x-6 lg:pt-11 lg:pr-[calc(16rem+56px)] lg:pl-5">
            <div className="flex items-end justify-between lg:row-span-2 lg:block">
              <Kabayo pose="wave" className="h-24 w-24 lg:h-[150px] lg:w-[150px]" />
            </div>

            <div className="rounded-[22px] border-[5px] border-ink bg-white px-5 pt-4 pb-5 lg:px-9 lg:pt-5 lg:pb-6">
              <p aria-hidden="true" className={`overflow-hidden font-sign leading-[0.95] whitespace-nowrap text-green-700 sign-shade ${size}`}>
                {board}
              </p>
              <h1 className="mt-3 text-[20px] font-extrabold leading-tight text-ink lg:text-[28px]">
                Step-by-step commutes, checked by riders.
              </h1>
            </div>

            <Link
              to={`/app?${new URLSearchParams({ ask: 'Show fixes waiting for review' })}`}
              className="group self-start rounded-2xl text-white lg:pt-2 lg:text-right"
            >
              <span className="block font-sign text-[44px] leading-none sign-shade-ink lg:text-[54px]">
                No. {String(pendingCount).padStart(2, '0')}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[16px] font-extrabold group-hover:underline">
                fixes waiting for review
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>

            <div className="lg:col-span-2 lg:col-start-2 lg:mt-5">
              <TripForm from={from} to={to} setFrom={setFrom} setTo={setTo} tone="windows" onDepart={depart} />
            </div>
          </div>

          {/* painted stripes run off the right edge */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-14 flex flex-col gap-2 lg:top-[418px] lg:bottom-auto">
            <span className="h-4 bg-white lg:h-[22px]" />
            <span className="h-4 bg-green-300 lg:h-[22px]" />
            <span className="h-2 bg-ink" />
          </div>

          <Wheel className="-bottom-12 left-10 h-24 w-24 lg:-bottom-[75px] lg:left-[220px] lg:h-[150px] lg:w-[150px]" />
          <Wheel className="right-10 -bottom-12 h-24 w-24 lg:right-[calc(16rem+256px)] lg:-bottom-[75px] lg:h-[150px] lg:w-[150px]" />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ fix, painted in */

function FixDemo() {
  const report = SEED.reports.find((r) => r.id === 'rep-fare-ortigas-ayala')!
  const seg = SEED.segments[report.segmentId!]
  const newFare = report.proposal.fare!
  const [after, setAfter] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const played = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !played.current) {
          played.current = true
          window.setTimeout(() => setAfter(true), prefersReducedMotion() ? 0 : 1100)
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const replay = () => {
    setAfter(false)
    window.setTimeout(() => setAfter(true), prefersReducedMotion() ? 0 : 900)
  }

  return (
    <div ref={ref} className="rounded-[26px] border-2 border-ink bg-white p-5 text-ink lg:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white">
          <ModeIcon mode="jeepney" className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[18px] font-extrabold leading-snug">{seg.title}</p>
          <p className="text-[14px] font-semibold text-mist-700">
            {seg.from} → {seg.to}
          </p>
        </div>
        <span key={after ? 'c' : 'o'} className={after ? 'animate-stamp' : ''}>
          <TrustPlate status={after ? 'confirmed' : 'outdated'} size="md" />
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-mist-700">Fare</span>
        {after ? (
          <span className="flex items-center gap-3 font-sign text-[44px] leading-none">
            <s className="text-mist-400 decoration-alert decoration-[6px]">{formatFare(seg.fare)}</s>
            <span key="new" className="animate-paint-in rounded-xl border-[3px] border-ink bg-green-300 px-3 py-1">
              {formatFare(newFare)}
            </span>
          </span>
        ) : (
          <span className="font-sign text-[44px] leading-none">{formatFare(seg.fare)}</span>
        )}
      </div>

      <p className="mt-5 rounded-2xl bg-mist-100 px-4 py-3 text-[15px] font-semibold leading-relaxed">
        {after ? (
          <>
            Fixed by <span className="font-brush text-[24px] leading-none text-green-700">{report.contributor}</span> · approved by
            a reviewer · <span className="font-extrabold">Salamat, +10 points</span>
          </>
        ) : (
          <>
            <span className="font-extrabold">{report.contributor}</span> reported on {formatDate(report.createdAt)}: “{report.description}”
          </>
        )}
      </p>

      <button
        type="button"
        onClick={replay}
        className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-2 text-[14px] font-extrabold hover:bg-green-100"
      >
        Play it again
      </button>
    </div>
  )
}

/* ------------------------------------------------------------ page */

const MODE_TILES: { mode: TransportMode; name: string; fact: string; big?: boolean }[] = [
  {
    mode: 'jeepney',
    name: 'Jeepney',
    fact: 'Look for the “Cubao–Ortigas” placard on Aurora Blvd. ₱13 to Ortigas Crossing, last trip around 9 PM.',
    big: true,
  },
  { mode: 'mrt', name: 'MRT-3', fact: 'Cubao to Ayala in 18 minutes. ₱17 with a beep card.' },
  { mode: 'bus', name: 'EDSA Carousel', fact: 'The median bus lane. Distance-based fare, about ₱23.' },
  { mode: 'tricycle', name: 'Tricycle', fact: 'Gateway Mall to Cubao MRT-3, ₱10 when shared.' },
  { mode: 'walk', name: 'Walk', fact: 'Underpasses and footpaths, with the landmark to look for.' },
]

const TRUST_ROWS = [
  {
    status: 'confirmed' as const,
    meaning: 'Riders checked it recently.',
    example: `MRT-3 Cubao → Ayala: ₱17, checked ${formatDate(SEED.segments['seg-mrt-cubao-to-ayala'].updatedAt)} by Ana L.`,
  },
  {
    status: 'unverified' as const,
    meaning: 'Sent in, not yet checked by other riders.',
    example: 'EDSA Carousel Cubao → Ayala: about ₱23, distance-based. Confirm with the driver before tapping.',
  },
  {
    status: 'outdated' as const,
    meaning: 'Something changed and nobody has re-checked it.',
    example: 'Jeepney Ortigas → Ayala: listed ₱12, last verified in April. Riders report ₱15.',
  },
]

export function LandingPage() {
  useReveal()

  return (
    <div className="min-h-screen overflow-x-clip bg-white">
      <header className="flex h-[76px] items-center justify-between gap-4 px-4 lg:px-14">
        <Link to="/" aria-label="Where To Go PH home" className="rounded-lg">
          <Wordmark />
        </Link>
        <nav className="flex items-center gap-2 lg:gap-6" aria-label="Main">
          <a href="#fix" className="hidden text-[15px] font-extrabold hover:underline sm:inline">
            How fixes work
          </a>
          <Link
            to="/app"
            className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-green-600 px-5 text-[15px] font-extrabold text-white hover:bg-green-700 lg:px-6"
          >
            Open the app
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </nav>
      </header>

      <main>
        <Hero />

        <section id="fix" className="on-ink scroll-mt-4 bg-ink px-5 py-16 text-white lg:px-14 lg:py-24">
          <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-16">
            <div>
              <h2 data-reveal="" data-reveal-kind="paint" className="font-sign text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02] text-green-300">
                Riders fix it. Everyone rides it.
                <span aria-hidden="true" className="paint-bar" />
              </h2>
              <p data-reveal="" style={delay(120)} className="mt-5 max-w-[46ch] text-[18px] font-medium leading-relaxed text-mist-300">
                Fares go up, elevators close, a jeepney stop moves. Any rider can tell Kabayo what changed. A reviewer checks
                it, the route repaints for everyone, and the old value stays visible so you know exactly what changed.
              </p>
              <Link
                to={`/app?${new URLSearchParams({ ask: 'Show fixes waiting for review' })}`}
                className="group mt-7 inline-flex items-center gap-2 text-[17px] font-extrabold text-green-300 underline decoration-2 underline-offset-4 hover:text-white"
              >
                Approve one yourself
                <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div data-reveal="" style={delay(200)}>
              <FixDemo />
            </div>
          </div>
        </section>

        <section className="px-5 py-16 lg:px-14 lg:py-24">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[480px_minmax(0,1fr)] lg:gap-20">
            <figure className="space-y-3" aria-label="A conversation with Kabayo">
              <p data-reveal="" className="ml-auto w-fit max-w-[85%] rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[16px] font-semibold text-white">
                The Ortigas–Ayala jeep is ₱15 now
              </p>
              <div data-reveal="" style={delay(350)} className="flex gap-2.5">
                <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-white">
                  <Kabayo pose="cheer" className="h-[3.25rem] w-[3.25rem] translate-y-1.5" />
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="rounded-[20px] rounded-tl-md border-2 border-ink bg-white px-4 py-3 text-[16px] leading-relaxed">
                    Got it: <strong className="font-extrabold">Jeepney Ortigas → Ayala</strong> is ₱15 now, not ₱12. I drafted the
                    fix below. Add your name for the credit, then send it.
                  </p>
                  <div className="rounded-[20px] border-2 border-ink bg-green-100 p-4">
                    <p className="text-[15px] font-extrabold">Report: Jeepney Ortigas → Ayala</p>
                    <p className="mt-1 text-[14px] font-semibold text-mist-700">Wrong fare · now ₱15</p>
                    <span className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full border-2 border-ink bg-green-600 text-[15px] font-extrabold text-white">
                      <FlagIcon className="h-5 w-5" />
                      Send for review
                    </span>
                  </div>
                </div>
              </div>
            </figure>
            <div>
              <h2 data-reveal="" data-reveal-kind="paint" className="font-sign text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02] text-green-700">
                Just ask Kabayo.
                <span aria-hidden="true" className="paint-bar" />
              </h2>
              <p data-reveal="" style={delay(120)} className="mt-5 max-w-[48ch] text-[18px] font-medium leading-relaxed text-mist-700">
                Kabayo is the hood horse every jeepney carries, now riding along with you. Ask for the fastest or cheapest way,
                where to get off, or what rush hour does to your trip. The answer lands on the map, step by step, and when
                something has changed, Kabayo drafts the fix for review.
              </p>
              <Link
                to="/app"
                className="group mt-8 inline-flex h-14 items-center gap-2 rounded-full border-2 border-ink bg-green-600 px-7 text-[17px] font-extrabold text-white hover:bg-green-700"
              >
                Ask Kabayo
                <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        <section className="rivets-pale border-y-2 border-ink px-5 py-16 lg:px-14 lg:py-24">
          <div className="mx-auto max-w-[1240px]">
            <h2 data-reveal="" data-reveal-kind="paint" className="font-sign text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02] text-green-700">
              Every step says how sure it is.
                <span aria-hidden="true" className="paint-bar" />
              </h2>
            <ul className="mt-10 overflow-hidden rounded-[26px] border-2 border-ink bg-white">
              {TRUST_ROWS.map((row, i) => (
                <li
                  key={row.status}
                  data-reveal=""
                  style={delay(i * 130)}
                  className={`grid gap-3 px-5 py-6 lg:grid-cols-[240px_minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-8 lg:px-8 ${
                    i > 0 ? 'border-t-2 border-ink' : ''
                  }`}
                >
                  <span>
                    <TrustPlate status={row.status} size="lg" />
                  </span>
                  <p className="text-[20px] font-extrabold leading-snug">{row.meaning}</p>
                  <p className="text-[15px] font-semibold leading-relaxed text-mist-700">{row.example}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-5 py-16 lg:px-14 lg:py-24">
          <div className="mx-auto max-w-[1240px]">
            <h2 data-reveal="" data-reveal-kind="paint" className="font-sign text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02] text-green-700">
              Every ride on the corridor.
                <span aria-hidden="true" className="paint-bar" />
              </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
              {MODE_TILES.map((t, i) => (
                <li
                  key={t.mode}
                  data-reveal=""
                  style={delay(i * 110)}
                  className={`on-ink flex flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-5 text-white lg:p-6 ${
                    t.big ? 'sm:col-span-2 lg:row-span-2' : ''
                  }`}
                >
                  <div>
                    <h3 className={`font-sign leading-none ${t.big ? 'text-[34px] text-green-300' : 'text-[22px]'}`}>{t.name}</h3>
                    <p className={`mt-3 font-semibold leading-relaxed text-mist-300 ${t.big ? 'max-w-[34ch] text-[17px]' : 'text-[14px]'}`}>
                      {t.fact}
                    </p>
                  </div>
                  <div data-reveal="" data-reveal-kind="drive" style={delay(i * 110 + 250)}>
                    <ModeArt mode={t.mode} className={t.big ? 'mt-8 w-full' : 'mt-4 ml-auto w-[78%]'} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/*<section className="border-y-2 border-ink bg-green-600 px-5 py-16 text-white lg:px-14 lg:py-20">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-8 lg:flex-row lg:items-end">
            <div className="flex-1">
              <h2 data-reveal="" data-reveal-kind="paint" className="font-sign text-[clamp(2.4rem,5vw,4.2rem)] leading-[1] sign-shade-ink">
                Saan ka papunta?
                <span aria-hidden="true" className="paint-bar" />
              </h2>
              <p className="mt-3 text-[18px] font-bold">Where to? Start with a trip and Kabayo takes it from there.</p>
              <div className="mt-8">
                <TripForm from={from} to={to} setFrom={setFrom} setTo={setTo} tone="board" />
              </div>
            </div>
            <div data-reveal="" style={delay(200)} className="hidden shrink-0 lg:block">
              <Kabayo pose="cheer" className="h-[190px] w-[190px]" />
            </div>
          </div>
        </section>*/}
      </main>

      <footer className="on-ink bg-ink px-5 py-10 text-white lg:px-14">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <Wordmark tone="light" />
          <nav className="flex gap-6 text-[15px] font-extrabold" aria-label="Footer">
            <Link to="/app" className="hover:text-green-300">
              Open the app
            </Link>
            <Link to={`/app?${new URLSearchParams({ ask: 'Show fixes waiting for review' })}`} className="hover:text-green-300">
              Fixes waiting
            </Link>
          </nav>
          <p className="max-w-[44ch] text-[13px] font-semibold text-mist-400">
            Fares are community estimates for the EDSA corridor between Cubao and Ayala Avenue.
          </p>
        </div>
      </footer>
    </div>
  )
}
