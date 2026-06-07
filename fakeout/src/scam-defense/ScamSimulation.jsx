/**
 * SCAM DEFENSE — orchestrator (spec §5).
 *
 * Holds GameState via useReducer, persists every change to localStorage, and
 * renders the right view per coarse phase. The within-day flow (group → scene →
 * website → choice → suspicious) lives in <DayChat> for seamless chat continuity.
 *
 * Props:
 *   onComplete(payload)  — fired once when an ending is reached (mission board hook)
 *   onClose()            — leave the simulation, back to the mission board
 */
import { useEffect, useReducer, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X, ShieldAlert, Link2 } from 'lucide-react'
import {
  reducer, freshState, saveRun, clearRun, resumableRun, completionPayload,
} from './state'
import { getDay, getEnding } from './content'
import {
  TelegramFrame, ChatHeader, GroupHeader, BalanceWidget, MessageList, ChoicePanel,
} from './telegram'
import FakeWebsiteModal from './FakeWebsiteModal'
import EndingScreen from './EndingScreen'
import ReviewScreen from './ReviewScreen'

/* ============================ intro ============================ */
function SimulationIntro({ onBegin, onResume, resumeDay }) {
  const reduce = useReducedMotion()
  return (
    <div className="ed-noise relative grid min-h-full place-items-center bg-paper px-5 py-12 text-noir">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className="ed-print relative w-full max-w-lg border-2 border-noir bg-bone p-8"
      >
        <span className="font-mono mb-3 inline-flex items-center gap-2 bg-warn px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-paper">
          <ShieldAlert className="h-3.5 w-3.5" /> Mission 01 · Scam Defence
        </span>
        <h1 className="font-bebas text-5xl uppercase leading-[0.9] text-noir sm:text-6xl">
          Lucas's Story —<br /><span className="bg-acid px-1.5">can you spot the scam?</span>
        </h1>

        <div className="font-body mt-5 space-y-3 text-[14px] leading-relaxed text-noir/90">
          <p>You are <strong>Lucas Tan</strong>, 20 — a Year 2 Computer Science student at NUS with <strong>$2,000</strong> in the bank.</p>
          <p>It's Monday night. Your phone buzzes: a message from a number you don't recognise, offering easy money for part-time work from home.</p>
          <p>Over the next <strong>7 days</strong>, every reply is your choice. This plays out like a real Telegram chat — the red flags are hidden while you play. Trust your instincts.</p>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          {resumeDay && (
            <button
              onClick={onResume}
              className="font-bebas inline-flex items-center justify-center gap-2 border-2 border-noir bg-acid px-6 py-3 text-2xl uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-acid"
            >
              Continue from Day {resumeDay}
            </button>
          )}
          <button
            onClick={onBegin}
            className={`font-bebas inline-flex items-center justify-center gap-2 border-2 border-noir px-6 py-3 text-2xl uppercase tracking-wide transition-colors ${
              resumeDay
                ? 'bg-transparent text-noir hover:bg-noir hover:text-paper'
                : 'bg-acid text-noir hover:bg-noir hover:text-acid'
            }`}
          >
            {resumeDay ? 'Start fresh' : 'Begin'}
          </button>
        </div>

        <p className="font-mono mt-5 text-[10px] uppercase leading-relaxed tracking-wider text-stone">
          A FakeOut training simulation. No real people, platforms or transfers are involved.
        </p>
      </motion.div>
    </div>
  )
}

/* ============================ day transition card ============================ */
function DayTransitionCard({ day, onDone }) {
  const reduce = useReducedMotion()
  const d = getDay(day)
  useEffect(() => {
    const t = setTimeout(onDone, reduce ? 350 : 1500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day])

  return (
    <motion.div
      key={day}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="ed-noise grid min-h-full place-items-center bg-paper px-6 text-center text-noir"
    >
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-stone">{d.dateLabel}</p>
        <p className="font-bebas mt-3 text-7xl uppercase leading-none text-noir sm:text-8xl">Day {day}</p>
        <p className="font-editorial mt-2 text-3xl italic text-warn">{d.title}</p>
        <div className="mx-auto mt-6 h-1 w-24 bg-acid" />
      </div>
    </motion.div>
  )
}

/* ============================ within-day flow ============================ */
const pickId = (day, idx) => `d${day}_pick_${idx}`

function DayChat({ dayNumber, balance, dispatch, onResolve }) {
  const day = getDay(dayNumber)
  const reduce = useReducedMotion()

  // group screen (Day 2 only) comes first
  const [groupDone, setGroupDone] = useState(!day.group)
  // dm conversation, grows as the day proceeds
  const [messages, setMessages] = useState(day.sceneMessages)
  const [phase, setPhase] = useState('scene') // scene|await_website|website|choosing|continue|suspicious|direct|handoff
  const [websiteSeen, setWebsiteSeen] = useState(false)
  const resolveRef = useRef({ branch: null, idx: null })

  const needsWebsite = day.sceneMessages.some((m) => m.hasWebsiteLink)
  const setBalance = (b) => dispatch({ type: 'SET_BALANCE', balance: b })

  /* ---- group screen ---- */
  if (!groupDone && day.group) {
    return (
      <>
        <GroupHeader name={day.group.name} members={day.group.members} onBack={() => {}} />
        <BalanceWidget balance={balance} />
        <MessageList
          playKey="group"
          messages={day.group.messages}
          groupMode
          footer={
            <button
              onClick={() => setGroupDone(true)}
              className="font-bebas mx-auto mt-2 block border-2 border-noir bg-acid px-5 py-2 text-lg uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-acid"
            >
              Open chat with Jenny →
            </button>
          }
        />
      </>
    )
  }

  /* ---- dm screen ---- */
  function onBatchComplete() {
    if (phase === 'scene') {
      setPhase(needsWebsite && !websiteSeen ? 'await_website' : 'choosing')
    } else if (phase === 'continue' || phase === 'suspicious' || phase === 'direct') {
      // never auto-advance — let the player read the last message, then tap to proceed
      setPhase('handoff')
    }
  }

  function choose(idx, branch) {
    resolveRef.current = { branch, idx }
    const chosen = day.choices[idx]
    const lucasBubble = { id: pickId(dayNumber, idx), sender: 'lucas', text: chosen.text }

    if (branch === 'escape_direct') {
      setMessages((m) => [...m, lucasBubble])
      setPhase('direct')
    } else if (branch === 'escape_suspicious') {
      setMessages((m) => [...m, lucasBubble, ...day.suspiciousExchanges])
      setPhase('suspicious')
    } else {
      // continue — apply this day's deposit so the balance animates as Lucas "sends"
      const delta = day.balanceDeltaOnContinue || 0
      if (delta) setBalance(balance + delta)
      setMessages((m) => [...m, lucasBubble, ...day.continueMessages])
      setPhase('continue')
    }
  }

  const linkFooter =
    phase === 'await_website' ? (
      <button
        onClick={(e) => { e.stopPropagation(); setPhase('website') }}
        className="font-body mt-2 flex items-center gap-2 rounded-2xl rounded-bl-sm border-2 border-noir bg-bone px-3.5 py-2.5 text-left text-[14px] font-medium text-noir underline decoration-warn decoration-2 underline-offset-2"
      >
        <Link2 className="h-4 w-4 text-warn" /> taskearns-sg.com — tap to open & log in
      </button>
    ) : null

  return (
    <>
      <ChatHeader name={day.contact.name} sub={day.contact.sub} onBack={() => {}} />
      <BalanceWidget balance={balance} />
      <MessageList
        playKey="dm"
        messages={messages}
        onBalance={setBalance}
        onComplete={onBatchComplete}
        footer={linkFooter}
      />

      {phase === 'choosing' && (
        <ChoicePanel prompt={day.choicePrompt} choices={day.choices} onChoose={choose} />
      )}

      {phase === 'handoff' && (
        <motion.div
          initial={reduce ? false : { y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-t-2 border-noir bg-bone px-3 py-3"
        >
          <button
            onClick={() => onResolve(resolveRef.current.branch, resolveRef.current.idx)}
            className="font-bebas w-full border-2 border-noir bg-noir py-3 text-xl uppercase tracking-wide text-paper transition-colors hover:bg-acid hover:text-noir"
          >
            {resolveRef.current.branch === 'continue' && dayNumber < 7
              ? `Continue to Day ${dayNumber + 1} →`
              : 'See what happened →'}
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {phase === 'website' && (
          <FakeWebsiteModal
            onClose={() => { setWebsiteSeen(true); setPhase('choosing') }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

/* ============================ orchestrator ============================ */
export default function ScamSimulation({ onComplete, onClose }) {
  const [state, dispatch] = useReducer(reducer, undefined, freshState)
  const [resume] = useState(() => resumableRun())
  const emittedRef = useRef(false)

  // persist every change (but not the intro — so a resumable run isn't clobbered before the user chooses)
  useEffect(() => { if (state.phase !== 'intro') saveRun(state) }, [state])

  // fire the mission-board completion callback once, when an ending is reached
  useEffect(() => {
    if (state.outcome && !emittedRef.current) {
      emittedRef.current = true
      onComplete?.(completionPayload(state))
    }
  }, [state.outcome]) // eslint-disable-line react-hooks/exhaustive-deps

  function resolveDay(branch, choiceIndex) {
    dispatch({ type: 'CHOOSE', branch, choiceIndex })
  }
  function playAgain() {
    emittedRef.current = false
    clearRun()
    dispatch({ type: 'RESTART' })
  }

  const ending = state.outcome ? getEnding(state.outcome) : null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] overflow-hidden bg-noir"
    >
      {/* exit affordance — visible during immersive play (intro/ending/review have their own) */}
      {(state.phase === 'day' || state.phase === 'day_transition') && (
        <button
          onClick={onClose}
          aria-label="Exit simulation"
          className="font-mono absolute right-3 top-3 z-[130] inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur hover:bg-black/75"
        >
          <X className="h-3.5 w-3.5" /> Exit
        </button>
      )}

      <div className="h-full w-full overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* INTRO */}
          {state.phase === 'intro' && (
            <motion.div key="intro" className="min-h-full" exit={{ opacity: 0 }}>
              <SimulationIntro
                resumeDay={resume?.currentDay}
                onResume={() => dispatch({ type: 'RESUME', state: resume })}
                onBegin={() => dispatch({ type: 'BEGIN' })}
              />
            </motion.div>
          )}

          {/* DAY TRANSITION */}
          {state.phase === 'day_transition' && (
            <DayTransitionCard
              key={`t${state.currentDay}`}
              day={state.currentDay}
              onDone={() => dispatch({ type: 'ENTER_DAY' })}
            />
          )}

          {/* INTERACTIVE DAY */}
          {state.phase === 'day' && (
            <motion.div key={`day${state.currentDay}`} className="grid min-h-full place-items-center p-0 sm:p-4" exit={{ opacity: 0 }}>
              <TelegramFrame>
                <DayChat
                  key={state.currentDay}
                  dayNumber={state.currentDay}
                  balance={state.currentBalance}
                  dispatch={dispatch}
                  onResolve={resolveDay}
                />
              </TelegramFrame>
            </motion.div>
          )}

          {/* ENDING */}
          {state.phase === 'ending' && ending && (
            <motion.div key="ending" className="min-h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EndingScreen
                ending={ending}
                onReview={() => dispatch({ type: 'GO_REVIEW' })}
                onReplay={playAgain}
                onClose={onClose}
              />
            </motion.div>
          )}

          {/* REVIEW */}
          {state.phase === 'review' && (
            <motion.div key="review" className="min-h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ReviewScreen
                state={state}
                onBack={() => dispatch({ type: 'BACK_TO_ENDING' })}
                onClose={onClose}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
