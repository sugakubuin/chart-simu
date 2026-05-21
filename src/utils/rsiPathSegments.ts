import { getPlotContext, scaleLinear, type ChartOffset } from '../components/chartOverlayUtils'
import {
  CANDLE_DOWN_COLOR,
  CANDLE_UP_COLOR,
} from '../constants/chart'

const RSI_DOMAIN: [number, number] = [0, 100]
const RSI_NEUTRAL = '#a78bfa'

export type RsiZone = 'neutral' | 'overbought' | 'oversold'

export function rsiZone(value: number): RsiZone {
  if (value > 70) return 'overbought'
  if (value < 30) return 'oversold'
  return 'neutral'
}

/** 上（70超）=緑、下（30未満）=赤 */
export function rsiZoneColor(zone: RsiZone): string {
  switch (zone) {
    case 'overbought':
      return CANDLE_UP_COLOR
    case 'oversold':
      return CANDLE_DOWN_COLOR
    default:
      return RSI_NEUTRAL
  }
}

interface RsiPoint {
  x: number
  y: number
  rsi: number
}

interface Segment {
  d: string
  color: string
}

function lerpPoint(a: RsiPoint, b: RsiPoint, t: number): RsiPoint {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    rsi: a.rsi + (b.rsi - a.rsi) * t,
  }
}

function crossingT(a: RsiPoint, b: RsiPoint, threshold: number): number | null {
  const da = a.rsi - threshold
  const db = b.rsi - threshold
  if (da === 0 || db === 0 || da * db > 0) return null
  const t = (threshold - a.rsi) / (b.rsi - a.rsi)
  if (t <= 0 || t >= 1) return null
  return t
}

function splitEdge(a: RsiPoint, b: RsiPoint): { from: RsiPoint; to: RsiPoint; zone: RsiZone }[] {
  const thresholds = [30, 70]
  const cuts: { t: number; point: RsiPoint }[] = [{ t: 0, point: a }, { t: 1, point: b }]

  for (const th of thresholds) {
    const t = crossingT(a, b, th)
    if (t != null) cuts.push({ t, point: lerpPoint(a, b, t) })
  }

  cuts.sort((p, q) => p.t - q.t)

  const parts: { from: RsiPoint; to: RsiPoint; zone: RsiZone }[] = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i]!.point
    const to = cuts[i + 1]!.point
    const mid = (from.rsi + to.rsi) / 2
    parts.push({ from, to, zone: rsiZone(mid) })
  }
  return parts
}

export function buildRsiColoredSegments(points: RsiPoint[]): Segment[] {
  const segments: Segment[] = []

  for (let i = 0; i < points.length - 1; i++) {
    const edgeParts = splitEdge(points[i]!, points[i + 1]!)
    for (const part of edgeParts) {
      const d = `M ${part.from.x} ${part.from.y} L ${part.to.x} ${part.to.y}`
      const last = segments[segments.length - 1]
      if (last && last.color === rsiZoneColor(part.zone)) {
        last.d += ` L ${part.to.x} ${part.to.y}`
      } else {
        segments.push({ d, color: rsiZoneColor(part.zone) })
      }
    }
  }

  return segments
}

export function collectRsiPoints<T extends { index: number; rsi?: number | null }>(
  data: T[],
  offset: ChartOffset,
  gridSlots: number
): RsiPoint[] {
  const ctx = getPlotContext(offset, gridSlots)
  if (!ctx) return []

  const pts: RsiPoint[] = []
  for (const row of data) {
    const rsi = row.rsi
    if (rsi == null || !Number.isFinite(rsi)) continue
    const x = ctx.candleCenterX(row.index)
    const y = scaleLinear(rsi, RSI_DOMAIN, ctx.top, ctx.plotHeight)
    pts.push({ x, y, rsi })
  }
  return pts
}
