import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, stagger } from 'animejs'
import '@google/model-viewer'
import { useTransition } from '../transition'

/* ------------------------------------------------------------------ */
/*  Hero wordmark — stamps in (one strong entrance)                    */
/* ------------------------------------------------------------------ */
const MARK = [
  { c: 'F' }, { c: 'A' }, { c: 'K' }, { c: 'E' },
  { c: 'O' }, { c: 'U' }, { c: 'T' }, { c: '!', warn: true },
]
/* hand-set type wobble — fixed per letter so it reads deliberate */
const WOBBLE = [-2, 1.5, -1, 2, -1.5, 1, -2, 3]

function StampMark() {
  const root = useRef(null)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const letters = root.current?.querySelectorAll('[data-s]')
    if (!letters?.length) return
    if (reduce) {
      letters.forEach((el) => (el.style.opacity = 1))
      return
    }
    animate(letters, {
      opacity: [0, 1],
      scale: [1.9, 1],
      translateY: [-10, 0],
      duration: 360,
      delay: stagger(60, { start: 120 }),
      ease: 'outBack',
    })
  }, [])

  return (
    <h1
      ref={root}
      aria-label="FAKEOUT!"
      className="font-bebas flex leading-[0.8] tracking-[0.01em] text-[26vw] sm:text-[20vw] lg:text-[15rem]"
    >
      {MARK.map((l, i) => (
        <span
          key={i}
          data-s
          aria-hidden="true"
          className={`inline-block opacity-0 ${l.warn ? 'text-warn' : 'text-noir'}`}
          style={{ transform: `rotate(${WOBBLE[i]}deg)`, transformOrigin: 'bottom center', willChange: 'transform, opacity' }}
        >
          {l.c}
        </span>
      ))}
    </h1>
  )
}

/* ------------------------------------------------------------------ */
/*  Editorial button                                                   */
/* ------------------------------------------------------------------ */
function EdButton({ to, children, solid = false }) {
  const { start } = useTransition()
  return (
    <a
      href={to}
      onClick={(e) => { e.preventDefault(); start(to) }}
      className={`font-bebas group inline-flex cursor-pointer items-center gap-3 border-2 border-noir px-7 py-3 text-2xl uppercase tracking-wide transition-colors duration-150 ${
        solid
          ? 'bg-acid text-noir hover:bg-noir hover:text-acid'
          : 'bg-transparent text-noir hover:bg-noir hover:text-paper'
      }`}
    >
      {children}
      <span className="transition-transform duration-150 group-hover:translate-x-1">→</span>
    </a>
  )
}

/* ------------------------------------------------------------------ */
/*  Cyber-eye — ambient background surveillance, tracks your cursor    */
/* ------------------------------------------------------------------ */
function EyeBackground() {
  const ref = useRef(null)
  const [dead, setDead] = useState(false)

  // cursor tracking — rAF-throttled so we don't re-render the canvas on every mouse event
  useEffect(() => {
    const el = ref.current
    if (!el || dead) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let pending = null, raf = 0
    const apply = () => {
      raf = 0
      if (!pending) return
      const { x, y } = pending
      const theta = -(x - 0.5) * 66
      const phi = 95 - (y - 0.5) * 30
      try { el.cameraOrbit = `${theta.toFixed(1)}deg ${phi.toFixed(1)}deg auto` } catch { /* ignore */ }
    }
    const onMove = (e) => {
      pending = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
      if (!raf) raf = requestAnimationFrame(apply)
    }
    window.addEventListener('pointermove', onMove)
    return () => { window.removeEventListener('pointermove', onMove); if (raf) cancelAnimationFrame(raf) }
  }, [dead])

  // if WebGL is lost or the model errors, remove the eye rather than risk blanking the page
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const kill = () => setDead(true)
    el.addEventListener('error', kill)
    let canvas
    const t = setTimeout(() => {
      canvas = el.shadowRoot?.querySelector('canvas')
      canvas?.addEventListener('webglcontextlost', kill)
    }, 800)
    return () => { clearTimeout(t); el.removeEventListener('error', kill); canvas?.removeEventListener('webglcontextlost', kill) }
  }, [])

  if (dead) return null

  return (
    /* model-viewer is a web component; it interpolates smoothly to each new cameraOrbit.
       Very low exposure = dark metal so the emissive red iris glows through (matches the model render). */
    <model-viewer
      ref={ref}
      src="/cyber-eye.glb"
      alt="A surveillance eye watching"
      autoplay=""
      animation-name="Sphere.020|Sphere.020Action.001"
      disable-zoom=""
      disable-tap=""
      disable-pan=""
      interaction-prompt="none"
      tone-mapping="aces"
      exposure="0.16"
      environment-image="neutral"
      camera-orbit="0deg 95deg auto"
      field-of-view="30deg"
      interpolation-decay="170"
      loading="eager"
      style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
    />
  )
}

/* ------------------------------------------------------------------ */
/*  SMS exhibit — realistic iOS notification screenshot, pinned        */
/* ------------------------------------------------------------------ */
function MessagesIcon() {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[11px] bg-[#34C759]">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff" aria-hidden="true">
        <path d="M12 4C6.5 4 2 7.6 2 12.1c0 2.3 1.2 4.4 3.2 5.8-.2 1-.8 2.2-1.5 3 1.6-.2 3.2-.8 4.3-1.6 1.2.4 2.5.6 4 .6 5.5 0 10-3.6 10-8.2S17.5 4 12 4z" />
      </svg>
    </span>
  )
}

function SmsExhibit() {
  return (
    <figure className="relative w-[17rem] max-w-full -rotate-[4deg] sm:w-[18rem]">
      {/* halftone block behind, breaking the edge */}
      <span className="ed-halftone pointer-events-none absolute -right-6 -top-7 h-28 w-28 rotate-12 opacity-60" aria-hidden="true" />

      {/* the "print" — a screenshot pasted on white photo stock */}
      <div className="ed-print relative bg-bone p-2.5">
        <div className="overflow-hidden bg-[#c7c8cc]">
          {/* phone status bar */}
          <div className="flex items-center justify-between px-4 pb-1 pt-2 text-[13px] font-semibold text-[#0c0c0d]">
            <span className="font-mono">9:41</span>
            <span className="flex items-center gap-1">
              <svg viewBox="0 0 18 12" className="h-3 w-4" fill="#0c0c0d" aria-hidden="true"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="5" y="4" width="3" height="8" rx="1"/><rect x="10" y="1" width="3" height="11" rx="1" opacity="0.4"/></svg>
              <svg viewBox="0 0 24 12" className="h-3 w-5" fill="none" stroke="#0c0c0d" strokeWidth="1.2" aria-hidden="true"><rect x="1" y="2" width="18" height="8" rx="2"/><rect x="2.5" y="3.5" width="11" height="5" rx="1" fill="#0c0c0d" stroke="none"/><rect x="20" y="4.5" width="2" height="3" rx="1" fill="#0c0c0d" stroke="none"/></svg>
            </span>
          </div>

          {/* notification banner */}
          <div className="px-2.5 pb-4 pt-2">
            <div className="flex items-start gap-3 rounded-[20px] bg-white/95 p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.18)]">
              <MessagesIcon />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[15px] font-semibold text-[#0c0c0d]">School Admin</p>
                  <span className="shrink-0 text-[12px] text-[#7d7d82]">now</span>
                </div>
                <p className="mt-0.5 text-[14px] leading-snug text-[#1c1c1e]">
                  Your exam fee of <b>$280</b> is overdue. Pay now to avoid losing your slot 👇
                </p>
                <p className="mt-1 truncate text-[13px] text-[#2563eb] underline">go-moe-payment.sg/verify</p>
              </div>
            </div>
          </div>
        </div>

        {/* red ink stamp */}
        <span className="pointer-events-none absolute -bottom-3 right-3 -rotate-[10deg] border-[2.5px] border-warn px-2 py-0.5 font-bebas text-xl tracking-wider text-warn opacity-90">
          Unverified
        </span>
      </div>

      <figcaption className="font-mono mt-5 pl-1 text-[11px] uppercase tracking-[0.15em] text-stone">
        Exhibit A — impersonation scam · SG, 2025
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function Landing() {
  const { start } = useTransition()
  return (
    <div className="flex min-h-screen flex-col bg-paper text-noir">
      {/* ---------- Masthead ---------- */}
      <header className="relative z-10">
        {/* edition line */}
        <div className="font-mono flex items-center justify-between border-b border-noir/15 px-5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-stone">
          <span>Digital Defence Briefing <span className="text-warn">//</span> Classified</span>
          <span className="hidden sm:block">Vol. 01 — Singapore</span>
        </div>
        {/* masthead row */}
        <div className="flex items-center justify-between border-b-2 border-noir px-5 py-3">
          <Link to="/" className="font-bebas text-3xl leading-none tracking-wide">
            <span className="text-noir">FAKEOUT</span><span className="text-warn">!</span>
          </Link>
          <nav className="flex items-center gap-2">
            <a
              href="/teacher"
              onClick={(e) => { e.preventDefault(); start('/teacher') }}
              className="font-bebas hidden cursor-pointer px-3 py-1.5 text-xl uppercase tracking-wide text-noir/60 transition-colors hover:text-noir sm:block"
            >
              I'm a Teacher
            </a>
            <a
              href="/student"
              onClick={(e) => { e.preventDefault(); start('/student') }}
              className="font-bebas inline-flex cursor-pointer items-center gap-2 border-2 border-noir bg-acid px-4 py-1.5 text-xl uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-acid"
            >
              I'm a Student <span>→</span>
            </a>
          </nav>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <main className="relative flex-1 overflow-hidden">
        {/* the eye IS the background — shifted right so it clears the headline; capped for the compositor */}
        <div className="pointer-events-none absolute right-[-14%] top-1/2 z-0 hidden h-[min(116%,780px)] w-[min(56%,780px)] -translate-y-1/2 md:block lg:right-[-10%] xl:right-[-6%]">
          {/* red glow behind the iris — soft gradient only (no blur filter, no blend layer) */}
          <div
            className="absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(229,57,43,0.42) 0%, rgba(229,57,43,0.16) 36%, rgba(229,57,43,0) 70%)',
            }}
          />
          <EyeBackground />
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl gap-y-10 px-5 pb-20 pt-14 lg:grid-cols-12 lg:pt-20">
          {/* left column — the briefing */}
          <div className="lg:col-span-7">
            <p className="font-mono mb-7 flex items-center gap-2.5 text-[11px] uppercase tracking-[0.25em] text-noir">
              <span className="inline-block h-2.5 w-2.5 bg-acid ring-1 ring-noir" />
              Digital fire-drills for the classroom
            </p>

            {/* oversized mark, bleeding left */}
            <div className="-ml-1 lg:-ml-2">
              <StampMark />
            </div>

            <p className="font-editorial mt-8 max-w-xl text-3xl leading-[1.12] text-noir sm:text-4xl">
              Spot the{' '}
              <span className="relative inline-block -rotate-1 bg-acid px-2 text-noir">fake</span>{' '}
              before it spots you.
            </p>

            <p className="font-mono mt-6 max-w-md text-sm leading-relaxed text-stone">
              A classroom scam-simulation platform where students rehearse online manipulation
              under pressure.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <EdButton to="/student" solid>I'm a Student</EdButton>
              <EdButton to="/teacher">I'm a Teacher</EdButton>
            </div>

            <p className="font-mono mt-9 max-w-md border-t border-noir/15 pt-4 text-[11px] uppercase tracking-[0.15em] text-stone">
              Built for Singapore's Digital Defence · MOE Cyber Wellness · CCE &amp; PLDs
            </p>
          </div>

          {/* right column — the scam the eye is watching (sits below the iris) */}
          <div className="flex justify-center lg:col-span-5 lg:items-end lg:justify-start lg:pl-4">
            <SmsExhibit />
          </div>
        </div>
      </main>

      {/* ---------- Colophon ---------- */}
      <footer className="font-mono flex flex-col items-center justify-between gap-2 border-t-2 border-noir px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-stone sm:flex-row">
        <span>FAKEOUT! — Team Chicken Nugget · Digital Shield</span>
        <span>Spot the fake before it spots you</span>
      </footer>
    </div>
  )
}
