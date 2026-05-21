import { CANDLE_SLOT_WIDTH, CHART_PLOT_MARGIN_LEFT } from '../constants/chart'

export interface AxisLike {
  scale: (v: number) => number
  bandwidth?: () => number
}

export interface ChartOffset {
  left?: number
  top?: number
  width?: number
  height?: number
}

export interface PlotContext {
  top: number
  plotHeight: number
  band: number
  xLeft: number
  plotRight: number
  candleCenterX: (index: number) => number
  candleLeftX: (index: number) => number
}

export function scaleLinear(
  value: number,
  domain: [number, number],
  top: number,
  plotHeight: number
): number {
  const [min, max] = domain
  if (max <= min) return top + plotHeight / 2
  return top + valueToPlotY(value, domain, plotHeight)
}

/** プロット内の上端からの Y（px）— グリッド・目盛で共通 */
export function valueToPlotY(
  value: number,
  domain: [number, number],
  plotHeight: number
): number {
  const [min, max] = domain
  if (max <= min) return plotHeight / 2
  return ((max - value) / (max - min)) * plotHeight
}

/** 横グリッドと同じ価格（等間隔） */
export function horizontalGridValues(
  domain: [number, number],
  sections: number
): number[] {
  const [min, max] = domain
  return Array.from({ length: sections + 1 }, (_, i) =>
    max - (i / sections) * (max - min)
  )
}

export function getPlotContext(
  offset?: ChartOffset,
  gridSlots = 0
): PlotContext | null {
  if (!offset) return null
  const xLeft = offset.left ?? CHART_PLOT_MARGIN_LEFT
  const band = CANDLE_SLOT_WIDTH
  const top = offset.top ?? 0
  const plotHeight = offset.height ?? 200

  return {
    top,
    plotHeight,
    band,
    xLeft,
    plotRight: xLeft + Math.max(gridSlots, 0) * band,
    candleCenterX: (index) => xLeft + index * band + band / 2,
    candleLeftX: (index) => xLeft + index * band,
  }
}

/** @deprecated getPlotContext を使用 */
export function getXAxisContext(offset?: ChartOffset, gridSlots = 0) {
  return getPlotContext(offset, gridSlots)
}

export function buildSeriesPath<T extends { index: number }>(
  data: T[],
  getValue: (row: T) => number | null | undefined,
  ctx: PlotContext,
  yDomain: [number, number]
): string | null {
  const pts: string[] = []
  for (const row of data) {
    const v = getValue(row)
    if (v == null || !Number.isFinite(v)) continue
    const x = ctx.candleCenterX(row.index)
    const y = scaleLinear(v, yDomain, ctx.top, ctx.plotHeight)
    pts.push(`${pts.length === 0 ? 'M' : 'L'} ${x} ${y}`)
  }
  return pts.length > 0 ? pts.join(' ') : null
}
