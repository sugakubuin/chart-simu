import type { Candle, TimeframeSec, Trade } from '../types'

export function buildCandlesFromTrades(
  trades: Trade[],
  timeframeSec: TimeframeSec,
  initialPrice: number,
  maxCandles: number
): Candle[] {
  if (trades.length === 0) return []

  const sorted = [...trades].sort((a, b) => a.timestamp - b.timestamp)
  const byPeriod = new Map<number, Trade[]>()

  for (const t of sorted) {
    const period = Math.floor(t.timestamp / timeframeSec) * timeframeSec
    const bucket = byPeriod.get(period)
    if (bucket) bucket.push(t)
    else byPeriod.set(period, [t])
  }

  const candles: Candle[] = []
  for (const period of [...byPeriod.keys()].sort((a, b) => a - b)) {
    const tickTrades = byPeriod.get(period)!
    candles.push({
      open: tickTrades[0]!.price,
      high: Math.max(...tickTrades.map((t) => t.price)),
      low: Math.min(...tickTrades.map((t) => t.price)),
      close: tickTrades[tickTrades.length - 1]!.price,
      volume: tickTrades.reduce((s, t) => s + t.quantity, 0),
      timestamp: period,
    })
  }

  if (candles.length > 0 && sorted[0]!.timestamp > 0) {
    const firstPeriod = candles[0]!.timestamp
    const hasEarlier = sorted.some((t) => t.timestamp < firstPeriod)
    if (!hasEarlier) {
      candles[0]!.open = initialPrice
    }
  }

  const filled = fillCandlePeriodGaps(candles, timeframeSec, initialPrice)
  return filled.slice(-maxCandles)
}

/** 約定のない期間も前終値で足を補い、時間足切り替え後も連続したチャートにする */
function fillCandlePeriodGaps(
  candles: Candle[],
  timeframeSec: TimeframeSec,
  initialPrice: number
): Candle[] {
  if (candles.length === 0) return []

  const sorted = [...candles].sort((a, b) => a.timestamp - b.timestamp)
  const firstTs = sorted[0]!.timestamp
  const lastTs = sorted[sorted.length - 1]!.timestamp
  const byPeriod = new Map(sorted.map((c) => [c.timestamp, c]))

  const filled: Candle[] = []
  let prevClose = initialPrice

  for (let period = firstTs; period <= lastTs; period += timeframeSec) {
    const existing = byPeriod.get(period)
    if (existing) {
      filled.push(existing)
      prevClose = existing.close
      continue
    }
    filled.push({
      open: prevClose,
      high: prevClose,
      low: prevClose,
      close: prevClose,
      volume: 0,
      timestamp: period,
    })
  }

  return filled
}

/** ティックごとの現値も high/low に反映（約定がなくても期間内の値動きで髭が出る） */
export function aggregateCandles(
  existing: Candle[],
  tickTrades: Trade[],
  timeframeSec: TimeframeSec,
  tick: number,
  tickPrice: number
): Candle[] {
  const periodStart = Math.floor(tick / timeframeSec) * timeframeSec
  const last = existing[existing.length - 1]

  let open = tickPrice
  let high = tickPrice
  let low = tickPrice
  let close = tickPrice
  let volume = 0

  if (tickTrades.length > 0) {
    open = tickTrades[0]!.price
    high = Math.max(...tickTrades.map((t) => t.price), tickPrice)
    low = Math.min(...tickTrades.map((t) => t.price), tickPrice)
    close = tickTrades[tickTrades.length - 1]!.price
    volume = tickTrades.reduce((s, t) => s + t.quantity, 0)
  }

  if (last && last.timestamp === periodStart) {
    const updated: Candle = {
      open: last.open,
      high: Math.max(last.high, high),
      low: Math.min(last.low, low),
      close: tickTrades.length > 0 ? close : last.close,
      volume: last.volume + volume,
      timestamp: periodStart,
    }
    return [...existing.slice(0, -1), updated]
  }

  const prevClose = last?.close ?? tickPrice
  const newCandle: Candle = {
    open: tickTrades.length > 0 ? open : prevClose,
    high: Math.max(tickTrades.length > 0 ? high : prevClose, tickPrice),
    low: Math.min(tickTrades.length > 0 ? low : prevClose, tickPrice),
    close: tickTrades.length > 0 ? close : prevClose,
    volume,
    timestamp: periodStart,
  }

  return [...existing, newCandle]
}
