/**
 * SCAM DEFENSE — ending screen (all 15 endings, spec §7).
 *
 * Rendered in the FakeOut editorial style (the debrief moment, back in-world).
 * Escapes read as wins (acid/green), the full-scam ending reads as a loss (warn/red).
 */
import { motion, useReducedMotion } from 'framer-motion'
import {
  ShieldCheck, AlertTriangle, ExternalLink, RotateCw, ArrowLeft, Search, Crosshair,
} from 'lucide-react'
import { RESOURCES } from './content'

function Stat({ label, value, danger }) {
  return (
    <div className="border-2 border-noir bg-bone p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">{label}</p>
      <p className={`font-bebas mt-1 text-4xl leading-none ${danger ? 'text-warn' : 'text-noir'}`}>{value}</p>
    </div>
  )
}

export default function EndingScreen({ ending, onReview, onReplay, onClose }) {
  const reduce = useReducedMotion()
  const escaped = ending.kind === 'escape'
  const Icon = escaped ? ShieldCheck : AlertTriangle
  const accent = escaped ? 'var(--color-acid)' : 'var(--color-warn)'
  const lossLabel = ending.netLoss > 0 ? `−$${ending.netLoss.toLocaleString()}` : '$0'

  return (
    <div className="ed-noise relative min-h-full overflow-y-auto bg-paper text-noir">
      <div className="mx-auto max-w-2xl px-5 py-10">
        {/* result banner */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 20 }}
          className="ed-print border-2 border-noir bg-bone"
        >
          <div className="flex items-center gap-4 border-b-2 border-noir px-5 py-4" style={{ background: accent }}>
            <Icon className="h-9 w-9 shrink-0 text-noir" strokeWidth={2} />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-noir/70">
                Day {ending.day} · {escaped ? 'You got out' : 'Scammed'}
              </p>
              <h1 className="font-bebas text-3xl uppercase leading-none text-noir sm:text-4xl">{ending.headline}</h1>
            </div>
          </div>

          {/* stats */}
          <div className="grid grid-cols-2 gap-3 p-5">
            <Stat label="Final balance" value={`$${ending.balanceFinal.toLocaleString()}`} />
            <Stat label="Net loss" value={lossLabel} danger={ending.netLoss > 0} />
          </div>
        </motion.div>

        {/* narrative */}
        <motion.p
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="font-body mt-6 text-[15px] leading-relaxed text-noir/90"
        >
          {ending.narrative}
        </motion.p>

        {/* primary tactic */}
        <div className="mt-5 flex items-start gap-3 border-2 border-noir bg-bone p-4">
          <Crosshair className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-stone">Primary tactic</p>
            <p className="font-bebas text-xl uppercase leading-tight text-noir">{ending.primaryTactic}</p>
          </div>
        </div>

        {/* lesson */}
        <div className="mt-4 border-l-4 border-warn bg-acid/15 p-4">
          <p className="font-mono mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-stone">The lesson</p>
          <p className="font-body text-[14px] leading-relaxed text-noir">{ending.lesson}</p>
        </div>

        {/* resources */}
        <div className="mt-6">
          <h2 className="font-bebas mb-3 text-2xl uppercase tracking-wide text-noir">If this happens to you</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {RESOURCES.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono group flex items-center justify-between gap-2 border-2 border-noir bg-bone px-3 py-2.5 text-[12px] font-bold uppercase tracking-wider text-noir transition-colors hover:bg-noir hover:text-paper"
              >
                <span className="flex items-center gap-2"><Search className="h-3.5 w-3.5" /> {r.label}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-60" />
              </a>
            ))}
          </div>
        </div>

        {/* actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onReview}
            className="font-bebas group inline-flex flex-1 items-center justify-center gap-2 border-2 border-noir bg-acid px-6 py-3 text-2xl uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-acid"
          >
            Review what happened
            <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
          <button
            onClick={onReplay}
            className="font-bebas inline-flex items-center justify-center gap-2 border-2 border-noir bg-transparent px-6 py-3 text-2xl uppercase tracking-wide text-noir transition-colors hover:bg-noir hover:text-paper"
          >
            <RotateCw className="h-5 w-5" /> Play again
          </button>
        </div>
        <button
          onClick={onClose}
          className="font-mono mx-auto mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-stone hover:text-noir"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to mission board
        </button>
      </div>
    </div>
  )
}
