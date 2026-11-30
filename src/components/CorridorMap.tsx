import { useEffect, useMemo, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import L from 'leaflet'
import type { JourneySummary, Segment, TransportMode } from '../lib/types'
import type { MapFocus } from '../lib/agent'
import { summarizeAll } from '../lib/selectors'
import { useStore } from '../lib/store'
import { CORRIDOR_BOUNDS, LEGS, PLACES, PROPOSED_TRICYCLE, STATIONS, pointAt, type LatLng } from '../lib/geo'
import { prefersReducedMotion } from '../lib/useCountUp'
import { ModeIcon } from './icons'

const INK = '#0a2416'
const GREEN_300 = '#8ed8a9'
const GREEN_500 = '#1f9e57'
const GREEN_600 = '#0e7a42'
const MIST_400 = '#8db59b'
const ALERT = '#b42318'

const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

function mainMode(segments: Segment[]): TransportMode {
  return segments.find((s) => s.mode !== 'walk')?.mode ?? 'walk'
}

const iconSvg = (mode: TransportMode, size = 20) =>
  renderToStaticMarkup(<ModeIcon mode={mode} width={size} height={size} style={{ color: INK }} />)

/** A leg in its journey's livery (selected) or in quiet mist (other routes). */
function legLayers(seg: Segment, mode: TransportMode, selected: boolean): L.Polyline[] {
  const pts = LEGS[seg.id]
  if (!pts) return []
  const base = { lineCap: 'round' as const, lineJoin: 'round' as const, interactive: false }
  if (seg.mode === 'walk') {
    return [L.polyline(pts, { ...base, color: selected ? INK : MIST_400, weight: selected ? 5 : 4, dashArray: '1 10' })]
  }
  if (!selected) return [L.polyline(pts, { ...base, color: MIST_400, weight: 5, opacity: 0.95 })]
  if (mode === 'mrt') {
    return [
      L.polyline(pts, { ...base, color: '#fff', weight: 14 }),
      L.polyline(pts, { ...base, color: INK, weight: 8 }),
      L.polyline(pts, { ...base, color: '#fff', weight: 2.5, dashArray: '2 10', lineCap: 'butt' }),
    ]
  }
  return [
    L.polyline(pts, { ...base, color: '#fff', weight: 15 }),
    L.polyline(pts, { ...base, color: INK, weight: 11 }),
    L.polyline(pts, { ...base, color: mode === 'bus' ? GREEN_500 : GREEN_300, weight: 7 }),
  ]
}

function pinHtml(status: Segment['status'], pending: number, label: string) {
  const fill = status === 'outdated' ? ALERT : status === 'unverified' ? '#fff' : GREEN_300
  const glyph = status === 'outdated' ? '#fff' : INK
  const dash = status === 'unverified' ? 'stroke-dasharray="5 3"' : ''
  const inner =
    status === 'confirmed'
      ? `<path d="M12 9v17M12 10c4-2 7 2 11 0v8c-4 2-7-2-11 0" fill="none" stroke="${glyph}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
      : status === 'outdated'
        ? `<rect x="15" y="8" width="4" height="13" rx="2" fill="${glyph}"/><circle cx="17" cy="26" r="2.4" fill="${glyph}"/>`
        : `<path d="M12.5 13a4.6 4.6 0 1 1 6.4 4.2c-1.2.5-1.9 1.5-1.9 2.8" fill="none" stroke="${glyph}" stroke-width="2.8" stroke-linecap="round"/><circle cx="17" cy="26" r="2.2" fill="${glyph}"/>`
  const badge =
    pending > 0 && status !== 'confirmed'
      ? `<circle cx="34" cy="4" r="9" fill="${GREEN_300}" stroke="${INK}" stroke-width="2.5"/><text x="34" y="8" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="11" fill="${INK}">${pending}</text>`
      : ''
  return `<div class="map-pin-drop" aria-label="${label.replace(/"/g, '&quot;')}">
    <svg width="46" height="48" viewBox="-2 -6 46 48" aria-hidden="true">
      <rect x="0" y="0" width="34" height="34" rx="11" fill="${fill}" stroke="${INK}" stroke-width="3" ${dash}/>
      <path d="M11 32l6 9 6-9" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="9" y="29" width="16" height="5" fill="${fill}"/>
      ${inner}${badge}
    </svg></div>`
}

function boundsOf(lines: LatLng[][]): L.LatLngBounds | null {
  const pts = lines.flat()
  return pts.length ? L.latLngBounds(pts) : null
}

interface CorridorMapProps {
  focus: MapFocus
  onSelectJourney: (journeyId: string) => void
  onPin: (segmentId: string) => void
}

export function CorridorMap({ focus, onSelectJourney, onPin }: CorridorMapProps) {
  const { data, lastUpdate } = useStore()
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const groups = useRef<{ routes: L.LayerGroup; marks: L.LayerGroup; fx: L.LayerGroup } | null>(null)
  const handlers = useRef({ onSelectJourney, onPin })
  handlers.current = { onSelectJourney, onPin }

  const all = useMemo(() => summarizeAll(data.journeys, data.segments), [data])
  const shown: JourneySummary[] = useMemo(() => {
    const ids = focus.journeyIds.length ? focus.journeyIds : all.map((s) => s.journey.id)
    return ids.map((id) => all.find((s) => s.journey.id === id)).filter((s): s is JourneySummary => Boolean(s))
  }, [all, focus.journeyIds])
  const selected = shown.find((s) => s.journey.id === focus.selectedId)

  /* ---------------- map, tiles and fixed marks: once */
  useEffect(() => {
    if (!host.current) return
    const m = L.map(host.current, { zoomControl: false, minZoom: 12, maxZoom: 18, zoomSnap: 0.25 })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: ATTRIBUTION,
      className: 'osm-tiles',
    }).addTo(m)
    L.control.zoom({ position: 'topright' }).addTo(m)
    m.fitBounds(CORRIDOR_BOUNDS, { padding: [30, 30] })

    const fixed = L.layerGroup().addTo(m)
    for (const st of STATIONS) {
      const html = st.major
        ? `<div class="flex items-center gap-2"><span class="block h-4 w-4 shrink-0 rounded-full border-[3px] border-ink bg-white"></span><span class="whitespace-nowrap rounded-[9px] border-2 border-ink bg-white px-2 py-[3px] font-sign text-[13px] leading-none text-green-700">${st.name.toUpperCase()}</span></div>`
        : `<div class="flex items-center gap-1.5"><span class="block h-3 w-3 shrink-0 rounded-full border-2 border-ink bg-white"></span><span class="whitespace-nowrap rounded bg-white/85 px-1 text-[11px] font-bold text-mist-700">${st.name}</span></div>`
      L.marker(st.at, {
        icon: L.divIcon({ html, className: '', iconSize: [0, 0], iconAnchor: st.major ? [8, 8] : [6, 6] }),
        interactive: false,
        keyboard: false,
        zIndexOffset: st.major ? 200 : 100,
      }).addTo(fixed)
    }
    L.marker(PLACES.origin, {
      icon: L.divIcon({
        html: `<div class="flex items-center gap-2"><span class="block h-6 w-6 shrink-0 rounded-full border-[3px] border-white bg-ink ring-2 ring-ink"><span class="m-auto mt-[5px] block h-2 w-2 rounded-full bg-green-300"></span></span><span class="whitespace-nowrap rounded-lg border-2 border-ink bg-white px-2 py-0.5 text-[12px] font-extrabold text-ink">Start · Aurora Blvd</span></div>`,
        className: '',
        iconSize: [0, 0],
        iconAnchor: [12, 12],
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 300,
    }).addTo(fixed)
    L.marker(PLACES.destination, {
      icon: L.divIcon({
        html: `<div class="relative"><svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42C7 30 2 23 2 16a15 15 0 0 1 30 0c0 7-5 14-15 26Z" fill="${GREEN_600}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg><span class="absolute top-1 left-10 whitespace-nowrap rounded-lg border-2 border-ink bg-white px-2 py-0.5 text-[12px] font-extrabold text-ink">Ayala Ave · Paseo de Roxas</span></div>`,
        className: '',
        iconSize: [0, 0],
        iconAnchor: [17, 42],
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 300,
    }).addTo(fixed)

    groups.current = {
      routes: L.layerGroup().addTo(m),
      fx: L.layerGroup().addTo(m),
      marks: L.layerGroup().addTo(m),
    }
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(host.current)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
      groups.current = null
    }
  }, [])

  /* ---------------- routes, highlight, pins: whenever the focus or data changes */
  useEffect(() => {
    const g = groups.current
    if (!g) return
    g.routes.clearLayers()
    g.marks.clearLayers()

    if (focus.segmentId && LEGS[focus.segmentId]) {
      const pts = LEGS[focus.segmentId]
      L.polyline(pts, { color: INK, weight: 26, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g.routes)
      L.polyline(pts, { color: GREEN_300, weight: 20, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(g.routes)
      if (!prefersReducedMotion()) {
        L.polyline(pts, { color: GREEN_300, weight: 18, lineCap: 'round', className: 'leg-pulse', interactive: false }).addTo(g.routes)
      }
    }

    for (const s of shown.filter((x) => x !== selected)) {
      const mode = mainMode(s.segments)
      for (const seg of s.segments) for (const line of legLayers(seg, mode, false)) line.addTo(g.routes)
      const hit = L.polyline(s.segments.flatMap((seg) => LEGS[seg.id] ?? []), { color: '#000', opacity: 0, weight: 22 })
      hit.on('click', () => handlers.current.onSelectJourney(s.journey.id))
      hit.addTo(g.routes)
    }
    if (selected) {
      const mode = mainMode(selected.segments)
      for (const seg of selected.segments) for (const line of legLayers(seg, mode, true)) line.addTo(g.routes)
    }

    // A rider-proposed ride waiting for review, drawn dashed
    const proposal = data.reports.find((r) => r.status === 'pending' && r.type === 'new-segment' && r.proposal.segment?.mode === 'tricycle')
    if (proposal) {
      L.polyline(PROPOSED_TRICYCLE, { color: GREEN_600, weight: 5, dashArray: '8 8', lineCap: 'round', interactive: false }).addTo(g.routes)
    }

    // Waze-style pins, spread along their legs so parallel routes never stack them
    const along = [0.3, 0.5, 0.7]
    const seen = new Set<string>()
    shown.forEach((s, i) => {
      for (const seg of s.segments) {
        if (seen.has(seg.id)) continue
        seen.add(seg.id)
        const pending = data.reports.filter((r) => r.status === 'pending' && r.segmentId === seg.id).length
        if (seg.status === 'confirmed' && !pending) continue
        const pts = LEGS[seg.id]
        if (!pts) continue
        const label =
          `${seg.status === 'confirmed' ? 'Report waiting' : seg.status === 'outdated' ? 'Outdated' : 'Unverified'}: ${seg.title}` +
          (pending ? `. ${pending} report${pending > 1 ? 's' : ''} waiting for review` : '')
        const marker = L.marker(pointAt(pts, along[i % along.length]), {
          icon: L.divIcon({ html: pinHtml(seg.status, pending, label), className: '', iconSize: [46, 48], iconAnchor: [17, 47] }),
          title: label,
          keyboard: true,
          riseOnHover: true,
          zIndexOffset: 500,
        })
        marker.on('click', () => handlers.current.onPin(seg.id))
        marker.addTo(g.marks)
      }
    })
  }, [shown, selected, focus.segmentId, data.reports])

  /* ---------------- camera: fly to whatever Kabayo is talking about */
  useEffect(() => {
    const m = map.current
    if (!m) return
    const target =
      (focus.segmentId && LEGS[focus.segmentId] && boundsOf([LEGS[focus.segmentId]])) ||
      (selected && boundsOf(selected.segments.map((s) => LEGS[s.id] ?? []))) ||
      L.latLngBounds(CORRIDOR_BOUNDS)
    m.flyToBounds(target, {
      paddingTopLeft: [40, 130],
      paddingBottomRight: [60, 50],
      maxZoom: focus.segmentId ? 16 : 15,
      duration: 1.1,
      animate: !prefersReducedMotion(),
    })
  }, [focus.segmentId, selected])

  /* ---------------- the vehicle drives the selected route's main ride */
  useEffect(() => {
    const g = groups.current
    const ride = selected?.segments.find((s) => s.mode !== 'walk')
    const pts = ride ? LEGS[ride.id] : undefined
    if (!g || !ride || !pts || prefersReducedMotion()) return
    const marker = L.marker(pts[0], {
      icon: L.divIcon({
        html: `<div class="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-ink bg-white">${iconSvg(ride.mode)}</div>`,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 400,
    }).addTo(g.fx)
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = ((now - start) / 9000) % 1
      marker.setLatLng(pointAt(pts, t))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      marker.remove()
    }
  }, [selected])

  /* ---------------- paint-over: an approved leg is repainted, drawn on */
  useEffect(() => {
    const m = map.current
    if (!m || !lastUpdate?.segmentId) return
    const pts = LEGS[lastUpdate.segmentId]
    if (!pts) return
    const line = L.polyline(pts, { color: GREEN_300, weight: 10, lineCap: 'round', className: 'paint-line', interactive: false }).addTo(m)
    const path = line.getElement() as SVGPathElement | undefined
    if (path && !prefersReducedMotion()) {
      const len = path.getTotalLength()
      path.style.strokeDasharray = `${len}`
      path.style.strokeDashoffset = `${len}`
      path.getBoundingClientRect()
      requestAnimationFrame(() => (path.style.strokeDashoffset = '0'))
    }
    const fare = data.segments[lastUpdate.segmentId]?.fare
    const label = L.marker(pointAt(pts, 0.5), {
      icon: L.divIcon({
        html: `<div class="animate-paint-in inline-block whitespace-nowrap rounded-[10px] border-[3px] border-ink bg-green-300 px-2.5 py-1 font-sign text-[18px] leading-none text-ink" style="animation-delay:.8s">₱${fare}</div>`,
        className: '',
        iconSize: [0, 0],
        iconAnchor: [-22, 46],
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 800,
    }).addTo(m)
    return () => {
      line.remove()
      label.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastUpdate?.at])

  return (
    <div
      ref={host}
      className="absolute inset-0"
      role="region"
      aria-label={`Map of EDSA from Cubao to Ayala${selected ? `, showing ${selected.journey.name}` : ''}`}
    />
  )
}
