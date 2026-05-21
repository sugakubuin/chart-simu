/** シミュレーション時刻（秒）を HH:mm:ss で表示 */
export function formatSimTime(timestamp: number): string {
  const d = new Date(timestamp * 1000)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  const s = String(d.getSeconds()).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export function currentSimTimeLabel(
  tick: number,
  candles: { timestamp: number }[]
): string {
  if (tick > 0) return formatSimTime(tick)
  const last = candles[candles.length - 1]
  if (last) return formatSimTime(last.timestamp)
  return '—'
}
