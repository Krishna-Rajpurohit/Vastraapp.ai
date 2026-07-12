import { motion } from 'framer-motion'
import MISAssistantSection from '../sections/MISAssistantSection'

// Dedicated AI MIS Assistant feature page — reuses the showcase section as
// its hero (same pattern as PhotoshootPage). Reached via client-side
// navigation from the AI Workforce card on the landing page; the gentle
// fade keeps the transition smooth without a full page refresh. The
// interactive demo itself will live at /mis-assistant-demo (built later).
export default function MISAssistantPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <MISAssistantSection />
    </motion.div>
  )
}
