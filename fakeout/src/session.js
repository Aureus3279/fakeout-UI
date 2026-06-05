/**
 * Minimal client-side session state for the demo flow.
 * (No backend — booth-proof. Swappable for a real API later.)
 */
const KEY = 'fakeout.session'

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

export function setSession(patch) {
  const next = { ...getSession(), ...patch }
  sessionStorage.setItem(KEY, JSON.stringify(next))
  return next
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
}
