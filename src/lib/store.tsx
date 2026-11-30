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
import type { AppData, Report, Segment } from './types'
import { createSeedData } from './seed'

const STORAGE_KEY = 'commuteguide.v1'

interface Toast {
  id: number
  message: string
  detail?: string
}

/** Set when a moderator approval changes a journey — drives the results-page delta animation. */
export interface LastUpdate {
  journeyId: string
  prevFare: number
  at: number
}

interface StoreValue {
  data: AppData
  pendingCount: number
  lastUpdate: LastUpdate | null
  addReport: (report: Report) => void
  approveReport: (id: string) => { journeyName?: string; summaryLine?: string }
  rejectReport: (id: string, reason?: string) => void
  resetDemo: () => void
  toast: Toast | null
  showToast: (message: string, detail?: string) => void
  dismissToast: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppData
      if (parsed.segments && parsed.journeys && parsed.reports) return parsed
    }
  } catch {
    // Corrupt storage — fall through to a fresh seed.
  }
  return createSeedData()
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())
  const [toast, setToast] = useState<Toast | null>(null)
  const [lastUpdate, setLastUpdateState] = useState<LastUpdate | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const updateTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastSeq = useRef(0)

  const setLastUpdate = useCallback((u: LastUpdate | null) => {
    setLastUpdateState(u)
    if (updateTimer.current) clearTimeout(updateTimer.current)
    if (u) {
      updateTimer.current = setTimeout(() => setLastUpdateState(null), 20000)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast(null)
  }, [])

  const showToast = useCallback(
    (message: string, detail?: string) => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
      const id = ++toastSeq.current
      setToast({ id, message, detail })
      toastTimer.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current))
      }, 5000)
    },
    [],
  )

  const addReport = useCallback((report: Report) => {
    setData((prev) => ({ ...prev, reports: [report, ...prev.reports] }))
  }, [])

  const rejectReport = useCallback(
    (id: string, reason?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setData((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === id
            ? { ...r, status: 'rejected', resolvedAt: today, resolutionNote: reason?.trim() || 'Rejected by moderator' }
            : r,
        ),
      }))
      showToast('Report rejected', 'The contributor can submit a new report.')
    },
    [showToast],
  )

  const approveReport = useCallback(
    (id: string): { journeyName?: string; summaryLine?: string } => {
      const report = data.reports.find((r) => r.id === id)
      if (!report || report.status !== 'pending') return {}

      const today = new Date().toISOString().slice(0, 10)
      const segments = { ...data.segments }
      let journeyName: string | undefined
      let summaryLine: string | undefined
      let nextUpdate: LastUpdate | null = null
      let journeys = data.journeys

      if (report.type === 'correction' && report.segmentId) {
        const seg = segments[report.segmentId]
        if (seg) {
          const changed = (report.proposal.fare !== undefined && report.proposal.fare !== seg.fare) ||
            (!!report.proposal.landmark && report.proposal.landmark !== seg.landmark)

          if (changed) {
            segments[seg.id] = {
              ...seg,
              fare: report.proposal.fare ?? seg.fare,
              landmark: report.proposal.landmark ?? seg.landmark,
              note: report.proposal.note ?? seg.note,
              status: 'confirmed',
              updatedAt: today,
              correctedAt: today,
            }

            const parts: string[] = []
            if (report.proposal.fare !== undefined && report.proposal.fare !== seg.fare) {
              parts.push(`fare ₱${seg.fare} → ₱${report.proposal.fare}`)
            }
            if (report.proposal.landmark && report.proposal.landmark !== seg.landmark) {
              parts.push('transfer landmark updated')
            }
            summaryLine = `${seg.title}: ${parts.join(', ')}`
          } else {
            segments[seg.id] = { ...seg, status: 'outdated', note: report.description, updatedAt: today }
            summaryLine = `${seg.title}: marked outdated`
          }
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
        if (report.journeyId) {
          journeys = data.journeys.map((j) => {
            if (j.id !== report.journeyId) return j
            const idx = report.insertAfterId ? j.segmentIds.indexOf(report.insertAfterId) : -1
            const at = report.insertAfterId ? (idx === -1 ? j.segmentIds.length : idx + 1) : 0
            const segmentIds = [...j.segmentIds]
            segmentIds.splice(at, 0, newId)
            return { ...j, segmentIds }
          })
        }
        summaryLine = `New segment added to the community pool: ${draft.title} (now unverified)`
      }

      if (report.journeyId) {
        const journey = journeys.find((j) => j.id === report.journeyId)
        if (journey) {
          const oldJourney = data.journeys.find((j) => j.id === report.journeyId)
          const prevFare = (oldJourney?.segmentIds ?? [])
            .map((sid) => data.segments[sid])
            .filter((s): s is Segment => Boolean(s))
            .reduce((sum, s) => sum + s.fare, 0)
          const updatedSegs = journey.segmentIds
            .map((sid) => segments[sid])
            .filter((s): s is Segment => Boolean(s))
          const fare = updatedSegs.reduce((sum, s) => sum + s.fare, 0)
          const status = updatedSegs.some((s) => s.status === 'outdated')
            ? 'outdated'
            : updatedSegs.some((s) => s.status === 'unverified')
              ? 'unverified'
              : 'confirmed'
          const statusLabel =
            status === 'confirmed'
              ? 'Community confirmed'
              : status === 'unverified'
                ? 'Unverified'
                : 'Outdated'
          journeyName = `${journey.name} updated`
          summaryLine = `${journey.name} — ${fare > 0 ? `₱${fare}` : 'Free'} · ${statusLabel}`
          nextUpdate = { journeyId: journey.id, prevFare, at: Date.now() }
        }
      }

      const reports = data.reports.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'approved' as const,
              resolvedAt: today,
              resolutionNote: 'Approved by moderator',
            }
          : r,
      )
      setData({ ...data, segments, journeys, reports })
      if (nextUpdate) setLastUpdate(nextUpdate)

      showToast(journeyName ?? 'Correction approved', summaryLine ?? 'Community data refreshed.')
      return { journeyName, summaryLine }
    },
    [data, showToast, setLastUpdate],
  )

  const resetDemo = useCallback(() => {
    setData(createSeedData())
    showToast('Demo data reset', 'Segments, journeys and reports restored to their seed state.')
  }, [showToast])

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
    resetDemo,
    toast,
    showToast,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
