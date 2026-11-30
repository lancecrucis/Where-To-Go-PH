import { Fragment, type ReactNode } from 'react'

/** Renders Kabayo's light markup: **bold**, line breaks, and "• " bullet lines. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-extrabold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

export function RichText({ text }: { text: string }) {
  const lines = text.split('\n')
  const bullets = lines.filter((l) => l.startsWith('• '))
  const prose = lines.filter((l) => !l.startsWith('• '))
  return (
    <>
      {prose.map((l, i) => (
        <p key={i}>{inline(l)}</p>
      ))}
      {bullets.length > 0 && (
        <ul className="mt-1.5 space-y-1">
          {bullets.map((l, i) => (
            <li key={i} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
              <span>{inline(l.slice(2))}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
