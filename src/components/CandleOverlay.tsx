import type { ReactElement } from 'react'
import { CANDLE_DOWN_COLOR, CANDLE_UP_COLOR } from '../constants/chart'
import { getPlotContext, scaleLinear, type ChartOffset } from './chartOverlayUtils'

interface CandleRow {
  index: number
  open: number
  high: number
  low: number
  close: number
  isUp: boolean
}

interface CustomizedProps {
  offset?: ChartOffset
  gridSlots: number
  data: CandleRow[]
  yDomain: [number, number]
}

function isRealCandle(c: CandleRow): boolean {
  return (
    Number.isFinite(c.open) &&
    Number.isFinite(c.high) &&
    Number.isFinite(c.low) &&
    Number.isFinite(c.close)
  )
}

export function CandleOverlay({
  offset,
  gridSlots,
  data,
  yDomain,
}: CustomizedProps): ReactElement | null {
  if (!offset || gridSlots <= 0) return null

  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return null

  const { top, plotHeight, band } = ctx

  return (
    <g className="candle-overlay" style={{ pointerEvents: 'none' }}>
      {data.filter(isRealCandle).map((c) => {
        const x = ctx.candleLeftX(c.index)
        const cx = ctx.candleCenterX(c.index)
        const yHigh = scaleLinear(c.high, yDomain, top, plotHeight)
        const yLow = scaleLinear(c.low, yDomain, top, plotHeight)
        const yOpen = scaleLinear(c.open, yDomain, top, plotHeight)
        const yClose = scaleLinear(c.close, yDomain, top, plotHeight)
        const color = c.isUp ? CANDLE_UP_COLOR : CANDLE_DOWN_COLOR
        const bodyTop = Math.min(yOpen, yClose)
        const bodyBottom = Math.max(yOpen, yClose)
        const bodyH = Math.max(bodyBottom - bodyTop, 1)
        const w = Math.max(band * 0.65, 4)

        return (
          <g key={c.index}>
            <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth={1} />
            <rect
              x={x + (band - w) / 2}
              y={bodyTop}
              width={w}
              height={bodyH}
              fill={color}
              stroke={color}
            />
          </g>
        )
      })}
    </g>
  )
}
