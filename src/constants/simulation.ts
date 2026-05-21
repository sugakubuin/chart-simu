/** 時間足再構成用に保持する約定履歴の上限（ティック換算で長時間分） */
export const MAX_TRADE_HISTORY = 500_000

/** 歩み値パネルに表示する最大行数（DOM負荷軽減、履歴は state に全件保持） */
export const TAS_DISPLAY_LIMIT = 500
