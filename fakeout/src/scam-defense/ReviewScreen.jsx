/**
 * SCAM DEFENSE — review / debrief screen (spec §8).
 *
 *  1. Replays the exact messages from THIS run (the player's branch only).
 *  2. Scammer messages with red flags get an amber highlight + tappable badges
 *     (handled by <ChatBubble reviewMode />).
 *  3. Tactics summary — every unique tactic encountered, one line each.
 *  4. Resources — four links, always shown.
 */
import { ArrowLeft, ExternalLink, Phone } from 'lucide-react'
import { ChatBubble } from './telegram'
import { buildTranscript, tacticsInRun } from './state'
import { getDay, getEnding, FLAG_META, REVIEW_RESOURCES } from './content'

export default function ReviewScreen({ state, onBack, onClose }) {
  const transcript = buildTranscript(state)
  const tactics = tacticsInRun(state)
  const ending = getEnding(state.outcome)

  // group the replay by day for readable separators
  const groups = []
  let cur = null
  for (const m of transcript) {
    if (!cur || cur.day !== m.dayNumber) {
      cur = { day: m.dayNumber, messages: [] }
      groups.push(cur)
    }
    cur.messages.push(m)
  }

  return (
    <div className="ed-noise relative min-h-full overflow-y-auto bg-paper text-noir">
      <div className="mx-auto max-w-2xl px-5 py-8">
        {/* header */}
        <div className="mb-5 border-b-2 border-noir pb-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-stone">Debrief</p>
          <h1 className="font-bebas text-4xl uppercase leading-none text-noir">What really happened</h1>
          <p className="font-mono mt-2 text-[11px] uppercase tracking-wider text-stone">
            The flags were hidden while you played. Tap any{' '}
            <span className="bg-warn px-1 font-bold text-paper">⚠ flag</span> to see the tactic.
          </p>
        </div>

        {/* annotated replay */}
        <div className="ed-noise overflow-hidden border-2 border-noir" style={{ background: '#f1ede1' }}>
          <div className="px-3 py-4">
            {groups.map((g) => (
              <div key={g.day}>
                <div className="my-3 flex items-center gap-3">
                  <span className="h-px flex-1 bg-noir/20" />
                  <span className="font-mono rounded-full bg-noir px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-paper">
                    Day {g.day} — {getDay(g.day).title}
                  </span>
                  <span className="h-px flex-1 bg-noir/20" />
                </div>
                {g.messages.map((m) => (
                  <ChatBubble key={m.id} msg={m} reviewMode groupMode={m.sender === 'group_member'} />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* tactics summary */}
        <div className="mt-7">
          <h2 className="font-bebas mb-1 text-2xl uppercase tracking-wide text-noir">Tactics used on you</h2>
          <p className="font-mono mb-3 text-[10px] uppercase tracking-wider text-stone">
            {tactics.length} {tactics.length === 1 ? 'tactic' : 'tactics'} across {groups.length} {groups.length === 1 ? 'day' : 'days'}
          </p>
          <ul className="space-y-2">
            {tactics.map((f) => {
              const meta = FLAG_META[f.category]
              return (
                <li key={f.id} className="flex items-start gap-3 border-2 border-noir bg-bone p-3">
                  <span className="mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                        style={{ background: meta.color, color: meta.text }}>
                    {meta.label}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bebas text-lg uppercase leading-none text-noir">{f.label}</p>
                    <p className="font-body mt-0.5 text-[13px] leading-snug text-stone">{f.explanation}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* primary tactic recap */}
        {ending && (
          <div className="mt-5 border-2 border-noir bg-noir p-4 text-paper">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">The whole scam in one line</p>
            <p className="font-bebas text-2xl uppercase leading-tight">{ending.primaryTactic}</p>
          </div>
        )}

        {/* resources */}
        <div className="mt-7">
          <h2 className="font-bebas mb-3 text-2xl uppercase tracking-wide text-noir">Report &amp; verify</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {REVIEW_RESOURCES.map((r) => {
              const isTel = r.url.startsWith('tel:')
              return (
                <a
                  key={r.url}
                  href={r.url}
                  target={isTel ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 border-2 border-noir bg-bone px-3 py-2.5 transition-colors hover:bg-noir hover:text-paper"
                >
                  <span>
                    <span className="font-bebas block text-lg uppercase leading-none">{r.label}</span>
                    <span className="font-mono block text-[10px] uppercase tracking-wider text-stone group-hover:text-paper/70">{r.sub}</span>
                  </span>
                  {isTel ? <Phone className="h-4 w-4 opacity-60" /> : <ExternalLink className="h-4 w-4 opacity-60" />}
                </a>
              )
            })}
          </div>
        </div>

        {/* nav */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="font-bebas inline-flex items-center gap-2 border-2 border-noir bg-transparent px-5 py-2.5 text-xl uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-paper"
          >
            <ArrowLeft className="h-4 w-4" /> Back to result
          </button>
          <button
            onClick={onClose}
            className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-stone hover:text-noir"
          >
            Done — back to missions
          </button>
        </div>
      </div>
    </div>
  )
}
