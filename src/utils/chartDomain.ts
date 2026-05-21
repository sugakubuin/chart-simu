import type { ChartSettings } from '../types'

export interface OhlcRow {
  low: number
  high: number
  open: number
  close: number
  ma5?: number | null
  ma25?: number | null
  ma75?: number | null
  bbUpper1?: number | null
  bbLower1?: number | null
  bbUpper2?: number | null
  bbLower2?: number | null
}

/** 表示中の足・指標に合わせた価格レンジ（上下に余白のみ） */
export function calcPriceYDomain(
  rows: OhlcRow[],
  chartSettings: ChartSettings,
  tickSize: number,
  fallbackPrice: number
): [number, number] {
  if (rows.length === 0) {
    const p = fallbackPrice
    const pad = Math.max(p * 0.02, tickSize * 10)
    return [p - pad, p + pad]
  }

  let lo = Infinity
  let hi = -Infinity

  const touch = (v: number | null | undefined) => {
    if (v == null || !Number.isFinite(v)) return
    lo = Math.min(lo, v)
    hi = Math.max(hi, v)
  }

  for (const r of rows) {
    touch(r.low)
    touch(r.high)
    touch(r.open)
    touch(r.close)
    if (chartSettings.ma5) touch(r.ma5)
    if (chartSettings.ma25) touch(r.ma25)
    if (chartSettings.ma75) touch(r.ma75)
    if (chartSettings.showBB) {
      touch(r.bbUpper1)
      touch(r.bbLower1)
      touch(r.bbUpper2)
      touch(r.bbLower2)
    }
  }

  if (lo === Infinity) {
    const p = fallbackPrice
    const pad = Math.max(p * 0.02, tickSize * 10)
    return [p - pad, p + pad]
  }

  const range = hi - lo || tickSize * 5
  const pad = Math.max(range * 0.05, tickSize * 2)
  return [lo - pad, hi + pad]
}
