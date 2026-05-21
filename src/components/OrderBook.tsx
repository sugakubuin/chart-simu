import { useMemo } from 'react'
import {
  ORDER_BOOK_ASK_ROWS,
  ORDER_BOOK_BID_ROWS,
  ORDER_BOOK_ROW_PX,
} from '../constants/orderBook'
import { useChartData } from '../hooks/useChartData'
import { useSim } from '../state/context'
import { OrderBookGroupLabels } from './OrderBookGroupLabels'

type BookRow = {
  price: number
  askQty: number
  bidQty: number
  askGroups: { groupId: string; qty: number }[]
  bidGroups: { groupId: string; qty: number }[]
  side: 'ask' | 'bid' | 'last'
}

const EMPTY_ASK = (): BookRow => ({
  price: 0,
  askQty: 0,
  bidQty: 0,
  askGroups: [],
  bidGroups: [],
  side: 'ask',
})

const EMPTY_BID = (): BookRow => ({
  price: 0,
  askQty: 0,
  bidQty: 0,
  askGroups: [],
  bidGroups: [],
  side: 'bid',
})

export function OrderBook() {
  const { state } = useSim()
  const { spread } = useChartData()
  const price = state.currentPrice

  const groupById = useMemo(
    () => new Map(state.groups.map((g) => [g.id, g])),
    [state.groups]
  )

  const rows = useMemo(() => {
    const asks = state.bookOrders
      .filter(
        (o) =>
          o.type === 'limit' &&
          o.price !== undefined &&
          o.side === 'sell' &&
          o.price > price
      )
      .reduce(
        (acc, o) => {
          const p = o.price!
          const cur = acc.get(p) ?? { qty: 0, groups: new Map<string, number>() }
          cur.qty += o.quantity
          cur.groups.set(o.groupId, (cur.groups.get(o.groupId) ?? 0) + o.quantity)
          acc.set(p, cur)
          return acc
        },
        new Map<number, { qty: number; groups: Map<string, number> }>()
      )

    const bids = state.bookOrders
      .filter(
        (o) =>
          o.type === 'limit' &&
          o.price !== undefined &&
          o.side === 'buy' &&
          o.price < price
      )
      .reduce(
        (acc, o) => {
          const p = o.price!
          const cur = acc.get(p) ?? { qty: 0, groups: new Map<string, number>() }
          cur.qty += o.quantity
          cur.groups.set(o.groupId, (cur.groups.get(o.groupId) ?? 0) + o.quantity)
          acc.set(p, cur)
          return acc
        },
        new Map<number, { qty: number; groups: Map<string, number> }>()
      )

    const toGroups = (m: Map<string, number>) =>
      [...m.entries()]
        .map(([groupId, qty]) => ({ groupId, qty }))
        .sort((a, b) => b.qty - a.qty)

    const askLevels = [...asks.entries()]
      .sort((a, b) => b[0] - a[0])
      .slice(0, ORDER_BOOK_ASK_ROWS)
      .map(([p, v]) => ({
        price: p,
        askQty: v.qty,
        bidQty: 0,
        askGroups: toGroups(v.groups),
        bidGroups: [],
        side: 'ask' as const,
      }))

    const bidLevels = [...bids.entries()]
      .sort((a, b) => b[0] - a[0])
      .slice(0, ORDER_BOOK_BID_ROWS)
      .map(([p, v]) => ({
        price: p,
        askQty: 0,
        bidQty: v.qty,
        askGroups: [],
        bidGroups: toGroups(v.groups),
        side: 'bid' as const,
      }))

    const askSlots: BookRow[] = Array.from({ length: ORDER_BOOK_ASK_ROWS }, (_, i) =>
      askLevels[i] ?? EMPTY_ASK()
    )
    const bidSlots: BookRow[] = Array.from({ length: ORDER_BOOK_BID_ROWS }, (_, i) =>
      bidLevels[i] ?? EMPTY_BID()
    )

    const lastRow: BookRow = {
      price,
      askQty: 0,
      bidQty: 0,
      askGroups: [],
      bidGroups: [],
      side: 'last',
    }

    return [...askSlots, lastRow, ...bidSlots]
  }, [state.bookOrders, price])

  const bodyHeight =
    (ORDER_BOOK_ASK_ROWS + 1 + ORDER_BOOK_BID_ROWS) * ORDER_BOOK_ROW_PX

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
        </table>
        <div className="overflow-y-auto" style={{ height: bodyHeight }}>
          <table className="w-full table-fixed border-collapse">
            <colgroup>
              <col className="w-[38%]" />
              <col className="w-[24%]" />
              <col className="w-[38%]" />
            </colgroup>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={`${row.side}-${i}-${row.price}`}
                  className={
                    row.side === 'last'
                      ? 'border border-dashed border-amber-500/60 bg-amber-500/10'
                      : row.price === 0
                        ? 'opacity-30'
                        : 'hover:bg-slate-800/40'
                  }
                  style={{ height: ORDER_BOOK_ROW_PX }}
                >
                  <td className="align-middle text-right pr-1 text-red-400 tabular-nums overflow-hidden">
                    {row.side === 'ask' && row.askQty > 0 ? (
                      <div>
                        <div className="font-medium leading-none">
                          {row.askQty.toLocaleString()}
                        </div>
                        <OrderBookGroupLabels
                          groups={row.askGroups}
                          groupById={groupById}
                          align="right"
                        />
                      </div>
                    ) : null}
                  </td>
                  <td
                    className={`align-middle text-center tabular-nums font-medium overflow-hidden ${
                      row.side === 'last' ? 'text-amber-300' : 'text-slate-200'
                    }`}
                  >
                    {row.side === 'last' || row.price > 0
                      ? (row.side === 'last' ? price : row.price).toLocaleString()
                      : '—'}
                  </td>
                  <td className="align-middle text-left pl-1 text-blue-400 tabular-nums overflow-hidden">
                    {row.side === 'bid' && row.bidQty > 0 ? (
                      <div>
                        <div className="font-medium leading-none">
                          {row.bidQty.toLocaleString()}
                        </div>
                        <OrderBookGroupLabels
                          groups={row.bidGroups}
                          groupById={groupById}
                          align="left"
                        />
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-2 shrink-0 flex justify-between text-[10px] text-slate-400">
        <span>
          現値: <span className="text-amber-300 font-bold">{price.toLocaleString()}円</span>
        </span>
        {spread !== null && (
          <span>スプレッド: {spread.toLocaleString()}円</span>
        )}
      </div>
    </div>
  )
}
