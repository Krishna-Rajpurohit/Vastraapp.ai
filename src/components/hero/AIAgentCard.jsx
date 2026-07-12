import { useState, useEffect, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, animate } from 'framer-motion'
import { smoothScrollToSection } from '../../utilities/smoothScroll'

const EASE = [0.16, 1, 0.3, 1]
const MotionLink = motion(Link)

function AnimatedCounter({ target, delay, suffix = '' }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      const ctrl = animate(0, target, {
        duration: 1.8,
        ease: 'easeOut',
        onUpdate: v => setValue(Math.round(v)),
      })
      return () => ctrl.stop()
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [target, delay])

  return <span>{value.toLocaleString()}{suffix}</span>
}

function ProgressBar({ percent, delay }) {
  return (
    <div
      className="w-full h-1 rounded-full overflow-hidden"
      style={{ background: 'rgba(42, 91, 150,0.1)' }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: 'linear-gradient(90deg, var(--gold), #4A7FC0)' }}
        initial={{ width: '0%' }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 1.5, delay, ease: EASE }}
      />
    </div>
  )
}

function MiniSparkline({ delay }) {
  const points = '0,12 4,8 8,10 12,4 16,7 20,3 24,6 28,2 32,5'
  return (
    <svg width="32" height="14" viewBox="0 0 32 14" className="opacity-60">
      <motion.polyline
        points={points}
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay, ease: EASE }}
      />
    </svg>
  )
}

function LoadingDots({ delay }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay * 1000)
    return () => clearTimeout(t)
  }, [delay])

  if (!visible) return null
  return (
    <span className="inline-flex gap-[3px]">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="w-[3px] h-[3px] rounded-full"
          style={{
            background: 'var(--gold)',
            animation: `dotPulse 1.4s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </span>
  )
}

function ActivityIndicator({ activity, onlineDelay }) {
  const d = onlineDelay + 0.4

  if (!activity) return null

  switch (activity.type) {
    case 'sparkline':
      return (
        <div className="flex items-center gap-2 mt-2">
          <MiniSparkline delay={d} />
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <AnimatedCounter target={activity.count} delay={d} suffix={` ${activity.label}`} />
          </span>
        </div>
      )
    case 'progress':
      return (
        <div className="mt-2 space-y-1">
          <ProgressBar percent={activity.percent} delay={d} />
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            {activity.label}
          </span>
        </div>
      )
    case 'counter':
      return (
        <div className="flex items-center gap-1.5 mt-2">
          <LoadingDots delay={d} />
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <AnimatedCounter target={activity.count} delay={d} suffix={` ${activity.label}`} />
          </span>
        </div>
      )
    default:
      return null
  }
}

export default function AIAgentCard({ agent, index, onHoverStart, onHoverEnd, illuminateSignal, prominent = false, active = false }) {
  const onlineDelay = 3.0 + index * 0.15
  const [isOnline, setIsOnline] = useState(false)
  const [hasTarget, setHasTarget] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setIsOnline(true), onlineDelay * 1000)
    return () => clearTimeout(t)
  }, [onlineDelay])

  // A scrollTo id only makes the card interactive when its section actually
  // exists on this page — cards whose sections aren't built yet stay static
  // rather than rendering as buttons that do nothing. Checked in a layout
  // effect because sibling sections are committed to the DOM by then.
  useLayoutEffect(() => {
    setHasTarget(Boolean(agent.scrollTo && document.getElementById(agent.scrollTo)))
  }, [agent.scrollTo])

  // Three card variants: a real route link (agent.href), an in-page smooth
  // scroll to another section on this same page (agent.scrollTo), or a
  // static card with neither.
  const isLink = Boolean(agent.href)
  const isScrollTrigger = hasTarget && !isLink
  const Wrapper = isLink ? MotionLink : isScrollTrigger ? motion.button : motion.article
  const wrapperProps = isLink
    ? { to: agent.href }
    : isScrollTrigger
      ? {
          type: 'button',
          onClick: () => smoothScrollToSection(agent.scrollTo),
        }
      : {}

  // Resting surface — the scrollspy's active card holds the same gold accent
  // the cards already show on hover, so the state transition stays smooth
  // (border-color / box-shadow are already CSS-transitioned below).
  const restBorderColor = active ? 'rgba(42, 91, 150,0.38)' : 'var(--border)'
  const restBoxShadow = active
    ? 'var(--shadow-md), 0 0 0 1px rgba(42, 91, 150,0.12)'
    : 'var(--shadow-card)'

  return (
    <Wrapper
      {...wrapperProps}
      initial={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{
        duration: 0.55,
        delay: onlineDelay,
        ease: EASE,
      }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      whileHover={{ y: -3, scale: 1.015 }}
      className={`group relative flex flex-col ${prominent ? 'p-3.5' : 'p-3'} rounded-2xl ${isLink || isScrollTrigger ? 'cursor-pointer' : 'cursor-default'}`}
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px) saturate(150%)',
        WebkitBackdropFilter: 'blur(16px) saturate(150%)',
        border: `1px solid ${restBorderColor}`,
        boxShadow: restBoxShadow,
        transition: 'border-color 300ms ease, box-shadow 300ms ease',
        textDecoration: 'none',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(42, 91, 150,0.38)'
        e.currentTarget.style.boxShadow =
          'var(--shadow-md), 0 0 0 1px rgba(42, 91, 150,0.12)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = restBorderColor
        e.currentTarget.style.boxShadow = restBoxShadow
      }}
      aria-label={agent.title}
      aria-current={active ? 'true' : undefined}
    >
      {/* Online flash effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ border: '1.5px solid var(--gold)' }}
        initial={{ opacity: 0 }}
        animate={isOnline ? { opacity: [0, 0.6, 0] } : {}}
        transition={{ duration: 0.8, delay: 0, ease: 'easeOut' }}
      />

      {/* Golden thread illumination pulse — fires once per weave signal,
          staggered per card so the panel "lights up" card by card. */}
      {illuminateSignal ? (
        <motion.div
          key={`weave-${illuminateSignal}`}
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{ border: '1.5px solid var(--gold-bright)', boxShadow: '0 0 18px rgba(42, 91, 150,0.35)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
        />
      ) : null}

      {/* Status indicator */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <motion.span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: isOnline ? '#4ADE80' : 'var(--text-muted)' }}
          animate={isOnline ? { scale: [1, 1.4, 1], opacity: [0.5, 1, 1] } : {}}
          transition={{ duration: 0.4 }}
        />
        <motion.span
          className="text-[10px] font-medium"
          style={{ color: isOnline ? '#4ADE80' : 'var(--text-muted)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: onlineDelay + 0.2 }}
        >
          {isOnline ? 'Online' : 'Starting...'}
        </motion.span>
      </div>

      {/* Icon */}
      <div
        className={`${prominent ? 'w-9 h-9 mb-2.5' : 'w-8 h-8 mb-2'} rounded-xl flex items-center justify-center transition-colors duration-300`}
        style={{
          background: 'rgba(42, 91, 150,0.08)',
          color: 'var(--gold)',
        }}
      >
        <agent.Icon />
      </div>

      {/* Title */}
      <h3
        className={`${prominent ? 'text-[13px]' : 'text-[12.5px]'} font-semibold leading-snug mb-1 pr-8`}
        style={{ color: 'var(--text-primary)' }}
      >
        {agent.title}
      </h3>

      {/* Description */}
      <p
        className={`${prominent ? 'text-[11.5px]' : 'text-[11px]'} leading-[1.55] flex-1`}
        style={{ color: 'var(--text-muted)' }}
      >
        {agent.description}
      </p>

      {/* Live activity indicator */}
      <ActivityIndicator activity={agent.activity} onlineDelay={onlineDelay} />

      {/* Hover arrow */}
      <div
        className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ color: 'var(--gold)' }}
      >
        <span className="text-[11px] font-medium">Explore</span>
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </Wrapper>
  )
}
