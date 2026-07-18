import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import AIAgentCard from './AIAgentCard'

const EASE = [0.16, 1, 0.3, 1]

const MISIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <polyline points="7,16 10.5,11.5 13.5,14.5 17.5,8.5" />
  </svg>
)

const DataEntryIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="3" y1="15" x2="21" y2="15" />
    <line x1="9" y1="9" x2="9" y2="21" />
  </svg>
)

const PhotoshootIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
)

const CallingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 015.13 12.7a19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
  </svg>
)

const PlanningIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 014-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 01-4 4H3" />
  </svg>
)

const ImageSearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="14" height="14" rx="2" />
    <path d="M2 10l3.5-3 3 3 2.5-2.5 3 3" />
    <circle cx="19.5" cy="19.5" r="3" />
    <line x1="22" y1="22" x2="20.5" y2="20.5" />
  </svg>
)

const AGENTS = [
  {
    id: 'mis',
    title: 'AI MIS Assistant',
    description: 'Real-time business intelligence, on demand',
    Icon: MISIcon,
    activity: { type: 'sparkline', count: 1284, label: 'reports' },
    scrollTo: 'ai-mis-assistant',
  },
  {
    id: 'data-entry',
    title: 'AI Data Entry Operator',
    description: 'Automated cataloging and inventory sync',
    Icon: DataEntryIcon,
    activity: { type: 'progress', percent: 78, label: 'Processing 840 SKUs...' },
    scrollTo: 'ai-data-entry-operator',
  },
  {
    id: 'photoshoot',
    title: 'AI Photoshoot',
    description: 'Professional product imagery at scale',
    Icon: PhotoshootIcon,
    activity: { type: 'progress', percent: 45, label: '12 / 28 images rendered' },
    scrollTo: 'ai-model-photoshoot',
  },
  {
    id: 'calling',
    title: 'AI Calling Agent',
    description: 'Intelligent outbound and follow-up calls',
    Icon: CallingIcon,
    activity: { type: 'counter', count: 24, label: 'calls today' },
    scrollTo: 'ai-calling-agent',
  },
  {
    id: 'planning',
    title: 'Smart Business Planning',
    description: 'Repeat workflows regenerated in seconds',
    Icon: PlanningIcon,
    activity: { type: 'sparkline', count: 147, label: 'workflows' },
    scrollTo: 'smart-business-planning',
  },
  {
    id: 'image-search',
    title: 'AI Image Search',
    description: 'Visual search across your entire catalogue',
    Icon: ImageSearchIcon,
    activity: { type: 'progress', percent: 92, label: 'Indexing 2,400 images' },
    scrollTo: 'ai-image-search',
  },
]

export default function AIWorkforceDashboard({ onCardHover, panelRef, illuminateSignal, activeSection }) {
  const [onlineCount, setOnlineCount] = useState(0)

  useEffect(() => {
    const timers = AGENTS.map((_, i) => {
      const delay = 3.0 + i * 0.15
      return setTimeout(() => setOnlineCount(c => c + 1), delay * 1000)
    })
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay: 2.6, ease: EASE }}
    >
      {/* Dashboard panel */}
      <div
        ref={panelRef}
        className="relative rounded-3xl p-3.5 sm:p-4 overflow-hidden"
        style={{
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Occasional soft glass reflection */}
        <div className="glass-reflection-sweep" />

        {/* Golden thread arrival glow — one-shot pulse when the weave
            animation from "Watch AI Features" connects to this panel. */}
        {illuminateSignal ? (
          <motion.div
            key={`panel-glow-${illuminateSignal}`}
            className="absolute -inset-px rounded-3xl pointer-events-none"
            style={{
              boxShadow: '0 0 0 1px rgba(42, 91, 150,0.45), 0 0 46px rgba(42, 91, 150,0.28)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          />
        ) : null}

        {/* Dashboard header */}
        <div
          className="flex items-center justify-between mb-3 pb-3"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            <p
              className="text-[11px] font-medium tracking-widest uppercase mb-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              AI Workforce
            </p>
            <h2
              className="text-[14px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              6 Agents Deployed
            </h2>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{
              background: onlineCount > 0
                ? 'rgba(74,222,128,0.08)'
                : 'rgba(42, 91, 150,0.08)',
              border: onlineCount > 0
                ? '1px solid rgba(74,222,128,0.2)'
                : '1px solid var(--border)',
              transition: 'all 400ms ease',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: onlineCount > 0 ? '#4ADE80' : 'var(--text-muted)',
                animation: onlineCount > 0 ? 'dotPulse 2.5s ease-in-out infinite' : 'none',
              }}
            />
            <span
              className="text-[11px] font-medium"
              style={{ color: onlineCount > 0 ? '#4ADE80' : 'var(--text-muted)' }}
            >
              {onlineCount} Online
            </span>
          </div>
        </div>

        {/* Cards grid — 3-up rows; the top row reads slightly more prominent */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {AGENTS.map((agent, i) => (
            <AIAgentCard
              key={agent.id}
              agent={agent}
              index={i}
              prominent={i < 3}
              active={Boolean(agent.scrollTo) && agent.scrollTo === activeSection}
              illuminateSignal={illuminateSignal}
              onHoverStart={() => onCardHover?.(i)}
              onHoverEnd={() => onCardHover?.(null)}
            />
          ))}
        </div>
      </div>

      {/* Glow beneath panel */}
      <div
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 pointer-events-none dashboard-glow-breathe"
        style={{
          background:
            'radial-gradient(ellipse, rgba(42, 91, 150,0.12) 0%, transparent 70%)',
          filter: 'blur(8px)',
        }}
      />
    </motion.div>
  )
}
