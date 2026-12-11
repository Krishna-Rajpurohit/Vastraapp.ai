import { lazy, Suspense, useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useTheme } from './utilities/useTheme'
import { smoothScrollToSection } from './utilities/smoothScroll'
import Navbar from './components/navigation/Navbar'
import AmbientCanvas from './components/AmbientCanvas'
import HomePage from './pages/HomePage'
import Seo from './seo/Seo'
import BookingProvider from './components/booking/BookingProvider'

// Route-level code splitting: only the landing page ships in the main chunk.
// Each other page (and everything only it imports — the MIS experience +
// misData, the data-entry workspace, the studio FSM tree) loads on first
// visit to its route. Home sections stay eager: the hash-scroll/scrollspy/
// ambient-canvas systems assume landing sections exist in the DOM at load.
const PhotoshootPage = lazy(() => import('./pages/PhotoshootPage'))
const PhotoshootStudioPage = lazy(() => import('./pages/PhotoshootStudioPage'))
const MISAssistantPage = lazy(() => import('./pages/MISAssistantPage'))
const MISExperiencePage = lazy(() => import('./pages/MISExperiencePage'))
const LaunchAssistantPage = lazy(() => import('./pages/LaunchAssistantPage'))
const DataEntryExperiencePage = lazy(() => import('./pages/DataEntryExperiencePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

// Each route is its own page — reset scroll position on navigation instead of
// preserving the previous page's scroll offset. When the location carries a
// hash (e.g. /#ai-data-entry-operator), smooth-scroll to that section instead:
// the same premium easing whether the visitor clicked a navbar item on this
// page, navigated here from another page, or opened a direct link. `key` is a
// dependency so re-clicking the same nav item re-runs the scroll.
function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const prevPathname = useRef(pathname)

  useEffect(() => {
    const cameFromOtherPage = prevPathname.current !== pathname
    prevPathname.current = pathname

    // SPA route changes are silent for keyboard/screen-reader users — move
    // focus to the main landmark so the new page is announced and Tab starts
    // from the top of the content (the <Seo> title change is the announcement
    // text). Only on real page changes, never on in-page hash scrolling.
    if (cameFromOtherPage) {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }

    const id = hash.slice(1)
    if (id) {
      // Double rAF: the destination page's sections must be committed and
      // laid out before the scroll target is measured.
      let raf2
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          if (!smoothScrollToSection(id) && cameFromOtherPage) {
            window.scrollTo(0, 0)
          }
        })
      })
      return () => {
        cancelAnimationFrame(raf1)
        if (raf2 !== undefined) cancelAnimationFrame(raf2)
      }
    }

    if (cameFromOtherPage) window.scrollTo(0, 0)
    return undefined
  }, [pathname, hash, key])

  return null
}

export default function App() {
  const { theme, toggle } = useTheme()

  return (
    <BookingProvider>
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AmbientCanvas />
        <ScrollManager />
        <Seo />
        <Navbar theme={theme} toggleTheme={toggle} />
        <main id="main-content" tabIndex={-1}>
          {/* Fallback is a plain page-colored void — route chunks resolve in
              well under a second; a spinner would flash uglier than blankness. */}
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/ai-model-photoshoot" element={<PhotoshootPage />} />
              <Route path="/ai-model-photoshoot/studio" element={<PhotoshootStudioPage />} />
              <Route path="/ai-mis-assistant" element={<MISAssistantPage />} />
              <Route path="/mis-assistant-demo" element={<MISExperiencePage />} />
              <Route path="/launch-assistant" element={<LaunchAssistantPage />} />
              <Route path="/ai-data-entry-demo" element={<DataEntryExperiencePage />} />
              {/* MCP is one homepage section; keep the old URL working. */}
              <Route path="/vastraapp-mcp" element={<Navigate to="/#vastraapp-mcp" replace />} />
              {/* New route? Register it in src/seo/seoConfig.js too — the build
                  emits per-route HTML only for configured paths. */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BookingProvider>
  )
}
