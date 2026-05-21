/** グリッドスロット数に合わせて行を配置（左詰め・超過分は右端＝最新側に表示） */
export function alignChartRowsToGrid<R extends { index: number }>(
  rows: R[],
  slotCount: number,
  createEmpty: (index: number) => R
): R[] {
  const n = Math.max(1, slotCount)
  if (rows.length >= n) {
    return rows.slice(-n).map((row, i) => ({ ...row, index: i }))
  }
  return Array.from({ length: n }, (_, i) => {
    const row = rows[i]
    return row ? { ...row, index: i } : createEmpty(i)
  })
}
