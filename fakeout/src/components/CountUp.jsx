import { useEffect, useRef } from 'react'
import { animate } from 'animejs'

/**
 * Counts from 0 → `to` once it scrolls into view.
 * Driven by anime.js (onUpdate) + IntersectionObserver.
 */
export default function CountUp({
  to,
  duration = 1700,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
}) {
  const ref = useRef(null)
  const ran = useRef(false)

  const format = (n) =>
    prefix +
    n.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
    suffix

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      el.textContent = format(to)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !ran.current) {
            ran.current = true
            const obj = { v: 0 }
            animate(obj, {
              v: to,
              duration,
              ease: 'out(4)',
              onUpdate: () => {
                el.textContent = format(obj.v)
              },
            })
          }
        })
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to])

  return <span ref={ref} className={className}>{format(0)}</span>
}
