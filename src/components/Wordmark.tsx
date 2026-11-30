interface WordmarkProps {
  /** ink on light grounds, light on the black bar */
  tone?: 'ink' | 'light'
  className?: string
}

/** Sign-painted wordmark: the name in Bungee, PH on a green plate. */
export function Wordmark({ tone = 'ink', className = '' }: WordmarkProps) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 whitespace-nowrap ${className}`}>
      <span className={`font-sign text-[1.3rem] leading-none ${tone === 'light' ? 'text-white' : 'text-ink'}`}>
        Where To Go
      </span>
      <span className="rounded-md bg-green-600 px-1.5 py-[3px] font-sign text-[0.9rem] leading-none text-white">PH</span>
    </span>
  )
}
