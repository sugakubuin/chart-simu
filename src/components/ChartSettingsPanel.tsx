import type { MaType, TimeframeSec } from '../types'
import { useSim } from '../state/context'

const TIMEFRAMES: { value: TimeframeSec; label: string }[] = [
  { value: 1, label: '1秒足' },
  { value: 5, label: '5秒足' },
  { value: 10, label: '10秒足' },
  { value: 30, label: '30秒足' },
  { value: 60, label: '1分足' },
]

const DISPLAY_COUNTS = [100, 200, 500, 1000, 2000] as const

export function ChartSettingsPanel() {
  const { state, dispatch } = useSim()
  const cs = state.chartSettings

  return (
    <section className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
      <h2 className="mb-3 text-sm font-semibold text-slate-200">チャート設定</h2>
      <div className="flex flex-wrap gap-4 text-xs">
        <label className="flex flex-col gap-1 text-slate-400">
          時間足
          <select
            className="rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
            value={cs.timeframe}
            onChange={(e) =>
              dispatch({
                type: 'SET_CHART_SETTINGS',
                payload: { timeframe: Number(e.target.value) as TimeframeSec },
              })
            }
          >
            {TIMEFRAMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-slate-400">
          履歴保持（最大本数）
          <select
            className="rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
            value={cs.displayCount}
            onChange={(e) =>
              dispatch({
                type: 'SET_CHART_SETTINGS',
                payload: {
                  displayCount: Number(e.target.value) as 100 | 200 | 500 | 1000 | 2000,
                },
              })
            }
          >
            {DISPLAY_COUNTS.map((n) => (
              <option key={n} value={n}>
                {n}本
              </option>
            ))}
          </select>
        </label>

        <span className="flex flex-col gap-1 text-slate-400 justify-end">
          足の色
          <span className="text-slate-300">
            <span className="text-emerald-400">陽線=緑</span>
            {' / '}
            <span className="text-red-400">陰線=赤</span>
          </span>
        </span>

        <label className="flex flex-col gap-1 text-slate-400">
          MA種類
          <select
            className="rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
            value={cs.maType}
            onChange={(e) =>
              dispatch({
                type: 'SET_CHART_SETTINGS',
                payload: { maType: e.target.value as MaType },
              })
            }
          >
            <option value="SMA">SMA</option>
            <option value="EMA">EMA</option>
          </select>
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-slate-400">移動平均線</span>
          <div className="flex gap-3">
            {(
              [
                ['ma5', '5MA', cs.ma5Color],
                ['ma25', '25MA', cs.ma25Color],
                ['ma75', '75MA', cs.ma75Color],
              ] as const
            ).map(([key, label, colorKey]) => {
              const maKey = key as 'ma5' | 'ma25' | 'ma75'
              const colorField = colorKey as 'ma5Color' | 'ma25Color' | 'ma75Color'
              return (
              <label key={key} className="flex items-center gap-1 text-slate-300">
                <input
                  type="checkbox"
                  checked={cs[maKey]}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_CHART_SETTINGS',
                      payload: { [maKey]: e.target.checked },
                    })
                  }
                />
                {label}
                <input
                  type="color"
                  value={cs[colorField]}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_CHART_SETTINGS',
                      payload: { [colorField]: e.target.value },
                    })
                  }
                  className="h-5 w-8 cursor-pointer rounded border-0"
                />
              </label>
            )})}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-slate-400">テクニカル指標</span>
          <label className="flex items-center gap-1 text-slate-300">
            <input
              type="checkbox"
              checked={cs.showBB}
              onChange={(e) =>
                dispatch({
                  type: 'SET_CHART_SETTINGS',
                  payload: { showBB: e.target.checked },
                })
              }
            />
            ボリンジャーバンド (±1σ / ±2σ)
          </label>
          <label className="flex items-center gap-1 text-slate-300">
            <input
              type="checkbox"
              checked={cs.showRSI}
              onChange={(e) =>
                dispatch({
                  type: 'SET_CHART_SETTINGS',
                  payload: { showRSI: e.target.checked },
                })
              }
            />
            RSI (14)
          </label>
        </div>
      </div>
    </section>
  )
}
