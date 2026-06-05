import { useEffect, useRef } from 'react'
import { animate, stagger } from 'animejs'

/**
 * Hero FAKEOUT! lockup with an anime.js per-letter entrance:
 * letters rise + unblur + settle with a staggered, springy ease.
 * Falls back to a static render under prefers-reduced-motion.
 */
const LETTERS = [
  { c: 'F', cls: 'text-cloud' },
  { c: 'A', cls: 'text-cloud' },
  { c: 'K', cls: 'text-cloud' },
  { c: 'E', cls: 'text-cloud' },
  { c: 'O', cls: 'text-cyan' },
  { c: 'U', cls: 'text-cyan' },
  { c: 'T', cls: 'text-cyan' },
  { c: '!', cls: 'text-blue' },
]

export default function AnimatedWordmark({ className = '' }) {
  const root = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const letters = root.current?.querySelectorAll('[data-letter]')
    if (!letters?.length) return

    if (reduce) {
      letters.forEach((el) => {
        el.style.opacity = 1
        el.style.filter = 'none'
      })
      return
    }

    const anim = animate(letters, {
      opacity: [0, 1],
      translateY: [56, 0],
      rotate: [-10, 0],
      filter: ['blur(12px)', 'blur(0px)'],
      duration: 900,
      delay: stagger(65, { start: 150 }),
      ease: 'out(4)',
    })

    return () => anim.pause()
  }, [])

  return (
    <h1
      ref={root}
      aria-label="FAKEOUT!"
      className={`wordmark flex flex-wrap ${className}`}
    >
      {LETTERS.map((l, i) => (
        <span
          key={i}
          data-letter
          aria-hidden="true"
          className={`inline-block opacity-0 ${l.cls}`}
          style={{ willChange: 'transform, opacity, filter' }}
        >
          {l.c}
        </span>
      ))}
    </h1>
  )
}
