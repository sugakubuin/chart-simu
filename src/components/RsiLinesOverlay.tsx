import type { ReactElement } from 'react'
import { getPlotContext, scaleLinear, type ChartOffset } from './chartOverlayUtils'
import { CANDLE_DOWN_COLOR, CANDLE_UP_COLOR } from '../constants/chart'
import {
  buildRsiColoredSegments,
  collectRsiPoints,
} from '../utils/rsiPathSegments'

interface Row {
  index: number
  rsi?: number | null
}

interface Props {
  offset?: ChartOffset
  gridSlots: number
  data: Row[]
}

const RSI_DOMAIN: [number, number] = [0, 100]

export function RsiLinesOverlay({
  offset,
  gridSlots,
  data,
}: Props): ReactElement | null {
  if (gridSlots <= 0) return null

  if (!offset) return null

  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return null

  const { top, plotHeight, xLeft, plotRight } = ctx

  const points = collectRsiPoints(data, offset, gridSlots)
  const segments = buildRsiColoredSegments(points)

  const y70 = scaleLinear(70, RSI_DOMAIN, top, plotHeight)
  const y50 = scaleLinear(50, RSI_DOMAIN, top, plotHeight)
  const y30 = scaleLinear(30, RSI_DOMAIN, top, plotHeight)

  return (
    <g className="rsi-overlay" style={{ pointerEvents: 'none' }}>
      <line
        x1={xLeft}
        x2={plotRight}
        y1={y70}
        y2={y70}
        stroke={CANDLE_UP_COLOR}
        strokeDasharray="3 3"
        strokeOpacity={0.7}
      />
      <line
        x1={xLeft}
        x2={plotRight}
        y1={y50}
        y2={y50}
        stroke="#64748b"
        strokeDasharray="2 4"
        strokeOpacity={0.6}
      />
      <line
        x1={xLeft}
        x2={plotRight}
        y1={y30}
        y2={y30}
        stroke={CANDLE_DOWN_COLOR}
        strokeDasharray="3 3"
        strokeOpacity={0.7}
      />
      {segments.map((seg, i) => (
        <path
          key={i}
          d={seg.d}
          fill="none"
          stroke={seg.color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  )
}
