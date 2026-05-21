import type { TooltipProps } from 'recharts'
import { rsiZone } from '../utils/rsiPathSegments'
import { ChartTooltipShell } from './ChartTooltipShell'

interface Payload {
  label?: string
  rsi?: number | null
}

export function RsiChartTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null

  const row = payload[0]?.payload as Payload | undefined
  if (!row || row.rsi == null) return null

  const zone = rsiZone(row.rsi)

  return (
    <ChartTooltipShell
      timeLabel={row.label}
      rows={[
        {
          label: 'RSI',
          value: row.rsi.toFixed(1),
          valueClassName:
            zone === 'overbought'
              ? 'text-emerald-400'
              : zone === 'oversold'
                ? 'text-red-400'
                : '',
        },
      ]}
    />
  )
}
