import { PRESET_LABELS } from '../simulation/presets'
import { useSim } from '../state/context'

interface ParamField {
  key: keyof import('../types').ParticipantGroup
  label: string
  min: number
  max: number
  step?: number
  unit?: string
}

const PARAMS: ParamField[] = [
  { key: 'count', label: '参加者数', min: 1, max: 200 },
  { key: 'orderSize', label: '1注文株数(平均)', min: 1, max: 1000 },
  { key: 'orderFrequency', label: '注文頻度', min: 0.01, max: 1, step: 0.01 },
  { key: 'limitRatio', label: '指値比率(%)', min: 0, max: 100 },
  { key: 'spreadStd', label: '指値スプレッド(σ)', min: 0.1, max: 20, step: 0.1 },
  { key: 'momentum', label: 'モメンタム感応', min: -1, max: 1, step: 0.05 },
  { key: 'panicSellThreshold', label: 'パニック売り閾値(%)', min: 0, max: 30 },
  { key: 'panicSellIntensity', label: 'パニック売り強度', min: 1, max: 10, step: 0.1 },
  { key: 'panicBuyThreshold', label: 'パニック買い閾値(%)', min: 0, max: 30 },
  { key: 'panicBuyIntensity', label: 'パニック買い強度', min: 1, max: 10, step: 0.1 },
  { key: 'fairValue', label: '理論株価', min: 1, max: 100000 },
  { key: 'fairValueSensitivity', label: 'FV感応度', min: 0, max: 1, step: 0.05 },
  { key: 'noiseRatio', label: 'ノイズ比率(%)', min: 0, max: 100 },
  { key: 'stopLoss', label: '損切り(%)', min: 0, max: 50 },
  { key: 'takeProfit', label: '利確(%)', min: 0, max: 100 },
  { key: 'maxPosition', label: '最大ポジション', min: 0, max: 1000000 },
]

export function GroupPanel() {
  const { state, dispatch } = useSim()

  return (
    <section className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-200">参加者グループ</h2>
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-500 disabled:opacity-40"
          disabled={state.groups.length >= 5}
          onClick={() => dispatch({ type: 'ADD_GROUP' })}
        >
          グループ追加
        </button>
      </div>

      <div className="space-y-4">
        {state.groups.map((g) => (
          <div
            key={g.id}
            className="rounded border border-slate-700 p-3"
            style={{ borderLeftColor: g.color, borderLeftWidth: 4 }}
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={g.color}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_GROUP',
                    payload: { id: g.id, patch: { color: e.target.value } },
                  })
                }
                className="h-6 w-8 rounded border-0"
              />
              <input
                type="text"
                value={g.name}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_GROUP',
                    payload: { id: g.id, patch: { name: e.target.value } },
                  })
                }
                className="rounded bg-slate-800 border border-slate-600 px-2 py-0.5 text-sm text-slate-100"
              />
              <select
                className="rounded bg-slate-800 border border-slate-600 px-2 py-0.5 text-xs text-slate-300"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    dispatch({
                      type: 'APPLY_PRESET',
                      payload: { groupId: g.id, presetKey: e.target.value },
                    })
                    e.target.value = ''
                  }
                }}
              >
                <option value="">プリセット適用...</option>
                {Object.entries(PRESET_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-500">
                ポジ: {g.currentPosition.toLocaleString()} / 平均:{' '}
                {g.averageCost ? g.averageCost.toLocaleString() : '—'}
              </span>
              {state.groups.length > 1 && (
                <button
                  type="button"
                  className="ml-auto text-xs text-red-400 hover:text-red-300"
                  onClick={() =>
                    dispatch({ type: 'REMOVE_GROUP', payload: g.id })
                  }
                >
                  削除
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {PARAMS.map((p) => (
                <label
                  key={p.key}
                  className="flex flex-col gap-0.5 text-[10px] text-slate-400"
                >
                  {p.label}
                  <input
                    type="number"
                    min={p.min}
                    max={p.max}
                    step={p.step ?? 1}
                    value={g[p.key] as number}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_GROUP',
                        payload: {
                          id: g.id,
                          patch: { [p.key]: Number(e.target.value) },
                        },
                      })
                    }
                    className="w-full rounded bg-slate-800 border border-slate-600 px-1 py-0.5 text-xs text-slate-200"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
