import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Radio, Users, ShieldCheck, ArrowLeft } from 'lucide-react'
import TopBar from '../components/TopBar'
import { Button } from '../components/ui'
import { getSession } from '../session'
import { useLive, formatCode, resetSession, leaveSession, useLeaveOnExit } from '../store'

export default function Session() {
  const navigate = useNavigate()
  const { role = 'Student', nickname, studentId } = getSession()
  const live = useLive()
  const isTeacher = role === 'Teacher'
  const students = live?.students || []

  // student: drop from roster on tab close
  useLeaveOnExit(studentId, !isTeacher)

  function endSession() { resetSession(); navigate('/') }
  function leave() {
    if (studentId) leaveSession(studentId)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-paper text-noir">
      <TopBar role={role} nickname={isTeacher ? undefined : nickname} />

      <main className="ed-noise relative grid min-h-[calc(100vh-5.5rem)] place-items-center px-5 py-12">
        <span className="ed-halftone pointer-events-none absolute left-10 bottom-10 hidden h-28 w-28 -rotate-6 opacity-50 lg:block" aria-hidden="true" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="ed-print relative w-full max-w-lg border-2 border-noir bg-bone p-10 text-center"
        >
          <span className="font-bebas inline-flex items-center gap-2 border-2 border-noir bg-warn px-3.5 py-0.5 text-lg uppercase tracking-wide text-paper">
            <Radio className="h-3.5 w-3.5" /> Session live
          </span>

          {live?.code && (
            <p className="font-mono mt-6 text-xs uppercase tracking-[0.2em] text-stone">
              Class code <span className="font-bold text-noir">{formatCode(live.code)}</span>
            </p>
          )}

          {isTeacher ? (
            <>
              <h1 className="font-bebas mt-3 text-5xl uppercase tracking-wide text-noir">Your class is in.</h1>
              <p className="font-mono mx-auto mt-3 max-w-sm text-xs text-stone">
                The session is running. This is where the live monitor and class debrief will appear.
              </p>
              <div className="font-bebas mt-7 inline-flex items-center gap-2 border-2 border-noir bg-paper px-4 py-2 text-xl uppercase text-noir">
                <Users className="h-5 w-5" /> {students.length} student{students.length === 1 ? '' : 's'} connected
              </div>
            </>
          ) : (
            <>
              <ShieldCheck className="mx-auto mt-6 h-12 w-12 text-noir" />
              <h1 className="font-bebas mt-4 text-5xl uppercase tracking-wide text-noir">
                You're in{nickname ? `, ${nickname}` : ''}.
              </h1>
              <p className="font-mono mx-auto mt-3 max-w-sm text-xs text-stone">
                The mission loads here next. Stay sharp — manipulation hits when you least expect it.
              </p>
            </>
          )}

          <div className="mt-9 flex justify-center">
            {isTeacher ? (
              <Button as="button" onClick={endSession} variant="outline">
                <ArrowLeft className="h-4 w-4" /> End session
              </Button>
            ) : (
              <Button as="button" onClick={leave} variant="ghost">Leave session</Button>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  )
}
