import { useState, useEffect, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { smoothScrollToSection } from '../../utilities/smoothScroll'

const EASE = [0.16, 1, 0.3, 1]
const MotionLink = motion(Link)

/**
 * One round AI Workforce button in the hero orbit. All seven (VastraApp MCP
 * included) share this exact design — only their position differs. The
 * illuminated brand-gradient border lives in `.orbit-btn` (index.css).
 */
export default function AIAgentCard({ agent, index, onHoverStart, onHoverEnd, illuminateSignal, active = false, className = '' }) {
  const onlineDelay = 3.0 + index * 0.15
  const [isOnline, setIsOnline] = useState(false)
  const [hasTarget, setHasTarget] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setIsOnline(true), onlineDelay * 1000)
    return () => clearTimeout(t)
  }, [onlineDelay])

  // A scrollTo id only makes the button interactive when its section actually
  // exists on this page. Checked in a layout effect because sibling sections
  // are committed to the DOM by then.
  useLayoutEffect(() => {
    setHasTarget(Boolean(agent.scrollTo && document.getElementById(agent.scrollTo)))
  }, [agent.scrollTo])

  const isLink = Boolean(agent.href)
  const isScrollTrigger = hasTarget && !isLink
  const Wrapper = isLink ? MotionLink : isScrollTrigger ? motion.button : motion.article
  const wrapperProps = isLink
    ? { to: agent.href }
    : isScrollTrigger
      ? { type: 'button', onClick: () => smoothScrollToSection(agent.scrollTo) }
      : {}

  return (
    <Wrapper
      {...wrapperProps}
      initial={{ opacity: 0, scale: 0.88, filter: 'blur(4px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.55, delay: onlineDelay, ease: EASE }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      whileHover={{ y: -3, scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={`orbit-btn group ${isLink || isScrollTrigger ? 'cursor-pointer' : 'cursor-default'} ${className}`}
      data-active={active || undefined}
      title={agent.description}
      aria-label={agent.title}
      aria-current={active ? 'true' : undefined}
    >
      {/* Weave-signal illumination pulse, staggered per button */}
      {illuminateSignal ? (
        <motion.span
          key={`weave-${illuminateSignal}`}
          className="absolute -inset-px rounded-full pointer-events-none"
          style={{ boxShadow: '0 0 0 1.5px #1599CE, 0 0 22px rgba(21,153,206,0.45)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
        />
      ) : null}

      {/* Online status dot */}
      <span
        className="orbit-status"
        data-online={isOnline || undefined}
        aria-hidden="true"
      />

      <img src={agent.icon} alt="" className="orbit-icon" aria-hidden="true" />
      <span className="orbit-label">{agent.short}</span>
    </Wrapper>
  )
}
