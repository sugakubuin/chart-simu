import merge from 'lodash/merge'
import type { ChartSettings, ParticipantGroup, SimSettings, SimulationState } from '../types'
import { buildCandlesFromTrades } from '../simulation/candles'
import { runSimulationTick, setSeed } from '../simulation/engine'
import { PRESETS, PRESET_LABELS } from '../simulation/presets'
import { createGroup, createInitialState } from './initialState'

export type SimAction =
  | { type: 'TICK' }
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SET_CHART_SETTINGS'; payload: Partial<ChartSettings> }
  | { type: 'SET_SIM_SETTINGS'; payload: Partial<SimSettings> }
  | { type: 'ADD_GROUP' }
  | { type: 'REMOVE_GROUP'; payload: string }
  | { type: 'UPDATE_GROUP'; payload: { id: string; patch: Partial<ParticipantGroup> } }
  | { type: 'APPLY_PRESET'; payload: { groupId: string; presetKey: string } }

export function simReducer(state: SimulationState, action: SimAction): SimulationState {
  switch (action.type) {
    case 'TICK':
      return runSimulationTick(state)
    case 'START':
      return { ...state, status: 'running' }
    case 'PAUSE':
      return { ...state, status: 'paused' }
    case 'RESET': {
      const fresh = createInitialState()
      fresh.simSettings = { ...state.simSettings }
      fresh.chartSettings = { ...state.chartSettings }
      fresh.groups = state.groups.map((g) => ({
        ...g,
        currentPosition: 0,
        averageCost: 0,
        fairValue: state.simSettings.initialPrice,
      }))
      setSeed(state.simSettings.seed)
      return {
        ...fresh,
        groups: fresh.groups,
        simSettings: state.simSettings,
        chartSettings: state.chartSettings,
      }
    }
    case 'SET_CHART_SETTINGS': {
      const chartSettings = merge({}, state.chartSettings, action.payload)
      const timeframeChanged =
        action.payload.timeframe !== undefined &&
        action.payload.timeframe !== state.chartSettings.timeframe

      let candles = state.candles
      if (timeframeChanged) {
        candles =
          state.tradeHistory.length > 0
            ? buildCandlesFromTrades(
                state.tradeHistory,
                chartSettings.timeframe,
                state.openPrice,
                chartSettings.displayCount
              )
            : []
      }

      return { ...state, chartSettings, candles }
    }
    case 'SET_SIM_SETTINGS': {
      const next = { ...state.simSettings, ...action.payload }
      if (action.payload.seed !== undefined) setSeed(action.payload.seed)
      return {
        ...state,
        simSettings: next,
        currentPrice:
          action.payload.initialPrice !== undefined && state.tick === 0
            ? action.payload.initialPrice
            : state.currentPrice,
        openPrice:
          action.payload.initialPrice !== undefined && state.tick === 0
            ? action.payload.initialPrice
            : state.openPrice,
      }
    }
    case 'ADD_GROUP': {
      if (state.groups.length >= 5) return state
      return {
        ...state,
        groups: [
          ...state.groups,
          createGroup(state.groups.length, state.simSettings.initialPrice),
        ],
      }
    }
    case 'REMOVE_GROUP': {
      if (state.groups.length <= 1) return state
      return {
        ...state,
        groups: state.groups.filter((g) => g.id !== action.payload),
      }
    }
    case 'UPDATE_GROUP':
      return {
        ...state,
        groups: state.groups.map((g) =>
          g.id === action.payload.id ? { ...g, ...action.payload.patch } : g
        ),
      }
    case 'APPLY_PRESET': {
      const preset = PRESETS[action.payload.presetKey]
      if (!preset) return state
      return {
        ...state,
        groups: state.groups.map((g) =>
          g.id === action.payload.groupId
            ? {
                ...g,
                ...preset,
                name: PRESET_LABELS[action.payload.presetKey] ?? g.name,
                fairValue: state.simSettings.initialPrice,
                currentPosition: g.currentPosition,
                averageCost: g.averageCost,
              }
            : g
        ),
      }
    }
    default:
      return state
  }
}
