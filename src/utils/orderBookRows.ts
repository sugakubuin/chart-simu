import type { Order } from '../types'
import { snapPriceToTick } from './tickPrice'

export interface BookLevelData {
  price: number
  askQty: number
  bidQty: number
  askGroups: { groupId: string; qty: number }[]
  bidGroups: { groupId: string; qty: number }[]
}

export interface CenteredBookRow extends BookLevelData {
  side: 'ask' | 'bid' | 'last'
}

function aggregateOrders(orders: Order[]) {
  const asks = new Map<number, { qty: number; groups: Map<string, number> }>()
  const bids = new Map<number, { qty: number; groups: Map<string, number> }>()

  for (const o of orders) {
    if (o.type !== 'limit' || o.price === undefined) continue
    const book = o.side === 'sell' ? asks : bids
    const cur = book.get(o.price) ?? { qty: 0, groups: new Map<string, number>() }
    cur.qty += o.quantity
    cur.groups.set(o.groupId, (cur.groups.get(o.groupId) ?? 0) + o.quantity)
    book.set(o.price, cur)
  }

  const toGroups = (m: Map<string, number>) =>
    [...m.entries()]
      .map(([groupId, qty]) => ({ groupId, qty }))
      .sort((a, b) => b.qty - a.qty)

  return { asks, bids, toGroups }
}

function rowFromLevel(
  price: number,
  side: 'ask' | 'bid' | 'last',
  asks: Map<number, { qty: number; groups: Map<string, number> }>,
  bids: Map<number, { qty: number; groups: Map<string, number> }>,
  toGroups: (m: Map<string, number>) => { groupId: string; qty: number }[]
): CenteredBookRow {
  if (side === 'last') {
    return {
      price,
      askQty: 0,
      bidQty: 0,
      askGroups: [],
      bidGroups: [],
      side: 'last',
    }
  }
  if (side === 'ask') {
    const v = asks.get(price)
    return {
      price,
      askQty: v?.qty ?? 0,
      bidQty: 0,
      askGroups: v ? toGroups(v.groups) : [],
      bidGroups: [],
      side: 'ask',
    }
  }
  const v = bids.get(price)
  return {
    price,
    askQty: 0,
    bidQty: v?.qty ?? 0,
    askGroups: [],
    bidGroups: v ? toGroups(v.groups) : [],
    side: 'bid',
  }
}

/**
 * 現値を中央の固定行に、上下へティック刻み（固定間隔）の気配を並べる。
 * gridAnchor は表示範囲外に出たときだけ更新し、行全体の再中心を抑える。
 */
export function buildCenteredBookRows(
  bookOrders: Order[],
  gridAnchor: number,
  lastPrice: number,
  tickSize: number,
  levelsEachSide: number
): CenteredBookRow[] {
  const tick = Math.max(1, Math.round(tickSize))
  const center = snapPriceToTick(gridAnchor, tick)
  const { asks, bids, toGroups } = aggregateOrders(bookOrders)

  const rows: CenteredBookRow[] = []

  for (let i = levelsEachSide; i >= 1; i--) {
    rows.push(
      rowFromLevel(center + i * tick, 'ask', asks, bids, toGroups)
    )
  }

  rows.push(rowFromLevel(snapPriceToTick(lastPrice, tick), 'last', asks, bids, toGroups))

  for (let i = 1; i <= levelsEachSide; i++) {
    rows.push(
      rowFromLevel(center - i * tick, 'bid', asks, bids, toGroups)
    )
  }

  return rows
}
