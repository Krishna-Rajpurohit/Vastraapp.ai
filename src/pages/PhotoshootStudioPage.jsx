import PhotoshootSection from '../sections/PhotoshootSection'
import PhotoshootErrorBoundary from '../components/photoshoot/PhotoshootErrorBoundary'

// The interactive AI Model Photoshoot experience, untouched — this page exists
// only so "Style a Model" (PhotoshootHeroSection) has a standalone URL to open
// in a new tab. PhotoshootSection itself is not modified or moved.
export default function PhotoshootStudioPage() {
  return (
    <PhotoshootErrorBoundary>
      <PhotoshootSection />
    </PhotoshootErrorBoundary>
  )
}
