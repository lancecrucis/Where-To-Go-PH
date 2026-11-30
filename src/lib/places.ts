/** Guided place suggestions for the search inputs — corridor endpoints first. */
export const PLACES: string[] = [
  'Cubao, Quezon City',
  'Ayala Avenue, Makati',
  'Ortigas Center, Pasig',
  'Bonifacio Global City, Taguig',
  'Mandaluyong City',
  'Marikina City',
  'San Juan City',
  'Manila',
  'Quezon City',
  'Makati City',
  'Pasig City',
  'Taguig City',
  'Caloocan City',
  'Muntinlupa City',
  'Las Piñas City',
  'Parañaque City',
]

/** Endpoints that actually return routes in this demo. */
export const DEMO_PLACES = new Set(['Cubao, Quezon City', 'Ayala Avenue, Makati'])

export function filterPlaces(query: string): string[] {
  const q = query.trim().toLowerCase()
  if (!q) return PLACES
  return PLACES.filter((p) => p.toLowerCase().includes(q))
}
