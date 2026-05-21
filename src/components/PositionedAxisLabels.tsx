import { valueToPlotY } from './chartOverlayUtils'

interface Props {
  height: number
  width: number
  domain: [number, number]
  ticks: number[]
  format?: (value: number) => string
  align?: 'left' | 'right'
  className?: string
  style?: React.CSSProperties
}

/** 横グリッドと同じ valueToPlotY で Y を決める */
export function PositionedAxisLabels({
  height,
  width,
  domain,
  ticks,
  format = (v) => Math.round(v).toLocaleString(),
  align = 'right',
  className = 'text-[10px] text-slate-400',
  style,
}: Props) {
  return (
    <div className="relative shrink-0" style={{ width, height, ...style }}>
      {ticks.map((value) => (
        <span
          key={value}
          className={`absolute -translate-y-1/2 tabular-nums leading-none ${className} ${
            align === 'right'
              ? 'right-0 pr-0.5 text-right'
              : 'left-0 pl-0.5 text-left'
          }`}
          style={{ top: valueToPlotY(value, domain, height) }}
        >
          {format(value)}
        </span>
      ))}
    </div>
  )
}
