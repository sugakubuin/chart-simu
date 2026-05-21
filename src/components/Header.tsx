import { useMemo } from 'react'
import { useSim } from '../state/context'
import { useChartData } from '../hooks/useChartData'
import { currentSimTimeLabel } from '../utils/formatSimTime'

const SPEEDS = [0.5, 1, 2, 5, 10] as const

const inputClass =
  'w-[4.5rem] rounded bg-slate-800 border border-slate-600 px-1.5 py-0.5 text-slate-200 tabular-nums'

export function Header() {
  const { state, dispatch } = useSim()
  const { changePct } = useChartData()
  const { simSettings, status } = state
  const isUp = changePct >= 0
  const timeLabel = useMemo(
    () =>
      currentSimTimeLabel(state.tick, state.candles),
    [state.tick, state.candles]
  )

  return (
    <header className="sticky top-0 z-50 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-700 bg-slate-900 px-4 py-2">
      <div className="shrink-0">
        <h1 className="text-base font-bold leading-tight text-slate-100">
          株価チャートシミュレーター
        </h1>
        <p className="text-[10px] text-slate-500">ティック {state.tick}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="text-center">
          <div className="text-xl font-bold tabular-nums text-amber-300 leading-tight">
            {state.currentPrice.toLocaleString()}
            <span className="ml-0.5 text-xs font-normal text-slate-400">円</span>
          </div>
          <div
            className={`text-xs font-medium ${isUp ? 'text-red-400' : 'text-blue-400'}`}
          >
            {isUp ? '+' : ''}
            {changePct.toFixed(2)}%
          </div>
        </div>
        <div className="border-l border-slate-700 pl-3 text-center">
          <div className="text-[10px] text-slate-500">現在時刻</div>
          <div className="text-sm font-medium tabular-nums text-slate-200">
            {timeLabel}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-3 gap-y-1 text-[10px] text-slate-400">
        <label className="flex flex-col gap-0.5">
          初期株価
          <input
            type="number"
            min={1}
            className={inputClass}
            value={simSettings.initialPrice}
            onChange={(e) => {
              const v = Number(e.target.value)
              dispatch({
                type: 'SET_SIM_SETTINGS',
                payload: { initialPrice: v },
              })
              if (state.tick === 0) {
                dispatch({
                  type: 'UPDATE_GROUP',
                  payload: {
                    id: state.groups[0]!.id,
                    patch: { fairValue: v },
                  },
                })
              }
            }}
          />
        </label>
        <label className="flex flex-col gap-0.5">
          ティックサイズ
          <input
            type="number"
            min={1}
            className="w-14 rounded bg-slate-800 border border-slate-600 px-1.5 py-0.5 text-slate-200 tabular-nums"
            value={simSettings.tickSize}
            onChange={(e) =>
              dispatch({
                type: 'SET_SIM_SETTINGS',
                payload: { tickSize: Number(e.target.value) },
              })
            }
          />
        </label>
        <label className="flex flex-col gap-0.5">
          シード
          <input
            type="number"
            className={inputClass}
            value={simSettings.seed}
            onChange={(e) =>
              dispatch({
                type: 'SET_SIM_SETTINGS',
                payload: { seed: Number(e.target.value) },
              })
            }
          />
        </label>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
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
