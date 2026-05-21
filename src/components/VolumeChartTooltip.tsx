import type { TooltipProps } from 'recharts'
import { ChartTooltipShell } from './ChartTooltipShell'

interface Payload {
  label?: string
  volume: number
}

export function VolumeChartTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null

  const row = payload[0]?.payload as Payload | undefined
  if (!row) return null

  return (
    <ChartTooltipShell
      timeLabel={row.label}
      rows={[{ label: '出来高', value: row.volume.toLocaleString() }]}
    />
  )
}
