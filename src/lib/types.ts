export type TransportMode = 'walk' | 'jeepney' | 'mrt' | 'bus' | 'tricycle'

/** Confidence of a community-submitted segment. */
export type SegmentStatus = 'confirmed' | 'unverified' | 'outdated'

export interface Segment {
  id: string
  mode: TransportMode
  title: string
  from: string
  to: string
  /** Transfer / boarding landmark shown between steps. */
  landmark?: string
  /** PHP fare; 0 means free / included. null is unknown (rare). */
  fare: number
  durationMin: number
  status: SegmentStatus
  contributor: string
  /** ISO date (yyyy-mm-dd) the segment was last confirmed. */
  updatedAt: string
  note?: string
  /** Set when a moderator applies a correction. */
  correctedAt?: string
  /** Who reported the approved correction. */
  correctedBy?: string
  /** Values a correction painted over; kept so riders can see what changed. */
  previous?: { fare?: number; landmark?: string; note?: string }
}

export interface Journey {
  id: string
  name: string
  tagline: string
  origin: string
  destination: string
  /** Lowercased aliases used by the demo search. */
  originAliases: string[]
  destinationAliases: string[]
  segmentIds: string[]
}

export type ReportType = 'correction' | 'new-segment'
export type ReportStatus = 'pending' | 'approved' | 'rejected'

export interface SegmentDraft {
  mode: TransportMode
  title: string
  from: string
  to: string
  landmark?: string
  fare: number
  durationMin: number
  note?: string
}

export interface Report {
  id: string
  type: ReportType
  status: ReportStatus
  contributor: string
  createdAt: string
  /** Human summary of what is wrong / what was submitted. */
  description: string
  /** For correction reports. */
  journeyId?: string
  /** new-segment only: insert after this segment id; '' = at start; undefined = not in a route. */
  insertAfterId?: string
  segmentId?: string
  issue?: string
  /** Proposed field changes for a correction, or a full draft for a new segment. */
  proposal: {
    fare?: number
    landmark?: string
    note?: string
    segment?: SegmentDraft
  }
  resolvedAt?: string
  resolutionNote?: string
}

export interface AppData {
  segments: Record<string, Segment>
  journeys: Journey[]
  reports: Report[]
  /** Sample rider points, keyed by contributor display name. */
  riders: Record<string, number>
  /** Segment ids this visitor has thanked. */
  thanked: string[]
  /** Segment ids this visitor marked as still accurate. */
  checked: string[]
}

export interface JourneySummary {
  journey: Journey
  segments: Segment[]
  fare: number
  durationMin: number
  transfers: number
  status: SegmentStatus
  /** True when any step carries a moderator-applied correction. */
  hasCorrection: boolean
}
