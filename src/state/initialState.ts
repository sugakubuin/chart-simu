import type { ParticipantGroup, SimulationState } from '../types'

const DEFAULT_GROUP: Omit<
  ParticipantGroup,
  'id' | 'name' | 'color' | 'currentPosition' | 'averageCost'
> = {
  count: 50,
  orderSize: 100,
  orderFrequency: 0.1,
  limitRatio: 70,
  spreadStd: 3,
  momentum: 0,
  panicSellThreshold: 5,
  panicSellIntensity: 3,
  panicBuyThreshold: 5,
  panicBuyIntensity: 2,
  fairValue: 1000,
  fairValueSensitivity: 0.3,
  noiseRatio: 20,
  stopLoss: 10,
  takeProfit: 20,
  maxPosition: 10000,
}

export function createGroup(
  index: number,
  fairValue: number
): ParticipantGroup {
  const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7']
  return {
    id: `g-${Date.now()}-${index}`,
    name: `グループ ${index + 1}`,
    color: colors[index % colors.length]!,
    ...DEFAULT_GROUP,
    fairValue,
    currentPosition: 0,
    averageCost: 0,
  }
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2_147_483_646) + 1
}

export function createInitialState(): SimulationState {
  const initialPrice = 1000
  const seed = randomSeed()
  return {
    status: 'idle',
    tick: 0,
    currentPrice: initialPrice,
    openPrice: initialPrice,
    groups: [createGroup(0, initialPrice)],
    orders: [],
    bookOrders: [],
    trades: [],
    tradeHistory: [],
    candles: [],
    tickTrades: [],
    chartSettings: {
      timeframe: 30,
      displayCount: 1000,
      bullishColor: 'green',
      ma5: true,
      ma25: true,
      ma75: true,
      maType: 'SMA',
      showBB: true,
      showRSI: true,
    },
    simSettings: {
      initialPrice,
      tickSize: 1,
      seed,
      tickIntervalMs: 500,
      speedMultiplier: 1,
      mode: 'auto',
    },
    orderIdCounter: 1,
    tradeIdCounter: 1,
  }
}
