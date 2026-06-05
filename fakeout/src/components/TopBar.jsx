import { Link } from 'react-router-dom'
import { Tag } from './ui'

/**
 * Editorial masthead for the in-flow screens.
 *  - role: 'Student' | 'Teacher' shown as a label
 *  - nickname: optional, shown on the right
 *  - rightTag: optional extra label (e.g. "Missions")
 */
export default function TopBar({ role = 'Student', nickname, rightTag }) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-noir bg-paper">
      {/* edition line */}
      <div className="font-mono flex items-center justify-between border-b border-noir/15 px-5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-stone">
        <span>Digital Defence Briefing <span className="text-warn">//</span> Live</span>
        <span className="hidden sm:block">Vol. 01 — Singapore</span>
      </div>
      {/* masthead row */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-bebas text-2xl leading-none tracking-wide" aria-label="FakeOut home">
            <span className="text-noir">FAKEOUT</span><span className="text-warn">!</span>
          </Link>
          {rightTag ? <Tag tone={rightTag}>{rightTag}</Tag> : <Tag tone={role}>{role}</Tag>}
        </div>

        <div className="flex items-center gap-3">
          {nickname && (
            <span className="font-mono hidden text-[11px] uppercase tracking-[0.15em] text-stone sm:inline">
              Student / <span className="font-bold text-noir">{nickname}</span>
            </span>
          )}
          <span
            className="font-bebas grid h-8 w-8 place-items-center border-2 border-noir bg-paper text-base text-noir"
            aria-hidden="true"
          >
            {nickname ? nickname.slice(0, 1).toUpperCase() : '•'}
          </span>
        </div>
      </div>
    </header>
  )
}
