import { useCallback, useEffect, useRef, type RefObject } from 'react'

export function useChartScroll(
  scrollRef: RefObject<HTMLDivElement | null>,
  candleCount: number
) {
  const stickToEndRef = useRef(false)
  const prevCandleCountRef = useRef(0)

  const scrollToStart = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    stickToEndRef.current = false
    requestAnimationFrame(() => {
      el.scrollLeft = 0
    })
  }, [scrollRef])

  const scrollToEnd = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    stickToEndRef.current = true
    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth - el.clientWidth
    })
  }, [scrollRef])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const prev = prevCandleCountRef.current
    prevCandleCountRef.current = candleCount

    if (prev === 0 && candleCount > 0) {
      scrollToStart()
      return
    }

    const grew = candleCount > prev
    if (!grew || !stickToEndRef.current) return

    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth - el.clientWidth
    })
  }, [candleCount, scrollRef, scrollToStart])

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

  return { onScroll, onWheel, scrollToEnd, scrollToStart, stickToEndRef }
}
