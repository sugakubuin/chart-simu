import type { ReactElement } from 'react'
import { MA_COLORS } from '../constants/chart'
import { buildSeriesPath, getPlotContext, type ChartOffset } from './chartOverlayUtils'

interface Row {
  index: number
  ma5?: number | null
  ma25?: number | null
  ma75?: number | null
}

interface Props {
  offset?: ChartOffset
  gridSlots: number
  data: Row[]
  yDomain: [number, number]
  showMa5: boolean
  showMa25: boolean
  showMa75: boolean
}

export function MaLinesOverlay({
  offset,
  gridSlots,
  data,
  yDomain,
  showMa5,
  showMa25,
  showMa75,
}: Props): ReactElement | null {
  if (!offset || gridSlots <= 0) return null

  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return null

  const specs: { key: 'ma5' | 'ma25' | 'ma75'; show: boolean; color: string }[] =
    [
      { key: 'ma5', show: showMa5, color: MA_COLORS.ma5 },
      { key: 'ma25', show: showMa25, color: MA_COLORS.ma25 },
      { key: 'ma75', show: showMa75, color: MA_COLORS.ma75 },
    ]

  return (
    <g className="ma-overlay" style={{ pointerEvents: 'none' }}>
      {specs.map((spec) => {
        if (!spec.show) return null
        const path = buildSeriesPath(data, (row) => row[spec.key], ctx, yDomain)
        if (!path) return null
        return (
          <path
            key={spec.key}
            d={path}
            fill="none"
            stroke={spec.color}
            strokeWidth={1.5}
          />
        )
      })}
    </g>
  )
}
