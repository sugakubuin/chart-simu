import type { ReactElement } from 'react'
import { buildSeriesPath, getPlotContext, type ChartOffset } from './chartOverlayUtils'

interface Row {
  index: number
  bbUpper2?: number | null
  bbUpper1?: number | null
  bbMid?: number | null
  bbLower1?: number | null
  bbLower2?: number | null
}

interface Props {
  offset?: ChartOffset
  gridSlots: number
  data: Row[]
  yDomain: [number, number]
  show: boolean
}

const BB_LINES: {
  key: keyof Row
  color: string
  width: number
  dash?: string
}[] = [
  { key: 'bbUpper2', color: '#94a3b8', width: 1, dash: '4 2' },
  { key: 'bbUpper1', color: '#64748b', width: 1 },
  { key: 'bbMid', color: '#475569', width: 1 },
  { key: 'bbLower1', color: '#64748b', width: 1 },
  { key: 'bbLower2', color: '#94a3b8', width: 1, dash: '4 2' },
]

export function BbLinesOverlay({
  offset,
  gridSlots,
  data,
  yDomain,
  show,
}: Props): ReactElement | null {
  if (!show || gridSlots <= 0) return null

  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return null

  return (
    <g className="bb-overlay" style={{ pointerEvents: 'none' }}>
      {BB_LINES.map((spec) => {
        const path = buildSeriesPath(
          data,
          (row) => row[spec.key] as number | null | undefined,
          ctx,
          yDomain
        )
        if (!path) return null
        return (
          <path
            key={spec.key}
            d={path}
            fill="none"
            stroke={spec.color}
            strokeWidth={spec.width}
            strokeDasharray={spec.dash}
          />
        )
      })}
    </g>
  )
}
