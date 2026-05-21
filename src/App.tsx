import { ChartSettingsPanel } from './components/ChartSettingsPanel'
import { GroupPanel } from './components/GroupPanel'
import { Header } from './components/Header'
import { OrderBook } from './components/OrderBook'
import { PriceChart } from './components/PriceChart'
import { SimSettingsPanel } from './components/SimSettingsPanel'
import { TimeAndSales } from './components/TimeAndSales'
import { SimProvider } from './state/context'

function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col gap-2 p-3 overflow-auto">
        <SimSettingsPanel />
        <div className="flex flex-col xl:flex-row gap-3 min-h-0 h-[400px]">
          <div className="flex-1 min-w-0 h-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/40 p-2">
            <PriceChart />
          </div>
          <div className="w-full xl:w-56 shrink-0 h-full min-h-0">
            <OrderBook />
          </div>
          <div className="w-full xl:w-48 shrink-0 h-full min-h-0">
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
