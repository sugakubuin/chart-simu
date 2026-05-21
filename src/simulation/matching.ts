import type { Order, Trade } from '../types'

export interface MatchResult {
  trades: Trade[]
  remainingOrders: Order[]
}

function sortOrders(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => a.timestamp - b.timestamp)
}

export function matchOrders(
  orders: Order[],
  currentPrice: number,
  tickSize: number,
  tick: number,
  tradeIdStart: number
): { trades: Trade[]; remaining: Order[]; nextTradeId: number } {
  const bids = sortOrders(
    orders.filter((o) => o.side === 'buy' && (o.type === 'limit' ? o.price !== undefined : true))
  )
  const asks = sortOrders(
    orders.filter((o) => o.side === 'sell' && (o.type === 'limit' ? o.price !== undefined : true))
  )

  const remaining: Order[] = []
  const trades: Trade[] = []
  let tradeId = tradeIdStart

  const bidQueue = bids.map((o) => ({ ...o, qty: o.quantity }))
  const askQueue = asks.map((o) => ({ ...o, qty: o.quantity }))

  bidQueue.sort((a, b) => {
    const pa = a.type === 'market' ? Infinity : (a.price ?? 0)
    const pb = b.type === 'market' ? Infinity : (b.price ?? 0)
    if (pb !== pa) return pb - pa
    return a.timestamp - b.timestamp
  })

  askQueue.sort((a, b) => {
    const pa = a.type === 'market' ? 0 : (a.price ?? Infinity)
    const pb = b.type === 'market' ? 0 : (b.price ?? Infinity)
    if (pa !== pb) return pa - pb
    return a.timestamp - b.timestamp
  })

  let bi = 0
  let ai = 0

  while (bi < bidQueue.length && ai < askQueue.length) {
    const bid = bidQueue[bi]!
    const ask = askQueue[ai]!

    let tradePrice: number
    if (bid.type === 'market' && ask.type === 'market') {
      tradePrice = currentPrice
    } else if (bid.type === 'market') {
      tradePrice = ask.type === 'limit' ? ask.price! : currentPrice
    } else if (ask.type === 'market') {
      tradePrice = bid.price!
    } else {
      if (bid.price! < ask.price!) break
      tradePrice =
        ask.timestamp <= bid.timestamp
          ? ask.price!
          : bid.timestamp <= ask.timestamp
            ? bid.price!
            : Math.round((bid.price! + ask.price!) / 2 / tickSize) * tickSize
    }

    if (bid.type === 'limit' && ask.type === 'limit' && bid.price! < ask.price!) {
      break
    }

    const qty = Math.min(bid.qty, ask.qty)
    const aggressor: 'buy' | 'sell' =
      ask.timestamp <= bid.timestamp ? 'sell' : 'buy'

    trades.push({
      id: `t-${tradeId++}`,
      price: tradePrice,
      quantity: qty,
      timestamp: tick,
      aggressor,
      aggressorGroupId: aggressor === 'buy' ? bid.groupId : ask.groupId,
      passiveGroupId: aggressor === 'buy' ? ask.groupId : bid.groupId,
    })

    bid.qty -= qty
    ask.qty -= qty
    if (bid.qty <= 0) bi++
    if (ask.qty <= 0) ai++
  }

  for (let i = bi; i < bidQueue.length; i++) {
    const o = bidQueue[i]!
    if (o.qty > 0) remaining.push({ ...o, quantity: o.qty })
  }
  for (let i = ai; i < askQueue.length; i++) {
    const o = askQueue[i]!
    if (o.qty > 0) remaining.push({ ...o, quantity: o.qty })
  }

  return { trades, remaining, nextTradeId: tradeId }
}

export interface OrderBookGroupQty {
  groupId: string
  qty: number
}

export interface OrderBookLevelWithGroups {
  price: number
  qty: number
  groups: OrderBookGroupQty[]
}

function accumulateByPriceAndGroup(orders: Order[]) {
  const asks = new Map<number, Map<string, number>>()
  const bids = new Map<number, Map<string, number>>()

  for (const o of orders) {
    if (o.type !== 'limit' || o.price === undefined) continue
    const book = o.side === 'sell' ? asks : bids
    let byGroup = book.get(o.price)
    if (!byGroup) {
      byGroup = new Map()
      book.set(o.price, byGroup)
    }
    byGroup.set(o.groupId, (byGroup.get(o.groupId) ?? 0) + o.quantity)
  }

  return { asks, bids }
}

function toLevels(
  book: Map<number, Map<string, number>>,
  filter: (price: number) => boolean,
  sort: (a: [number, Map<string, number>], b: [number, Map<string, number>]) => number,
  maxLevels: number
): OrderBookLevelWithGroups[] {
  return [...book.entries()]
    .filter(([p]) => filter(p))
    .sort(sort)
    .slice(0, maxLevels)
    .map(([price, byGroup]) => {
      const groups = [...byGroup.entries()]
        .map(([groupId, qty]) => ({ groupId, qty }))
        .sort((a, b) => b.qty - a.qty)
      return {
        price,
        qty: groups.reduce((s, g) => s + g.qty, 0),
        groups,
      }
    })
}

export function buildOrderBookWithGroups(
  orders: Order[],
  currentPrice: number,
  maxLevels = 20
): { asks: OrderBookLevelWithGroups[]; bids: OrderBookLevelWithGroups[] } {
  const { asks, bids } = accumulateByPriceAndGroup(orders)
  return {
    asks: toLevels(asks, (p) => p > currentPrice, (a, b) => a[0] - b[0], maxLevels),
    bids: toLevels(bids, (p) => p < currentPrice, (a, b) => b[0] - a[0], maxLevels),
  }
}

export function buildOrderBook(
  orders: Order[],
  currentPrice: number,
  maxLevels = 20
): { asks: { price: number; qty: number }[]; bids: { price: number; qty: number }[] } {
  const detailed = buildOrderBookWithGroups(orders, currentPrice, maxLevels)
  return {
    asks: detailed.asks.map(({ price, qty }) => ({ price, qty })),
    bids: detailed.bids.map(({ price, qty }) => ({ price, qty })),
  }
}
