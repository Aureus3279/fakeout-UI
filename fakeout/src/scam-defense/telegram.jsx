/**
 * SCAM DEFENSE — chat UI kit, styled in the FakeOut editorial theme.
 *
 * Newsprint paper background, noir ink, hard noir borders, acid for Lucas's own
 * replies. Reads as a messaging thread but matches the rest of the site
 * (Bebas / Space Mono, ed-print shadow, paper/noir/acid palette).
 *
 * Exports: TelegramFrame, ChatHeader, GroupHeader, BalanceWidget,
 *          ChatBubble (with `reviewMode`), TypingIndicator, MessageList, ChoicePanel
 */
import { useEffect as useFx, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ChevronLeft, MoreVertical, ImageOff, ShieldAlert, Check } from 'lucide-react'
import { FLAG_META } from './content'

/* Editorial palette (matches index.css @theme tokens) */
const ED = {
  paper: '#f1ede1',
  noir: '#16140d',
  bone: '#ffffff',
  acid: '#e4ff1a',
  stone: '#57544a',
  warn: '#e5392b',
}

/* gentle, clearly-visible bubble entrance (slower than the old snappy spring) */
const BUBBLE_IN = {
  initial: { opacity: 0, y: 14, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
}

/* stable colour for a group member's avatar initial (kept for at-a-glance variety) */
const AVATAR_COLORS = ['#e17076', '#7bc862', '#65aadd', '#a695e7', '#ee7aae', '#6ec9cb', '#faa774']
function avatarColor(label = '') {
  let h = 0
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) % AVATAR_COLORS.length
  return AVATAR_COLORS[h]
}
const initialOf = (label = '?') => label.replace(/^[@+]/, '').slice(0, 1).toUpperCase()

/* ============================ frame ============================ */
export function TelegramFrame({ children }) {
  return (
    <div className="grid h-full w-full place-items-center">
      <div
        className="ed-print relative flex h-full max-h-[860px] w-full max-w-[440px] flex-col overflow-hidden border-noir sm:rounded-[20px] sm:border-[3px]"
        style={{ background: ED.paper }}
      >
        {children}
      </div>
    </div>
  )
}

/* ============================ headers ============================ */
export function ChatHeader({ name, sub, onBack }) {
  return (
    <div className="flex items-center gap-2 border-b-2 px-2 py-2.5" style={{ background: ED.noir, color: ED.paper, borderColor: ED.noir }}>
      <button onClick={onBack} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">
        <ChevronLeft className="h-6 w-6" />
      </button>
      <span className="font-bebas grid h-9 w-9 shrink-0 place-items-center text-lg leading-none" style={{ background: ED.acid, color: ED.noir }}>
        {initialOf(name)}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="font-bebas truncate text-[19px] uppercase tracking-wide">{name}</p>
        {sub && <p className="font-mono truncate text-[10px] uppercase tracking-wider text-white/60">{sub}</p>}
      </div>
      <MoreVertical className="h-5 w-5 opacity-70" />
    </div>
  )
}

export function GroupHeader({ name, members, onBack }) {
  return <ChatHeader name={name} sub={`${members} members`} onBack={onBack} />
}

/* ============================ balance widget ============================ */
export function BalanceWidget({ balance }) {
  const reduce = useReducedMotion()
  const prev = useRef(balance)
  const [delta, setDelta] = useState(0)

  useFx(() => {
    const d = balance - prev.current
    prev.current = balance
    if (d !== 0) {
      setDelta(d)
      const t = setTimeout(() => setDelta(0), 1600)
      return () => clearTimeout(t)
    }
  }, [balance])

  const flash = delta !== 0
  return (
    <div className="relative flex items-center justify-between border-b-2 px-4 py-2"
         style={{ background: flash ? (delta > 0 ? '#e7f6e4' : '#fbe3df') : ED.bone, borderColor: ED.noir }}>
      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: ED.stone }}>Your balance</span>
      <div className="flex items-center gap-2">
        <AnimatePresence>
          {flash && (
            <motion.span
              key={balance + '_' + delta}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="font-mono text-[12px] font-bold"
              style={{ color: delta > 0 ? '#0a7d57' : ED.warn }}
            >
              {delta > 0 ? '+' : '−'}${Math.abs(delta).toLocaleString()}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.span
          key={balance}
          initial={reduce ? false : { scale: flash ? 1.16 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="font-bebas text-[22px] leading-none tabular-nums"
          style={{ color: ED.noir }}
        >
          ${balance.toLocaleString()}
        </motion.span>
      </div>
    </div>
  )
}

/* ============================ typing indicator ============================ */
export function TypingIndicator() {
  return (
    <div className="mb-2.5 flex justify-start">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border-2 px-4 py-3" style={{ background: ED.bone, borderColor: ED.noir }}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="block h-2 w-2 rounded-full"
            style={{ background: ED.stone }}
            animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  )
}

/* ============================ flag badge + popover (review only) ============================ */
function FlagBadge({ flag }) {
  const [open, setOpen] = useState(false)
  const meta = FLAG_META[flag.category]
  return (
    <span className="relative inline-block">
      <button
        onClick={() => setOpen((o) => !o)}
        className="font-mono mr-1.5 mt-1.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
        style={{ background: meta.color, color: meta.text }}
      >
        <ShieldAlert className="h-3 w-3" /> {flag.label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute left-0 top-full z-20 mt-1 block w-60 border-2 border-noir bg-bone p-3 text-left shadow-lg"
          >
            <span className="font-mono mb-1 block w-fit px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                  style={{ background: meta.color, color: meta.text }}>
              {meta.label}
            </span>
            <span className="font-bebas block text-base uppercase leading-none text-noir">{flag.label}</span>
            <span className="font-body mt-1 block text-[12px] leading-snug text-stone">{flag.explanation}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ============================ chat bubble ============================ */
export function ChatBubble({ msg, groupMode = false, reviewMode = false, noAnim = false }) {
  const reduce = useReducedMotion()
  const flags = reviewMode ? msg.redFlags : null
  const anim = reduce || reviewMode || noAnim
    ? { initial: false, animate: false, transition: undefined }
    : BUBBLE_IN

  /* system / action note — centred ink pill */
  if (msg.sender === 'system') {
    const isMoney = msg.balanceTo != null
    return (
      <motion.div {...anim} className="my-2.5 flex justify-center">
        <span
          className="font-mono max-w-[88%] rounded-full px-3 py-1 text-center text-[10px] font-bold uppercase tracking-wider"
          style={isMoney
            ? { background: '#0a7d57', color: ED.bone }
            : { background: ED.noir, color: ED.paper }}
        >
          {msg.text}
        </span>
      </motion.div>
    )
  }

  /* platform alert — official-looking notice (not flagged as scam during play) */
  if (msg.sender === 'platform_alert' || msg.isAlert) {
    return (
      <motion.div {...anim} className="my-2.5 flex justify-center">
        <div
          className={`w-[94%] border-2 bg-[#fff7e0] p-3 ${flags ? 'border-l-[6px]' : ''}`}
          style={flags ? { borderColor: ED.noir, borderLeftColor: FLAG_META.exit_block.color } : { borderColor: ED.noir }}
        >
          {msg.senderLabel && (
            <p className="font-mono mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: ED.warn }}>
              <ShieldAlert className="h-3 w-3" /> {msg.senderLabel}
            </p>
          )}
          <p className="font-body text-[13px] leading-snug" style={{ color: ED.noir }}>{msg.text}</p>
          {flags && <div className="mt-1 flex flex-wrap">{flags.map((f) => <FlagBadge key={f.id} flag={f} />)}</div>}
        </div>
      </motion.div>
    )
  }

  const mine = msg.sender === 'lucas'
  const showAvatar = groupMode && !mine
  const flagged = flags && flags.length > 0

  return (
    <motion.div
      {...anim}
      className={`mb-2.5 flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
    >
      {showAvatar && (
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border-2 text-[11px] font-bold text-white"
              style={{ background: avatarColor(msg.senderLabel), borderColor: ED.noir }}>
          {initialOf(msg.senderLabel)}
        </span>
      )}
      <div
        className={`max-w-[78%] border-2 px-3.5 py-2 ${mine ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm'} ${flagged ? 'border-l-[6px]' : ''}`}
        style={{
          background: mine ? ED.acid : ED.bone,
          color: ED.noir,
          borderColor: ED.noir,
          borderLeftColor: flagged ? FLAG_META[flags[0].category].color : ED.noir,
        }}
      >
        {showAvatar && msg.senderLabel && (
          <p className="font-mono mb-0.5 text-[11px] font-bold uppercase tracking-wide" style={{ color: avatarColor(msg.senderLabel) }}>{msg.senderLabel}</p>
        )}

        {msg.isImage ? (
          <div className="overflow-hidden">
            <div className="flex h-36 w-56 max-w-full flex-col items-center justify-center gap-1 border-2 bg-paper text-[#7e8ea0]" style={{ borderColor: ED.noir }}>
              <ImageOff className="h-7 w-7" />
              <span className="font-mono px-3 text-center text-[10px] leading-tight">{msg.imageAlt || 'image'}</span>
            </div>
            {msg.text && <p className="font-body px-0.5 pt-1.5 text-[14px] leading-snug">{msg.text}</p>}
          </div>
        ) : (
          <p className="font-body whitespace-pre-wrap text-[14px] leading-snug">{msg.text}</p>
        )}

        <span className="font-mono mt-0.5 flex items-center justify-end gap-0.5 text-[9px] uppercase tracking-wider" style={{ color: mine ? 'rgba(22,20,13,0.55)' : ED.stone }}>
          {msg.isAutoSent || mine ? 'now' : ''}{mine && <Check className="h-3 w-3" />}
        </span>

        {flagged && <div className="mt-0.5 flex flex-wrap">{flags.map((f) => <FlagBadge key={f.id} flag={f} />)}</div>}
      </div>
    </motion.div>
  )
}

/* ============================ message list (auto-play) ============================ */
/**
 * Plays `messages` sequentially with typing indicators. Tap anywhere to skip.
 * Append-aware: when `messages` grows (same `playKey`), only the new tail animates
 * and onComplete fires again once it catches up. `playKey` resets playback (new screen).
 * Calls onBalance(balance) when a transaction message is revealed.
 */
export function MessageList({ messages, groupMode = false, onBalance, onComplete, footer, playKey = 'default' }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const reportedRef = useRef(-1)
  const scrollRef = useRef(null)
  const onBalanceRef = useRef(onBalance)
  const onCompleteRef = useRef(onComplete)
  onBalanceRef.current = onBalance
  onCompleteRef.current = onComplete

  // reset only when the screen changes
  useFx(() => {
    setShown(0)
    setTyping(false)
    reportedRef.current = -1
  }, [playKey])

  // schedule reveal of message[shown]; re-fire onComplete each time we catch up to a new end
  useFx(() => {
    if (shown >= messages.length) {
      setTyping(false)
      if (reportedRef.current !== messages.length) {
        reportedRef.current = messages.length
        onCompleteRef.current?.()
      }
      return
    }
    const msg = messages[shown]
    // only a human sender "types"; system notes, alerts and Lucas's own messages appear instantly
    const showTyping = msg.sender === 'jenny' || msg.sender === 'unknown' || msg.sender === 'group_member'
    const mine = msg.sender === 'lucas'
    // pacing — your own "sent" replies snap in; the other party takes a beat (then types)
    const lead = msg.delay ?? (
      mine ? 220
        : shown === 0 ? 350
          : msg.sender === 'system' ? 700
            : groupMode ? 950
              : 1300
    )
    const typeMs = msg.typingDuration ?? (groupMode ? 750 : 1100)

    let tType
    const reveal = () => {
      setTyping(false)
      if (msg.balanceTo != null) onBalanceRef.current?.(msg.balanceTo)
      setShown((n) => n + 1)
    }
    const tLead = setTimeout(() => {
      if (showTyping && !reduce) {
        setTyping(true)
        tType = setTimeout(reveal, typeMs)
      } else {
        reveal()
      }
    }, reduce ? 0 : lead)

    return () => { clearTimeout(tLead); clearTimeout(tType) }
  }, [shown, messages, groupMode, reduce])

  // keep pinned to the newest message
  useFx(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [shown, typing, footer])

  const done = shown >= messages.length

  function skip() {
    if (done) return
    for (let i = shown; i < messages.length; i++) {
      if (messages[i].balanceTo != null) onBalanceRef.current?.(messages[i].balanceTo)
    }
    setTyping(false)
    setShown(messages.length)
  }

  return (
    <div
      ref={scrollRef}
      onClick={skip}
      className="ed-noise flex-1 overflow-y-auto px-3 py-3"
      style={{ background: ED.paper }}
    >
      {messages.slice(0, shown).map((m) => (
        <ChatBubble key={m.id} msg={m} groupMode={groupMode} />
      ))}
      <AnimatePresence>{typing && !done && <TypingIndicator key="typing" />}</AnimatePresence>
      {done && footer}
      <div className="h-1" />
    </div>
  )
}

/* ============================ choice panel ============================ */
/** Three neutral responses styled as Lucas's outgoing (acid) bubbles — no branch hints. */
export function ChoicePanel({ prompt, choices, onChoose }) {
  const reduce = useReducedMotion()
  const [picked, setPicked] = useState(null)

  function choose(i) {
    if (picked != null) return
    setPicked(i)
    // brief "sent" beat, then hand off to the chat so the reply lands quickly
    setTimeout(() => onChoose(i, choices[i].branch), reduce ? 0 : 240)
  }

  return (
    <motion.div
      initial={reduce ? false : { y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="border-t-2 px-3 pb-3 pt-3"
      style={{ background: ED.bone, borderColor: ED.noir }}
    >
      {prompt && (
        <p className="font-mono mb-2.5 text-center text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: ED.stone }}>{prompt}</p>
      )}
      <div className="flex flex-col gap-2">
        {choices.map((c, i) => {
          const isPicked = picked === i
          const dim = picked != null && !isPicked
          return (
            <motion.button
              key={i}
              onClick={() => choose(i)}
              disabled={picked != null}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              animate={isPicked && !reduce ? { scale: [1, 1.03, 1] } : {}}
              className={`font-body self-end rounded-2xl rounded-br-sm border-2 px-3.5 py-2.5 text-left text-[14px] leading-snug transition-opacity ${dim ? 'opacity-40' : 'opacity-100'}`}
              style={{ background: ED.acid, color: ED.noir, borderColor: ED.noir, maxWidth: '90%' }}
            >
              {c.text}
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
