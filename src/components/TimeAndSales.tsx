import { useMemo } from 'react'
import { useSim } from '../state/context'

const TAS_ROWS = 20
const TAS_ROW_PX = 20

export function TimeAndSales() {
  const { state } = useSim()
  const trades = state.trades

  const groupById = useMemo(
    () => new Map(state.groups.map((g) => [g.id, g])),
    [state.groups]
  )

  const slots = useMemo(() => {
    const filled = trades.slice(0, TAS_ROWS)
    const empty = Array.from(
      { length: Math.max(0, TAS_ROWS - filled.length) },
      () => null
    )
    return [...filled, ...empty]
  }, [trades])

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-xs">
      <h3 className="mb-2 shrink-0 font-semibold text-slate-200">歩み値</h3>
      <div className="min-h-0 overflow-hidden" style={{ height: TAS_ROWS * TAS_ROW_PX }}>
        <table className="w-full table-fixed border-collapse">
          <colgroup>
            <col className="w-[18%]" />
            <col className="w-[22%]" />
            <col className="w-[20%]" />
            <col className="w-[12%]" />
            <col className="w-[28%]" />
          </colgroup>
          <thead>
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="py-0.5 text-left">時刻</th>
              <th className="py-0.5 text-right">価格</th>
              <th className="py-0.5 text-right">株数</th>
              <th className="py-0.5 text-center">区分</th>
              <th className="py-0.5 text-left pl-0.5">集団</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((t, i) =>
              t === null ? (
                <tr key={`empty-${i}`} style={{ height: TAS_ROW_PX }}>
                  <td colSpan={5} className="text-slate-700 select-none">
                    —
                  </td>
                </tr>
              ) : (
                <tr
                  key={t.id}
                  className="border-b border-slate-800/40"
                  style={{ height: TAS_ROW_PX }}
                >
                  <td className="tabular-nums text-slate-400 align-middle">T{t.timestamp}</td>
                  <td className="text-right tabular-nums text-slate-200 align-middle">
                    {t.price.toLocaleString()}
                  </td>
                  <td className="text-right tabular-nums text-slate-300 align-middle">
                    {t.quantity.toLocaleString()}
                  </td>
                  <td
                    className={`text-center font-medium align-middle ${
                      t.aggressor === 'buy' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {t.aggressor === 'buy' ? '買' : '売'}
                  </td>
                  <td className="pl-0.5 text-slate-300 align-middle overflow-hidden">
                    {(() => {
                      const agg = groupById.get(t.aggressorGroupId)
                      const pas = groupById.get(t.passiveGroupId)
                      const same = t.aggressorGroupId === t.passiveGroupId
                      return (
                        <span
                          className="inline-flex max-w-full items-center gap-0.5"
                          title={
                            same
                              ? agg?.name
                              : `${agg?.name ?? '?'} / ${pas?.name ?? '?'}`
                          }
                        >
                          <span
                            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: agg?.color ?? '#94a3b8' }}
                          />
                          <span className="truncate">{agg?.name ?? '—'}</span>
                        </span>
                      )
                    })()}
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
