// Thin outline icons for the journal. All decorative: text always sits beside them.
import type { ReactNode } from 'react'
import type { Activity } from '../../content/catalog'

const Line = ({ children, className = 'w-4' }: { children: ReactNode; className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={`flex-none ${className}`}>{children}</svg>
)

export const Bow = () => (
  <svg aria-hidden="true" viewBox="0 0 48 36" fill="none" stroke="#b9857d" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className="w-11">
    <path d="M22 13C16 5 5 2 4 8s9 10 18 7M26 13c6-8 17-11 18-5s-9 10-18 7" />
    <rect x="21" y="11" width="6" height="6" rx="2" />
    <path d="M22 17L13 33M26 17l9 16" />
  </svg>
)

const NAV_ICONS = {
  log: <Line><path d="M12 4v16M4 12h16" /></Line>,
  history: <Line><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /></Line>,
  habits: <Line><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l3 3 5-6" /></Line>,
  progress: <Line><path d="M4 20h16M6 20v-6h3v6M11 20v-9h3v9M16 20V5h3v15" /></Line>,
  walking: <Line><path d="M3 16c0-3 1-7 3-8l3 1c1 2 3 2 5 1 2 3 4 4 7 5 1 0 1 1 1 2v1H3zM3 19h19" /></Line>,
}

export const NavIcon = ({ name }: { name: keyof typeof NAV_ICONS }) => NAV_ICONS[name]

const DUMBBELL = <path d="M7 8v8M4 10v4M17 8v8M20 10v4M7 12h10" strokeWidth="1.8" />
const LOTUS = <path d="M12 6c3 3 3 8 0 11-3-3-3-8 0-11zM12 17c-5 0-8-3-9-7 4 0 7 2 9 7 2-5 5-7 9-7-1 4-4 7-9 7z" />
const SHOE = <path d="M3 16c0-3 1-7 3-8l3 1c1 2 3 2 5 1 2 3 4 4 7 5 1 0 1 1 1 2v1H3z" />

const ACTIVITY_ICONS: Record<Activity, ReactNode> = {
  strength: DUMBBELL,
  pilates: LOTUS,
  yoga: LOTUS,
  walking: SHOE,
  running: SHOE,
  cycling: <><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16l4-7h5l3 7M10 9l3 7H6M9 7h3" /></>,
  swimming: <path d="M3 15c2 0 2 2 4.5 2s2.5-2 4.5-2 2 2 4.5 2 2.5-2 4.5-2M7 12l5-4 3 3M16.5 7.5a1.5 1.5 0 1 0 .1 0" />,
  stretching: <path d="M13 5.5a1.5 1.5 0 1 0 .1 0M5 20l5-5 2-6 3 4 4 1M10 9l-5 2" />,
  dance: <path d="M9 18V6l10-2v12M9 18a2.5 2 0 1 1-.1 0M19 16a2.5 2 0 1 1-.1 0" />,
  other: <path d="M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
}

export const ActivityIcon = ({ activity }: { activity: Activity }) => <Line className="w-5 text-[#b9857d]">{ACTIVITY_ICONS[activity]}</Line>
