import { Link } from 'react-router-dom'

/* ---------- Role tag (newspaper label) ---------- */

const ROLE_STYLES = {
  Student: 'bg-acid text-noir',
  Teacher: 'bg-noir text-paper',
  Missions: 'bg-acid text-noir',
}

export function Tag({ children, tone = 'Student', className = '' }) {
  const tone_ = ROLE_STYLES[tone] || ROLE_STYLES.Student
  return (
    <span
      className={`font-bebas inline-flex items-center border-2 border-noir px-3 py-0.5 text-lg uppercase leading-tight tracking-wide ${tone_} ${className}`}
    >
      {children}
    </span>
  )
}

/* ---------- Buttons (square, hard-edged, editorial) ---------- */

const BTN_BASE =
  'font-bebas group inline-flex items-center justify-center gap-2 border-2 border-noir px-7 py-3 text-2xl uppercase tracking-wide transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'

const BTN_VARIANTS = {
  primary: 'bg-acid text-noir hover:bg-noir hover:text-acid',
  cyan: 'bg-acid text-noir hover:bg-noir hover:text-acid',
  outline: 'bg-transparent text-noir hover:bg-noir hover:text-paper',
  ghost: 'border-transparent !px-2 !py-1 text-base text-stone hover:text-noir',
}

export function Button({ variant = 'primary', as = 'button', to, href, children, className = '', ...rest }) {
  const cls = `${BTN_BASE} ${BTN_VARIANTS[variant]} ${className}`
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>
  const Tag = as
  return <Tag className={cls} {...rest}>{children}</Tag>
}

/* arrow that nudges on hover (use inside Button) */
export function Arrow() {
  return (
    <svg
      className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
