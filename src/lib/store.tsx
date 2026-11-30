import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { AppData, Report, Segment, SegmentStatus } from './types'
import { createSeedData } from './seed'

const STORAGE_KEY = 'wheretogo.v2'

/** What an approval changed, for Kabayo to narrate. */
export interface ApprovalResult {
  headline: string
  change: string
  allConfirmed: boolean
  contributor: string
  journeyId?: string
  prevFare?: number
  nextFare?: number
}

/** Set when a moderator approval changes a journey: drives the paint-over on map and panel. */
export interface LastUpdate {
  journeyId?: string
  segmentId?: string
  prevFare: number
  at: number
}

interface StoreValue {
  data: AppData
  pendingCount: number
  lastUpdate: LastUpdate | null
  addReport: (report: Report) => void
  approveReport: (id: string) => ApprovalResult | null
  rejectReport: (id: string) => void
  thankContributor: (segmentId: string) => void
  markAccurate: (segmentId: string) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function loadData(): AppData {
  const seed = createSeedData()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppData>
      if (parsed.segments && parsed.journeys && parsed.reports) {
        return {
          segments: parsed.segments,
          journeys: parsed.journeys,
          reports: parsed.reports,
          riders: parsed.riders ?? seed.riders,
          thanked: parsed.thanked ?? [],
          checked: parsed.checked ?? [],
        }
      }
    }
  } catch {
    // Corrupt storage: fall through to a fresh seed.
  }
  return seed
}

function journeyStatus(segs: Segment[]): SegmentStatus {
  if (segs.some((s) => s.status === 'outdated')) return 'outdated'
  if (segs.some((s) => s.status === 'unverified')) return 'unverified'
  return 'confirmed'
}

/**
 * Applies a reviewer approval to the data: rewrites the segment (keeping what it painted over),
 * credits the rider, and reports what changed. Pure, so it can be reasoned about and checked.
 */
export function applyApproval(
  data: AppData,
  id: string,
  today: string = new Date().toISOString().slice(0, 10),
): { data: AppData; result: ApprovalResult; update: LastUpdate | null } | null {
  const report = data.reports.find((r) => r.id === id)
  if (!report || report.status !== 'pending') return null

  const segments = { ...data.segments }
  const riders = { ...data.riders }
  let headline = 'Fix approved'
  let change = 'Community data refreshed.'
  let allConfirmed = false
  let nextUpdate: LastUpdate | null = null

  riders[report.contributor] = (riders[report.contributor] ?? 0) + 10
  let prevFareOut: number | undefined
  let nextFareOut: number | undefined

  if (report.type === 'correction' && report.segmentId) {
    const seg = segments[report.segmentId]
    if (seg) {
      const fareChanged = report.proposal.fare !== undefined && report.proposal.fare !== seg.fare
      const landmarkChanged =
        Boolean(report.proposal.landmark) && report.proposal.landmark !== seg.landmark
      segments[seg.id] = {
        ...seg,
        fare: report.proposal.fare ?? seg.fare,
        landmark: report.proposal.landmark ?? seg.landmark,
        note: report.proposal.note ?? seg.note,
        status: 'confirmed',
        updatedAt: today,
        correctedAt: today,
        correctedBy: report.contributor,
        previous: {
          fare: fareChanged ? seg.fare : seg.previous?.fare,
          landmark: landmarkChanged ? seg.landmark : seg.previous?.landmark,
        },
      }
      const parts: string[] = []
      if (fareChanged) parts.push(`fare ₱${seg.fare} → ₱${report.proposal.fare}`)
      if (landmarkChanged) parts.push('landmark repainted')
      change = `${seg.title}: ${parts.length ? parts.join(', ') : 'details updated'}.`
      nextUpdate = { segmentId: seg.id, prevFare: 0, at: Date.now() }
    }
  }

  if (report.type === 'new-segment' && report.proposal.segment) {
    const draft = report.proposal.segment
    const newId = `seg-${Date.now().toString(36)}`
    segments[newId] = {
      id: newId,
      mode: draft.mode,
      title: draft.title,
      from: draft.from,
      to: draft.to,
      landmark: draft.landmark,
      fare: draft.fare,
      durationMin: draft.durationMin,
      status: 'unverified',
      contributor: report.contributor,
      updatedAt: today,
      note: draft.note,
    }
    headline = 'New ride added'
    change = `${draft.title} joins the community pool, unverified until riders check it.`
  }

  if (report.journeyId) {
    const journey = data.journeys.find((j) => j.id === report.journeyId)
    if (journey) {
      const before = journey.segmentIds
        .map((sid) => data.segments[sid])
        .filter((s): s is Segment => Boolean(s))
      const after = journey.segmentIds
        .map((sid) => segments[sid])
        .filter((s): s is Segment => Boolean(s))
      const prevFare = before.reduce((sum, s) => sum + s.fare, 0)
      prevFareOut = prevFare
      nextFareOut = after.reduce((sum, s) => sum + s.fare, 0)
      const status = journeyStatus(after)
      headline = `${journey.name} repainted`
      nextUpdate = {
        journeyId: journey.id,
        segmentId: report.segmentId,
        prevFare,
        at: Date.now(),
      }
      allConfirmed = status === 'confirmed' && report.type === 'correction'
    }
  }

  const reports = data.reports.map((r) =>
    r.id === id
      ? { ...r, status: 'approved' as const, resolvedAt: today, resolutionNote: 'Approved by reviewer' }
      : r,
  )
  return {
    data: { ...data, segments, reports, riders },
    update: nextUpdate,
    result: {
      headline,
      change,
      allConfirmed,
      contributor: report.contributor,
      journeyId: report.journeyId,
      prevFare: prevFareOut,
      nextFare: nextFareOut,
    },
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())
  const [lastUpdate, setLastUpdateState] = useState<LastUpdate | null>(null)
  const updateTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setLastUpdate = useCallback((u: LastUpdate | null) => {
    setLastUpdateState(u)
    if (updateTimer.current) clearTimeout(updateTimer.current)
    if (u) updateTimer.current = setTimeout(() => setLastUpdateState(null), 20000)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const addReport = useCallback((report: Report) => {
    setData((prev) => ({ ...prev, reports: [report, ...prev.reports] }))
  }, [])

  const rejectReport = useCallback(
    (id: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setData((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === id
            ? { ...r, status: 'rejected', resolvedAt: today, resolutionNote: 'Rejected by reviewer' }
            : r,
        ),
      }))
    },
    [],
  )

  const approveReport = useCallback(
    (id: string): ApprovalResult | null => {
      const out = applyApproval(data, id)
      if (!out) return null
      setData(out.data)
      if (out.update) setLastUpdate(out.update)
      return out.result
    },
    [data, setLastUpdate],
  )

  const thankContributor = useCallback(
    (segmentId: string) => {
      const seg = data.segments[segmentId]
      if (!seg || data.thanked.includes(segmentId)) return
      setData((prev) => ({
        ...prev,
        thanked: [...prev.thanked, segmentId],
        riders: { ...prev.riders, [seg.contributor]: (prev.riders[seg.contributor] ?? 0) + 5 },
      }))
    },
    [data],
  )

  const markAccurate = useCallback(
    (segmentId: string) => {
      const seg = data.segments[segmentId]
      if (!seg || data.checked.includes(segmentId)) return
      setData((prev) => ({ ...prev, checked: [...prev.checked, segmentId] }))
    },
    [data],
  )

  const resetDemo = useCallback(() => {
    setData(createSeedData())
    setLastUpdate(null)
  }, [setLastUpdate])

  const pendingCount = useMemo(
    () => data.reports.filter((r) => r.status === 'pending').length,
    [data.reports],
  )

  const value: StoreValue = {
    data,
    pendingCount,
    lastUpdate,
    addReport,
    approveReport,
    rejectReport,
    thankContributor,
    markAccurate,
    resetDemo,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
