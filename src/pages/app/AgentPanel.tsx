import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { STARTER_CHIPS, type MapFocus } from '../../lib/agent'
import { prefersReducedMotion } from '../../lib/useCountUp'
import { Kabayo } from '../../components/Kabayo'
import { RichText } from '../../components/RichText'
import { ArrowRightIcon, PlusIcon } from '../../components/icons'
import { CardView } from './Cards'
import type { ChatMessage, Conversation } from './useConversation'

/** Kabayo's reply appears a few words at a time, then its cards land. */
function KabayoReply({
  msg,
  convo,
  focus,
  onGrow,
}: {
  msg: Extract<ChatMessage, { role: 'kabayo' }>
  convo: Conversation
  focus: MapFocus
  onGrow: () => void
}) {
  const words = msg.text.split(/(\s+)/)
  const [shown, setShown] = useState(msg.fresh && !prefersReducedMotion() ? 0 : words.length)
  const done = shown >= words.length

  useEffect(() => {
    if (done) {
      if (msg.fresh) convo.settle(msg.id)
      return
    }
    const t = window.setTimeout(() => setShown((n) => Math.min(words.length, n + 4)), 34)
    return () => window.clearTimeout(t)
  }, [shown, done, words.length, msg.fresh, msg.id, convo])

  useEffect(onGrow, [shown, onGrow])

  return (
    <div className="flex gap-2.5">
      <span
        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-white ${
          msg.fresh ? 'animate-bob' : ''
        }`}
      >
        <Kabayo pose={msg.mood} className="h-12 w-12 translate-y-1.5" />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div
          className={`origin-top-left space-y-2 rounded-[20px] rounded-tl-md border-2 border-ink bg-white px-4 py-3 text-[15px] leading-relaxed ${
            msg.fresh ? 'animate-pop-in' : ''
          }`}
          aria-busy={!done}
        >
          <RichText text={done ? msg.text : words.slice(0, shown).join('')} />
        </div>
        {done &&
          msg.cards.map((card, i) => (
            <div key={i} className="animate-plate-in">
              <CardView
                card={card}
                convo={convo}
                messageId={msg.id}
                index={i}
                selectedId={focus.selectedId}
                focusSegmentId={focus.segmentId}
              />
            </div>
          ))}
      </div>
    </div>
  )
}

function Typing() {
  return (
    <div className="flex items-center gap-2.5" aria-hidden="true">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-white">
        <Kabayo pose="wave" className="h-12 w-12 translate-y-1.5" />
      </span>
      <span className="flex gap-1.5 rounded-[20px] rounded-tl-md border-2 border-ink bg-white px-4 py-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full bg-ink [animation:typing-dot_1s_ease-in-out_infinite] motion-reduce:[animation:none]"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
    </div>
  )
}

function Chips({ chips, onPick, stacked = false }: { chips: string[]; onPick: (c: string) => void; stacked?: boolean }) {
  if (!chips.length) return null
  return (
    <div className={stacked ? 'grid gap-2' : 'flex flex-wrap gap-2 pl-[3.1rem]'}>
      {chips.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          className={`group rounded-full border-2 border-ink bg-white text-left text-[14px] font-extrabold transition-colors hover:bg-green-300 ${
            stacked ? 'flex items-center justify-between px-4 py-3' : 'px-3.5 py-2'
          }`}
        >
          {c}
          {stacked && <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />}
        </button>
      ))}
    </div>
  )
}

function Welcome({ onPick }: { onPick: (c: string) => void }) {
  return (
    <div className="flex min-h-full flex-col justify-center gap-5 py-2">
      <Kabayo pose="wave" className="h-32 w-32 -ml-2" />
      <div>
        <h2 className="font-sign text-[26px] leading-tight">Kumusta! I’m Kabayo.</h2>
        <p className="mt-2 max-w-[34ch] text-[15px] font-medium leading-relaxed text-mist-700">
          Tell me where you’re headed on EDSA. I’ll find the ride, the fare and the landmark to look for, and I’ll take your fix
          when something changes.
        </p>
      </div>
      <Chips chips={STARTER_CHIPS} onPick={onPick} stacked />
    </div>
  )
}

interface AgentPanelProps {
  convo: Conversation
  focus: MapFocus
  className?: string
  /** Phone-only handle that resizes the conversation over the map. */
  handle?: React.ReactNode
}

export function AgentPanel({ convo, focus, className = '', handle }: AgentPanelProps) {
  const [draft, setDraft] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const { messages, typing } = convo
  const last = messages[messages.length - 1]
  const lastKabayo = last?.role === 'kabayo' && !last.fresh ? last : undefined

  const toBottom = useRef(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }).current

  useEffect(toBottom, [messages.length, typing, toBottom])

  const send = (text: string) => {
    if (!text.trim() || typing) return
    convo.ask(text)
    setDraft('')
    input.current?.focus()
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send(draft)
    }
  }

  const announce = last?.role === 'kabayo' && !last.fresh ? last.text.replace(/\*\*/g, '') : ''

  return (
    <section aria-label="Ask Kabayo" className={`flex min-h-0 flex-col bg-mist-100 ${className}`}>
      {handle}
      <header className="flex items-center gap-3 border-b-2 border-ink bg-mist-50 px-4 py-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-white">
          <Kabayo pose="wave" className="h-[3.25rem] w-[3.25rem] translate-y-1.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-sign text-[20px] leading-none">Ask Kabayo</h1>
          <p className="mt-1 truncate text-[13px] font-semibold text-mist-700">Routes, fares and fixes along EDSA</p>
        </div>
        <button
          type="button"
          onClick={convo.clear}
          disabled={!messages.length}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 text-[13px] font-extrabold hover:bg-green-100 disabled:border-mist-300 disabled:text-mist-600"
        >
          <PlusIcon className="h-4 w-4" />
          New chat
        </button>
      </header>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        {messages.length === 0 && !typing ? (
          <Welcome onPick={send} />
        ) : (
          <ol className="space-y-4" aria-label="Conversation">
            {messages.map((m) =>
              m.role === 'user' ? (
                <li key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] origin-bottom-right animate-pop-in rounded-[20px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] font-semibold leading-relaxed text-white">
                    {m.text}
                  </p>
                </li>
              ) : (
                <li key={m.id}>
                  <KabayoReply msg={m} convo={convo} focus={focus} onGrow={toBottom} />
                </li>
              ),
            )}
            {typing && (
              <li>
                <Typing />
              </li>
            )}
            {lastKabayo && lastKabayo.chips.length > 0 && !typing && (
              <li key={`chips-${lastKabayo.id}`} className="animate-plate-in">
                <Chips chips={lastKabayo.chips} onPick={send} />
              </li>
            )}
          </ol>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t-2 border-ink bg-mist-50 p-3">
        <label htmlFor="kabayo-input" className="sr-only">
          Message Kabayo
        </label>
        <textarea
          id="kabayo-input"
          ref={input}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          placeholder="Ask about a route, a fare, or a fix…"
          className="field field-box max-h-32 min-h-12 flex-1 resize-none rounded-[22px] py-3 leading-snug [field-sizing:content]"
        />
        <button
          type="submit"
          disabled={!draft.trim() || typing}
          aria-label="Send"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-green-600 text-white transition-colors hover:bg-green-700 disabled:bg-mist-300 disabled:text-mist-600"
        >
          <ArrowRightIcon className="h-5 w-5" strokeWidth={2.75} />
        </button>
      </form>
    </section>
  )
}
