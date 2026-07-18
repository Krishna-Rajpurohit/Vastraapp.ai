import HeroSection from '../sections/HeroSection'
import PhotoshootHeroSection from '../sections/PhotoshootHeroSection'
import MISAssistantSection from '../sections/MISAssistantSection'
import DataEntrySection from '../sections/DataEntrySection'
import CallingAgentSection from '../sections/CallingAgentSection'
import ImageSearchSection from '../sections/ImageSearchSection'
import SmartBusinessPlanningSection from '../sections/SmartBusinessPlanningSection'
import Footer from '../components/Footer'

// Continuous scrolling landing page — each AI feature appears as its own
// section immediately after Hero, in the AI Workforce order the hero panel
// scrolls to.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PhotoshootHeroSection />
      <MISAssistantSection />
      <DataEntrySection />
      <CallingAgentSection />
      <ImageSearchSection />
      <SmartBusinessPlanningSection />
      <Footer />
    </>
  )
}
