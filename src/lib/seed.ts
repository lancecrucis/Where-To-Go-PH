import type { AppData, Journey, Report, Segment } from './types'

/**
 * Sample data for a single Philippine transport corridor:
 * EDSA Cubao (Quezon City) → Ayala Avenue (Makati).
 * Clearly labeled as demo content — fares are community-style estimates.
 */
export const CORRIDOR = {
  label: 'EDSA Cubao → Ayala Avenue',
  origin: 'Cubao, Quezon City',
  destination: 'Ayala Avenue, Makati',
  blurb: 'Metro Manila demo corridor',
} as const

const segments: Segment[] = [
  {
    id: 'seg-walk-aurora-to-cubao-mrt',
    mode: 'walk',
    title: 'Walk to Cubao MRT-3 station',
    from: 'Aurora Blvd. corner EDSA, Cubao',
    to: 'MRT-3 Cubao Station',
    landmark: 'EDSA–Aurora underpass, Gateway Mall side',
    fare: 0,
    durationMin: 4,
    status: 'confirmed',
    contributor: 'Miguel R.',
    updatedAt: '2026-11-12',
    note: 'Use the underpass — surface crossing is closed during rush hour.',
  },
  {
    id: 'seg-mrt-cubao-to-ayala',
    mode: 'mrt',
    title: 'MRT-3 Cubao → Ayala',
    from: 'MRT-3 Cubao Station',
    to: 'MRT-3 Ayala Station',
    landmark: 'Ayala Station — Gil Puyat Ave. exit',
    fare: 17,
    durationMin: 18,
    status: 'confirmed',
    contributor: 'Ana L. · beep card rider',
    updatedAt: '2026-11-20',
    note: 'Beep card fare. Weekday 6–9 AM queues add roughly 10 minutes.',
  },
  {
    id: 'seg-walk-ayala-to-ayala-ave',
    mode: 'walk',
    title: 'Walk to Ayala Avenue',
    from: 'MRT-3 Ayala Station',
    to: 'Ayala Ave. cor. Paseo de Roxas',
    landmark: 'Glorietta underpass exit',
    fare: 0,
    durationMin: 6,
    status: 'confirmed',
    contributor: 'Trina V.',
    updatedAt: '2026-11-18',
  },
  {
    id: 'seg-walk-to-carousel-stop',
    mode: 'walk',
    title: 'Walk to EDSA Carousel stop',
    from: 'Aurora Blvd. corner EDSA, Cubao',
    to: 'EDSA Carousel — Main Ave. stop',
    landmark: 'Main Ave. median bus bay',
    fare: 0,
    durationMin: 5,
    status: 'confirmed',
    contributor: 'Jomar P.',
    updatedAt: '2026-11-15',
  },
  {
    id: 'seg-carousel-cubao-to-ayala',
    mode: 'bus',
    title: 'EDSA Carousel Cubao → Ayala',
    from: 'EDSA Carousel Main Ave.',
    to: 'EDSA Carousel Ayala',
    landmark: 'Ayala carousel bay, McKinley Rd. corner',
    fare: 23,
    durationMin: 32,
    status: 'unverified',
    contributor: 'Jomar P.',
    updatedAt: '2026-11-09',
    note: 'Distance-based fare — confirm the amount with the driver before tapping.',
  },
  {
    id: 'seg-walk-carousel-to-ayala-ave',
    mode: 'walk',
    title: 'Walk from carousel bay to Ayala Avenue',
    from: 'EDSA Carousel Ayala',
    to: 'Ayala Avenue',
    landmark: 'McKinley Rd. footpath to Ayala Ave.',
    fare: 0,
    durationMin: 7,
    status: 'confirmed',
    contributor: 'Bea S.',
    updatedAt: '2026-11-16',
  },
  {
    id: 'seg-jeep-cubao-to-ortigas',
    mode: 'jeepney',
    title: 'Jeepney Cubao → Ortigas',
    from: 'Aurora Blvd. corner EDSA, Cubao',
    to: 'Ortigas Crossing',
    landmark: 'Board along Aurora Blvd.; stay on the EDSA service road',
    fare: 13,
    durationMin: 22,
    status: 'confirmed',
    contributor: 'Kuya Boy (sample entry)',
    updatedAt: '2026-11-10',
    note: 'Look for the “Cubao–Ortigas” placard; last trip around 9 PM.',
  },
  {
    id: 'seg-walk-ortigas-transfer',
    mode: 'walk',
    title: 'Transfer walk at Ortigas Crossing',
    from: 'Ortigas Crossing',
    to: 'Ortigas–EDSA jeepney bay, westbound',
    landmark: 'Ortigas Crossing underpass — SM Megamall side',
    fare: 0,
    durationMin: 6,
    status: 'confirmed',
    contributor: 'Lia F.',
    updatedAt: '2026-11-14',
  },
  {
    id: 'seg-jeep-ortigas-to-ayala',
    mode: 'jeepney',
    title: 'Jeepney Ortigas → Ayala',
    from: 'Ortigas–EDSA jeepney bay, westbound',
    to: 'EDSA cor. Ayala Ave.',
    landmark: 'EDSA–Ayala corner, across from the MRT station',
    fare: 12,
    durationMin: 18,
    status: 'outdated',
    contributor: 'Sample fleet note',
    updatedAt: '2026-04-02',
    note: 'Listed base fare last verified in April — operators have since posted an increase.',
  },
]

const journeys: Journey[] = [
  {
    id: 'j-mrt-rapid',
    name: 'MRT-3 Rapid',
    tagline: 'Direct rail along EDSA — fastest option',
    origin: CORRIDOR.origin,
    destination: CORRIDOR.destination,
    originAliases: ['cubao', 'aurora', 'quezon city', 'gateway', 'araneta'],
    destinationAliases: ['ayala', 'makati', 'paseo', 'glorietta', 'cbd'],
    segmentIds: [
      'seg-walk-aurora-to-cubao-mrt',
      'seg-mrt-cubao-to-ayala',
      'seg-walk-ayala-to-ayala-ave',
    ],
  },
  {
    id: 'j-carousel',
    name: 'EDSA Carousel',
    tagline: 'Bus lane down EDSA — holds up in heavy traffic',
    origin: CORRIDOR.origin,
    destination: CORRIDOR.destination,
    originAliases: ['cubao', 'aurora', 'quezon city', 'gateway', 'araneta'],
    destinationAliases: ['ayala', 'makati', 'paseo', 'glorietta', 'cbd'],
    segmentIds: [
      'seg-walk-to-carousel-stop',
      'seg-carousel-cubao-to-ayala',
      'seg-walk-carousel-to-ayala-ave',
    ],
  },
  {
    id: 'j-jeep-budget',
    name: 'Jeepney via Ortigas',
    tagline: 'Budget-friendly, two jeepney rides',
    origin: CORRIDOR.origin,
    destination: CORRIDOR.destination,
    originAliases: ['cubao', 'aurora', 'quezon city', 'gateway', 'araneta'],
    destinationAliases: ['ayala', 'makati', 'paseo', 'glorietta', 'cbd'],
    segmentIds: [
      'seg-jeep-cubao-to-ortigas',
      'seg-walk-ortigas-transfer',
      'seg-jeep-ortigas-to-ayala',
    ],
  },
]

const reports: Report[] = [
  {
    id: 'rep-fare-ortigas-ayala',
    type: 'correction',
    status: 'pending',
    contributor: 'Rosa D.',
    createdAt: '2026-11-24',
    journeyId: 'j-jeep-budget',
    segmentId: 'seg-jeep-ortigas-to-ayala',
    issue: 'Wrong fare',
    description:
      'The Ortigas–Ayala jeepney now charges ₱15 after the latest fare hike. The list still shows ₱12.',
    proposal: {
      fare: 15,
      note: 'Fare raised to ₱15 per operator notice — confirmed by three riders this week.',
    },
  },
  {
    id: 'rep-landmark-ayala-exit',
    type: 'correction',
    status: 'pending',
    contributor: 'Paolo M.',
    createdAt: '2026-11-27',
    journeyId: 'j-mrt-rapid',
    segmentId: 'seg-mrt-cubao-to-ayala',
    issue: 'Wrong transfer landmark',
    description:
      'The Ayala Station north elevator is closed for repairs — riders should transfer via the Gil Puyat underpass exit.',
    proposal: {
      landmark: 'Ayala Station — Gil Puyat Ave. underpass exit (north elevator closed)',
      note: 'Escalator only until further notice; allow an extra 3 minutes with luggage.',
    },
  },
  {
    id: 'rep-new-gateway-tricycle',
    type: 'new-segment',
    status: 'pending',
    contributor: 'Ben T.',
    createdAt: '2026-11-28',
    description: 'New segment: tricycle from Gateway Mall to Cubao MRT-3 (useful after an LRT-2 arrival).',
    proposal: {
      segment: {
        mode: 'tricycle',
        title: 'Tricycle Gateway → Cubao MRT-3',
        from: 'Gateway Mall, Araneta City',
        to: 'MRT-3 Cubao Station',
        landmark: 'Tricycle bay at the Gateway Araneta side entrance',
        fare: 10,
        durationMin: 5,
        note: 'Fixed ₱10 per passenger when shared; confirm before boarding.',
      },
    },
  },
]

/** Sample rider points (synthetic, labeled "sample" wherever shown). */
const riders: Record<string, number> = {
  'Miguel R.': 140,
  'Ana L. · beep card rider': 220,
  'Trina V.': 90,
  'Jomar P.': 180,
  'Bea S.': 60,
  'Kuya Boy (sample entry)': 75,
  'Lia F.': 110,
  'Rosa D.': 130,
  'Paolo M.': 95,
  'Ben T.': 40,
}

/** Rough positions for named places, used to sketch proposed segments on the corridor map. */
export const PLACE_ALIASES: Record<string, string> = {
  'gateway mall, araneta city': 'gateway',
  'mrt-3 cubao station': 'cubao-mrt',
}

export function createSeedData(): AppData {
  return {
    segments: Object.fromEntries(segments.map((s) => [s.id, s])),
    journeys,
    reports,
    riders: { ...riders },
    thanked: [],
    checked: [],
  }
}
