import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import AIAgentCard from './AIAgentCard'
import misIcon from '../../../assets/icons_agents_first_page_webp/ai-mis-assistant.webp'
import dataEntryIcon from '../../../assets/icons_agents_first_page_webp/ai-data-entry-operator.webp'
import photoshootIcon from '../../../assets/icons_agents_first_page_webp/ai-photoshoot.webp'
import callingIcon from '../../../assets/icons_agents_first_page_webp/ai-calling-agent.webp'
import planningIcon from '../../../assets/icons_agents_first_page_webp/smart-buisness-planning.webp'
import imageSearchIcon from '../../../assets/icons_agents_first_page_webp/ai-image-search.webp'

const EASE = [0.16, 1, 0.3, 1]

const AGENTS = [
  {
    id: 'mis',
    title: 'AI MIS Assistant',
    description: 'Real-time business intelligence, on demand',
    icon: misIcon,
    activity: { type: 'sparkline', count: 1284, label: 'reports' },
    scrollTo: 'ai-mis-assistant',
  },
  {
    id: 'data-entry',
    title: 'AI Data Entry Operator',
    description: 'Automated cataloging and inventory sync',
    icon: dataEntryIcon,
    activity: { type: 'progress', percent: 78, label: 'Processing 840 SKUs...' },
    scrollTo: 'ai-data-entry-operator',
  },
  {
    id: 'photoshoot',
    title: 'AI Photoshoot',
    description: 'Professional product imagery at scale',
    icon: photoshootIcon,
    activity: { type: 'progress', percent: 45, label: '12 / 28 images rendered' },
    scrollTo: 'ai-model-photoshoot',
  },
  {
    id: 'calling',
    title: 'AI Calling Agent',
    description: 'Intelligent outbound and follow-up calls',
    icon: callingIcon,
    activity: { type: 'counter', count: 24, label: 'calls today' },
    scrollTo: 'ai-calling-agent',
  },
  {
    id: 'planning',
    title: 'Smart Business Planning',
    description: 'Repeat workflows regenerated in seconds',
    icon: planningIcon,
    activity: { type: 'sparkline', count: 147, label: 'workflows' },
    scrollTo: 'smart-business-planning',
  },
  {
    id: 'image-search',
    title: 'AI Image Search',
    description: 'Visual search across your entire catalogue',
    icon: imageSearchIcon,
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
              Multiple Agents Deployed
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
