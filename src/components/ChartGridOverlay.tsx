import type { ReactElement } from 'react'
import {
  getPlotContext,
  horizontalGridValues,
  scaleLinear,
  type ChartOffset,
} from './chartOverlayUtils'

interface Props {
  offset?: ChartOffset
  gridSlots: number
  horizontalSections?: number
  yDomain?: [number, number]
  horizontalLevels?: number[]
}

const GRID_STROKE = '#334155'

export function ChartGridOverlay({
  offset,
  gridSlots,
  horizontalSections = 5,
  yDomain,
  horizontalLevels,
}: Props): ReactElement | null {
  if (!offset || gridSlots <= 0) return null

  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return null

  const { top, plotHeight, xLeft, plotRight, band } = ctx

  const verticals: number[] = []
  for (let i = 0; i <= gridSlots; i++) {
    verticals.push(xLeft + i * band)
  }

  const horizontals: number[] = []
  if (horizontalLevels?.length) {
    const d = yDomain ?? ([0, 100] as [number, number])
    for (const v of horizontalLevels) {
      horizontals.push(scaleLinear(v, d, top, plotHeight))
    }
  } else if (yDomain) {
    for (const value of horizontalGridValues(yDomain, horizontalSections)) {
      horizontals.push(scaleLinear(value, yDomain, top, plotHeight))
    }
  } else {
    for (let i = 0; i <= horizontalSections; i++) {
      horizontals.push(top + (i / horizontalSections) * plotHeight)
    }
  }

  return (
    <g className="chart-grid" style={{ pointerEvents: 'none' }}>
      {verticals.map((x, i) => (
        <line
          key={`v-${i}`}
          x1={x}
          x2={x}
          y1={top}
          y2={top + plotHeight}
          stroke={GRID_STROKE}
          strokeDasharray="3 3"
        />
      ))}
      {horizontals.map((y, i) => (
        <line
          key={`h-${i}`}
          x1={xLeft}
          x2={plotRight}
          y1={y}
          y2={y}
          stroke={GRID_STROKE}
          strokeDasharray="3 3"
        />
      ))}
    </g>
  )
}
