import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AISparkle({ children, startDelay = 4 }) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const flash = () => {
      setActive(true)
      setTimeout(() => setActive(false), 1200)
    }
    const first = setTimeout(flash, startDelay * 1000)
    const loop = setInterval(flash, 9000)
    return () => { clearTimeout(first); clearInterval(loop) }
  }, [startDelay])

  return (
    <span className="relative inline-block">
      {children}
      <AnimatePresence>
        {active && (
          <>
            <motion.svg
              className="absolute pointer-events-none"
              style={{ top: '-6px', right: '-10px' }}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              initial={{ opacity: 0, scale: 0, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 315 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <path
                d="M12 0L13.8 8.2L20 4L15.8 10.2L24 12L15.8 13.8L20 20L13.8 15.8L12 24L10.2 15.8L4 20L8.2 13.8L0 12L8.2 10.2L4 4L10.2 8.2Z"
                fill="#3786D4"
                opacity="0.85"
              />
            </motion.svg>
            <motion.div
              className="absolute inset-0 pointer-events-none overflow-hidden rounded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="absolute inset-y-0 w-[200%]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(55, 134, 212,0.12) 44%, rgba(55, 134, 212,0.28) 50%, rgba(55, 134, 212,0.12) 56%, transparent 100%)',
                }}
                initial={{ x: '-100%' }}
                animate={{ x: '60%' }}
                transition={{ duration: 0.65, delay: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </span>
  )
}
