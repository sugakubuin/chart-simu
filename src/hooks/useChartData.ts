import { useMemo } from 'react'
import { useSim } from '../state/context'
import { buildOrderBookWithGroups } from '../simulation/matching'
import { calcBollinger, calcMA, calcRSI } from '../simulation/indicators'
import { formatSimTime } from '../utils/formatSimTime'

export function useChartData() {
  const { state } = useSim()
  const { candles, chartSettings, bookOrders, currentPrice, openPrice } = state

  return useMemo(() => {
    // エンジン側で displayCount 本まで保持済み
    const display = candles
    const closes = display.map((c) => c.close)

    const ma5 = chartSettings.ma5
      ? calcMA(closes, 5, chartSettings.maType)
      : null
    const ma25 = chartSettings.ma25
      ? calcMA(closes, 25, chartSettings.maType)
      : null
    const ma75 = chartSettings.ma75
      ? calcMA(closes, 75, chartSettings.maType)
      : null

    const bb = chartSettings.showBB ? calcBollinger(closes) : null
    const rsiPeriod = Math.min(14, Math.max(2, closes.length - 1))
    const rsi = chartSettings.showRSI ? calcRSI(closes, rsiPeriod) : null

    const chartRows = display.map((c, i) => ({
      ...c,
      index: i,
      label: formatSimTime(c.timestamp),
      ma5: ma5?.[i] ?? null,
      ma25: ma25?.[i] ?? null,
      ma75: ma75?.[i] ?? null,
      bbUpper1: bb?.upper1[i] ?? null,
      bbLower1: bb?.lower1[i] ?? null,
      bbUpper2: bb?.upper2[i] ?? null,
      bbLower2: bb?.lower2[i] ?? null,
      bbMid: bb?.mid[i] ?? null,
      rsi: rsi?.[i] ?? null,
      isUp: c.close >= c.open,
    }))

    const book = buildOrderBookWithGroups(bookOrders, currentPrice)
    const changePct =
      openPrice === 0 ? 0 : ((currentPrice - openPrice) / openPrice) * 100

    const askLevels = book.asks
    const bidLevels = book.bids
    const spread =
      askLevels.length > 0 && bidLevels.length > 0
        ? askLevels[0]!.price - bidLevels[0]!.price
        : null

    const allPrices = new Set<number>()
    askLevels.forEach((l) => allPrices.add(l.price))
    bidLevels.forEach((l) => allPrices.add(l.price))
    allPrices.add(currentPrice)

    const sortedPrices = [...allPrices].sort((a, b) => b - a)
    const maxRows = 20
    const midIdx = sortedPrices.indexOf(
      sortedPrices.reduce((prev, p) =>
        Math.abs(p - currentPrice) < Math.abs(prev - currentPrice) ? p : prev
      )
    )

    const bookRows = sortedPrices.slice(0, maxRows * 2).map((price) => {
      const ask = askLevels.find((l) => l.price === price)
      const bid = bidLevels.find((l) => l.price === price)
      return {
        price,
        askQty: ask?.qty ?? 0,
        bidQty: bid?.qty ?? 0,
        askGroups: ask?.groups ?? [],
        bidGroups: bid?.groups ?? [],
        isNearLast:
          Math.abs(price - currentPrice) <=
          (state.simSettings.tickSize || 1),
      }
    })

    return {
      chartRows,
      bookRows,
      midIdx,
      changePct,
      spread,
      askLevels,
      bidLevels,
    }
  }, [
    candles,
    chartSettings,
    bookOrders,
    currentPrice,
    openPrice,
    state.simSettings.tickSize,
  ])
}
