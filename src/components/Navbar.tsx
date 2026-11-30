import { NavLink } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { useStore } from '../lib/store'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-full px-3 py-2 text-sm font-bold transition-colors',
    isActive ? 'bg-brand-600 text-white' : 'text-gray-900 hover:bg-mint-100 hover:text-brand-700',
  ].join(' ')

export function Navbar() {
  const { pendingCount } = useStore()

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2.5" aria-label="Where To Go PH home">
          <BrandMark />
          <span className="hidden text-lg font-extrabold tracking-tight text-gray-900 sm:block">
            Where To Go <span className="text-brand-600">PH</span>
          </span>
        </NavLink>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
          <NavLink to="/" end className={linkClass}>
            Search
          </NavLink>
          <NavLink to="/contribute" className={linkClass}>
            Contribute
          </NavLink>
          <NavLink to="/review" className={linkClass}>
            <span className="flex items-center gap-1.5">
              Review
              {pendingCount > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-black">
                  {pendingCount}
                </span>
              )}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
