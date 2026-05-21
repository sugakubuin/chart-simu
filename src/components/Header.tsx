import { useSim } from '../state/context'
import { useChartData } from '../hooks/useChartData'

const SPEEDS = [0.5, 1, 2, 5, 10] as const

export function Header() {
  const { state, dispatch } = useSim()
  const { changePct } = useChartData()
  const { simSettings, status } = state
  const isUp = changePct >= 0

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 bg-slate-900 px-4 py-3">
      <div>
        <h1 className="text-lg font-bold text-slate-100">株価チャートシミュレーター</h1>
        <p className="text-xs text-slate-400">仮想市場 · ティック {state.tick}</p>
      </div>

      <div className="text-center">
        <div className="text-2xl font-bold tabular-nums text-amber-300">
          {state.currentPrice.toLocaleString()}
          <span className="text-sm font-normal text-slate-400 ml-1">円</span>
        </div>
        <div className={`text-sm font-medium ${isUp ? 'text-red-400' : 'text-blue-400'}`}>
          {isUp ? '+' : ''}
          {changePct.toFixed(2)}%
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="rounded bg-slate-800 border border-slate-600 px-2 py-1 text-xs text-slate-200"
          value={simSettings.mode}
          onChange={(e) =>
            dispatch({
              type: 'SET_SIM_SETTINGS',
              payload: { mode: e.target.value as 'auto' | 'manual' },
            })
          }
        >
          <option value="auto">リアルタイム自動</option>
          <option value="manual">手動ステップ</option>
        </select>

        {simSettings.mode === 'auto' ? (
          <>
            <button
              type="button"
              className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-40"
              disabled={status === 'running'}
              onClick={() => dispatch({ type: 'START' })}
            >
              Start
            </button>
            <button
              type="button"
              className="rounded bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-500 disabled:opacity-40"
              disabled={status !== 'running'}
              onClick={() => dispatch({ type: 'PAUSE' })}
            >
              Pause
            </button>
          </>
        ) : (
          <button
            type="button"
            className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500"
            onClick={() => dispatch({ type: 'TICK' })}
          >
            次のティック
          </button>
        )}

        <button
          type="button"
          className="rounded bg-slate-600 px-3 py-1 text-xs font-medium text-white hover:bg-slate-500"
          onClick={() => dispatch({ type: 'RESET' })}
        >
          Reset
        </button>

        {simSettings.mode === 'auto' && (
          <>
            <span className="text-slate-500 text-xs">倍速</span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                className={`rounded px-2 py-0.5 text-xs ${
                  simSettings.speedMultiplier === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                onClick={() =>
                  dispatch({
                    type: 'SET_SIM_SETTINGS',
                    payload: { speedMultiplier: s },
                  })
                }
              >
                ×{s}
              </button>
            ))}
            <label className="flex items-center gap-1 text-xs text-slate-400">
              間隔
              <input
                type="range"
                min={100}
                max={2000}
                step={100}
                value={simSettings.tickIntervalMs}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_SIM_SETTINGS',
                    payload: { tickIntervalMs: Number(e.target.value) },
                  })
                }
                className="w-20"
              />
              {simSettings.tickIntervalMs}ms
            </label>
          </>
        )}
      </div>
    </header>
  )
}
