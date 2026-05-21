import type { ReactElement } from 'react'
import { CANDLE_DOWN_COLOR, CANDLE_UP_COLOR } from '../constants/chart'

interface CandleRow {
  index: number
  open: number
  high: number
  low: number
  close: number
  isUp: boolean
}

interface AxisLike {
  scale: (v: number) => number
  bandwidth?: () => number
}

interface ChartOffset {
  left?: number
  top?: number
  width?: number
  height?: number
}

interface CustomizedProps {
  xAxisMap?: Record<string, AxisLike>
  offset?: ChartOffset
  data: CandleRow[]
  yDomain: [number, number]
}

function scalePrice(
  price: number,
  domain: [number, number],
  top: number,
  plotHeight: number
): number {
  const [min, max] = domain
  if (max <= min) return top + plotHeight / 2
  return top + ((max - price) / (max - min)) * plotHeight
}

export function CandleOverlay({
  xAxisMap,
  offset,
  data,
  yDomain,
}: CustomizedProps): ReactElement | null {
  if (!xAxisMap || !offset || data.length === 0) return null

  const xAxis = Object.values(xAxisMap)[0]
  if (!xAxis?.scale) return null

  const top = offset.top ?? 0
  const plotHeight = offset.height ?? 200
  const band =
    typeof xAxis.bandwidth === 'function' ? xAxis.bandwidth() : 8
  const xLeft = offset.left ?? 0

  return (
    <g className="candle-overlay">
      {data.map((c) => {
        const x = (xAxis.scale(c.index) ?? 0) + xLeft
        const cx = x + band / 2
        const yHigh = scalePrice(c.high, yDomain, top, plotHeight)
        const yLow = scalePrice(c.low, yDomain, top, plotHeight)
        const yOpen = scalePrice(c.open, yDomain, top, plotHeight)
        const yClose = scalePrice(c.close, yDomain, top, plotHeight)
        const color = c.isUp ? CANDLE_UP_COLOR : CANDLE_DOWN_COLOR
        const bodyTop = Math.min(yOpen, yClose)
        const bodyBottom = Math.max(yOpen, yClose)
        const bodyH = Math.max(bodyBottom - bodyTop, 1)
        const w = Math.max(band * 0.65, 4)

        return (
          <g key={c.index}>
            <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth={1} />
            <rect
              x={cx - w / 2}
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
