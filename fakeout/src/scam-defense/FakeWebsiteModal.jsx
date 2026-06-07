/**
 * SCAM DEFENSE — Day 2 fake website modal (spec §6.2).
 *
 * Slides up over the dimmed Telegram chat. Two screens:
 *   1. Login / landing  — pre-filled name, phone input, blue CTA
 *   2. Task dashboard    — $0.00 earnings, 5 tasks with "Start Task"
 *
 * Deliberately a bit "off": generic blue buttons, coin-emoji logo, stock-photo
 * hero placeholder, an entity ("TaskEarns Digital Pte Ltd") that isn't on ACRA.
 * Convincing-but-low-budget. No real validation — it's a prop.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, Lock, Image as ImageIcon } from 'lucide-react'

const TASKS = [
  { id: 't1', name: 'Like & Share — ShopeeFood Post', pay: '$8.00' },
  { id: 't2', name: '5-Star Review — Lazada Electronics', pay: '$12.00' },
  { id: 't3', name: 'Instagram Engagement — FashionBrand', pay: '$10.00' },
  { id: 't4', name: 'Product Rating — Qoo10 Snacks', pay: '$8.00' },
  { id: 't5', name: 'TikTok View Boost — BeautyApp SG', pay: '$15.00' },
]

function BrowserChrome({ onClose }) {
  return (
    <div className="flex items-center gap-2 bg-[#e9eef3] px-3 py-2">
      <div className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      </div>
      <div className="flex flex-1 items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[12px] text-[#5b6b7d]">
        <Lock className="h-3 w-3 text-[#9aa7b5]" />
        <span className="truncate">taskearns-sg.com</span>
      </div>
      <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded hover:bg-black/10">
        <X className="h-4 w-4 text-[#5b6b7d]" />
      </button>
    </div>
  )
}

function LoginScreen({ onSubmit }) {
  const [phone, setPhone] = useState('')
  return (
    <div className="flex-1 overflow-y-auto bg-white">
      {/* hero */}
      <div className="bg-gradient-to-br from-[#2f6fed] to-[#4aa0f0] px-6 py-7 text-white">
        <p className="text-2xl font-extrabold tracking-tight">💰 TaskEarns SG</p>
        <p className="mt-1 text-[15px] font-semibold opacity-95">Earn More. Work Less.</p>
        <p className="text-[13px] opacity-80">Join 10,000+ Members.</p>
        <div className="mt-4 flex h-20 items-center justify-center gap-2 rounded-lg bg-white/15 text-[12px] text-white/80">
          <ImageIcon className="h-5 w-5" /> happy remote workers / stock photo
        </div>
      </div>

      <div className="px-6 py-6">
        <p className="text-[15px] font-bold text-[#15202b]">Your account is ready!</p>
        <p className="mt-0.5 text-[13px] text-[#5b6b7d]">Log in to get started.</p>

        <label className="mt-5 block text-[12px] font-semibold text-[#15202b]">Name</label>
        <input
          value="Lucas Tan"
          readOnly
          className="mt-1 w-full rounded-md border border-[#d3ddea] bg-[#f5f8fb] px-3 py-2.5 text-[14px] text-[#15202b]"
        />

        <label className="mt-4 block text-[12px] font-semibold text-[#15202b]">Phone</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          placeholder="e.g. 9123 4567"
          className="mt-1 w-full rounded-md border border-[#d3ddea] bg-white px-3 py-2.5 text-[14px] text-[#15202b] outline-none focus:border-[#2f6fed]"
        />

        <button
          onClick={onSubmit}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#2f6fed] py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#2257c9]"
        >
          Access My Account <ArrowRight className="h-4 w-4" />
        </button>

        <p className="mt-6 text-center text-[10px] leading-relaxed text-[#9aa7b5]">
          © 2024 TaskEarns Digital Pte Ltd<br />All rights reserved
        </p>
      </div>
    </div>
  )
}

function DashboardScreen({ onReturn }) {
  const [pending, setPending] = useState({})
  const [toast, setToast] = useState(false)

  function startTask(id) {
    if (pending[id]) return
    setPending((p) => ({ ...p, [id]: true }))
    setToast(true)
    setTimeout(() => setToast(false), 2400)
  }

  return (
    <div className="relative flex-1 overflow-y-auto bg-[#f5f8fb]">
      <div className="bg-gradient-to-br from-[#2f6fed] to-[#4aa0f0] px-6 py-5 text-white">
        <p className="text-[17px] font-extrabold">Welcome back, Lucas! 💰</p>
      </div>

      <div className="px-5 py-5">
        {/* earnings */}
        <div className="rounded-xl border border-[#d3ddea] bg-white p-4 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9aa7b5]">Your Earnings</p>
          <p className="mt-1 text-3xl font-extrabold text-[#15202b]">$0.00</p>
          <p className="mt-0.5 text-[11px] text-[#9aa7b5]">Commissions appear after tasks</p>
        </div>

        <p className="mt-5 mb-2 text-[13px] font-bold text-[#15202b]">Your Tasks Today:</p>
        <div className="space-y-2">
          {TASKS.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#d3ddea] bg-white px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-[#15202b]">{t.name}</p>
                <p className="text-[12px] font-bold text-[#0a9d6e]">{t.pay}</p>
              </div>
              {pending[t.id] ? (
                <span className="shrink-0 rounded-md bg-[#fff4e0] px-3 py-1.5 text-[12px] font-semibold text-[#a36a00]">Pending ⏳</span>
              ) : (
                <button
                  onClick={() => startTask(t.id)}
                  className="shrink-0 rounded-md bg-[#2f6fed] px-3 py-1.5 text-[12px] font-bold text-white hover:bg-[#2257c9]"
                >
                  Start Task
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={onReturn}
          className="mt-5 w-full rounded-md border border-[#2f6fed] py-2.5 text-[14px] font-bold text-[#2f6fed] hover:bg-[#2f6fed]/5"
        >
          ← Return to chat
        </button>
      </div>

      {/* inline toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none absolute inset-x-4 bottom-4 rounded-lg bg-[#15202b] px-4 py-2.5 text-center text-[12px] font-medium text-white shadow-lg"
          >
            Task submitted! Commission pending review. (10–30 mins)
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FakeWebsiteModal({ onClose }) {
  const [screen, setScreen] = useState('login') // 'login' | 'dashboard'

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      {/* dimmed chat behind */}
      <motion.div
        className="absolute inset-0 bg-black/45"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="relative flex h-[94%] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl"
      >
        <BrowserChrome onClose={onClose} />
        {screen === 'login'
          ? <LoginScreen onSubmit={() => setScreen('dashboard')} />
          : <DashboardScreen onReturn={onClose} />}
      </motion.div>
    </div>
  )
}
