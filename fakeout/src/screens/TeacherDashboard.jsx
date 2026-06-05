import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Users, Activity, CheckCircle2, Gauge } from 'lucide-react'
import TopBar from '../components/TopBar'
import { Button } from '../components/ui'
import { useLiveTick, formatCode, resetSession, isActive } from '../store'
import { MISSIONS, DIFF, TOTAL_PLAYABLE } from '../missions'

const AXES = ['Scam Detection', 'Verification', 'Urgency Resist', 'Authority', 'Social Proof', 'Protector']

/* springy bounce-in */
const bounceItem = {
  hidden: { opacity: 0, y: 28, scale: 0.88 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 480, damping: 16, mass: 0.8 } },
}
const container = (stagger = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
})

/* ---------- teacher loading: zoom INTO the briefcase ---------- */
function TeacherIntro() {
  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center px-6 text-center"
      style={{ background: '#eeeeee' }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.2 } }}
    >
      <motion.img
        src="/briefcase.gif"
        alt=""
        draggable={false}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 4.4, opacity: 0, transition: { duration: 0.6, ease: [0.5, 0, 0.75, 0] } }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="-mb-6 w-[min(74vw,400px)] select-none"
      />
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
        transition={{ delay: 0.25 }}
        className="font-bebas mt-1 text-4xl uppercase tracking-wide text-noir md:text-5xl"
      >
        Opening <span className="-rotate-1 inline-block bg-acid px-1.5">console</span>
      </motion.p>
      <motion.p exit={{ opacity: 0 }} className="font-mono mt-2 text-[11px] uppercase tracking-[0.3em] text-stone">
        Establishing teacher view<span className="animate-pulse">_</span>
      </motion.p>
      <motion.div exit={{ opacity: 0 }} className="mt-5 h-2.5 w-60 max-w-[70vw] border-2 border-noir bg-bone">
        <motion.div className="h-full bg-warn" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2, ease: 'linear' }} />
      </motion.div>
    </motion.div>
  )
}

/* gentle idle loops per stat icon */
const ICON_ANIM = {
  connected: { animate: { y: [0, -3, 0] }, transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } },
  activity: { animate: { scale: [1, 1.18, 1], opacity: [0.6, 1, 0.6] }, transition: { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } },
  cleared: { animate: { scale: [1, 1.16, 1], rotate: [0, -6, 0] }, transition: { duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.5 } },
  avg: { animate: { rotate: [-14, 14, -14] }, transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } },
}

function Stat({ icon: Icon, label, value, kind }) {
  const reduce = useReducedMotion()
  const a = ICON_ANIM[kind] || {}
  return (
    <motion.div variants={bounceItem} className="ed-print flex items-center gap-4 border-2 border-noir bg-bone p-5">
      <span className="grid h-11 w-11 shrink-0 place-items-center border-2 border-noir bg-paper text-noir">
        <motion.span className="grid place-items-center" animate={reduce ? undefined : a.animate} transition={reduce ? undefined : a.transition}>
          <Icon className="h-5 w-5" />
        </motion.span>
      </span>
      <div className="min-w-0">
        <AnimatePresence mode="popLayout">
          <motion.p key={value} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="font-bebas text-4xl leading-none text-noir">
            {value}
          </motion.p>
        </AnimatePresence>
        <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-stone">{label}</p>
      </div>
    </motion.div>
  )
}

function StudentRow({ s, ready }) {
  const prog = s.progress || { completed: [], current: null }
  const done = prog.completed.length
  const pct = Math.round((done / TOTAL_PLAYABLE) * 100)
  const cur = MISSIONS.find((m) => m.id === prog.current)

  let badge
  if (done >= TOTAL_PLAYABLE) badge = <span className="font-mono bg-acid px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-noir">All cleared</span>
  else if (cur) badge = <span className={`font-mono px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${DIFF[cur.diff].badge}`}>In {cur.diff} mission</span>
  else if (done > 0) badge = <span className="font-mono border-2 border-noir px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-noir">Active</span>
  else badge = <span className="font-mono border-2 border-noir/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone">Idle</span>

  return (
    <motion.li layout variants={bounceItem} exit={{ opacity: 0, scale: 0.9 }} className="ed-print border-2 border-noir bg-bone p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-bebas grid h-9 w-9 shrink-0 place-items-center bg-acid text-lg text-noir">{s.nickname.slice(0, 1).toUpperCase()}</span>
          <span className="font-mono truncate text-sm font-bold uppercase tracking-wider text-noir">{s.nickname}</span>
        </div>
        {badge}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-2.5 flex-1 border-2 border-noir bg-paper">
          <motion.div className="h-full bg-warn" initial={{ width: 0 }} animate={{ width: ready ? `${pct}%` : 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
        </div>
        <span className="font-mono shrink-0 text-[10px] font-bold uppercase tracking-wider text-noir">{done}/{TOTAL_PLAYABLE}</span>
      </div>
    </motion.li>
  )
}

export default function TeacherDashboard() {
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const live = useLiveTick(3000)
  const students = (live?.students || []).filter(isActive)

  // teacher loading intro (set when the teacher hits Start)
  const [intro, setIntro] = useState(() => sessionStorage.getItem('fakeout.tintro') === '1')
  useEffect(() => {
    if (!intro) return
    sessionStorage.removeItem('fakeout.tintro')
    if (reduce) { setIntro(false); return }
    const t = setTimeout(() => setIntro(false), 2300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ready = !intro
  const show = reduce ? 'show' : ready ? 'show' : 'hidden'

  const connected = students.length
  const inProgress = students.filter((s) => s.progress?.current).length
  const cleared = students.reduce((n, s) => n + (s.progress?.completed.length || 0), 0)
  const avg = connected ? Math.round(students.reduce((n, s) => n + (s.progress?.completed.length || 0) / TOTAL_PLAYABLE, 0) / connected * 100) : 0
  const signal = AXES.map((a, i) => ({ a, v: 40 + ((cleared * 9 + i * 13) % 55) }))

  function endSession() { resetSession(); navigate('/') }

  return (
    <div className="min-h-screen bg-paper text-noir">
      <AnimatePresence>{intro && <TeacherIntro key="tintro" />}</AnimatePresence>

      <TopBar role="Teacher" rightTag="Teacher" />

      <main className="ed-noise relative mx-auto max-w-6xl px-5 py-10">
        {/* header */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-noir pb-5"
        >
          <div>
            <p className="font-mono flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-stone">
              <span className="h-2 w-2 rounded-full bg-warn" style={{ animation: reduce ? 'none' : 'pulse-soft 1.4s ease-in-out infinite' }} />
              Live class monitor
            </p>
            <h1 className="font-bebas text-5xl uppercase leading-none text-noir">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            {live?.code && (
              <span className="font-mono border-2 border-noir bg-bone px-3 py-1.5 text-xs uppercase tracking-[0.15em] text-noir">
                Code <span className="font-bold">{formatCode(live.code)}</span>
              </span>
            )}
            <Button as="button" onClick={endSession} variant="outline" className="!text-lg !px-4 !py-2">End</Button>
          </div>
        </motion.div>

        {/* stats */}
        <motion.div className="grid grid-cols-2 gap-4 lg:grid-cols-4" variants={container(0.08, 0.05)} initial="hidden" animate={show}>
          <Stat icon={Users} label="Connected" value={connected} kind="connected" />
          <Stat icon={Activity} label="In a mission" value={inProgress} kind="activity" />
          <Stat icon={CheckCircle2} label="Missions cleared" value={cleared} kind="cleared" />
          <Stat icon={Gauge} label="Avg completion" value={`${avg}%`} kind="avg" />
        </motion.div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* roster */}
          <section>
            <h2 className="font-bebas mb-4 text-2xl uppercase tracking-wide text-noir">Students</h2>
            {connected === 0 ? (
              <div className="grid place-items-center border-2 border-dashed border-noir/40 py-16 text-center">
                <div>
                  <div className={`mx-auto mb-3 h-9 w-9 rounded-full border-[3px] border-noir/30 border-t-warn ${reduce ? '' : 'animate-spin'}`} />
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone">No students connected yet</p>
                </div>
              </div>
            ) : (
              <motion.ul className="grid gap-3 sm:grid-cols-2" variants={container(0.07, 0.1)} initial="hidden" animate={show}>
                <AnimatePresence>
                  {students.map((s) => <StudentRow key={s.id} s={s} ready={ready} />)}
                </AnimatePresence>
              </motion.ul>
            )}
          </section>

          {/* class signal preview */}
          <motion.section variants={container(0.05, 0.15)} initial="hidden" animate={show}>
            <motion.div variants={bounceItem}>
              <div className="mb-4 flex items-baseline gap-2">
                <h2 className="font-bebas text-2xl uppercase tracking-wide text-noir">Class signal</h2>
                <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-stone">— preview</span>
              </div>
              <div className="ed-print space-y-3 border-2 border-noir bg-bone p-5">
                {signal.map((row, i) => (
                  <div key={row.a}>
                    <div className="font-mono mb-1 flex justify-between text-[10px] uppercase tracking-wider text-stone">
                      <span>{row.a}</span><span className="font-bold text-noir">{row.v}%</span>
                    </div>
                    <div className="h-2.5 border-2 border-noir bg-paper">
                      <motion.div className="h-full" style={{ background: i % 2 ? 'var(--color-warn)' : 'var(--color-acid)' }} initial={{ width: 0 }} animate={{ width: ready ? `${row.v}%` : 0 }} transition={{ duration: 0.6, delay: ready ? 0.05 * i : 0, ease: [0.22, 1, 0.36, 1] }} />
                    </div>
                  </div>
                ))}
                <p className="font-mono pt-1 text-[9px] uppercase tracking-[0.15em] text-stone">Auto-generates discussion points from live decisions</p>
              </div>
            </motion.div>
          </motion.section>
        </div>
      </main>
    </div>
  )
}
