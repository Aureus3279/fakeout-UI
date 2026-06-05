/**
 * Mission catalogue. Cards are identified by DIFFICULTY (not scam names).
 * `cat` is the harm-type the engine trains (not a specific scam) and stays generic.
 * Future: each mission gets a gif/3D visual dropped into the card's visual slot.
 */
export const MISSIONS = [
  { id: 'm1', n: 1, diff: 'Hard', cat: 'Scam Defence', assigned: true },
  { id: 'm2', n: 2, diff: 'Medium', cat: 'Misinformation', assigned: true },
  { id: 'm3', n: 3, diff: 'Easy', cat: 'Cyberbullying', assigned: true },
  { id: 'm4', n: 4, diff: 'Easy', cat: 'Manipulated Media' },
  { id: 'm5', n: 5, diff: 'Medium', cat: 'Smishing' },
  { id: 'm6', n: 6, locked: true },
  { id: 'm7', n: 7, locked: true },
  { id: 'm8', n: 8, locked: true },
]

export const PLAYABLE = MISSIONS.filter((m) => !m.locked)
export const TOTAL_PLAYABLE = PLAYABLE.length

/** difficulty → editorial styling */
export const DIFF = {
  Easy: { label: 'Easy', badge: 'bg-acid text-noir', bar: 'var(--color-acid)' },
  Medium: { label: 'Medium', badge: 'bg-[#e8a72a] text-noir', bar: '#e8a72a' },
  Hard: { label: 'Hard', badge: 'bg-warn text-paper', bar: 'var(--color-warn)' },
}
