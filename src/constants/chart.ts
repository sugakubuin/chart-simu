/** ローソク足1本あたりの描画幅（px）— 本数に関わらず一定 */
export const CANDLE_SLOT_WIDTH = 14

/** 縦グリッドを常に描画するスロット数（チャート設定の表示本数と一致） */
export const CHART_GRID_SLOTS = 100

export const CHART_Y_AXIS_WIDTH = 36

/** 価格・出来高・RSI で共通のプロット左余白（外側Y軸ラベル列の右隣） */
export const CHART_PLOT_MARGIN_LEFT = 2

/** スクロール内の全チャートで共通（X スケール・グリッドを揃える） */
export const CHART_PANEL_MARGIN = {
  top: 12,
  right: 8,
  left: CHART_PLOT_MARGIN_LEFT,
  bottom: 18,
} as const

/** 縦グリッド・チャート幅のスロット数（表示本数。データが少なくても常にこの本数ぶん描画） */
export function chartLayoutWidth(gridSlots: number) {
  const n = Math.max(1, gridSlots)
  const plotWidth = n * CANDLE_SLOT_WIDTH
  return {
    plotWidth,
    chartWidth:
      plotWidth + CHART_PANEL_MARGIN.left + CHART_PANEL_MARGIN.right,
  }
}

export const CHART_PRICE_MARGIN = CHART_PANEL_MARGIN

export const CHART_SUB_MARGIN = {
  top: 4,
  right: CHART_PANEL_MARGIN.right,
  left: CHART_PANEL_MARGIN.left,
  bottom: CHART_PANEL_MARGIN.bottom,
} as const

/** 出来高と RSI の間のラベル行 */
export const CHART_RSI_LABEL_HEIGHT = 16

/** RSI パネル高さの下限（余白はここから下方向に伸ばす） */
export const CHART_RSI_PANEL_HEIGHT = 88

/** 価格パネル高さの基準となるチャート本体の想定高さ（px） */
export const CHART_LAYOUT_REF_STACK = 480

/** RSI 用（下余白を抑えて 0 線下の空白を減らす） */
export const CHART_RSI_MARGIN = {
  top: CHART_SUB_MARGIN.top,
  right: CHART_SUB_MARGIN.right,
  left: CHART_SUB_MARGIN.left,
  bottom: 4,
} as const

/** 陽線=緑、陰線=赤 */
export const CANDLE_UP_COLOR = '#22c55e'
export const CANDLE_DOWN_COLOR = '#ef4444'

export const MA_COLORS = {
  ma5: '#fbbf24',
  ma25: '#60a5fa',
  ma75: '#c084fc',
} as const
