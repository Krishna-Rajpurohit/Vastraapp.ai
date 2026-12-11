import HeroSection from '../sections/HeroSection'
import PhotoshootHeroSection from '../sections/PhotoshootHeroSection'
import MISAssistantSection from '../sections/MISAssistantSection'
import DataEntrySection from '../sections/DataEntrySection'
import CallingAgentSection from '../sections/CallingAgentSection'
import ImageSearchSection from '../sections/ImageSearchSection'
import SmartBusinessPlanningSection from '../sections/SmartBusinessPlanningSection'
import MCPSection from '../sections/MCPSection'
import FinalConversionSection from '../sections/FinalConversionSection'
import Footer from '../components/Footer'
import WorkforceNavigator from '../components/navigation/WorkforceNavigator'

// Continuous scrolling landing page — each of the seven AI Workforce
// features (VastraApp MCP last) appears as its own section after Hero, in the AI Workforce order the hero panel
// scrolls to. WorkforceNavigator is fixed-positioned chrome (not a section),
// mounted here so it only ever appears on this page, where all six of its
// section ids actually exist.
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
      <MCPSection />
      <FinalConversionSection />
      <Footer />
      <WorkforceNavigator />
    </>
  )
}
