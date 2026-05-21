import type { MaType } from '../types'

export function calcSMA(values: number[], period: number): (number | null)[] {
  return values.map((_, i) => {
    if (i < period - 1) return null
    const slice = values.slice(i - period + 1, i + 1)
    return slice.reduce((a, b) => a + b, 0) / period
  })
}

export function calcEMA(values: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1)
  const result: (number | null)[] = []
  let ema: number | null = null

  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      result.push(null)
      continue
    }
    if (ema === null) {
      const slice = values.slice(0, period)
      ema = slice.reduce((a, b) => a + b, 0) / period
    } else {
      ema = values[i]! * k + ema * (1 - k)
    }
    result.push(ema)
  }
  return result
}

export function calcMA(
  closes: number[],
  period: number,
  type: MaType
): (number | null)[] {
  return type === 'SMA' ? calcSMA(closes, period) : calcEMA(closes, period)
}

export function calcBollinger(
  closes: number[],
  period = 20
): { upper1: (number | null)[]; lower1: (number | null)[]; upper2: (number | null)[]; lower2: (number | null)[]; mid: (number | null)[] } {
  const p = Math.min(period, Math.max(2, closes.length))
  const mid = calcSMA(closes, p)
  const upper1: (number | null)[] = []
  const lower1: (number | null)[] = []
  const upper2: (number | null)[] = []
  const lower2: (number | null)[] = []

  for (let i = 0; i < closes.length; i++) {
    if (mid[i] === null || i < p - 1) {
      upper1.push(null)
      lower1.push(null)
      upper2.push(null)
      lower2.push(null)
      continue
    }
    const slice = closes.slice(i - p + 1, i + 1)
    const mean = mid[i]!
    const variance =
      slice.reduce((s, v) => s + (v - mean) ** 2, 0) / p
    const std = Math.sqrt(variance)
    upper1.push(mean + std)
    lower1.push(mean - std)
    upper2.push(mean + 2 * std)
    lower2.push(mean - 2 * std)
  }

  return { upper1, lower1, upper2, lower2, mid }
}

export function calcRSI(closes: number[], period = 14): (number | null)[] {
  const result: (number | null)[] = []
  if (closes.length < period + 1) {
    return closes.map(() => null)
  }

  let avgGain = 0
  let avgLoss = 0
  for (let i = 1; i <= period; i++) {
    const diff = closes[i]! - closes[i - 1]!
    if (diff >= 0) avgGain += diff
    else avgLoss -= diff
  }
  avgGain /= period
  avgLoss /= period

  for (let i = 0; i < closes.length; i++) {
    if (i < period) {
      result.push(null)
      continue
    }
    if (i > period) {
      const diff = closes[i]! - closes[i - 1]!
      const gain = diff > 0 ? diff : 0
      const loss = diff < 0 ? -diff : 0
      avgGain = (avgGain * (period - 1) + gain) / period
      avgLoss = (avgLoss * (period - 1) + loss) / period
    }
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    result.push(100 - 100 / (1 + rs))
  }
  return result
}
