import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import AIAgentCard from './AIAgentCard'
import misIcon from '../../../assets/icons_agents_first_page_webp/ai-mis-assistant.webp'
import dataEntryIcon from '../../../assets/icons_agents_first_page_webp/ai-data-entry-operator.webp'
import photoshootIcon from '../../../assets/icons_agents_first_page_webp/ai-photoshoot.webp'
import callingIcon from '../../../assets/icons_agents_first_page_webp/ai-calling-agent.webp'
import planningIcon from '../../../assets/icons_agents_first_page_webp/smart-buisness-planning.webp'
import imageSearchIcon from '../../../assets/icons_agents_first_page_webp/ai-image-search.webp'
import mcpIcon from '../../../assets/icons_agents_first_page_webp/vastraapp-mcp.svg'

const EASE = [0.16, 1, 0.3, 1]

// Orbit order, clockwise from the top. VastraApp MCP (last) is the hub.
// `short` is the label inside the round button; `title` stays the full name.
const AGENTS = [
  { id: 'photoshoot', title: 'AI Model Photoshoot', short: 'Model Photoshoot', description: 'Professional product imagery at scale', icon: photoshootIcon, scrollTo: 'ai-model-photoshoot' },
  { id: 'mis', title: 'AI MIS Assistant', short: 'MIS Assistant', description: 'Real-time business intelligence, on demand', icon: misIcon, scrollTo: 'ai-mis-assistant' },
  { id: 'data-entry', title: 'AI Data Entry Operator', short: 'Data Entry Operator', description: 'Automated cataloging and inventory sync', icon: dataEntryIcon, scrollTo: 'ai-data-entry-operator' },
  { id: 'calling', title: 'AI Calling Agent', short: 'Calling Agent', description: 'Intelligent outbound and follow-up calls', icon: callingIcon, scrollTo: 'ai-calling-agent' },
  { id: 'image-search', title: 'AI Image Search', short: 'Image Search', description: 'Visual search across your entire catalogue', icon: imageSearchIcon, scrollTo: 'ai-image-search' },
  { id: 'planning', title: 'Smart Business Planning', short: 'Business Planning', description: 'Repeat workflows regenerated in seconds', icon: planningIcon, scrollTo: 'smart-business-planning' },
  { id: 'mcp', title: 'VastraApp MCP', short: 'VastraApp MCP', description: 'Business insights inside ChatGPT and Claude', icon: mcpIcon, scrollTo: 'vastraapp-mcp' },
]

// Orbit geometry, in % of the square orbit box: six buttons 60° apart on a
// circle of radius R around the centre. At sm+ the chord between neighbours
// (= R) is ~185px against a 112px button, so nothing overlaps.
const R = 36
const POS = AGENTS.map((_, i) => {
  if (i === 6) return [50, 50]
  const a = ((-90 + i * 60) * Math.PI) / 180
  return [50 + R * Math.cos(a), 50 + R * Math.sin(a)]
})
// Below sm the orbit becomes a 3 · 1 · 3 grid: MCP alone in the middle row.
const DOM_ORDER = [0, 1, 2, 6, 3, 4, 5]
const MOBILE_SLOT = { 6: 'col-start-2', 3: 'col-start-1' }

export default function AIWorkforceDashboard({ onCardHover, panelRef, illuminateSignal, activeSection }) {
  const [onlineCount, setOnlineCount] = useState(0)
  const [hovered, setHovered] = useState(null)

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
              boxShadow: '0 0 0 1px rgba(21, 153, 206,0.45), 0 0 46px rgba(21, 153, 206,0.28)',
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
                ? 'rgba(18, 183, 120,0.08)'
                : 'rgba(21, 153, 206,0.08)',
              border: onlineCount > 0
                ? '1px solid rgba(18, 183, 120,0.2)'
                : '1px solid var(--border)',
              transition: 'all 400ms ease',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: onlineCount > 0 ? '#12B778' : 'var(--text-muted)',
                animation: onlineCount > 0 ? 'dotPulse 2.5s ease-in-out infinite' : 'none',
              }}
            />
            <span
              className="text-[11px] font-medium"
              style={{ color: onlineCount > 0 ? '#0E8A5A' : 'var(--text-muted)' }}
            >
              {onlineCount} Online
            </span>
          </div>
        </div>

        {/* Orbit — six specialists around VastraApp MCP. Buttons stay fixed;
            only the orbit ring, spokes and particles animate. */}
        <div className="relative grid grid-cols-3 gap-x-2 gap-y-4 justify-items-center py-2 sm:block sm:aspect-square sm:py-0">
          <svg
            className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none overflow-visible"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="orbit-hub-glow">
                <stop offset="0%" stopColor="#1599CE" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1599CE" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle className="orbit-hub-glow" cx="50" cy="50" r="22" fill="url(#orbit-hub-glow)" />
            <circle className="eco-line" cx="50" cy="50" r={R} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle className="orbit-ring" cx="50" cy="50" r={R} pathLength="100" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {POS.slice(0, 6).map(([x, y], i) => (
              <line
                key={i}
                className="eco-spoke"
                x1={x} y1={y} x2="50" y2="50"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
                data-active={hovered === i || AGENTS[i].scrollTo === activeSection || undefined}
              />
            ))}
            <g className="orbit-particles">
              <circle cx="50" cy={50 - R} r="0.9" fill="#1599CE" />
              <circle cx={50 + R} cy="50" r="0.7" fill="#12B778" />
              <circle cx="50" cy={50 + R} r="0.9" fill="#1599CE" />
              <circle cx={50 - R} cy="50" r="0.7" fill="#F39200" />
            </g>
          </svg>
          {DOM_ORDER.map(i => {
            const agent = AGENTS[i]
            return (
              <div
                key={agent.id}
                className={`${MOBILE_SLOT[i] ?? ''} sm:absolute sm:left-[var(--ox)] sm:top-[var(--oy)] sm:-translate-x-1/2 sm:-translate-y-1/2`}
                style={{ '--ox': `${POS[i][0]}%`, '--oy': `${POS[i][1]}%` }}
              >
                <AIAgentCard
                  agent={agent}
                  index={i}
                  active={agent.scrollTo === activeSection}
                  illuminateSignal={illuminateSignal}
                  onHoverStart={() => { setHovered(i); onCardHover?.(i) }}
                  onHoverEnd={() => { setHovered(null); onCardHover?.(null) }}
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* Glow beneath panel */}
      <div
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 pointer-events-none dashboard-glow-breathe"
        style={{
          background:
            'radial-gradient(ellipse, rgba(21, 153, 206,0.12) 0%, transparent 70%)',
          filter: 'blur(8px)',
        }}
      />
    </motion.div>
  )
}
