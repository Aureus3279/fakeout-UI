import { useRef } from 'react'
import { animate, stagger } from 'animejs'

/**
 * FAKEOUT! wordmark — interactive.
 * "FAKE" cloud white, "OUT" cyan, "!" blue.
 * On hover the letters do a staggered bounce and the "!" kicks.
 */
const LETTERS = [
  { c: 'F', cls: 'text-cloud' },
  { c: 'A', cls: 'text-cloud' },
  { c: 'K', cls: 'text-cloud' },
  { c: 'E', cls: 'text-cloud' },
  { c: 'O', cls: 'text-cyan' },
  { c: 'U', cls: 'text-cyan' },
  { c: 'T', cls: 'text-cyan' },
  { c: '!', cls: 'text-blue', bang: true },
]

export default function Logo({ size = 'text-2xl', className = '', interactive = true }) {
  const ref = useRef(null)
  const busy = useRef(false)

  function play() {
    if (!interactive || busy.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letters = ref.current?.querySelectorAll('[data-l]')
    const bang = ref.current?.querySelector('[data-bang]')
    if (!letters?.length) return

    busy.current = true
    animate(letters, {
      translateY: [
        { to: -10, duration: 180, ease: 'outQuad' },
        { to: 0, duration: 520, ease: 'outBounce' },
      ],
      delay: stagger(38),
      onComplete: () => { busy.current = false },
    })
    if (bang) {
      animate(bang, {
        rotate: [0, 22, -6, 0],
        scale: [1, 1.25, 1],
        duration: 620,
        delay: 260,
        ease: 'outBack',
      })
    }
  }

  return (
    <span
      ref={ref}
      onMouseEnter={play}
      className={`wordmark inline-flex select-none ${interactive ? 'cursor-pointer' : ''} ${size} ${className}`}
    >
      {LETTERS.map((l, i) => (
        <span
          key={i}
          data-l
          {...(l.bang ? { 'data-bang': '' } : {})}
          className={`inline-block ${l.cls}`}
          style={{ willChange: 'transform' }}
        >
          {l.c}
        </span>
      ))}
    </span>
  )
}
