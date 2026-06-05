import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import TopBar from '../components/TopBar'
import { Button } from '../components/ui'
import { getSession } from '../session'
import { useLive, formatCode, useHeartbeat } from '../store'

export default function Waiting() {
  const navigate = useNavigate()
  const { nickname, code, studentId } = getSession()
  const live = useLive()
  const [launching, setLaunching] = useState(false)

  // keep the student present in the lobby (refresh-safe)
  useHeartbeat(studentId)

  useEffect(() => {
    if (live?.status === 'live' && !launching) {
      setLaunching(true)
      sessionStorage.setItem('fakeout.intro', '1') // play the board intro on arrival
      setTimeout(() => navigate('/session'), 700)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live?.status])

  return (
    <div className="min-h-screen bg-paper text-noir">
      <TopBar role="Student" nickname={nickname} />

      <main className="ed-noise relative grid min-h-[calc(100vh-5.5rem)] place-items-center px-5 py-12">
        <div className="relative flex flex-col items-center text-center">
          {!launching ? (
            <img
              src="/web-app.gif"
              alt=""
              draggable={false}
              className="w-[min(60vw,240px)] select-none"
              style={{ filter: 'hue-rotate(-74deg) saturate(1.5) brightness(1.05)' }}
            />
          ) : (
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="grid h-40 w-40 place-items-center border-2 border-noir bg-acid text-noir"
            >
              <Check className="h-20 w-20" strokeWidth={3} />
            </motion.span>
          )}

          <h1 className="font-bebas mt-8 text-4xl uppercase tracking-wide text-noir md:text-5xl">
            {launching ? 'Session starting' : 'Awaiting session start'}
          </h1>

          <p className="font-mono mt-3 max-w-sm text-xs uppercase tracking-wider text-stone">
            {launching
              ? "You're in — loading the session."
              : "Stay on this page. You'll be taken in the moment it goes live."}
          </p>

          {nickname && !launching && (
            <div className="font-mono mt-7 flex items-center gap-2 border-2 border-noir bg-bone px-4 py-2 text-xs uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-warn" />
              <span className="text-stone">Joined</span>
              {code && <span className="font-bold text-noir">{formatCode(code)}</span>}
              <span className="text-stone">as</span>
              <span className="font-bold text-noir">{nickname}</span>
            </div>
          )}

          {!nickname && !launching && (
            <Button to="/student" variant="ghost" className="mt-6">
              Haven't joined yet? Enter a code →
            </Button>
          )}
        </div>
      </main>
    </div>
  )
}
