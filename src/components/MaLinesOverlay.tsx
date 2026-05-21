import type { ReactElement } from 'react'

interface Row {
  index: number
  ma5?: number | null
  ma25?: number | null
  ma75?: number | null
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

interface Props {
  xAxisMap?: Record<string, AxisLike>
  offset?: ChartOffset
  data: Row[]
  yDomain: [number, number]
  showMa5: boolean
  showMa25: boolean
  showMa75: boolean
  ma5Color: string
  ma25Color: string
  ma75Color: string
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

function buildPath(
  data: Row[],
  key: 'ma5' | 'ma25' | 'ma75',
  xAxis: AxisLike,
  xLeft: number,
  band: number,
  yDomain: [number, number],
  top: number,
  plotHeight: number
): string | null {
  const pts: string[] = []
  for (const row of data) {
    const v = row[key]
    if (v == null || !Number.isFinite(v)) continue
    const x = (xAxis.scale(row.index) ?? 0) + xLeft + band / 2
    const y = scalePrice(v, yDomain, top, plotHeight)
    pts.push(`${pts.length === 0 ? 'M' : 'L'} ${x} ${y}`)
  }
  return pts.length > 0 ? pts.join(' ') : null
}

export function MaLinesOverlay({
  xAxisMap,
  offset,
  data,
  yDomain,
  showMa5,
  showMa25,
  showMa75,
  ma5Color,
  ma25Color,
  ma75Color,
}: Props): ReactElement | null {
  if (!xAxisMap || !offset || data.length === 0) return null

  const xAxis = Object.values(xAxisMap)[0]
  if (!xAxis?.scale) return null

  const top = offset.top ?? 0
  const plotHeight = offset.height ?? 200
  const band = typeof xAxis.bandwidth === 'function' ? xAxis.bandwidth() : 8
  const xLeft = offset.left ?? 0

  const lines: { path: string; color: string; width: number }[] = []
  if (showMa5) {
    const p = buildPath(data, 'ma5', xAxis, xLeft, band, yDomain, top, plotHeight)
    if (p) lines.push({ path: p, color: ma5Color, width: 1.5 })
  }
  if (showMa25) {
    const p = buildPath(data, 'ma25', xAxis, xLeft, band, yDomain, top, plotHeight)
    if (p) lines.push({ path: p, color: ma25Color, width: 1.5 })
  }
  if (showMa75) {
    const p = buildPath(data, 'ma75', xAxis, xLeft, band, yDomain, top, plotHeight)
    if (p) lines.push({ path: p, color: ma75Color, width: 1.5 })
  }

  return (
    <g className="ma-overlay">
      {lines.map((l, i) => (
        <path
          key={i}
          d={l.path}
          fill="none"
          stroke={l.color}
          strokeWidth={l.width}
        />
      ))}
    </g>
  )
}
