import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react'
import type { SimulationState } from '../types'
import { setSeed } from '../simulation/engine'
import { createInitialState } from './initialState'
import { simReducer, type SimAction } from './reducer'

interface SimContextValue {
  state: SimulationState
  dispatch: React.Dispatch<SimAction>
}

const SimContext = createContext<SimContextValue | null>(null)

export function SimProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(simReducer, undefined, () => {
    const s = createInitialState()
    setSeed(s.simSettings.seed)
    return s
  })

  useEffect(() => {
    if (state.status !== 'running' || state.simSettings.mode !== 'auto') return

    const interval =
      state.simSettings.tickIntervalMs / state.simSettings.speedMultiplier

    const id = window.setInterval(() => {
      dispatch({ type: 'TICK' })
    }, interval)

    return () => clearInterval(id)
  }, [
    state.status,
    state.simSettings.mode,
    state.simSettings.tickIntervalMs,
    state.simSettings.speedMultiplier,
  ])

  return (
    <SimContext.Provider value={{ state, dispatch }}>
      {children}
    </SimContext.Provider>
  )
}

export function useSim() {
  const ctx = useContext(SimContext)
  if (!ctx) throw new Error('useSim must be used within SimProvider')
  return ctx
}

export function useSimDispatch() {
  return useSim().dispatch
}
