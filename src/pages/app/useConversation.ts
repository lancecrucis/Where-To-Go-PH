import { useCallback, useEffect, useRef, useState } from 'react'
import {
  draftTurn,
  narrateApproval,
  pinTurn,
  respond,
  type AgentMemory,
  type AgentTurn,
  type Card,
  type KabayoMood,
  type MapFocus,
} from '../../lib/agent'
import { useStore } from '../../lib/store'
import type { Report } from '../../lib/types'
import { prefersReducedMotion } from '../../lib/useCountUp'

export type ChatMessage =
  | { id: string; role: 'user'; text: string }
  | {
      id: string
      role: 'kabayo'
      text: string
      cards: Card[]
      chips: string[]
      mood: KabayoMood
      /** True until the reply has finished appearing. */
      fresh?: boolean
    }

const KEY = 'wheretogo.chat.v1'
let seq = 0
const uid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`

interface Saved {
  messages: ChatMessage[]
  memory: AgentMemory
}

function load(): Saved {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Saved
      return {
        messages: saved.messages.map((m) => (m.role === 'kabayo' ? { ...m, fresh: false } : m)),
        memory: saved.memory ?? {},
      }
    }
  } catch {
    // fall through to an empty conversation
  }
  return { messages: [], memory: {} }
}

export function useConversation(setFocus: (f: MapFocus) => void) {
  const store = useStore()
  const dataRef = useRef(store.data)
  dataRef.current = store.data
  const initial = useRef<Saved | null>(null)
  if (!initial.current) initial.current = load()

  const [messages, setMessages] = useState<ChatMessage[]>(initial.current.messages)
  const memoryRef = useRef<AgentMemory>(initial.current.memory)
  const [typing, setTyping] = useState(false)
  const busy = useRef(false)

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify({ messages, memory: memoryRef.current }))
  }, [messages])

  const deliver = useCallback(
    (turn: Pick<AgentTurn, 'text' | 'cards' | 'chips' | 'mood' | 'map'> & { memory?: AgentMemory }, wait: number) => {
      busy.current = true
      setTyping(true)
      window.setTimeout(
        () => {
          if (turn.memory) memoryRef.current = turn.memory
          if (turn.map) setFocus(turn.map)
          setMessages((m) => [
            ...m,
            {
              id: uid(),
              role: 'kabayo',
              text: turn.text,
              cards: turn.cards,
              chips: turn.chips,
              mood: turn.mood ?? 'wave',
              fresh: true,
            },
          ])
          setTyping(false)
          busy.current = false
        },
        prefersReducedMotion() ? 0 : wait,
      )
    },
    [setFocus],
  )

  const say = useCallback((text: string) => {
    setMessages((m) => [...m, { id: uid(), role: 'user', text }])
  }, [])

  /** Ask Kabayo something in words. */
  const ask = useCallback(
    (text: string) => {
      const clean = text.trim()
      if (!clean || busy.current) return
      say(clean)
      const turn = respond(clean, dataRef.current, memoryRef.current)
      deliver(turn, 650 + Math.min(650, clean.length * 9))
    },
    [deliver, say],
  )

  const settle = useCallback((id: string) => {
    setMessages((m) => m.map((msg) => (msg.id === id && msg.role === 'kabayo' ? { ...msg, fresh: false } : msg)))
  }, [])

  const updateCard = useCallback((id: string, index: number, patch: Partial<Card>) => {
    setMessages((m) =>
      m.map((msg) =>
        msg.id === id && msg.role === 'kabayo'
          ? { ...msg, cards: msg.cards.map((c, i) => (i === index ? ({ ...c, ...patch } as Card) : c)) }
          : msg,
      ),
    )
  }, [])

  const narrate = useCallback(
    (text: string, opts: { mood?: KabayoMood; chips?: string[]; cards?: Card[]; map?: MapFocus } = {}) => {
      deliver({ text, cards: opts.cards ?? [], chips: opts.chips ?? [], mood: opts.mood ?? 'cheer', map: opts.map }, 420)
    },
    [deliver],
  )

  const allIds = () => dataRef.current.journeys.map((j) => j.id)

  const approve = useCallback(
    (reportId: string) => {
      const report = dataRef.current.reports.find((r) => r.id === reportId)
      const res = store.approveReport(reportId)
      if (!res || !report) return
      const journey = dataRef.current.journeys.find((j) => j.id === res.journeyId)
      narrate(narrateApproval(res, journey?.name), {
        mood: 'cheer',
        map: { journeyIds: allIds(), selectedId: res.journeyId, segmentId: report.segmentId },
        chips: journey
          ? [`Walk me through ${journey.name}`, 'Show fixes waiting for review']
          : ['Show fixes waiting for review'],
      })
    },
    [store, narrate],
  )

  const reject = useCallback(
    (reportId: string, reason?: string) => {
      const report = dataRef.current.reports.find((r) => r.id === reportId)
      if (!report) return
      store.rejectReport(reportId, reason)
      const journey = dataRef.current.journeys.find((j) => j.id === report.journeyId)
      const why = reason?.trim() ? ` Reason sent: “${reason.trim()}”.` : ''
      narrate(
        `Rejected.${why} ${journey ? `**${journey.name}** stays as it was` : 'Nothing changes on the map'}, and ${report.contributor} can send a new report.`,
        { mood: 'puzzled', chips: ['Show fixes waiting for review'] },
      )
    },
    [store, narrate],
  )

  const thank = useCallback(
    (segmentId: string) => {
      const seg = dataRef.current.segments[segmentId]
      if (!seg) return
      store.thankContributor(segmentId)
      narrate(`Salamat sent to **${seg.contributor}**, +5 points for keeping “${seg.title}” right.`, { mood: 'cheer' })
    },
    [store, narrate],
  )

  const accurate = useCallback(
    (segmentId: string) => {
      const seg = dataRef.current.segments[segmentId]
      if (!seg) return
      store.markAccurate(segmentId)
      narrate(`Logged: you checked **${seg.title}** today. Every check keeps the route honest. Salamat!`, { mood: 'cheer' })
    },
    [store, narrate],
  )

  const reportStep = useCallback(
    (segmentId: string) => {
      const seg = dataRef.current.segments[segmentId]
      if (!seg || busy.current) return
      say(`Report a problem on “${seg.title}”`)
      deliver(draftTurn(dataRef.current, memoryRef.current, segmentId), 500)
    },
    [deliver, say],
  )

  const fromPin = useCallback(
    (segmentId: string) => {
      const seg = dataRef.current.segments[segmentId]
      if (!seg || busy.current) return
      say(`What’s up with “${seg.title}”?`)
      deliver(pinTurn(dataRef.current, memoryRef.current, segmentId), 550)
    },
    [deliver, say],
  )

  const sendDraft = useCallback(
    (messageId: string, index: number, report: Report) => {
      store.addReport(report)
      updateCard(messageId, index, { sentId: report.id } as Partial<Card>)
      const n = dataRef.current.reports.filter((r) => r.status === 'pending').length + 1
      narrate(
        `Sent! It’s in the review queue (${n} waiting now). Once a reviewer approves it, the route repaints for everyone and you get the credit.`,
        { mood: 'cheer', chips: ['Show fixes waiting for review'] },
      )
    },
    [store, updateCard, narrate],
  )

  const clear = useCallback(() => {
    memoryRef.current = {}
    setMessages([])
    setFocus({ journeyIds: allIds() })
  }, [setFocus])

  const reset = useCallback(() => {
    store.resetDemo()
    memoryRef.current = {}
    setMessages([])
    setFocus({ journeyIds: allIds() })
    narrate('Fresh start. Routes, reports and rider points are back to the beginning. Where to?', {
      mood: 'wave',
      chips: ['Cubao to Ayala, fastest way?', 'Show fixes waiting for review'],
    })
  }, [store, setFocus, narrate])

  return {
    messages,
    typing,
    ask,
    settle,
    approve,
    reject,
    thank,
    accurate,
    reportStep,
    fromPin,
    sendDraft,
    clear,
    reset,
    focusSegment: (journeyId: string | undefined, segmentId: string) =>
      setFocus({ journeyIds: memoryRef.current.lastShown ?? allIds(), selectedId: journeyId, segmentId }),
  }
}

export type Conversation = ReturnType<typeof useConversation>
