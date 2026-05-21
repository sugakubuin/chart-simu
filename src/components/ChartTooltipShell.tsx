import { Fragment } from 'react'

interface Row {
  label: string
  value: string
  valueClassName?: string
}

interface Props {
  timeLabel?: string
  rows: Row[]
}

export function ChartTooltipShell({ timeLabel, rows }: Props) {
  return (
    <div className="rounded border border-slate-600 bg-slate-800/95 px-2 py-1.5 text-[11px] shadow-lg">
      {timeLabel && (
        <div className="mb-1 font-medium text-slate-200">{timeLabel}</div>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 tabular-nums">
        {rows.map(({ label, value, valueClassName }) => (
          <Fragment key={label}>
            <dt className="text-slate-500">{label}</dt>
            <dd className={`text-right text-slate-100 ${valueClassName ?? ''}`}>
              {value}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  )
}
