/** 気配・板の価格をティックサイズにスナップ */
export function snapPriceToTick(price: number, tickSize: number): number {
  const tick = Math.max(1, Math.round(tickSize))
  return Math.round(price / tick) * tick
}
