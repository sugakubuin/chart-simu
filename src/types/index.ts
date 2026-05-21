export type OrderSide = 'buy' | 'sell'
export type OrderType = 'limit' | 'market'

export interface Order {
  id: string
  groupId: string
  side: OrderSide
  type: OrderType
  price?: number
  quantity: number
  timestamp: number
  ttl: number
}

export interface Trade {
  id: string
  price: number
  quantity: number
  timestamp: number
  aggressor: OrderSide
  /** 約定を発生させた側（テイカー）のグループ */
  aggressorGroupId: string
  /** 受け側（メイカー）のグループ */
  passiveGroupId: string
}

export interface Candle {
  open: number
  high: number
  low: number
  close: number
  volume: number
  timestamp: number
}

export interface ParticipantGroup {
  id: string
  name: string
  color: string
  count: number
  orderSize: number
  orderFrequency: number
  limitRatio: number
  spreadStd: number
  momentum: number
  panicSellThreshold: number
  panicSellIntensity: number
  panicBuyThreshold: number
  panicBuyIntensity: number
  fairValue: number
  fairValueSensitivity: number
  noiseRatio: number
  stopLoss: number
  takeProfit: number
  maxPosition: number
  currentPosition: number
  averageCost: number
}

export interface OrderBookLevel {
  price: number
  bidQty: number
  askQty: number
}

export type TimeframeSec = 1 | 5 | 10 | 30 | 60
export type MaType = 'SMA' | 'EMA'
export type SimMode = 'auto' | 'manual'
export type SpeedMultiplier = 0.5 | 1 | 2 | 5 | 10

export interface ChartSettings {
  timeframe: TimeframeSec
  /** チャートに保持するローソク足の最大本数（これより古い足は破棄） */
  displayCount: 100 | 200 | 500 | 1000 | 2000
  bullishColor: 'red' | 'green'
  ma5: boolean
  ma25: boolean
  ma75: boolean
  ma5Color: string
  ma25Color: string
  ma75Color: string
  maType: MaType
  showBB: boolean
  showRSI: boolean
}

export interface SimSettings {
  initialPrice: number
  tickSize: number
  seed: number
  tickIntervalMs: number
  speedMultiplier: SpeedMultiplier
  mode: SimMode
}

export type SimStatus = 'idle' | 'running' | 'paused'

export interface SimulationState {
  status: SimStatus
  tick: number
  currentPrice: number
  openPrice: number
  groups: ParticipantGroup[]
  orders: Order[]
  /** 約定前の指値（板表示用） */
  bookOrders: Order[]
  trades: Trade[]
  /** 足の再構成用に保持する全約定履歴 */
  tradeHistory: Trade[]
  candles: Candle[]
  tickTrades: Trade[]
  chartSettings: ChartSettings
  simSettings: SimSettings
  orderIdCounter: number
  tradeIdCounter: number
}
