import { motion } from 'framer-motion'
import PhotoshootHeroSection from '../sections/PhotoshootHeroSection'
import FeatureDetails from '../components/FeatureDetails'
import Footer from '../components/Footer'
import { PHOTOSHOOT_FAQ } from '../seo/seoConfig'

// The dedicated AI Model Photoshoot landing page: the showcase section as its
// hero (titleAs="h1" — this page's top heading), then page-unique content
// below it (steps, FAQ, cross-links) so the URL carries more than a copy of
// the homepage section. The interactive experience lives at /studio so
// "Style a Model" can open it in a new tab.
const STEPS = [
  {
    title: 'Upload your fabric',
    body: 'One clear, well-lit photo of the fabric is all the AI needs — the weave, print, and drape are read from that single image.',
  },
  {
    title: 'AI styles a model',
    body: 'The fabric becomes a garment on a photorealistic model in a professional studio scene, with camera angles you choose.',
  },
  {
    title: 'Download the campaign',
    body: 'Hero, editorial, lifestyle, marketplace, Instagram, close-up, walking and rear shots — a full campaign from one fabric.',
  },
]

export default function PhotoshootPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <PhotoshootHeroSection titleAs="h1" />
      <FeatureDetails
        steps={STEPS}
        faqs={PHOTOSHOOT_FAQ}
        demo={{ href: '/ai-model-photoshoot/studio', label: 'Try the Live Studio' }}
        crossLink={{ to: '/ai-mis-assistant', label: 'Next: AI MIS Assistant' }}
      />
      <Footer />
    </motion.div>
  )
}
