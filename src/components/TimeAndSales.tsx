import { useMemo } from 'react'
import { TAS_DISPLAY_LIMIT } from '../constants/simulation'
import { useSim } from '../state/context'
import { formatSimTime } from '../utils/formatSimTime'

const TAS_ROW_PX = 20

export function TimeAndSales() {
  const { state } = useSim()

  const groupById = useMemo(
    () => new Map(state.groups.map((g) => [g.id, g])),
    [state.groups]
  )

  const recentTrades = useMemo(
    () =>
      [...state.tradeHistory]
        .reverse()
        .slice(0, TAS_DISPLAY_LIMIT),
    [state.tradeHistory]
  )

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-xs">
      <h3 className="mb-2 shrink-0 font-semibold text-slate-200">
        歩み値
        {state.tradeHistory.length > 0 && (
          <span className="ml-1 font-normal text-slate-500">
            ({state.tradeHistory.length.toLocaleString()}件)
          </span>
        )}
      </h3>
      <div className="chart-scroll-hide min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <table className="w-full table-fixed border-collapse">
          <colgroup>
            <col className="w-[3.25rem]" />
            <col className="w-[2.15rem]" />
            <col className="w-[1.85rem]" />
            <col className="w-[1.5rem]" />
            <col className="w-[4.5rem]" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-slate-900/95">
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="py-0.5 px-0 text-left font-normal whitespace-nowrap">
                時刻
              </th>
              <th className="py-0.5 px-0 text-left font-normal whitespace-nowrap">
　                価格
              </th>
              <th className="py-0.5 px-0 text-center font-normal whitespace-nowrap">
                株数
              </th>
              <th className="py-0.5 px-0 text-center font-normal whitespace-nowrap">
                区分
              </th>
              <th className="py-0.5 px-0 text-center font-normal whitespace-nowrap">
                集団
              </th>
            </tr>
          </thead>
          <tbody>
            {recentTrades.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-6 text-center text-slate-500"
                >
                  約定データがありません
                </td>
              </tr>
            ) : (
              recentTrades.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-slate-800/40"
                  style={{ height: TAS_ROW_PX }}
                >
                  <td className="tabular-nums text-slate-400 align-middle text-[10px] whitespace-nowrap">
                    {formatSimTime(t.timestamp)}
                  </td>
                  <td className="px-0 text-left tabular-nums text-slate-200 align-middle whitespace-nowrap">
                    {t.price.toLocaleString()}
                  </td>
                  <td className="px-0 text-right tabular-nums text-slate-300 align-middle whitespace-nowrap">
                    {t.quantity.toLocaleString()}
                  </td>
                  <td
                    className={`px-0 text-center font-medium align-middle whitespace-nowrap ${
                      t.aggressor === 'buy' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {t.aggressor === 'buy' ? '買' : '売'}
                  </td>
                  <td className="px-0 text-slate-300 align-middle overflow-hidden whitespace-nowrap">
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
