import { useCallback, useMemo, useRef, useState } from 'react'
import { useChartPanelHeights } from '../hooks/useChartPanelHeights'
import {
  Bar,
  ComposedChart,
  Customized,
  Line,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts'
import {
  CANDLE_DOWN_COLOR,
  CANDLE_SLOT_WIDTH,
  CANDLE_UP_COLOR,
  CHART_GRID_SLOTS,
  CHART_PRICE_MARGIN,
  CHART_RSI_MARGIN,
  CHART_SUB_MARGIN,
  CHART_Y_AXIS_WIDTH,
  chartLayoutWidth,
} from '../constants/chart'
import { alignChartRowsToGrid } from '../utils/padChartRows'
import { useChartData } from '../hooks/useChartData'
import { useChartScroll } from '../hooks/useChartScroll'
import { useSim } from '../state/context'
import { calcPriceYDomain } from '../utils/chartDomain'
import { BbLinesOverlay } from './BbLinesOverlay'
import { ChartGridOverlay } from './ChartGridOverlay'
import {
  ChartPlotLayoutSync,
  type ChartPlotLayout,
} from './ChartPlotLayoutSync'
import { horizontalGridValues } from './chartOverlayUtils'
import { CandleOverlay } from './CandleOverlay'
import { MaLinesOverlay } from './MaLinesOverlay'
import { PositionedAxisLabels } from './PositionedAxisLabels'
import { PriceChartTooltip } from './PriceChartTooltip'
import { RsiChartTooltip } from './RsiChartTooltip'
import { RsiLinesOverlay } from './RsiLinesOverlay'
import { VolumeChartTooltip } from './VolumeChartTooltip'

const axisTick = { fontSize: 10, fill: '#94a3b8' }

const tooltipCursor = {
  stroke: '#64748b',
  strokeWidth: 1,
  strokeDasharray: '4 4',
} as const

const xCategoryProps = {
  padding: { left: 0, right: 0 },
  barCategoryGap: 0,
  categoryGap: 0,
} as const

const PRICE_GRID_SECTIONS = 5

export function PriceChart() {
  const { chartRows } = useChartData()
  const { state } = useSim()
  const cs = state.chartSettings
  const chartBodyRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [pricePlotLayout, setPricePlotLayout] = useState<ChartPlotLayout | null>(
    null
  )
  const [rsiPlotLayout, setRsiPlotLayout] = useState<ChartPlotLayout | null>(null)
  const onPricePlotLayout = useCallback((layout: ChartPlotLayout) => {
    setPricePlotLayout((prev) =>
      prev?.top === layout.top && prev?.height === layout.height ? prev : layout
    )
  }, [])
  const onRsiPlotLayout = useCallback((layout: ChartPlotLayout) => {
    setRsiPlotLayout((prev) =>
      prev?.top === layout.top && prev?.height === layout.height ? prev : layout
    )
  }, [])
  const hasChartData = chartRows.length > 0
  const {
    price: priceChartHeight,
    volume: volumeHeight,
    rsi: rsiHeight,
    rsiLabel: rsiLabelHeight,
    plotInner: plotInnerHeight,
  } = useChartPanelHeights(chartBodyRef, cs.showRSI, hasChartData)
  const gridSlots = CHART_GRID_SLOTS

  const { chartWidth } = useMemo(
    () => chartLayoutWidth(gridSlots),
    [gridSlots]
  )

  const chartDisplayRows = useMemo(
    () =>
      alignChartRowsToGrid(chartRows, gridSlots, (i) => ({
        index: i,
        label: '',
        timestamp: 0,
        open: NaN,
        high: NaN,
        low: NaN,
        close: NaN,
        volume: 0,
        isUp: true,
        ma5: null,
        ma25: null,
        ma75: null,
        bbUpper1: null,
        bbLower1: null,
        bbUpper2: null,
        bbLower2: null,
        bbMid: null,
        rsi: null,
      })),
    [chartRows, gridSlots]
  )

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

  const chartMargin = CHART_PRICE_MARGIN
  const subMargin = CHART_SUB_MARGIN

  const maxVolume = useMemo(
    () => Math.max(...chartRows.map((r) => r.volume), 1),
    [chartRows]
  )

  const volumeTicks = useMemo(
    () => [maxVolume, Math.round(maxVolume / 2), 0],
    [maxVolume]
  )

  const priceAxisTicks = useMemo(
    () => horizontalGridValues(yDomain, PRICE_GRID_SECTIONS),
    [yDomain]
  )

  const pricePlotTop = pricePlotLayout?.top ?? chartMargin.top
  const pricePlotHeight =
    pricePlotLayout?.height ?? plotInnerHeight

  const volumeAxisInnerHeight =
    volumeHeight - CHART_SUB_MARGIN.top - CHART_SUB_MARGIN.bottom
  const rsiPlotTop = rsiPlotLayout?.top ?? CHART_RSI_MARGIN.top
  const rsiPlotHeight =
    rsiPlotLayout?.height ??
    rsiHeight - CHART_RSI_MARGIN.top - CHART_RSI_MARGIN.bottom

  const { onScroll, onWheel, scrollToEnd } = useChartScroll(
    scrollRef,
    chartRows.length
  )

  if (!hasChartData) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400 text-sm">
        シミュレーションを開始するとチャートが表示されます
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col gap-1">
      <div
        ref={chartBodyRef}
        className="flex min-h-0 min-w-0 flex-1 overflow-hidden"
      >
        <div
          className="flex h-full shrink-0 flex-col"
          style={{ width: CHART_Y_AXIS_WIDTH }}
        >
          <div
            className="relative shrink-0"
            style={{ height: priceChartHeight, width: CHART_Y_AXIS_WIDTH }}
          >
            <PositionedAxisLabels
              domain={yDomain}
              ticks={priceAxisTicks}
              height={pricePlotHeight}
              width={CHART_Y_AXIS_WIDTH}
              align="right"
              style={{ top: pricePlotTop, position: 'absolute', left: 0 }}
            />
          </div>
          <div
            className="flex shrink-0 items-stretch"
            style={{
              height: volumeHeight,
              paddingTop: subMargin.top,
              paddingBottom: subMargin.bottom,
            }}
          >
            <PositionedAxisLabels
              domain={[0, maxVolume]}
              ticks={volumeTicks}
              height={volumeAxisInnerHeight}
              width={CHART_Y_AXIS_WIDTH}
              align="right"
              className="text-[9px] text-slate-500"
            />
          </div>
          {cs.showRSI && (
            <>
              <div
                className="flex shrink-0 items-center"
                style={{ height: rsiLabelHeight }}
              >
                <span className="whitespace-nowrap px-1 text-[10px] leading-none text-slate-500">
                  RSI (14)
                </span>
              </div>
              <div
                className="relative shrink-0"
                style={{ height: rsiHeight, width: CHART_Y_AXIS_WIDTH }}
              >
                <PositionedAxisLabels
                  domain={[0, 100]}
                  ticks={[100, 70, 50, 30, 0]}
                  height={rsiPlotHeight}
                  width={CHART_Y_AXIS_WIDTH}
                  align="right"
                  format={(v) => String(Math.round(v))}
                  className="text-[9px] text-slate-500"
                  style={{ top: rsiPlotTop, position: 'absolute', left: 0 }}
                />
              </div>
            </>
          )}
        </div>
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onWheel={onWheel}
          className="chart-scroll-hide flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-x-auto overflow-y-hidden overscroll-x-contain"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div
            className="flex h-full flex-col"
            style={{ width: chartWidth, minWidth: chartWidth }}
          >
            <div className="shrink-0" style={{ height: priceChartHeight }}>
            <ComposedChart
              width={chartWidth}
              height={priceChartHeight}
              data={chartDisplayRows}
              margin={chartMargin}
            >
              <XAxis
                dataKey="index"
                type="category"
                allowDuplicatedCategory={false}
                {...xCategoryProps}
                interval="preserveStartEnd"
                tick={axisTick}
                tickFormatter={(i) => chartDisplayRows[Number(i)]?.label ?? ''}
              />
              <YAxis hide domain={yDomain} />
              <Customized
                component={(props: {
                  offset?: {
                    left?: number
                    top?: number
                    width?: number
                    height?: number
                  }
                }) => (
                  <>
                    <ChartPlotLayoutSync
                      offset={props.offset}
                      onLayout={onPricePlotLayout}
                    />
                    <ChartGridOverlay
                      offset={props.offset}
                      gridSlots={gridSlots}
                      horizontalSections={PRICE_GRID_SECTIONS}
                      yDomain={yDomain}
                    />
                    <BbLinesOverlay
                      offset={props.offset}
                      gridSlots={gridSlots}
                      data={chartDisplayRows}
                      yDomain={yDomain}
                      show={cs.showBB}
                    />
                    <MaLinesOverlay
                      offset={props.offset}
                      gridSlots={gridSlots}
                      data={chartDisplayRows}
                      yDomain={yDomain}
                      showMa5={cs.ma5}
                      showMa25={cs.ma25}
                      showMa75={cs.ma75}
                    />
                    <CandleOverlay
                      offset={props.offset}
                      gridSlots={gridSlots}
                      data={chartDisplayRows}
                      yDomain={yDomain}
                    />
                  </>
                )}
              />
              <Line
                type="monotone"
                dataKey="close"
                stroke="transparent"
                strokeWidth={CANDLE_SLOT_WIDTH}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: '#94a3b8',
                  stroke: '#e2e8f0',
                  strokeWidth: 1,
                }}
                isAnimationActive={false}
              />
              <Tooltip content={<PriceChartTooltip />} cursor={tooltipCursor} />
            </ComposedChart>
            </div>

            <ComposedChart
              width={chartWidth}
              height={volumeHeight}
              data={chartDisplayRows}
              margin={subMargin}
            >
              <XAxis
                dataKey="index"
                type="category"
                hide
                {...xCategoryProps}
              />
              <YAxis yAxisId="vol" hide domain={[0, maxVolume]} />
              <Customized
                component={(props: {
                  offset?: {
                    left?: number
                    top?: number
                    width?: number
                    height?: number
                  }
                }) => (
                  <ChartGridOverlay
                    offset={props.offset}
                    gridSlots={gridSlots}
                    horizontalSections={4}
                    yDomain={[0, maxVolume]}
                  />
                )}
              />
              <Tooltip content={<VolumeChartTooltip />} cursor={tooltipCursor} />
              <Bar
                yAxisId="vol"
                dataKey="volume"
                name="出来高"
                isAnimationActive={false}
                barSize={CANDLE_SLOT_WIDTH * 0.65}
              >
                {chartDisplayRows.map((row, i) => (
                  <Cell
                    key={i}
                    fill={row.isUp ? CANDLE_UP_COLOR : CANDLE_DOWN_COLOR}
                    fillOpacity={0.75}
                  />
                ))}
              </Bar>
            </ComposedChart>

            {cs.showRSI && (
              <>
                <div
                  className="shrink-0"
                  style={{ height: rsiLabelHeight, width: chartWidth }}
                  aria-hidden
                />
                <ComposedChart
                  width={chartWidth}
                  height={rsiHeight}
                  data={chartDisplayRows}
                  margin={CHART_RSI_MARGIN}
                >
                  <XAxis
                    dataKey="index"
                    type="category"
                    hide
                    {...xCategoryProps}
                  />
                  <YAxis yAxisId="rsi" domain={[0, 100]} hide />
                  <Line
                    yAxisId="rsi"
                    type="monotone"
                    dataKey="rsi"
                    stroke="transparent"
                    strokeWidth={CANDLE_SLOT_WIDTH}
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: '#94a3b8',
                      stroke: '#e2e8f0',
                      strokeWidth: 1,
                    }}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Customized
                    component={(props: {
                      offset?: {
                        left?: number
                        top?: number
                        width?: number
                        height?: number
                      }
                    }) => (
                      <>
                        <ChartPlotLayoutSync
                          offset={props.offset}
                          onLayout={onRsiPlotLayout}
                        />
                        <ChartGridOverlay
                          offset={props.offset}
                          gridSlots={gridSlots}
                          yDomain={[0, 100]}
                          horizontalLevels={[0, 30, 50, 70, 100]}
                        />
                        <RsiLinesOverlay
                          offset={props.offset}
                          gridSlots={gridSlots}
                          data={chartDisplayRows}
                        />
                      </>
                    )}
                  />
                  <Tooltip content={<RsiChartTooltip />} cursor={tooltipCursor} />
                </ComposedChart>
              </>
            )}
          </div>
        </div>
        <div
          className="flex h-full shrink-0 flex-col"
          style={{ width: CHART_Y_AXIS_WIDTH }}
        >
          <div
            className="relative shrink-0"
            style={{ height: priceChartHeight, width: CHART_Y_AXIS_WIDTH }}
          >
            <PositionedAxisLabels
              domain={yDomain}
              ticks={priceAxisTicks}
              height={pricePlotHeight}
              width={CHART_Y_AXIS_WIDTH}
              align="left"
              style={{ top: pricePlotTop, position: 'absolute', left: 0 }}
            />
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
        <span>マウスホイールで過去の足を表示</span>
        {chartWidth > 400 && (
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
