import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'
import {
  CHART_LAYOUT_REF_STACK,
  CHART_PRICE_MARGIN,
  CHART_RSI_LABEL_HEIGHT,
  CHART_RSI_PANEL_HEIGHT,
} from '../constants/chart'

const VOLUME_HEIGHT = 72
const VOLUME_HEIGHT_WITH_RSI = 64
const PRICE_MIN = 96

const chartMargin = { top: CHART_PRICE_MARGIN.top, bottom: CHART_PRICE_MARGIN.bottom }

export interface ChartPanelHeights {
  price: number
  volume: number
  rsi: number
  rsiLabel: number
  plotInner: number
}

function volumeHeight(showRSI: boolean) {
  return showRSI ? VOLUME_HEIGHT_WITH_RSI : VOLUME_HEIGHT
}

function preferredPriceHeight(showRSI: boolean) {
  const volume = volumeHeight(showRSI)
  const rsiLabel = showRSI ? CHART_RSI_LABEL_HEIGHT : 0
  const rsiMin = showRSI ? CHART_RSI_PANEL_HEIGHT : 0
  return Math.max(
    PRICE_MIN,
    CHART_LAYOUT_REF_STACK - volume - rsiLabel - rsiMin
  )
}

export function calcChartPanelHeights(
  stack: number,
  showRSI: boolean
): ChartPanelHeights {
  const volume = volumeHeight(showRSI)
  const rsiLabel = showRSI ? CHART_RSI_LABEL_HEIGHT : 0

  if (!showRSI) {
    const price = Math.max(PRICE_MIN, stack - volume)
    return {
      price,
      volume,
      rsi: 0,
      rsiLabel: 0,
      plotInner: price - chartMargin.top - chartMargin.bottom,
    }
  }

  const available = stack - volume - rsiLabel
  const priceCap = available - CHART_RSI_PANEL_HEIGHT
  const pricePreferred = preferredPriceHeight(true)
  const price = Math.max(PRICE_MIN, Math.min(pricePreferred, priceCap))
  const rsi = Math.max(CHART_RSI_PANEL_HEIGHT, available - price)
  const plotInner = price - chartMargin.top - chartMargin.bottom

  return { price, volume, rsi, rsiLabel, plotInner }
}

export function useChartPanelHeights(
  bodyRef: RefObject<HTMLElement | null>,
  showRSI: boolean,
  enabled: boolean
): ChartPanelHeights {
  const [heights, setHeights] = useState<ChartPanelHeights>(() =>
    calcChartPanelHeights(CHART_LAYOUT_REF_STACK, showRSI)
  )

  const measure = useCallback(() => {
    const el = bodyRef.current
    if (!el) return
    const stack = el.clientHeight
    if (stack < 1) return
    const next = calcChartPanelHeights(stack, showRSI)
    setHeights((prev) =>
      prev.price === next.price &&
      prev.volume === next.volume &&
      prev.rsi === next.rsi &&
      prev.rsiLabel === next.rsiLabel
        ? prev
        : next
    )
  }, [bodyRef, showRSI])

  useLayoutEffect(() => {
    if (!enabled) return
    measure()
    const el = bodyRef.current
    if (!el) return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure, enabled])

  return heights
}
