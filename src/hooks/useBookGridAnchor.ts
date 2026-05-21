import { useEffect, useMemo, useRef } from 'react'
import { snapPriceToTick } from '../utils/tickPrice'

/**
 * 板の気配グリッド基準価格。現値が表示範囲外に出たときだけ1ティックずつずらす。
 * 範囲内では基準を固定し、気配行の価格間隔を一定に保つ。
 */
export function useBookGridAnchor(
  currentPrice: number,
  tickSize: number,
  levelsEachSide: number,
  resetAt: { tick: number; initialPrice: number }
): number {
  const tick = Math.max(1, Math.round(tickSize))
  const anchorRef = useRef(
    snapPriceToTick(resetAt.initialPrice, tick)
  )

  useEffect(() => {
    if (resetAt.tick === 0) {
      anchorRef.current = snapPriceToTick(resetAt.initialPrice, tick)
    }
  }, [resetAt.tick, resetAt.initialPrice, tick])

  return useMemo(() => {
    const snapped = snapPriceToTick(currentPrice, tick)
    let anchor = anchorRef.current
    const band = levelsEachSide * tick

    while (snapped > anchor + band) {
      anchor += tick
    }
    while (snapped < anchor - band) {
      anchor -= tick
    }

    if (snapped !== anchor) {
      anchor = snapped
    }

    anchorRef.current = anchor
    return anchor
  }, [currentPrice, tick, levelsEachSide, resetAt.tick])
}
