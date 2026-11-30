import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store'
import type { Report } from '../lib/types'
import { formatDate } from '../lib/selectors'
import { CORRIDOR } from '../lib/seed'
import { CheckIcon, XIcon } from '../components/icons'

const RESULTS_URL = (journeyId: string) =>
  `/results?from=${encodeURIComponent(CORRIDOR.origin)}&to=${encodeURIComponent(CORRIDOR.destination)}&j=${journeyId}`

function modeShort(mode: string): string {
  return mode.charAt(0).toUpperCase() + mode.slice(1)
}

function TypeChip({ report }: { report: Report }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-extrabold uppercase ${
        report.type === 'correction' ? 'bg-amber-100 text-amber-800' : 'bg-brand-100 text-brand-800'
      }`}
    >
      {report.type === 'correction' ? 'Fix' : 'New'}
    </span>
  )
}

function DiffRow({ label, before, after }: { label: string; before: string; after: string }) {
  return (
    <div>
      <p className="text-xs font-extrabold uppercase text-gray-500">{label}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold">
        <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-gray-500 line-through decoration-rose-400">
          {before}
        </span>
        <span className="text-gray-400" aria-hidden="true">
          →
        </span>
        <span className="rounded-lg bg-brand-100 px-2.5 py-1 text-brand-800 ring-1 ring-brand-200">
          {after}
        </span>
      </p>
    </div>
  )
}

export function ReviewPage() {
  const { data, approveReport, rejectReport, resetDemo, pendingCount } = useStore()
  const [reasons, setReasons] = useState<Record<string, string>>({})

  const pending = data.reports.filter((r) => r.status === 'pending')
  const resolved = data.reports.filter((r) => r.status !== 'pending')
  const approvedCount = data.reports.filter((r) => r.status === 'approved').length
  const rejectedCount = data.reports.filter((r) => r.status === 'rejected').length

  const stats = [
    { label: 'Pending', value: pendingCount, cls: 'bg-amber-100 text-amber-800' },
    { label: 'Approved', value: approvedCount, cls: 'bg-brand-100 text-brand-800' },
    { label: 'Rejected', value: rejectedCount, cls: 'bg-rose-100 text-rose-700' },
  ]

  return (
    <div className="animate-rise mx-auto max-w-3xl px-4 pt-10 pb-16 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Review</h1>
          <p className="mt-2 text-base font-medium text-brand-100">
            Approve to update the routes.
          </p>
        </div>
        <button
          onClick={resetDemo}
          className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/25 hover:bg-white/25"
        >
          Reset
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl px-4 py-3.5 ${s.cls}`}>
            <dt className="text-xs font-extrabold uppercase opacity-70">{s.label}</dt>
            <dd className="mt-0.5 text-3xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-widest text-brand-100">
          Pending
        </h2>

        {pending.length === 0 ? (
          <div className="card px-6 py-10 text-center">
            <p className="text-base font-extrabold text-gray-900">All clear</p>
            <p className="mt-1 text-sm font-medium text-gray-600">
              Nothing to review.{' '}
              <Link to="/contribute" className="font-bold text-brand-600 hover:underline">
                Submit one
              </Link>
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {pending.map((report) => {
              const target = report.segmentId ? data.segments[report.segmentId] : undefined
              const journey = report.journeyId
                ? data.journeys.find((j) => j.id === report.journeyId)
                : undefined
              const newSeg = report.proposal.segment

              return (
                <li key={report.id} className="card overflow-hidden">
                  <div className="border-b border-black/5 bg-mint-50 px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <TypeChip report={report} />
                      <span className="text-sm font-bold text-gray-700">{report.contributor}</span>
                      <span className="text-sm font-medium text-gray-500">
                        · {formatDate(report.createdAt)}
                      </span>
                      {report.issue && (
                        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-gray-700 ring-1 ring-gray-200">
                          {report.issue}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-base font-semibold leading-relaxed text-gray-900">
                      {report.description}
                    </p>
                    {(journey || target) && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {journey && (
                          <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-extrabold text-white">
                            {journey.name}
                          </span>
                        )}
                        {target && (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-gray-700 ring-1 ring-gray-200">
                            {target.title}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="px-5 py-4 sm:px-6">
                    {report.type === 'correction' &&
                      (report.proposal.fare !== undefined || report.proposal.landmark || report.proposal.note) && (
                        <div className="mb-4 space-y-3 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-100">
                          {report.proposal.fare !== undefined && target && (
                            <DiffRow label="Fare" before={`₱${target.fare}`} after={`₱${report.proposal.fare}`} />
                          )}
                          {report.proposal.landmark && (
                            <DiffRow
                              label="Landmark"
                              before={target?.landmark ?? '—'}
                              after={report.proposal.landmark}
                            />
                          )}
                          {report.proposal.note && (
                            <DiffRow label="Note" before={target?.note ?? '—'} after={report.proposal.note} />
                          )}
                        </div>
                      )}

                    {report.type === 'new-segment' && newSeg && (
                      <div className="mb-4 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-100">
                        <p className="text-base font-extrabold text-gray-900">{newSeg.title}</p>
                        <p className="text-sm font-semibold text-gray-600">
                          {newSeg.from} → {newSeg.to}
                        </p>
                        <p className="mt-1 text-sm font-bold text-gray-900">
                          {modeShort(newSeg.mode)} · {newSeg.fare > 0 ? `₱${newSeg.fare}` : 'Free'} ·{' '}
                          {newSeg.durationMin} min
                        </p>
                        {report.journeyId && (
                          <p className="mt-1 text-sm font-semibold text-gray-600">
                            {report.insertAfterId
                              ? `Insert after: ${data.segments[report.insertAfterId]?.title ?? 'unknown step'}`
                              : 'Insert at the start'}
                          </p>
                        )}
                        {!report.journeyId && (
                          <p className="mt-1 text-sm font-semibold text-amber-700">
                            No route — approving adds it to the pool only.
                          </p>
                        )}
                      </div>
                    )}

                    <input
                      className="input-field mb-3"
                      placeholder="Reject reason (optional)"
                      value={reasons[report.id] ?? ''}
                      onChange={(e) => setReasons({ ...reasons, [report.id]: e.target.value })}
                    />
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => approveReport(report.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-base font-extrabold text-white transition-colors hover:bg-brand-700 active:scale-[0.98]"
                      >
                        <CheckIcon className="h-5 w-5" />
                        Approve
                      </button>
                      <button
                        onClick={() => rejectReport(report.id, reasons[report.id])}
                        className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-6 py-3 text-base font-extrabold text-gray-900 transition-colors hover:bg-gray-200 active:scale-[0.98]"
                      >
                        <XIcon className="h-5 w-5" />
                        Reject
                      </button>
                      {report.journeyId && (
                        <Link
                          to={RESULTS_URL(report.journeyId)}
                          className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-6 py-3 text-base font-extrabold text-gray-900 transition-colors hover:bg-gray-200 active:scale-[0.98]"
                        >
                          View route
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {resolved.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-sm font-extrabold uppercase tracking-widest text-brand-100">
            Done
          </h2>
          <ul className="space-y-3">
            {resolved.map((report) => (
              <li key={report.id} className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <TypeChip report={report} />
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-extrabold uppercase ${
                        report.status === 'approved'
                          ? 'bg-brand-600 text-white'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {report.status}
                    </span>
                    <span className="text-sm font-medium text-gray-500">{report.contributor}</span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-gray-800">
                    {report.description}
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {report.resolvedAt && formatDate(report.resolvedAt)}
                    {report.resolutionNote && ` · ${report.resolutionNote}`}
                  </p>
                </div>
                {report.status === 'approved' && report.journeyId && (
                  <Link
                    to={RESULTS_URL(report.journeyId)}
                    className="shrink-0 rounded-lg bg-brand-100 px-3.5 py-2 text-xs font-extrabold text-brand-800 hover:bg-brand-200"
                  >
                    View route
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
