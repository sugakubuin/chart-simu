interface Props {
  height: number
  width: number
  labels: string[]
}

/** 出来高・RSI などサブチャート用の固定目盛ラベル */
export function SubChartAxisLabels({ height, width, labels }: Props) {
  return (
    <div
      className="flex shrink-0 flex-col justify-between tabular-nums text-[9px] text-slate-500 items-end pr-0.5"
      style={{ width, height }}
    >
      {labels.map((label) => (
        <span key={label}>{label}</span>
      ))}
    </div>
  )
}
