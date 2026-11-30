import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import { LandingPage } from './pages/LandingPage'
import { AppPage } from './pages/app/AppPage'

/** Old links still work: each one opens the app with the matching question. */
function Forward({ ask }: { ask?: string }) {
  const [params] = useSearchParams()
  const from = params.get('from')
  const to = params.get('to')
  const next = new URLSearchParams()
  if (from && to) {
    next.set('from', from)
    next.set('to', to)
  } else if (ask) {
    next.set('ask', ask)
  }
  const qs = next.toString()
  return <Navigate to={`/app${qs ? `?${qs}` : ''}`} replace />
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<AppPage />} />
          <Route path="/plan" element={<Forward />} />
          <Route path="/results" element={<Forward />} />
          <Route path="/contribute" element={<Forward ask="Add a ride I know" />} />
          <Route path="/review" element={<Forward ask="Show fixes waiting for review" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
