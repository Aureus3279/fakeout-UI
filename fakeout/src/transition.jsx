import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const GIF = '/web-app.gif'

const Ctx = createContext({ start: () => {} })
export const useTransition = () => useContext(Ctx)

const LABEL = { '/student': 'Student terminal', '/teacher': 'Teacher console' }

/* ---- the wipe panel ---- */
function Overlay({ to, onCovered, onDone }) {
  const [phase, setPhase] = useState('cover') // cover → hold → reveal
  useEffect(() => { setPhase('cover') }, [to])

  return (
    <motion.div
      className="ed-noise fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-noir"
      initial={{ x: '100%' }}
      animate={{ x: phase === 'reveal' ? '-101%' : '0%' }}
      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (phase === 'cover') {
          onCovered()
          setPhase('hold')
          setTimeout(() => setPhase('reveal'), 1200)
        } else if (phase === 'reveal') {
          onDone()
        }
      }}
    >
      {/* leading acid edge */}
      <span className="absolute inset-y-0 left-0 w-1.5 bg-acid" />

      {/* recoloured loader (green → acid) */}
      <img
        src={GIF}
        alt=""
        draggable={false}
        className="w-[min(64vw,300px)] select-none"
        style={{ filter: 'hue-rotate(-74deg) saturate(1.5) brightness(1.12)' }}
      />

      <p className="font-bebas mt-4 text-4xl uppercase tracking-wide text-acid">Establishing secure session</p>
      <p className="font-mono mt-2 text-[11px] uppercase tracking-[0.3em] text-bone/70">
        {LABEL[to] || 'loading'}
        <span className="ml-1 inline-block animate-pulse">_</span>
      </p>
    </motion.div>
  )
}

/* ---- provider ---- */
export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const [to, setTo] = useState(null)

  // warm the loader gif so the first play is instant
  useEffect(() => {
    const im = new Image()
    im.src = GIF
  }, [])

  const start = useCallback((dest) => {
    setTo((prev) => prev || dest) // ignore if a transition is already running
  }, [])

  return (
    <Ctx.Provider value={{ start }}>
      {children}
      {to && <Overlay key={to} to={to} onCovered={() => navigate(to)} onDone={() => setTo(null)} />}
    </Ctx.Provider>
  )
}
