import { useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { useTheme } from './utilities/useTheme'
import { smoothScrollToSection } from './utilities/smoothScroll'
import Navbar from './components/navigation/Navbar'
import HomePage from './pages/HomePage'
import PhotoshootPage from './pages/PhotoshootPage'
import PhotoshootStudioPage from './pages/PhotoshootStudioPage'
import MISAssistantPage from './pages/MISAssistantPage'
import MISExperiencePage from './pages/MISExperiencePage'
import LaunchAssistantPage from './pages/LaunchAssistantPage'
import DataEntryExperiencePage from './pages/DataEntryExperiencePage'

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
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      <ScrollManager />
      <Navbar theme={theme} toggleTheme={toggle} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ai-model-photoshoot" element={<PhotoshootPage />} />
          <Route path="/ai-model-photoshoot/studio" element={<PhotoshootStudioPage />} />
          <Route path="/ai-mis-assistant" element={<MISAssistantPage />} />
          <Route path="/mis-assistant-demo" element={<MISExperiencePage />} />
          <Route path="/launch-assistant" element={<LaunchAssistantPage />} />
          <Route path="/ai-data-entry-demo" element={<DataEntryExperiencePage />} />
        </Routes>
      </main>
    </div>
  )
}
