import type { TooltipProps } from 'recharts'
import { ChartTooltipShell } from './ChartTooltipShell'

interface CandlePayload {
  label?: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  ma5?: number | null
  ma25?: number | null
  ma75?: number | null
  rsi?: number | null
}

export function PriceChartTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null

  const row = payload[0]?.payload as CandlePayload | undefined
  if (!row) return null

  const rows: { label: string; value: string }[] = [
    { label: '始値', value: row.open.toLocaleString() },
    { label: '高値', value: row.high.toLocaleString() },
    { label: '安値', value: row.low.toLocaleString() },
    { label: '終値', value: row.close.toLocaleString() },
    { label: '出来高', value: row.volume.toLocaleString() },
  ]

  if (row.ma5 != null) rows.push({ label: 'MA5', value: row.ma5.toLocaleString() })
  if (row.ma25 != null) rows.push({ label: 'MA25', value: row.ma25.toLocaleString() })
  if (row.ma75 != null) rows.push({ label: 'MA75', value: row.ma75.toLocaleString() })
  if (row.rsi != null) rows.push({ label: 'RSI', value: row.rsi.toFixed(1) })

  return <ChartTooltipShell timeLabel={row.label} rows={rows} />
}
