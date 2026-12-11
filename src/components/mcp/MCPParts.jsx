import { motion } from 'framer-motion'
import mcpIcon from '../../../assets/icons_agents_first_page_webp/vastraapp-mcp.svg'

// Building blocks for the VastraApp MCP section (sections/MCPSection).
// Motion tokens match ImageSearchSection so they move alike.
export const EASE = [0.16, 1, 0.3, 1]
export const VIEWPORT = { once: true, margin: '-100px' }

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11 } },
}
export const fadeUp = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
}
export const stageVariants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, delay: 0.1, ease: EASE } },
}

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: '1.7', strokeLinecap: 'round', strokeLinejoin: 'round' }

export const ICONS = {
  link: <path d="M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1" />,
  chat: <path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.9-.9L3 20.5l1.6-4.4A8 8 0 013 11.5 8.6 8.6 0 0112 3a8.6 8.6 0 019 8.5z" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  sparkle: <path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />,
}

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...STROKE} aria-hidden="true">{ICONS[name]}</svg>
}

export function IconChip({ name, size = 'w-10 h-10', iconSize = 20 }) {
  return (
    <span
      className={`flex-shrink-0 inline-flex items-center justify-center ${size} rounded-xl`}
      style={{ background: 'rgba(var(--gold-rgb), 0.1)', color: 'var(--gold)' }}
    >
      <Icon name={name} size={iconSize} />
    </span>
  )
}

/** The Image Search visual stage: soft panel + ambient light. */
export function Stage({ children, className = '' }) {
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} className={className}>
      <motion.div
        variants={stageVariants}
        className="relative rounded-3xl overflow-hidden px-5 sm:px-7 py-6 sm:py-8"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div
            className="absolute inset-0 bg-glow-breathe"
            style={{ background: 'radial-gradient(ellipse at 50% 35%, var(--studio-light) 0%, transparent 62%)' }}
          />
          <div className="glass-reflection-sweep" />
          <div className="hero-vignette" />
        </div>
        <div className="relative">{children}</div>
      </motion.div>
    </motion.div>
  )
}

export function FlowNode({ label, sub, hub = false, step }) {
  return (
    <div className={`de-card relative rounded-2xl px-3 sm:px-4 py-4 text-center flex flex-col items-center gap-1 ${hub ? 'mcp-flow-hub' : ''}`}>
      {step && (
        <span
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-semibold"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--gold)' }}
        >
          {step}
        </span>
      )}
      {hub && <img src={mcpIcon} alt="" className="w-7 h-7 mb-1" aria-hidden="true" />}
      <span className="text-[13.5px] sm:text-[15px] font-semibold tracking-[-0.01em]" style={{ color: 'var(--text-primary)' }}>{label}</span>
      {sub && <span className="text-[11px] sm:text-[11.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>{sub}</span>}
    </div>
  )
}

/** Animated link: dashed flowing line + a light particle travelling along. */
export function FlowLink({ vertical = false, delay = 0 }) {
  return (
    <div className={`mcp-flow-link ${vertical ? 'mcp-flow-link-v' : ''}`} aria-hidden="true">
      <span className="mcp-flow-dot" style={{ animationDelay: `${delay}s` }} />
    </div>
  )
}

/** VastraApp → MCP → ChatGPT and Claude, left to right. */
export function ConnectionFlow() {
  return (
    <div
      className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 sm:gap-3"
      role="img"
      aria-label="VastraApp business data connects through MCP to ChatGPT and Claude"
    >
      <FlowNode label="VastraApp" sub="Business data" />
      <FlowLink />
      <FlowNode label="MCP" sub="Connection layer" hub />
      <div className="flex flex-col gap-6 sm:gap-8">
        <FlowLink delay={1.1} />
        <FlowLink delay={1.6} />
      </div>
      <div className="flex flex-col gap-3">
        <FlowNode label="ChatGPT" />
        <FlowNode label="Claude" />
      </div>
    </div>
  )
}
