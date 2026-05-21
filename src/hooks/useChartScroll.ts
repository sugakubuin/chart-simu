import { useEffect, useRef, type RefObject } from 'react'

export function useChartScroll(
  scrollRef: RefObject<HTMLDivElement | null>,
  candleCount: number
) {
  const stickToEndRef = useRef(true)
  const prevCandleCountRef = useRef(0)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const grew = candleCount > prevCandleCountRef.current
    prevCandleCountRef.current = candleCount

    if (!grew || !stickToEndRef.current) return

    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth - el.clientWidth
    })
  }, [candleCount, scrollRef])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    stickToEndRef.current = maxScroll <= 4 || el.scrollLeft >= maxScroll - 8
  }

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (!el) return
    const canScrollX = el.scrollWidth > el.clientWidth + 1
    if (!canScrollX) return

    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (delta === 0) return

    e.preventDefault()
    el.scrollLeft += delta
    onScroll()
  }

  const scrollToEnd = () => {
    const el = scrollRef.current
    if (!el) return
    stickToEndRef.current = true
    el.scrollLeft = el.scrollWidth - el.clientWidth
  }

  return { onScroll, onWheel, scrollToEnd, stickToEndRef }
}
