import { useSim } from '../state/context'

export function SimSettingsPanel() {
  const { state, dispatch } = useSim()
  const s = state.simSettings

  return (
    <div className="flex flex-wrap gap-3 text-xs mb-2">
      <label className="flex flex-col gap-1 text-slate-400">
        初期株価
        <input
          type="number"
          min={1}
          className="w-24 rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
          value={s.initialPrice}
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
      <label className="flex flex-col gap-1 text-slate-400">
        ティックサイズ
        <input
          type="number"
          min={1}
          className="w-20 rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
          value={s.tickSize}
          onChange={(e) =>
            dispatch({
              type: 'SET_SIM_SETTINGS',
              payload: { tickSize: Number(e.target.value) },
            })
          }
        />
      </label>
      <label className="flex flex-col gap-1 text-slate-400">
        ランダムシード
        <input
          type="number"
          className="w-24 rounded bg-slate-800 border border-slate-600 px-2 py-1 text-slate-200"
          value={s.seed}
          onChange={(e) =>
            dispatch({
              type: 'SET_SIM_SETTINGS',
              payload: { seed: Number(e.target.value) },
            })
          }
        />
      </label>
    </div>
  )
}
