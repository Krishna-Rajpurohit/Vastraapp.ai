import PhotoshootHeroSection from '../sections/PhotoshootHeroSection'

// Informational showcase page only — the interactive experience itself lives
// at its own route (PhotoshootStudioPage) so "Style a Model" can open it in a
// new tab instead of scrolling to it on this page.
export default function PhotoshootPage() {
  return <PhotoshootHeroSection />
}
