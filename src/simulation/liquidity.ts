import type { Order } from '../types'
import { SeededRandom } from './random'

const BOOK_LEVELS = 5

/** 現値付近に常時指値を補充し、約定・価格更新が止まらないようにする */
export function ensureNearTouchLiquidity(
  orders: Order[],
  currentPrice: number,
  tickSize: number,
  tick: number,
  defaultGroupId: string,
  orderIdStart: number,
  rng: SeededRandom
): { orders: Order[]; nextOrderId: number } {
  let orderId = orderIdStart
  const extra: Order[] = []

  for (let level = 1; level <= BOOK_LEVELS; level++) {
    const bidPrice = currentPrice - level * tickSize
    const askPrice = currentPrice + level * tickSize
    if (bidPrice < tickSize) continue

    const hasBid = orders.some(
      (o) =>
        o.side === 'buy' &&
        o.type === 'limit' &&
        o.price === bidPrice &&
        o.ttl > 0
    )
    const hasAsk = orders.some(
      (o) =>
        o.side === 'sell' &&
        o.type === 'limit' &&
        o.price === askPrice &&
        o.ttl > 0
    )

    const baseQty = 15 + Math.floor(rng.next() * 25)

    if (!hasBid) {
      extra.push({
        id: `o-${orderId++}`,
        groupId: defaultGroupId,
        side: 'buy',
        type: 'limit',
        price: bidPrice,
        quantity: baseQty,
        timestamp: tick,
        ttl: 12,
      })
    }
    if (!hasAsk) {
      extra.push({
        id: `o-${orderId++}`,
        groupId: defaultGroupId,
        side: 'sell',
        type: 'limit',
        price: askPrice,
        quantity: baseQty,
        timestamp: tick,
        ttl: 12,
      })
    }
  }

  return { orders: [...orders, ...extra], nextOrderId: orderId }
}
