import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { smoothScrollToSection } from '../../utilities/smoothScroll'
import { useActiveSection } from '../../utilities/useActiveSection'
import { BOOK_DEMO_HREF, BOOK_DEMO_PHONE_DISPLAY } from '../../content/contact'

// Every AI Workforce section on the landing page, in page order — drives
// the scrollspy highlight for the workforce nav items.
const WORKFORCE_SECTION_IDS = [
  'ai-model-photoshoot',
  'ai-mis-assistant',
  'ai-data-entry-operator',
  'ai-calling-agent',
  'ai-image-search',
  'smart-business-planning',
]

// Home is a router link: from any other page (including the demo tab) it
// lands on the landing page; when already there it smooth-scrolls to the top.
// scrollTo entries smooth-scroll in-page (no route change); `group` marks
// "AI Workforce", which highlights while any workforce section is in view.
const NAV_LINKS = [
  { label: 'Home', home: true },
  { label: 'AI Workforce', scrollTo: 'ai-model-photoshoot', group: true },
  { label: 'Join Us', href: '#join' },
  { label: 'Book Demo', href: '#demo' },
]

// Routes that only ever exist inside their own new tab — opened via a real
// `target="_blank"` anchor (PhotoshootHeroSection, MISAssistantSection,
// DataEntrySection — none of them set `rel="noopener"`, precisely so this
// tab keeps a `window.opener` back-reference), or reached client-side from
// within that tab (LaunchAssistantPage, off MISExperiencePage). Home from
// here must not take over this tab with the landing page.
const EXPERIENCE_PATHS = [
  '/ai-model-photoshoot/studio',
  '/mis-assistant-demo',
  '/ai-data-entry-demo',
  '/launch-assistant',
]

function Logo() {
  const [shimmer, setShimmer] = useState(false)

  useEffect(() => {
    const run = () => {
      setShimmer(true)
      const off = setTimeout(() => setShimmer(false), 2400)
      return off
    }
    const first = setTimeout(run, 1800)
    const interval = setInterval(run, 8000)
    return () => { clearTimeout(first); clearInterval(interval) }
  }, [])

  return (
    <Link
      to="/"
      className={`logo-wrapper flex items-center select-none no-underline ${shimmer ? 'logo-shimmer' : ''}`}
      aria-label="VastraApp.ai — home"
      style={{ textDecoration: 'none' }}
    >
      <span
        className="logo-part text-[17px] font-semibold tracking-tight leading-none"
        data-text="Vastra"
        style={{ color: 'var(--text-primary)' }}
      >
        Vastra
      </span>
      <span
        className="logo-part text-[17px] font-light tracking-tight leading-none"
        data-text="App"
        style={{ color: 'var(--text-secondary)' }}
      >
        App
      </span>
      <span
        className="logo-part text-[17px] font-normal tracking-tight leading-none"
        data-text=".ai"
        style={{ color: 'var(--gold)' }}
      >
        .ai
      </span>
    </Link>
  )
}

function ThemeToggle({ theme, toggle }) {
  return (
    <button
      onClick={toggle}
      className="theme-track"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="var(--text-muted)" style={{ zIndex: 1 }}>
        <circle cx="12" cy="12" r="5"/>
        <path stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round"
          d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
      </svg>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="var(--text-muted)" style={{ zIndex: 1 }}>
        <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/>
      </svg>
      <motion.div
        className="theme-thumb"
        animate={{ x: theme === 'dark' ? 24 : 2 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      />
    </button>
  )
}

export default function Navbar({ theme, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const activeId = useActiveSection(WORKFORCE_SECTION_IDS)

  // "AI Workforce" lights up while any workforce section is in view.
  const isActive = link =>
    Boolean(link.scrollTo) &&
    (link.group ? Boolean(activeId) : activeId === link.scrollTo)

  const handleScrollLink = (e, id) => {
    e.preventDefault()
    if (pathname !== '/') {
      // Land on the home page first, then glide to the section once mounted.
      navigate('/')
      setTimeout(() => smoothScrollToSection(id), 350)
    } else {
      smoothScrollToSection(id)
    }
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // TEMP DEBUG — remove once the Home/opener bug is root-caused.
  useEffect(() => {
    if (EXPERIENCE_PATHS.includes(pathname)) {
      console.log('[home-debug] experience page mounted', {
        pathname,
        'window.opener': window.opener,
        'window.opener is null': window.opener === null,
        'document.referrer': document.referrer,
        'window.name': window.name,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleHomeClick = e => {
    // TEMP DEBUG — remove once the Home/opener bug is root-caused.
    console.log('[home-debug] handleHomeClick fired', {
      pathname,
      isExperiencePath: EXPERIENCE_PATHS.includes(pathname),
      'window.opener': window.opener,
      'window.opener is null': window.opener === null,
      'window.opener.closed': window.opener ? window.opener.closed : 'n/a (no opener)',
      'window.name': window.name,
    })

    if (EXPERIENCE_PATHS.includes(pathname)) {
      e.preventDefault()
      console.log('[home-debug] preventDefault() called, took experience branch')
      // window.opener is the direct reference to the tab that opened this
      // one (kept alive because the launch links skip rel="noopener"). It's
      // also what lets the browser permit window.close() below — browsers
      // block script-close on a tab that has no opener.
      if (window.opener && !window.opener.closed) {
        console.log('[home-debug] calling window.opener.focus()')
        window.opener.focus()
        console.log('[home-debug] calling window.close()')
        window.close()
        console.log('[home-debug] window.close() returned — if you still see this tab, the browser blocked the close')
      } else {
        console.log('[home-debug] fallback branch: window.location.href = "/" (no usable opener)')
        window.location.href = '/' // opened directly, or the original tab is gone
      }
      return
    }
    if (pathname !== '/') {
      console.log('[home-debug] not home, not an experience path — letting router navigate')
      return // let the router take us home
    }
    e.preventDefault()
    console.log('[home-debug] already home — smooth-scrolling to top')
    if (!smoothScrollToSection('hero')) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: scrolled ? 'var(--bg-glass)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px) saturate(160%)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(20px) saturate(160%)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'background 500ms ease, border-color 400ms ease, backdrop-filter 400ms ease',
      }}
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_LINKS.map(link => {
            const active = isActive(link)
            const restColor = active ? 'var(--gold)' : 'var(--text-secondary)'
            const props = {
              key: link.label,
              className: 'text-[14px] font-medium transition-colors duration-200',
              style: { color: restColor, textDecoration: 'none' },
              onMouseEnter: e => (e.target.style.color = active ? 'var(--gold)' : 'var(--text-primary)'),
              onMouseLeave: e => (e.target.style.color = restColor),
              'aria-current': active ? 'true' : undefined,
            }
            if (link.home) {
              return (
                <Link {...props} to="/" onClick={handleHomeClick}>
                  {link.label}
                </Link>
              )
            }
            if (link.scrollTo) {
              return (
                <a {...props} href={`#${link.scrollTo}`} onClick={e => handleScrollLink(e, link.scrollTo)}>
                  {link.label}
                </a>
              )
            }
            return (
              <a {...props} href={link.href}>
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <a
            href={BOOK_DEMO_HREF}
            className="text-[13px] transition-colors duration-200"
            style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
            onMouseEnter={e => (e.target.style.color = 'var(--text-secondary)')}
            onMouseLeave={e => (e.target.style.color = 'var(--text-muted)')}
          >
            {BOOK_DEMO_PHONE_DISPLAY}
          </a>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-3">
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <button
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="p-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {menuOpen
                ? <><path d="M18 6L6 18"/><path d="M6 6l12 12"/></>
                : <><path d="M3 12h18"/><path d="M3 6h18"/><path d="M3 18h18"/></>
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="md:hidden glass"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <nav className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map(link => {
                const active = isActive(link)
                const props = {
                  key: link.label,
                  className: 'text-sm font-medium py-2.5',
                  style: {
                    color: active ? 'var(--gold)' : 'var(--text-secondary)',
                    textDecoration: 'none',
                  },
                  'aria-current': active ? 'true' : undefined,
                }
                if (link.home) {
                  return (
                    <Link
                      {...props}
                      to="/"
                      onClick={e => {
                        setMenuOpen(false)
                        handleHomeClick(e)
                      }}
                    >
                      {link.label}
                    </Link>
                  )
                }
                if (link.scrollTo) {
                  return (
                    <a
                      {...props}
                      href={`#${link.scrollTo}`}
                      onClick={e => {
                        setMenuOpen(false)
                        handleScrollLink(e, link.scrollTo)
                      }}
                    >
                      {link.label}
                    </a>
                  )
                }
                return (
                  <a {...props} href={link.href} onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </a>
                )
              })}
              <a
                href={BOOK_DEMO_HREF}
                className="text-sm py-2.5 mt-1"
                style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
              >
                {BOOK_DEMO_PHONE_DISPLAY}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
