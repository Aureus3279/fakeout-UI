import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ShieldAlert, Newspaper, Users, Image as ImageIcon, MessageSquare,
  Lock, Check, Play, RotateCw,
} from 'lucide-react'
import TopBar from '../components/TopBar'
import { getSession } from '../session'
import { useLive, startMission, completeMission, useHeartbeat } from '../store'
import { MISSIONS, DIFF, TOTAL_PLAYABLE } from '../missions'
import ScamSimulation from '../scam-defense/ScamSimulation'

/** The "Scam Defence" card launches the interactive Lucas Tan roleplay (see /scam-defense). */
const isScamMission = (m) => m.cat === 'Scam Defence'
const SCAM_MISSION = MISSIONS.find(isScamMission)

const CAT_ICON = {
  'Scam Defence': ShieldAlert,
  Misinformation: Newspaper,
  Cyberbullying: Users,
  'Manipulated Media': ImageIcon,
  Smishing: MessageSquare,
}

const fade = {
  hidden: { opacity: 0, y: 28, scale: 0.88 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 480, damping: 16, mass: 0.8 } },
}

/* ---------- intro animation (plays once when the board opens) ---------- */
function IntroOverlay() {
  return (
    <motion.div
      className="ed-noise fixed inset-0 z-[90] flex flex-col items-center justify-center bg-paper px-6 text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
    >
      <motion.img
        src="/grad.gif"
        alt=""
        draggable={false}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-[min(72vw,400px)] select-none"
        style={{ mixBlendMode: 'multiply' }}
      />
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="font-bebas mt-1 text-4xl uppercase tracking-wide text-noir md:text-5xl"
      >
        Preparing your <span className="-rotate-1 inline-block bg-acid px-1.5">training</span>
      </motion.p>
      <p className="font-mono mt-2 text-[11px] uppercase tracking-[0.3em] text-stone">
        Loading mission board<span className="animate-pulse">_</span>
      </p>
      <div className="mt-5 h-2.5 w-60 max-w-[70vw] border-2 border-noir bg-bone">
        <motion.div className="h-full bg-warn" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.4, ease: 'linear' }} />
      </div>
    </motion.div>
  )
}

/* ---------- one mission card ---------- */
function MissionCard({ m, status, featured, onPlay }) {
  if (m.locked) {
    return (
      <motion.div
        variants={fade}
        className="relative grid place-items-center border-2 border-dashed border-noir/35 bg-bone/40 p-5"
      >
        <span className="ed-halftone pointer-events-none absolute inset-0 opacity-15" aria-hidden="true" />
        <div className="relative flex flex-col items-center py-4 text-center">
          <Lock className="h-6 w-6 text-noir/40" />
          <p className="font-bebas mt-2 text-xl uppercase tracking-wide text-noir/40">Locked</p>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-noir/30">Mission {String(m.n).padStart(2, '0')}</p>
        </div>
      </motion.div>
    )
  }

  const Icon = CAT_ICON[m.cat] || ShieldAlert
  const d = DIFF[m.diff]
  const done = status === 'done'
  const current = status === 'current'

  return (
    <motion.button
      variants={fade}
      whileHover={done ? {} : { y: -5 }}
      whileTap={done ? {} : { scale: 0.99 }}
      onClick={() => onPlay(m)}
      className={`group ed-print relative flex flex-col border-2 bg-bone p-5 text-left transition-colors duration-150 ${
        featured ? 'border-noir' : 'border-noir'
      } ${done ? 'cursor-default' : 'cursor-pointer hover:border-warn'}`}
    >
      {/* featured accent rail */}
      {featured && <span className="absolute inset-x-0 -top-0.5 h-1 bg-acid" />}

      {/* VISUAL SLOT — drop a gif / 3D model here later */}
      <div className="relative mb-4 grid h-24 place-items-center overflow-hidden border-2 border-noir bg-paper">
        <Icon className="h-8 w-8 text-noir" strokeWidth={1.6} />
        {done && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 16 }}
            className="absolute inset-0 grid place-items-center bg-noir/85"
          >
            <Check className="h-10 w-10 text-acid" strokeWidth={3} />
          </motion.span>
        )}
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">
        Mission {String(m.n).padStart(2, '0')}
      </p>
      <h3 className={`font-bebas text-3xl uppercase leading-none ${done ? 'text-stone' : 'text-noir'}`}>{d.label}</h3>
      <p className="font-mono mt-1 text-[11px] uppercase tracking-wider text-stone">{m.cat}</p>

      {/* status row */}
      <div className="mt-4 flex items-center justify-between">
        <span className={`font-bebas border-2 border-noir px-2 py-0.5 text-sm uppercase ${d.badge}`}>{d.label}</span>
        {done ? (
          <span className="font-mono inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-noir">
            <Check className="h-3.5 w-3.5" /> Done
          </span>
        ) : current ? (
          <span className="font-mono inline-flex items-center gap-1 bg-warn px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-paper">
            <RotateCw className="h-3 w-3" /> Resume
          </span>
        ) : (
          <span className="font-mono inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-noir opacity-0 transition-opacity group-hover:opacity-100">
            <Play className="h-3 w-3 fill-current" /> Start
          </span>
        )}
      </div>
    </motion.button>
  )
}

/* ---------- board ---------- */
export default function MissionBoard() {
  const reduce = useReducedMotion()
  const { nickname = 'Student', studentId } = getSession()
  useHeartbeat(studentId) // refresh-safe presence
  const live = useLive()
  const me = (live?.students || []).find((s) => s.id === studentId)

  // the Scam Defence card opens the interactive simulation as a full-screen overlay
  const [simOpen, setSimOpen] = useState(false)

  // one-time intro animation when arriving from the waiting room
  const [intro, setIntro] = useState(() => sessionStorage.getItem('fakeout.intro') === '1')
  useEffect(() => {
    if (!intro) return
    sessionStorage.removeItem('fakeout.intro')
    if (reduce) { setIntro(false); return }
    const t = setTimeout(() => setIntro(false), 2900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const progress = me?.progress || { completed: [], current: null }

  const statusOf = (m) =>
    progress.completed.includes(m.id) ? 'done' : progress.current === m.id ? 'current' : 'new'

  function onPlay(m) {
    if (m.locked) return

    // Scam Defence → launch Lucas's Story simulation (replayable even once cleared)
    if (isScamMission(m)) {
      if (studentId && !progress.completed.includes(m.id)) startMission(studentId, m.id)
      setSimOpen(true)
      return
    }

    if (!studentId) return
    if (progress.completed.includes(m.id)) return
    if (progress.current === m.id) completeMission(studentId, m.id)
    else startMission(studentId, m.id)
  }

  // simulation reached an ending → mark the mission cleared on the board
  function onSimulationComplete() {
    if (studentId && SCAM_MISSION) completeMission(studentId, SCAM_MISSION.id)
  }

  const assigned = MISSIONS.filter((m) => m.assigned)
  const all = MISSIONS.filter((m) => !m.assigned)
  const doneCount = progress.completed.length
  const pct = Math.round((doneCount / TOTAL_PLAYABLE) * 100)

  const ready = !intro
  const group = (delay = 0) => ({
    initial: reduce ? false : 'hidden',
    animate: reduce ? false : ready ? 'show' : 'hidden',
    variants: { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } },
  })

  return (
    <div className="min-h-screen bg-paper text-noir">
      <AnimatePresence>{intro && <IntroOverlay key="intro" />}</AnimatePresence>

      <TopBar role="Student" nickname={nickname} rightTag="Missions" />

      <main className="ed-noise relative mx-auto max-w-5xl px-5 py-10">
        {/* header + progress */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-noir pb-5"
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone">Mission board</p>
            <h1 className="font-bebas text-5xl uppercase leading-none text-noir">
              Welcome, <span className="bg-acid px-1.5">{nickname}</span>
            </h1>
          </div>
          <div className="w-full max-w-xs">
            <div className="font-mono mb-1.5 flex justify-between text-[10px] uppercase tracking-wider text-stone">
              <span>Your progress</span>
              <span className="font-bold text-noir">{doneCount}/{TOTAL_PLAYABLE} cleared</span>
            </div>
            <div className="h-3 border-2 border-noir bg-bone">
              <motion.div
                className="h-full bg-warn"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>

        {/* assigned */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-warn" style={{ animation: reduce ? 'none' : 'pulse-soft 1.4s ease-in-out infinite' }} />
            <h2 className="font-bebas text-2xl uppercase tracking-wide text-noir">Assigned for this session</h2>
          </div>
          <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" {...group()}>
            <AnimatePresence>
              {assigned.map((m) => (
                <MissionCard key={m.id} m={m} status={statusOf(m)} featured onPlay={onPlay} />
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* all */}
        <section className="mt-10">
          <h2 className="font-bebas mb-4 text-2xl uppercase tracking-wide text-stone">All missions</h2>
          <motion.div className="grid grid-cols-2 gap-4 lg:grid-cols-4" {...group(0.05)}>
            {all.map((m) => (
              <MissionCard key={m.id} m={m} status={statusOf(m)} onPlay={onPlay} />
            ))}
          </motion.div>
        </section>

        <p className="font-mono mt-10 text-center text-[10px] uppercase tracking-[0.2em] text-stone">
          Tap a mission to begin · more unlock as your class progresses
        </p>
      </main>

      {/* SCAM DEFENSE — interactive Lucas Tan roleplay */}
      <AnimatePresence>
        {simOpen && (
          <ScamSimulation
            key="scam-sim"
            onComplete={onSimulationComplete}
            onClose={() => setSimOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
