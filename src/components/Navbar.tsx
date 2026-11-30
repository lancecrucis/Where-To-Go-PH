import { NavLink } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { useStore } from '../lib/store'
import { useLang } from '../lib/i18n'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-full px-2.5 py-2 text-sm font-bold transition-colors sm:px-3',
    isActive ? 'bg-brand-600 text-white' : 'text-gray-900 hover:bg-mint-100 hover:text-brand-700',
  ].join(' ')

export function Navbar() {
  const { pendingCount } = useStore()
  const { lang, setLang, t } = useLang()

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2.5" aria-label="Where To Go PH home">
          <BrandMark />
          <span className="hidden text-lg font-extrabold tracking-tight text-gray-900 sm:block">
            Where To Go <span className="text-brand-600">PH</span>
          </span>
        </NavLink>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'tl' : 'en')}
            aria-label={lang === 'en' ? 'Switch to Tagalog' : 'Switch to English'}
            title={lang === 'en' ? 'Switch to Tagalog' : 'Switch to English'}
            className="rounded-lg bg-mint-100 px-2 py-1.5 text-xs font-extrabold tracking-wide text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-brand-100"
          >
            {lang === 'en' ? 'EN' : 'TL'}
          </button>

          <nav className="flex items-center gap-1" aria-label="Primary">
            <NavLink to="/" end className={linkClass}>
              {t('nav.search')}
            </NavLink>
            <NavLink to="/contribute" className={linkClass}>
              {t('nav.contribute')}
            </NavLink>
            <NavLink to="/review" className={linkClass}>
              <span className="flex items-center gap-1.5">
                {t('nav.review')}
                {pendingCount > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-black">
                    {pendingCount}
                  </span>
                )}
              </span>
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  )
}
