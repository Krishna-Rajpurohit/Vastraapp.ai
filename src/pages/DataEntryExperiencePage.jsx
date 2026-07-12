import DataEntryExperience from '../components/dataentry/DataEntryExperience'
import DataEntryErrorBoundary from '../components/dataentry/DataEntryErrorBoundary'

// The dedicated full-screen AI Data Entry Operator experience — the page the
// showcase's "Try Live AI Operator" button opens in a new tab (same
// standalone-URL pattern as MISExperiencePage / PhotoshootStudioPage).
export default function DataEntryExperiencePage() {
  return (
    <DataEntryErrorBoundary>
      <DataEntryExperience />
    </DataEntryErrorBoundary>
  )
}
