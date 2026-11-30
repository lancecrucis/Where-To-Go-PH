import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import { LangProvider, useLang } from './lib/i18n'
import { Navbar } from './components/Navbar'
import { ToastHost } from './components/ToastHost'
import { BrandMark } from './components/BrandMark'
import { SearchPage } from './pages/SearchPage'
import { ResultsPage } from './pages/ResultsPage'
import { ContributePage } from './pages/ContributePage'
import { ReviewPage } from './pages/ReviewPage'

function Footer() {
  const { t } = useLang()
  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <BrandMark className="h-8 w-8" />
          <p className="text-sm font-extrabold text-gray-900">
            Where To Go <span className="text-brand-600">PH</span>
          </p>
        </div>
        <nav className="flex gap-4 text-sm font-bold text-gray-700" aria-label="Footer">
          <Link to="/" className="hover:text-brand-600">
            {t('nav.search')}
          </Link>
          <Link to="/contribute" className="hover:text-brand-600">
            {t('nav.contribute')}
          </Link>
          <Link to="/review" className="hover:text-brand-600">
            {t('nav.review')}
          </Link>
        </nav>
        <p className="text-xs font-medium text-gray-500">{t('footer.sample')}</p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <LangProvider>
      <StoreProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-brand-600 font-sans">
            <a
              href="#main"
              className="sr-only rounded-xl bg-white px-4 py-3 font-extrabold text-gray-900 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main" className="flex-1">
              <Routes>
                <Route path="/" element={<SearchPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/contribute" element={<ContributePage />} />
                <Route path="/review" element={<ReviewPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <ToastHost />
          </div>
        </BrowserRouter>
      </StoreProvider>
    </LangProvider>
  )
}
