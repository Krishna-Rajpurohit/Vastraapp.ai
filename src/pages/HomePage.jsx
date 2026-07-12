import HeroSection from '../sections/HeroSection'
import PhotoshootHeroSection from '../sections/PhotoshootHeroSection'
import MISAssistantSection from '../sections/MISAssistantSection'
import DataEntrySection from '../sections/DataEntrySection'
import CallingAgentSection from '../sections/CallingAgentSection'
import ImageSearchSection from '../sections/ImageSearchSection'

// Continuous scrolling landing page — each AI feature appears as its own
// section immediately after Hero, in the AI Workforce order the hero panel
// scrolls to. Suggestive AI will follow the same pattern once built.
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PhotoshootHeroSection />
      <MISAssistantSection />
      <DataEntrySection />
      <CallingAgentSection />
      <ImageSearchSection />
    </>
  )
}
