/** 現値から上下に表示する価格幅（円） */
export const ORDER_BOOK_RANGE_YEN = 12

/** 現値の上下に表示する気配の段数（片側）— ティック1円時は±12円 */
export const ORDER_BOOK_LEVELS_EACH_SIDE = ORDER_BOOK_RANGE_YEN

export const ORDER_BOOK_ROW_PX = 22

export function orderBookLevelsForTick(tickSize: number): number {
  const tick = Math.max(1, Math.round(tickSize))
  return Math.max(1, Math.round(ORDER_BOOK_RANGE_YEN / tick))
}
