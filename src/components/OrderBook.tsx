import { useMemo } from 'react'
import {
  ORDER_BOOK_ROW_PX,
  orderBookLevelsForTick,
} from '../constants/orderBook'
import { useBookGridAnchor } from '../hooks/useBookGridAnchor'
import { useSim } from '../state/context'
import { buildCenteredBookRows } from '../utils/orderBookRows'
import { OrderBookSideCell } from './OrderBookSideCell'

export function OrderBook() {
  const { state } = useSim()
  const price = state.currentPrice
  const tickSize = state.simSettings.tickSize
  const levelsEachSide = orderBookLevelsForTick(tickSize)

  const groupById = useMemo(
    () => new Map(state.groups.map((g) => [g.id, g])),
    [state.groups]
  )

  const gridAnchor = useBookGridAnchor(
    price,
    tickSize,
    levelsEachSide,
    { tick: state.tick, initialPrice: state.simSettings.initialPrice }
  )

  const rows = useMemo(
    () =>
      buildCenteredBookRows(
        state.bookOrders,
        gridAnchor,
        price,
        tickSize,
        levelsEachSide
      ),
    [state.bookOrders, gridAnchor, price, tickSize, levelsEachSide]
  )

  const bodyHeight = (levelsEachSide * 2 + 1) * ORDER_BOOK_ROW_PX

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-slate-700 bg-slate-900/80 p-2 text-xs">
      <h3 className="mb-2 shrink-0 font-semibold text-slate-200">板（オーダーブック）</h3>
      <div className="min-h-0 flex-1 overflow-hidden">
        <table className="w-full table-fixed border-collapse">
          <colgroup>
            <col className="w-[38%]" />
            <col className="w-[24%]" />
            <col className="w-[38%]" />
          </colgroup>
          <thead>
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="py-1 text-right pr-1">売数量</th>
              <th className="py-1 text-center">気配値</th>
              <th className="py-1 text-left pl-1">買数量</th>
            </tr>
          </thead>
          <tbody style={{ height: bodyHeight }}>
            {rows.map((row) => (
              <tr
                key={row.price}
                className={
                  row.side === 'last'
                    ? 'border border-dashed border-amber-500/60 bg-amber-500/10'
                    : 'hover:bg-slate-800/40'
                }
                style={{ height: ORDER_BOOK_ROW_PX, maxHeight: ORDER_BOOK_ROW_PX }}
              >
                <OrderBookSideCell
                  qty={row.askQty}
                  groups={row.askGroups}
                  groupById={groupById}
                  side="ask"
                  qtyClassName="text-red-400"
                />
                <td
                  className="overflow-hidden align-middle text-center tabular-nums font-medium leading-none"
                  style={{ height: ORDER_BOOK_ROW_PX, maxHeight: ORDER_BOOK_ROW_PX }}
                >
                  <span
                    className={
                      row.side === 'last' ? 'text-amber-300' : 'text-slate-200'
                    }
                  >
                    {row.price.toLocaleString()}
                  </span>
                </td>
                <OrderBookSideCell
                  qty={row.bidQty}
                  groups={row.bidGroups}
                  groupById={groupById}
                  side="bid"
                  qtyClassName="text-blue-400"
                />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
