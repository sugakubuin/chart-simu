import { useMemo, useRef } from 'react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Customized,
  Line,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts'
import {
  CANDLE_DOWN_COLOR,
  CANDLE_SLOT_WIDTH,
  CANDLE_UP_COLOR,
  CHART_Y_AXIS_WIDTH,
} from '../constants/chart'
import { useChartData } from '../hooks/useChartData'
import { useChartScroll } from '../hooks/useChartScroll'
import { useSim } from '../state/context'
import { calcPriceYDomain } from '../utils/chartDomain'
import { CandleOverlay } from './CandleOverlay'
import { MaLinesOverlay } from './MaLinesOverlay'
import { PriceAxisLabels } from './PriceAxisLabels'

const PRICE_HEIGHT = 280
const VOLUME_HEIGHT = 80
const RSI_HEIGHT = 70

const axisTick = { fontSize: 10, fill: '#94a3b8' }
const axisTickSmall = { fontSize: 9, fill: '#94a3b8' }

function chartPlotWidth(candleCount: number): number {
  return Math.max(candleCount, 1) * CANDLE_SLOT_WIDTH
}

export function PriceChart() {
  const { chartRows } = useChartData()
  const { state } = useSim()
  const cs = state.chartSettings
  const scrollRef = useRef<HTMLDivElement>(null)
  const { onScroll, onWheel, scrollToEnd } = useChartScroll(
    scrollRef,
    chartRows.length
  )

  const plotWidth = useMemo(
    () => chartPlotWidth(chartRows.length),
    [chartRows.length]
  )

  const scrollWidth = plotWidth + 16

  const yDomain = useMemo(
    () =>
      calcPriceYDomain(
        chartRows,
        cs,
        state.simSettings.tickSize,
        state.currentPrice
      ),
    [chartRows, cs, state.simSettings.tickSize, state.currentPrice]
  )

  const priceChartHeight = cs.showRSI ? 220 : PRICE_HEIGHT
  const chartMargin = { top: 12, right: 8, left: 8, bottom: 8 }
  const plotInnerHeight = priceChartHeight - chartMargin.top - chartMargin.bottom
  const subMargin = {
    top: 4,
    right: 8,
    left: CHART_Y_AXIS_WIDTH,
    bottom: 4,
  }

  if (chartRows.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400 text-sm">
        シミュレーションを開始するとチャートが表示されます
      </div>
    )
  }

  const xPadding = { left: 0, right: 0 }

  return (
    <div className="space-y-1 w-full min-w-0">
      <div
        className="flex w-full min-w-0 items-stretch"
        style={{ height: priceChartHeight }}
      >
        <div
          className="shrink-0"
          style={{
            marginTop: chartMargin.top,
            marginBottom: chartMargin.bottom,
          }}
        >
          <PriceAxisLabels
            domain={yDomain}
            height={plotInnerHeight}
            width={CHART_Y_AXIS_WIDTH}
            side="left"
          />
        </div>
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onWheel={onWheel}
          className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="inline-block align-top" style={{ width: scrollWidth }}>
            <ComposedChart
              width={scrollWidth}
              height={priceChartHeight}
              data={chartRows}
              margin={chartMargin}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="index"
                type="category"
                allowDuplicatedCategory={false}
                padding={xPadding}
                interval="preserveStartEnd"
                tick={axisTick}
                tickFormatter={(i) => chartRows[Number(i)]?.label?.slice(-8) ?? ''}
              />
              <YAxis hide domain={yDomain} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #475569' }}
                labelFormatter={(_, p) =>
                  (p as { payload?: { label?: string } }[])?.[0]?.payload?.label ?? ''
                }
                formatter={(value: number, name: string) => [
                  typeof value === 'number' ? value.toLocaleString() : value,
                  name,
                ]}
              />
              {cs.showBB && (
                <>
                  <Line type="monotone" dataKey="bbUpper2" stroke="#94a3b8" dot={false} strokeWidth={1} strokeDasharray="4 2" name="BB+2σ" isAnimationActive={false} connectNulls />
                  <Line type="monotone" dataKey="bbUpper1" stroke="#64748b" dot={false} strokeWidth={1} name="BB+1σ" isAnimationActive={false} connectNulls />
                  <Line type="monotone" dataKey="bbMid" stroke="#475569" dot={false} strokeWidth={1} name="BB中央" isAnimationActive={false} connectNulls />
                  <Line type="monotone" dataKey="bbLower1" stroke="#64748b" dot={false} strokeWidth={1} name="BB-1σ" isAnimationActive={false} connectNulls />
                  <Line type="monotone" dataKey="bbLower2" stroke="#94a3b8" dot={false} strokeWidth={1} strokeDasharray="4 2" name="BB-2σ" isAnimationActive={false} connectNulls />
                </>
              )}
              <Customized
                component={(props: {
                  xAxisMap?: Record<
                    string,
                    { scale: (v: number) => number; bandwidth?: () => number }
                  >
                  offset?: { left?: number; top?: number; width?: number; height?: number }
                }) => (
                  <>
                    <MaLinesOverlay
                      xAxisMap={props.xAxisMap}
                      offset={props.offset}
                      data={chartRows}
                      yDomain={yDomain}
                      showMa5={cs.ma5}
                      showMa25={cs.ma25}
                      showMa75={cs.ma75}
                      ma5Color={cs.ma5Color}
                      ma25Color={cs.ma25Color}
                      ma75Color={cs.ma75Color}
                    />
                    <CandleOverlay
                      xAxisMap={props.xAxisMap}
                      offset={props.offset}
                      data={chartRows}
                      yDomain={yDomain}
                    />
                  </>
                )}
              />
            </ComposedChart>

            <ComposedChart
              width={scrollWidth}
              height={VOLUME_HEIGHT}
              data={chartRows}
              margin={subMargin}
            >
              <XAxis dataKey="index" type="category" padding={xPadding} hide />
              <YAxis
                yAxisId="vol"
                orientation="left"
                width={CHART_Y_AXIS_WIDTH}
                tick={axisTickSmall}
                tickFormatter={(v: number) => v.toLocaleString()}
                axisLine={{ stroke: '#475569' }}
              />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569' }} />
              <Bar
                yAxisId="vol"
                dataKey="volume"
                name="出来高"
                isAnimationActive={false}
                barSize={CANDLE_SLOT_WIDTH * 0.65}
              >
                {chartRows.map((row, i) => (
                  <Cell
                    key={i}
                    fill={row.isUp ? CANDLE_UP_COLOR : CANDLE_DOWN_COLOR}
                    fillOpacity={0.75}
                  />
                ))}
              </Bar>
            </ComposedChart>

            {cs.showRSI && (
              <ComposedChart
                width={scrollWidth}
                height={RSI_HEIGHT}
                data={chartRows}
                margin={subMargin}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="index" type="category" padding={xPadding} hide />
                <YAxis
                  yAxisId="rsi"
                  domain={[0, 100]}
                  orientation="left"
                  width={CHART_Y_AXIS_WIDTH}
                  tick={axisTickSmall}
                  axisLine={{ stroke: '#475569' }}
                />
                <ReferenceLine yAxisId="rsi" y={70} stroke={CANDLE_DOWN_COLOR} strokeDasharray="3 3" />
                <ReferenceLine yAxisId="rsi" y={30} stroke={CANDLE_UP_COLOR} strokeDasharray="3 3" />
                <Line
                  yAxisId="rsi"
                  type="monotone"
                  dataKey="rsi"
                  stroke="#a78bfa"
                  dot={false}
                  strokeWidth={1.5}
                  name="RSI(14)"
                  connectNulls
                  isAnimationActive={false}
                />
              </ComposedChart>
            )}
          </div>
        </div>
        <div
          className="shrink-0"
          style={{
            marginTop: chartMargin.top,
            marginBottom: chartMargin.bottom,
          }}
        >
          <PriceAxisLabels
            domain={yDomain}
            height={plotInnerHeight}
            width={CHART_Y_AXIS_WIDTH}
            side="right"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
        <span>
          マウスホイール・スクロールバーで過去の足を表示
        </span>
        {scrollWidth > 400 && (
          <button
            type="button"
            className="rounded bg-slate-700 px-2 py-0.5 text-slate-300 hover:bg-slate-600"
            onClick={scrollToEnd}
          >
            最新へ移動
          </button>
        )}
      </div>
    </div>
  )
}
