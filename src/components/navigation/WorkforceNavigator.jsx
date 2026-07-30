import { motion } from 'framer-motion'
import { useActiveSection } from '../../utilities/useActiveSection'
import { smoothScrollToSection } from '../../utilities/smoothScroll'

const EASE = [0.16, 1, 0.3, 1]

// Same six feature sections as the Hero's AI Workforce panel (see
// HeroSection's FEATURE_SECTION_IDS), in page order.
const NAV_ITEMS = [
  { id: 'ai-model-photoshoot', label: 'AI Photoshoot' },
  { id: 'ai-mis-assistant', label: 'AI MIS Assistant' },
  { id: 'ai-data-entry-operator', label: 'AI Data Entry Operator' },
  { id: 'ai-calling-agent', label: 'AI Calling Agent' },
  { id: 'ai-image-search', label: 'AI Image Search' },
  { id: 'smart-business-planning', label: 'Smart Business Planning' },
]

const SECTION_IDS = NAV_ITEMS.map(item => item.id)

// Every row is a fixed h-9 (36px), single line (whitespace-nowrap) — the
// connector rail's fill height is a plain index * ROW_HEIGHT calc against
// that, not a measured DOM height, so rows must stay uniform for it to hold.
const ROW_HEIGHT = 36
const NODE_CENTER = ROW_HEIGHT / 2

// Floating scrollspy for the landing page's six AI Workforce sections —
// mirrors HeroSection's useActiveSection usage so the highlighted item
// always matches the section actually in view, and reuses the same
// smoothScrollToSection utility as the Hero's agent cards for navigation.
export default function WorkforceNavigator() {
  const activeId = useActiveSection(SECTION_IDS)
  const activeIndex = NAV_ITEMS.findIndex(item => item.id === activeId)

  return (
    <nav
      aria-label="AI Workforce section navigation"
      className="hidden lg:block fixed right-6 top-1/2 -translate-y-1/2 z-40"
    >
      <div
        className="rounded-2xl px-4 py-4"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <p
          className="text-[10px] font-medium tracking-widest uppercase mb-3"
          style={{ color: 'var(--text-muted)' }}
        >
          AI Workforce
        </p>

        <div className="relative flex flex-col">
          {/* Idle track — a faint rail spanning every node */}
          <span
            className="wfn-rail"
            aria-hidden="true"
            style={{ top: NODE_CENTER, height: (NAV_ITEMS.length - 1) * ROW_HEIGHT }}
          />
          {/* Lit progress — flows down toward whichever node is active */}
          <motion.span
            className="wfn-rail-lit"
            aria-hidden="true"
            style={{ top: NODE_CENTER }}
            initial={false}
            animate={{ height: activeIndex > 0 ? activeIndex * ROW_HEIGHT : 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
          {/* Pulse — a brief glow burst at the moment a new node lights up */}
          {activeIndex >= 0 && (
            <motion.span
              key={activeId}
              className="wfn-pulse"
              aria-hidden="true"
              style={{ top: activeIndex * ROW_HEIGHT + NODE_CENTER }}
              initial={{ opacity: 0.9, scale: 0.6 }}
              animate={{ opacity: 0, scale: 2.2 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          )}

          {NAV_ITEMS.map(item => {
            const isActive = item.id === activeId
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => smoothScrollToSection(item.id)}
                className="relative flex items-center gap-2.5 h-9 text-left"
                aria-current={isActive ? 'true' : undefined}
              >
                <span className="wfn-node" data-active={isActive || undefined} aria-hidden="true" />
                <span
                  className="text-[12px] font-medium whitespace-nowrap transition-colors duration-300"
                  style={{ color: isActive ? 'var(--gold)' : 'var(--text-muted)' }}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
