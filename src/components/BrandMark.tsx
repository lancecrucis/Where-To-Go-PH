interface BrandMarkProps {
  className?: string
}

/**
 * Minimal jeepney-inspired mark: white body, cutout windows, wheels.
 * Deliberately geometric — not an illustration.
 */
export function BrandMark({ className = 'h-9 w-9' }: BrandMarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-brand-600 shadow-sm ring-1 ring-brand-700/40 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="h-[70%] w-[70%]">
        <rect x="5" y="10" width="22" height="10" rx="2.6" fill="#fff" />
        <rect x="7.6" y="12.4" width="5" height="4" rx="1" fill="#116B48" />
        <rect x="14" y="12.4" width="4.4" height="4" rx="1" fill="#116B48" />
        <rect x="20.6" y="12.4" width="3.6" height="4" rx="1" fill="#116B48" />
        <circle cx="10.5" cy="21.4" r="2.6" fill="#fff" />
        <circle cx="21.5" cy="21.4" r="2.6" fill="#fff" />
        <circle cx="10.5" cy="21.4" r="1.1" fill="#116B48" />
        <circle cx="21.5" cy="21.4" r="1.1" fill="#116B48" />
      </svg>
    </span>
  )
}
