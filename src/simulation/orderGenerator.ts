import type { Candle, Order, ParticipantGroup } from '../types'
import { SeededRandom } from './random'

function logNormalQty(rng: SeededRandom, mean: number): number {
  const sigma = 0.5
  const mu = Math.log(Math.max(mean, 1)) - (sigma * sigma) / 2
  const sample = Math.exp(mu + sigma * rng.nextGaussian())
  return Math.max(1, Math.round(sample))
}

function recentReturn(candles: Candle[], n: number): number {
  if (candles.length < 2) return 0
  const slice = candles.slice(-Math.min(n, candles.length))
  const first = slice[0]!.close
  const last = slice[slice.length - 1]!.close
  if (first === 0) return 0
  return ((last - first) / first) * 100
}

export function generateOrdersForTick(
  groups: ParticipantGroup[],
  candles: Candle[],
  currentPrice: number,
  tickSize: number,
  tick: number,
  rng: SeededRandom,
  orderIdStart: number
): { orders: Order[]; updatedGroups: ParticipantGroup[]; nextOrderId: number } {
  const orders: Order[] = []
  let orderId = orderIdStart
  const updatedGroups = groups.map((g) => ({ ...g }))

  const ret5 = recentReturn(candles, 5)

  for (const group of updatedGroups) {
    let freqMult = 1
    let sizeMult = 1
    let buyBias = 0

    if (ret5 <= -group.panicSellThreshold) {
      freqMult *= group.panicSellIntensity
      sizeMult *= group.panicSellIntensity
      buyBias -= 0.6
    }
    if (ret5 >= group.panicBuyThreshold) {
      freqMult *= group.panicBuyIntensity
      sizeMult *= group.panicBuyIntensity
      buyBias += 0.6
    }

    const momentumBias = group.momentum * (ret5 / 10)
    buyBias += momentumBias

    const fvDev = (currentPrice - group.fairValue) / Math.max(group.fairValue, 1)
    buyBias -= fvDev * group.fairValueSensitivity * 2

    if (group.currentPosition !== 0 && group.averageCost > 0) {
      const pnlPct =
        ((currentPrice - group.averageCost) / group.averageCost) *
        (group.currentPosition > 0 ? 1 : -1) *
        100
      if (pnlPct <= -group.stopLoss) {
        buyBias += group.currentPosition > 0 ? -1 : 1
        freqMult *= 2
        sizeMult *= 1.5
      }
      if (pnlPct >= group.takeProfit) {
        buyBias += group.currentPosition > 0 ? -0.8 : 0.8
        freqMult *= 1.5
      }
    }

    const agentProb = (group.orderFrequency * freqMult) / Math.max(group.count, 1)

    for (let a = 0; a < group.count; a++) {
      if (!rng.chance(agentProb)) continue

      const isNoise = rng.chance(group.noiseRatio / 100)
      let side: 'buy' | 'sell'
      if (isNoise) {
        side = rng.chance(0.5) ? 'buy' : 'sell'
      } else {
        side = rng.chance(0.5 + buyBias * 0.25) ? 'buy' : 'sell'
      }

      const increasesLong =
        side === 'buy' && group.currentPosition >= 0
      const increasesShort =
        side === 'sell' && group.currentPosition <= 0
      if (
        side === 'buy' &&
        group.currentPosition >= group.maxPosition &&
        increasesLong
      )
        continue
      if (
        side === 'sell' &&
        group.currentPosition <= -group.maxPosition &&
        increasesShort
      )
        continue

      const isLimit = rng.chance(group.limitRatio / 100)
      let price: number | undefined

      if (isLimit) {
        // 約半数は現値付近に置き、板が空になりにくくする
        if (rng.chance(0.55)) {
          const nearTicks = 1 + Math.floor(Math.abs(rng.nextGaussian()) * 4)
          price =
            side === 'buy'
              ? currentPrice - nearTicks * tickSize
              : currentPrice + nearTicks * tickSize
        } else {
          const offset = Math.round(
            rng.nextGaussian() * group.spreadStd * tickSize
          )
          price =
            side === 'buy'
              ? currentPrice - Math.abs(offset) - tickSize
              : currentPrice + Math.abs(offset) + tickSize
        }
        price = Math.max(tickSize, Math.round(price / tickSize) * tickSize)
      }

      let qty = logNormalQty(rng, group.orderSize * sizeMult)
      if (side === 'buy' && group.currentPosition + qty > group.maxPosition) {
        qty = Math.max(1, group.maxPosition - group.currentPosition)
      }
      if (side === 'sell' && group.currentPosition - qty < -group.maxPosition) {
        qty = Math.max(1, group.maxPosition + group.currentPosition)
      }

      orders.push({
        id: `o-${orderId++}`,
        groupId: group.id,
        side,
        type: isLimit ? 'limit' : 'market',
        price,
        quantity: qty,
        timestamp: tick,
        ttl: isLimit ? 40 : 5,
      })
    }
  }

  return { orders, updatedGroups, nextOrderId: orderId }
}
