import { memo } from 'react'
import { FABRICS } from './photoshootData'
import FabricSwatch from './FabricSwatch'

// memo: re-renders only when activeFabricId, onSelect (stable useCallback), or
// disabled changes — not on every FSM tick (consoleStageIndex, revealedCardCount).
const FabricRail = memo(function FabricRail({ activeFabricId, onSelect, disabled }) {
  return (
    <div>
      <h3
        className="text-[11px] font-medium tracking-widest uppercase mb-3"
        style={{ color: 'var(--text-muted)' }}
      >
        Choose a Fabric
      </h3>
      <ul
        className="flex flex-row gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0 lg:max-h-[820px] lg:overflow-y-auto lg:pr-1"
        aria-label="Fabric selector"
      >
        {FABRICS.map(fabric => (
          <FabricSwatch
            key={fabric.id}
            fabric={fabric}
            isActive={fabric.id === activeFabricId}
            onSelect={onSelect}
            disabled={disabled}
          />
        ))}
      </ul>
    </div>
  )
})

export default FabricRail
