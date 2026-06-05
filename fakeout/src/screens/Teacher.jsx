import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Users, Play, RotateCcw, Copy, Check } from 'lucide-react'
import TopBar from '../components/TopBar'
import { Button, Arrow } from '../components/ui'
import { setSession } from '../session'
import { createSession, getLive, startSession, subscribe, formatCode, isActive } from '../store'

export default function Teacher() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [live, setLive] = useState(null)
  const [copied, setCopied] = useState(false)
  const inited = useRef(false)

  useEffect(() => {
    setSession({ role: 'Teacher' })
    const cur = getLive()
    if (!inited.current) {
      inited.current = true
      setLive(cur && cur.status === 'lobby' ? cur : createSession())
    }
    const unsub = subscribe(setLive)
    const tick = setInterval(() => setLive(getLive()), 3000) // pick up heartbeats + staleness
    return () => { unsub(); clearInterval(tick) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const students = (live?.students || []).filter(isActive)
  const code = live?.code || ''

  function copy() {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  function newSession() { setLive(createSession()) }
  function start() { sessionStorage.setItem('fakeout.tintro', '1'); startSession(); navigate('/session') }

  return (
    <div className="min-h-screen bg-paper text-noir">
      <TopBar role="Teacher" />

      <main className="ed-noise relative px-5 py-12">
        <div className="relative mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* ---- code card ---- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="ed-print flex flex-col border-2 border-noir bg-bone p-8"
          >
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-noir">Your class code</p>
            <p className="font-mono mt-1 text-xs text-stone">Students join with this code on their own device.</p>

            <div className="mt-6 border-2 border-noir bg-paper p-6 text-center">
              <span className="font-bebas block text-6xl tracking-[0.12em] text-noir md:text-7xl">
                {formatCode(code)}
              </span>
            </div>

            <div className="mt-4 flex gap-3">
              <Button as="button" onClick={copy} variant="outline" className="flex-1 !text-lg">
                {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy code</>}
              </Button>
              <Button as="button" onClick={newSession} variant="outline" className="!px-4" title="New code">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-auto pt-8">
              <Button as="button" onClick={start} variant="primary" className="w-full" disabled={students.length === 0}>
                <Play className="h-4 w-4 fill-current" />
                {students.length === 0 ? 'Waiting for students' : `Start session (${students.length})`}
                {students.length > 0 && <Arrow />}
              </Button>
              <p className="font-mono mt-3 text-center text-[10px] uppercase tracking-wider text-stone">
                Tip: open a second window as a student to test the join flow.
              </p>
            </div>
          </motion.div>

          {/* ---- live lobby ---- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="ed-print border-2 border-noir bg-bone p-8"
          >
            <div className="flex items-center justify-between border-b-2 border-noir pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-warn" style={{ animation: reduce ? 'none' : 'pulse-soft 1.4s ease-in-out infinite' }} />
                <h2 className="font-bebas text-2xl uppercase tracking-wide text-noir">Lobby</h2>
              </div>
              <span className="font-bebas inline-flex items-center gap-1.5 border-2 border-noir bg-acid px-3 py-0.5 text-lg text-noir">
                <Users className="h-4 w-4" /> {students.length}
              </span>
            </div>

            <div className="mt-5 min-h-[16rem]">
              {students.length === 0 ? (
                <div className="grid h-full min-h-[16rem] place-items-center border-2 border-dashed border-noir/40 text-center">
                  <div>
                    <div className={`mx-auto mb-3 h-9 w-9 rounded-full border-[3px] border-noir/30 border-t-warn ${reduce ? '' : 'animate-spin'}`} />
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone">Awaiting students…</p>
                  </div>
                </div>
              ) : (
                <ul className="grid grid-cols-2 gap-3">
                  <AnimatePresence initial={false}>
                    {students.map((s) => (
                      <motion.li
                        key={s.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        className="flex items-center gap-3 border-2 border-noir bg-paper px-3 py-3"
                      >
                        <span className="font-bebas grid h-8 w-8 shrink-0 place-items-center bg-acid text-base text-noir">
                          {s.nickname.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="font-mono truncate text-sm font-bold text-noir">{s.nickname}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
