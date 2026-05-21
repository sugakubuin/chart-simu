interface Props {
  domain: [number, number]
  height: number
  width: number
  side: 'left' | 'right'
}

export function PriceAxisLabels({ domain, height, width, side }: Props) {
  const [min, max] = domain
  const ticks = Array.from({ length: 6 }, (_, i) => {
    if (i === 0) return max
    if (i === 5) return min
    return max - (i / 5) * (max - min)
  })

  return (
    <div
      className={`flex shrink-0 flex-col justify-between tabular-nums text-[10px] text-slate-400 ${
        side === 'right' ? 'items-end pl-1' : 'items-start pr-1'
      }`}
      style={{ width, height }}
    >
      {ticks.map((t) => (
        <span key={t}>{Math.round(t).toLocaleString()}</span>
      ))}
    </div>
  )
}
