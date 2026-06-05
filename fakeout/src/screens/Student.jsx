import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import TopBar from '../components/TopBar'
import { Button, Arrow } from '../components/ui'
import { setSession } from '../session'
import { joinSession } from '../store'

const LEN = 6 // e.g. SHLD7K

export default function Student() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [code, setCode] = useState(Array(LEN).fill(''))
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const inputs = useRef([])

  const codeStr = code.join('')
  const ready = codeStr.length === LEN && nickname.trim().length >= 2

  function bump() {
    setShake(true)
    setTimeout(() => setShake(false), 450)
  }

  function setChar(i, raw) {
    const v = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-1)
    setError('')
    setCode((prev) => {
      const next = [...prev]
      next[i] = v
      return next
    })
    if (v && i < LEN - 1) inputs.current[i + 1]?.focus()
  }

  function onKeyDown(i, e) {
    if (e.key === 'Backspace' && !code[i] && i > 0) inputs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < LEN - 1) inputs.current[i + 1]?.focus()
  }

  function onPaste(e) {
    e.preventDefault()
    const chars = e.clipboardData.getData('text').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, LEN).split('')
    if (!chars.length) return
    const next = Array(LEN).fill('')
    chars.forEach((c, idx) => (next[idx] = c))
    setCode(next)
    inputs.current[Math.min(chars.length, LEN - 1)]?.focus()
  }

  function submit(e) {
    e.preventDefault()
    if (!ready) { bump(); return }
    const res = joinSession(codeStr, nickname.trim())
    if (!res.ok) { setError(res.error); bump(); return }
    setSession({ role: 'Student', nickname: nickname.trim(), code: codeStr, studentId: res.studentId })
    navigate('/waiting')
  }

  return (
    <div className="min-h-screen bg-paper text-noir">
      <TopBar role="Student" />

      <main className="ed-noise relative grid min-h-[calc(100vh-5.5rem)] place-items-center px-5 py-12">
        {/* halftone flourish */}
        <span className="ed-halftone pointer-events-none absolute right-10 top-10 hidden h-28 w-28 rotate-6 opacity-50 lg:block" aria-hidden="true" />

        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, x: shake && !reduce ? [0, -8, 8, -6, 6, 0] : 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], x: { duration: 0.45 } }}
          className="ed-print relative w-full max-w-md border-2 border-noir bg-bone p-8 sm:p-10"
        >
          <p className="font-mono mb-5 text-[10px] uppercase tracking-[0.25em] text-stone">Form SS-01 // Student entry</p>

          <h1 className="font-bebas text-4xl uppercase leading-[0.95] text-noir">
            Enter the code your{' '}
            <span className="-rotate-1 inline-block bg-acid px-1.5 text-noir">teacher shared</span>
          </h1>
          <p className="font-mono mt-3 text-xs text-stone">Join the live session, then pick a nickname.</p>

          {/* class code */}
          <div className="mt-8">
            <label className="font-mono mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-noir">
              Class code
            </label>
            <div className="flex items-center justify-between gap-2">
              {code.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    ref={(el) => (inputs.current[i] = el)}
                    value={c}
                    onChange={(e) => setChar(i, e.target.value)}
                    onKeyDown={(e) => onKeyDown(i, e)}
                    onPaste={onPaste}
                    inputMode="text"
                    autoCapitalize="characters"
                    aria-label={`Class code character ${i + 1}`}
                    className={`font-mono h-14 w-11 border-2 bg-paper text-center text-2xl font-bold text-noir caret-warn transition-colors duration-150 focus:bg-acid/30 focus:outline-none ${
                      c ? 'border-noir' : 'border-noir/40'
                    } focus:border-noir`}
                  />
                  {i === 3 && <span className="font-bebas text-3xl text-noir">-</span>}
                </div>
              ))}
            </div>
          </div>

          {/* nickname */}
          <div className="mt-7">
            <label htmlFor="nick" className="font-mono mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-noir">
              Pick a nickname
            </label>
            <input
              id="nick"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.slice(0, 16))}
              placeholder="Alex_92"
              className="font-mono w-full border-2 border-noir bg-paper px-4 py-3.5 text-noir placeholder:text-stone/60 focus:bg-acid/20 focus:outline-none"
            />
            <p className="font-mono mt-2 text-[10px] uppercase tracking-wider text-stone">
              Teacher sees a nickname + coded ID — never personal data.
            </p>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono mt-5 flex items-center gap-2 border-2 border-warn bg-warn/10 px-3 py-2.5 text-sm font-medium text-warn"
            >
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </motion.p>
          )}

          <Button as="button" type="submit" variant="primary" className="mt-7 w-full" disabled={!ready}>
            Join session <Arrow />
          </Button>
        </motion.form>
      </main>
    </div>
  )
}
