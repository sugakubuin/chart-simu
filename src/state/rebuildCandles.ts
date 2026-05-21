import { buildCandlesFromTrades } from '../simulation/candles'
import type { ChartSettings, SimulationState } from '../types'

export function rebuildCandlesFromTradeHistory(
  state: SimulationState,
  chartSettings: ChartSettings
) {
  if (state.tradeHistory.length === 0) return state.candles
  return buildCandlesFromTrades(
    state.tradeHistory,
    chartSettings.timeframe,
    state.simSettings.initialPrice,
    chartSettings.displayCount
  )
}
