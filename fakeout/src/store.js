/**
 * Live session store — no backend.
 *
 * Teacher and student run in two browser windows on the SAME laptop.
 * State lives in localStorage (shared across tabs of the same origin) and
 * changes are pushed instantly over a BroadcastChannel. A same-tab custom
 * event covers the window that made the change (BroadcastChannel doesn't
 * echo to its own sender).
 *
 * This is intentionally demo-grade and booth-proof: open two tabs at
 * http://localhost:5173 and they sync in real time.
 */
import { useEffect, useState } from 'react'

const LS_KEY = 'fakeout.live'
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('fakeout') : null

/* unambiguous alphabet (no 0/O/1/I) */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function genCode(len = 6) {
  let s = ''
  for (let i = 0; i < len; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  return s
}

function read() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || null
  } catch {
    return null
  }
}

function write(state) {
  localStorage.setItem(LS_KEY, JSON.stringify(state))
  channel?.postMessage({ type: 'update' })
  // same-tab listeners (BroadcastChannel doesn't notify the sender)
  window.dispatchEvent(new Event('fakeout:local'))
}

/* ---------- actions ---------- */

export function getLive() {
  return read()
}

/** Teacher: start a fresh lobby and return it (with its code). */
export function createSession() {
  const state = {
    code: genCode(),
    status: 'lobby', // 'lobby' → 'live'
    students: [],
    createdAt: Date.now(),
    startedAt: null,
  }
  write(state)
  return state
}

/** Student: try to join an active lobby. Returns {ok, studentId?} | {ok:false, error}. */
export function joinSession(rawCode, nickname) {
  const code = String(rawCode || '').toUpperCase().trim()
  const state = read()
  if (!state || !state.status) {
    return { ok: false, error: 'No live session yet — ask your teacher to start one.' }
  }
  if (state.code !== code) {
    return { ok: false, error: "That code doesn't match a live session." }
  }
  const id = 's_' + Math.random().toString(36).slice(2, 8)
  state.students = [...(state.students || []), { id, nickname, joinedAt: Date.now(), lastSeen: Date.now() }]
  write(state)
  return { ok: true, studentId: id }
}

/** Student: leave the session (removes them from the roster). */
export function leaveSession(studentId) {
  if (!studentId) return
  const state = read()
  if (!state) return
  const next = (state.students || []).filter((s) => s.id !== studentId)
  if (next.length === (state.students || []).length) return // nothing to remove
  state.students = next
  write(state)
}

/* ---------- per-student mission progress ---------- */

function patchStudent(studentId, fn) {
  const state = read()
  if (!state || !studentId) return
  state.students = (state.students || []).map((s) =>
    s.id === studentId ? fn({ ...s, progress: s.progress || { completed: [], current: null } }) : s,
  )
  write(state)
}

/** Student begins a mission (shows as in-progress to the teacher). */
export function startMission(studentId, missionId) {
  patchStudent(studentId, (s) => ({ ...s, progress: { ...s.progress, current: missionId } }))
}

/** Student finishes a mission. */
export function completeMission(studentId, missionId) {
  patchStudent(studentId, (s) => {
    const completed = s.progress.completed.includes(missionId)
      ? s.progress.completed
      : [...s.progress.completed, missionId]
    return { ...s, progress: { completed, current: null } }
  })
}

/** Teacher: flip the lobby live. */
export function startSession() {
  const state = read()
  if (!state) return
  state.status = 'live'
  state.startedAt = Date.now()
  write(state)
}

/** Teacher: clear everything (end / reset demo). */
export function resetSession() {
  localStorage.removeItem(LS_KEY)
  channel?.postMessage({ type: 'update' })
  window.dispatchEvent(new Event('fakeout:local'))
}

/* ---------- subscription ---------- */

export function subscribe(cb) {
  const onChange = () => cb(read())
  channel?.addEventListener('message', onChange)
  window.addEventListener('fakeout:local', onChange)
  // cross-tab fallback if BroadcastChannel is unavailable
  const onStorage = (e) => {
    if (e.key === LS_KEY) cb(read())
  }
  window.addEventListener('storage', onStorage)
  return () => {
    channel?.removeEventListener('message', onChange)
    window.removeEventListener('fakeout:local', onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** React hook: live session state, auto-updating across tabs. */
export function useLive() {
  const [state, setState] = useState(getLive)
  useEffect(() => subscribe(setState), [])
  return state
}

/* ---------- presence (heartbeat) ----------
   A student is "connected" while they keep checking in. Refresh just resumes
   the heartbeat (so they never drop); a real tab-close goes silent and the
   teacher drops them after GRACE_MS. */
const GRACE_MS = 15000
const BEAT_MS = 4000

export function isActive(s) {
  return !!s && Date.now() - (s.lastSeen || 0) < GRACE_MS
}

/** quietly stamp this student's lastSeen (no broadcast — teachers poll on a tick) */
export function heartbeat(studentId) {
  if (!studentId) return
  const state = read()
  if (!state) return
  const s = (state.students || []).find((x) => x.id === studentId)
  if (!s) return
  s.lastSeen = Date.now()
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch { /* ignore */ }
}

/** Student screens: keep a heartbeat going while mounted. */
export function useHeartbeat(studentId, active = true) {
  useEffect(() => {
    if (!active || !studentId) return
    heartbeat(studentId)
    const t = setInterval(() => heartbeat(studentId), BEAT_MS)
    return () => clearInterval(t)
  }, [studentId, active])
}

/** Like useLive, but also re-reads on a timer so silent heartbeats + staleness are picked up. */
export function useLiveTick(ms = 3000) {
  const [state, setState] = useState(getLive)
  useEffect(() => {
    const refresh = () => setState(getLive())
    const unsub = subscribe(refresh)
    const t = setInterval(refresh, ms)
    return () => { unsub(); clearInterval(t) }
  }, [ms])
  return state
}

/** Pretty class code: SHLD7K → SHLD-7K */
export function formatCode(code = '') {
  if (code.length <= 4) return code
  return `${code.slice(0, 4)}-${code.slice(4)}`
}
