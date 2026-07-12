import LineChart from './LineChart'
import HBarChart from './HBarChart'
import ColumnChart from './ColumnChart'
import DonutChart from './DonutChart'
import ProgressBars from './ProgressBars'
import Heatmap from './Heatmap'
import Timeline from './Timeline'

const CHART_TYPES = {
  line: LineChart,
  hbar: HBarChart,
  column: ColumnChart,
  donut: DonutChart,
  progress: ProgressBars,
  heatmap: Heatmap,
  timeline: Timeline,
}

// Maps a chart config from misData.js to its component.
export default function MISChart({ chart, linked }) {
  const Chart = CHART_TYPES[chart.type]
  if (!Chart) return null
  return <Chart chart={chart} linked={linked} />
}
