/**
 * SCAM DEFENSE — game state, reducer, persistence and flow logic.
 *
 * GameState (spec §4.1, adapted to JS):
 *   { runId, currentDay, phase, currentBalance, choices[], outcome, startedAt, completedAt }
 *
 * Coarse phases keep the orchestrator simple; the within-day flow
 * (group → scene → website → choice → suspicious) is owned by <DayChat>, which
 * reports balance changes via SET_BALANCE and the day's outcome via CHOOSE.
 *
 *   phase ∈ 'intro' | 'day_transition' | 'day' | 'ending' | 'review'
 *
 * Persistence: localStorage key `scamdefense_run_v1` (spec §11 — no auth in this app).
 */
import { START_BALANCE, getDay, getEnding } from './content'

export const STORAGE_KEY = 'scamdefense_run_v1'
export const TASK_ID = 'scam-defense-simulation'

const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : 'run_' + Math.random().toString(36).slice(2, 10)

/* ---------- factory ---------- */
export function freshState() {
  return {
    runId: uid(),
    currentDay: 1,
    phase: 'intro',
    currentBalance: START_BALANCE,
    choices: [],
    outcome: null,
    startedAt: new Date().toISOString(),
    completedAt: null,
  }
}

/* ---------- reducer ---------- */
export function reducer(state, action) {
  switch (action.type) {
    case 'RESUME':
      // re-enter the saved day from its transition card (clean recap)
      return { ...action.state, phase: 'day_transition' }

    case 'RESTART':
      return { ...freshState(), phase: 'day_transition', currentDay: 1 }

    case 'BEGIN': // intro "Begin" → Day 1 transition card
      return { ...state, phase: 'day_transition', currentDay: 1 }

    case 'ENTER_DAY': // transition card finished → interactive day
      return { ...state, phase: 'day' }

    // balance is owned here; <DayChat> dispatches absolute values as they animate
    case 'SET_BALANCE':
      return { ...state, currentBalance: action.balance }

    // <DayChat> resolved the day with one of the three branches
    case 'CHOOSE': {
      const { choiceIndex, branch } = action
      const day = state.currentDay
      const choices = [...state.choices, { day, branch, choiceIndex }]

      if (branch === 'escape_direct') return finishRun({ ...state, choices }, `escape_direct_day${day}`)
      if (branch === 'escape_suspicious') return finishRun({ ...state, choices }, `escape_suspicious_day${day}`)

      // continue
      if (day === 7) return finishRun({ ...state, choices }, 'full_scam_day7') // no Day 8 — collapse
      return { ...state, choices, currentDay: day + 1, phase: 'day_transition' }
    }

    case 'GO_REVIEW':
      return { ...state, phase: 'review' }

    case 'BACK_TO_ENDING':
      return { ...state, phase: 'ending' }

    default:
      return state
  }
}

// Lock in an outcome and snap the balance to the ending's canonical final value.
function finishRun(state, outcome) {
  const ending = getEnding(outcome)
  return {
    ...state,
    outcome,
    phase: 'ending',
    currentBalance: ending ? ending.balanceFinal : state.currentBalance,
    completedAt: new Date().toISOString(),
  }
}

/* ---------- persistence ---------- */
export function loadRun() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null
  } catch {
    return null
  }
}

export function saveRun(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage full / unavailable — non-fatal for a demo */
  }
}

export function clearRun() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

/** An incomplete run worth offering to resume. */
export function resumableRun() {
  const r = loadRun()
  if (!r || r.outcome !== null) return null
  if (r.phase === 'intro') return null // nothing meaningful happened yet
  return r
}

/* ---------- completion payload for the mission board (spec §2 / §10) ---------- */
export function completionPayload(state) {
  const netLoss = getEnding(state.outcome)?.netLoss ?? 0
  return {
    taskId: TASK_ID,
    outcome: state.outcome,
    netLoss,
    lossAmount: netLoss,
    daysCompleted: state.currentDay,
    completedAt: state.completedAt || new Date().toISOString(),
  }
}

/* =========================================================================
   Transcript builder — reconstructs the exact messages Lucas saw in THIS run,
   in order, for the review replay (spec §8). Deterministic from `choices`.
   ========================================================================= */
export function buildTranscript(state) {
  const out = []
  const push = (m, dayNumber) => out.push({ ...m, dayNumber })

  for (const rec of state.choices) {
    const day = getDay(rec.day)

    if (day.group) day.group.messages.forEach((m) => push(m, day.dayNumber)) // Day 2 group chat
    day.sceneMessages.forEach((m) => push(m, day.dayNumber))                 // main scene

    const chosen = day.choices[rec.choiceIndex]
    push({ id: `${day.dayNumber}_choice`, sender: 'lucas', text: chosen.text }, day.dayNumber)

    if (rec.branch === 'continue') day.continueMessages.forEach((m) => push(m, day.dayNumber))
    else if (rec.branch === 'escape_suspicious') day.suspiciousExchanges.forEach((m) => push(m, day.dayNumber))
  }
  return out
}

/** Unique red flags encountered across the run, in first-seen order (spec §8 tactics summary). */
export function tacticsInRun(state) {
  const seen = new Set()
  const flags = []
  for (const m of buildTranscript(state)) {
    for (const f of m.redFlags || []) {
      if (seen.has(f.id)) continue
      seen.add(f.id)
      flags.push(f)
    }
  }
  return flags
}
