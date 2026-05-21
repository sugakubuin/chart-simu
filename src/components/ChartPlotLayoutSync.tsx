import { useLayoutEffect } from 'react'
import type { ChartOffset } from './chartOverlayUtils'

export interface ChartPlotLayout {
  top: number
  height: number
}

/** Recharts のプロット矩形を親へ渡し、外側 HTML 目盛とグリッドを一致させる */
export function ChartPlotLayoutSync({
  offset,
  onLayout,
}: {
  offset?: ChartOffset
  onLayout: (layout: ChartPlotLayout) => void
}) {
  useLayoutEffect(() => {
    const top = offset?.top ?? 0
    const height = offset?.height ?? 0
    if (height > 0) onLayout({ top, height })
  }, [offset?.top, offset?.height, onLayout])

  return null
}
