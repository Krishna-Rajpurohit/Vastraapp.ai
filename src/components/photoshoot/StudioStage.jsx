import { memo, useEffect, useState } from 'react'
import ModelViewport from './ModelViewport'
import CameraRail from './CameraRail'
import EnvironmentBackdrop from './EnvironmentBackdrop'
import StageStatusLine from './StageStatusLine'
import { CAMERA_PRESETS } from './photoshootData'
import { STATUS } from '../../utilities/usePhotoshootMachine'

// Compute the single status-line label string based on FSM phase.
// StudioStage owns this derivation so StageStatusLine stays purely presentational.
function deriveLabel(fabricName, cameraLabel, status) {
  switch (status) {
    case STATUS.CONSOLING:  return `${fabricName} — Generating`
    case STATUS.REVEALING:  return `${fabricName} — Your Campaign`
    case STATUS.REVIEWING:  return `${fabricName} — Campaign Ready`
    default:                return `${fabricName} — ${cameraLabel}`
  }
}

// memo: StudioStage re-renders only when its own props change. Prevents
// re-renders on consoleStageIndex advances and revealedCardCount ticks, neither
// of which reach this component as props.
const StudioStage = memo(function StudioStage({
  cameraCode,
  onCameraChange,
  fabric,
  dimmed,
  status,
  onTransitionInFlightChange,
}) {
  const [isDollyInFlight, setIsDollyInFlight] = useState(false)
  const [isWeaving, setIsWeaving] = useState(false)
  const activePreset = CAMERA_PRESETS.find(p => p.code === cameraCode)

  // Bubble the combined in-flight flag up to PhotoshootSection so GenerateCTA
  // can be disabled for the full duration of either transition
  // (frontend-blueprint.md §4 / project-lock.md §6 isTransitionInFlight).
  useEffect(() => {
    onTransitionInFlightChange?.(isDollyInFlight || isWeaving)
  }, [isDollyInFlight, isWeaving, onTransitionInFlightChange])

  const statusLabel = deriveLabel(fabric.name, activePreset?.label ?? cameraCode, status)

  return (
    // `isolate` creates a stacking context so EnvironmentBackdrop at z-index: -1
    // stays within this component's bounds and never bleeds behind the section background.
    <div className="relative isolate flex flex-col gap-3">
      <EnvironmentBackdrop environmentSlug={fabric.categorySlug} />

      <StageStatusLine label={statusLabel} />

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* Width cap keeps the 3:4 viewport ≈ two fabric swatches tall so the
            whole studio card fits one viewport. */}
        <div className="w-full lg:flex-1 min-w-0 max-w-[500px]">
          <ModelViewport
            cameraCode={cameraCode}
            fabric={fabric}
            onTransitionStateChange={setIsDollyInFlight}
            onWeaveStateChange={setIsWeaving}
          />
        </div>
        <CameraRail
          activeCode={cameraCode}
          onSelect={onCameraChange}
          disabled={isDollyInFlight || dimmed}
        />
      </div>
    </div>
  )
})

export default StudioStage
