import { MAX_TRADE_HISTORY } from '../constants/simulation'
import type { SimulationState } from '../types'
import { aggregateCandles } from './candles'
import { ensureNearTouchLiquidity } from './liquidity'
import { matchOrders } from './matching'
import { generateOrdersForTick } from './orderGenerator'
import { SeededRandom } from './random'

let rng = new SeededRandom(42)

export function setSeed(seed: number) {
  rng = new SeededRandom(seed)
}

export function runSimulationTick(state: SimulationState): SimulationState {
  const tick = state.tick + 1
  const { tickSize } = state.simSettings

  let { orders: newOrders, updatedGroups, nextOrderId } = generateOrdersForTick(
      state.groups,
      state.candles,
      state.currentPrice,
      tickSize,
      tick,
      rng,
      state.orderIdCounter
    )

  const mmGroupId = state.groups[0]?.id ?? 'mm'
  const withLiquidity = ensureNearTouchLiquidity(
    [...state.orders, ...newOrders],
    state.currentPrice,
    tickSize,
    tick,
    mmGroupId,
    nextOrderId,
    rng
  )
  nextOrderId = withLiquidity.nextOrderId

  const allOrders = withLiquidity.orders.map((o) => ({
    ...o,
    ttl: o.ttl - 1,
  }))

  const activeOrders = allOrders.filter((o) => o.ttl > 0)
  const bookOrders = activeOrders.filter(
    (o) => o.type === 'limit' && o.price !== undefined
  )

  const { trades, remaining, nextTradeId } = matchOrders(
    activeOrders,
    state.currentPrice,
    tickSize,
    tick,
    state.tradeIdCounter
  )

  const lastPrice =
    trades.length > 0 ? trades[trades.length - 1]!.price : state.currentPrice

  const finalOrders =
    remaining.length > 500 ? remaining.slice(-500) : remaining

  const tradeHistory = [...state.tradeHistory, ...trades].slice(-MAX_TRADE_HISTORY)

  const candles = aggregateCandles(
    state.candles,
    trades,
    state.chartSettings.timeframe,
    tick,
    lastPrice
  ).slice(-state.chartSettings.displayCount)

  const allTrades = [...trades, ...state.trades].slice(0, 20)

  const groupsWithPos = updatedGroups.map((g) => {
    for (const t of trades) {
      const groupOrders = newOrders.filter((o) => o.groupId === g.id)
      for (const o of groupOrders) {
        const isAggressor =
          (t.aggressor === 'buy' && o.side === 'sell') ||
          (t.aggressor === 'sell' && o.side === 'buy')
        if (!isAggressor) continue
        const delta = o.side === 'buy' ? t.quantity : -t.quantity
        const newPos = g.currentPosition + delta
        let avg = g.averageCost
        if (newPos === 0) avg = 0
        else if (g.currentPosition === 0) avg = t.price
        else if (Math.sign(newPos) === Math.sign(g.currentPosition))
          avg =
            (avg * Math.abs(g.currentPosition) + t.price * t.quantity) /
            (Math.abs(g.currentPosition) + t.quantity)
        return {
          ...g,
          currentPosition: newPos,
          averageCost: avg,
        }
      }
    }
    return g
  })

  return {
    ...state,
    tick,
    currentPrice: lastPrice,
    groups: groupsWithPos,
    orders: finalOrders,
    bookOrders,
    trades: allTrades,
    tradeHistory,
    tickTrades: trades,
    candles,
    orderIdCounter: nextOrderId,
    tradeIdCounter: nextTradeId,
  }
}
