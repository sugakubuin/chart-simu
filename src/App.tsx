import { ChartSettingsPanel } from './components/ChartSettingsPanel'
import { GroupPanel } from './components/GroupPanel'
import { Header } from './components/Header'
import { OrderBook } from './components/OrderBook'
import { PriceChart } from './components/PriceChart'
import { TimeAndSales } from './components/TimeAndSales'
import {
  MAIN_DATA_ROW_HEIGHT_PX,
  ORDER_BOOK_PANEL_CLASS,
  TAS_PANEL_CLASS,
} from './constants/layout'
import { SimProvider } from './state/context'

function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 flex min-h-0 flex-col gap-2 overflow-auto p-3">
        <div
          className="flex flex-col xl:flex-row gap-3 min-h-0 shrink-0"
          style={{ height: MAIN_DATA_ROW_HEIGHT_PX }}
        >
          <div className="flex-1 min-w-0 h-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/40 p-2">
            <PriceChart />
          </div>
          <div
            className={`w-full shrink-0 h-full min-h-0 ${ORDER_BOOK_PANEL_CLASS}`}
          >
            <OrderBook />
          </div>
          <div className={`w-full shrink-0 h-full min-h-0 ${TAS_PANEL_CLASS}`}>
            <TimeAndSales />
          </div>
        </div>
        <ChartSettingsPanel />
        <GroupPanel />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <SimProvider>
      <AppLayout />
    </SimProvider>
  )
}
