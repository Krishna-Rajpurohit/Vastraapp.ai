import MISExperience from '../components/mis/MISExperience'
import MISErrorBoundary from '../components/mis/MISErrorBoundary'

// The interactive AI MIS Assistant experience — the page the showcase's
// "Launch Interactive Demo" button opens (same standalone-URL pattern as
// PhotoshootStudioPage).
export default function MISExperiencePage() {
  return (
    <MISErrorBoundary>
      <MISExperience />
    </MISErrorBoundary>
  )
}
