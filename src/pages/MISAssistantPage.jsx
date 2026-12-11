import { motion } from 'framer-motion'
import MISAssistantSection from '../sections/MISAssistantSection'
import FeatureDetails from '../components/FeatureDetails'
import Footer from '../components/Footer'
import { MIS_FAQ } from '../seo/seoConfig'

// The dedicated AI MIS Assistant landing page: the showcase section as its
// hero (titleAs="h1" — this page's top heading), then page-unique content
// below it (steps, FAQ, cross-links) so the URL carries more than a copy of
// the homepage section. The interactive demo lives at /mis-assistant-demo.
const STEPS = [
  {
    title: 'Ask in plain language',
    body: 'No formulas, no report builders — ask the question the way you would ask your manager: "Which designs made us the most profit?"',
  },
  {
    title: 'The AI analyzes',
    body: 'The assistant works through your sales, stock, dispatch, and collections, and shows its thinking while it builds the answer.',
  },
  {
    title: 'Get dashboards & reports',
    body: 'A live dashboard answers the question — KPIs, charts, and a written explanation — and a monthly MIS report compiles itself.',
  },
]

export default function MISAssistantPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <MISAssistantSection titleAs="h1" />
      <FeatureDetails
        steps={STEPS}
        faqs={MIS_FAQ}
        demo={{ href: '/mis-assistant-demo', label: 'Launch the Interactive Demo' }}
        crossLink={{ to: '/ai-model-photoshoot', label: 'Next: AI Model Photoshoot' }}
      />
      <Footer />
    </motion.div>
  )
}
