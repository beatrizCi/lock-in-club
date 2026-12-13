// Desktop icons: photos where provided, original drawings otherwise.
// All are decorative: the label next to each one names it.
import type { ReactNode } from 'react'

export type IconName =
  | 'rituals' | 'training' | 'walking' | 'workoutShelf' | 'journal' | 'goals' | 'reflection' | 'progress'
  | 'library' | 'shelf' | 'playground' | 'profile' | 'invite' | 'settings' | 'challenge' | 'habits' | 'preview' | 'join' | 'login'

const sheet = (fill: string, lines: string) => (
  <>
    <rect x="17" y="10" width="44" height="56" rx="3" fill="#d9d4c8" transform="rotate(-8 39 38)" />
    <rect x="20" y="12" width="44" height="56" rx="3" fill={fill} />
    <path d="M28 28h28M28 38h28M28 48h18" stroke={lines} strokeWidth="3" strokeLinecap="round" />
  </>
)

const folder = (back: string, front: string, mark: ReactNode) => (
  <>
    <path d="M8 22a6 6 0 0 1 6-6h17l7 8h28a6 6 0 0 1 6 6v30H8Z" fill={back} />
    <rect x="8" y="30" width="64" height="36" rx="6" fill={front} />
    <g transform="translate(40 48)">{mark}</g>
  </>
)

const ICONS: Record<IconName, ReactNode> = {
  rituals: (
    <>
      <path d="M24 14h32l-4 50a6 6 0 0 1-6 5H34a6 6 0 0 1-6-5Z" fill="#fff" opacity=".55" />
      <path d="M27 34h26l-2.5 30a5 5 0 0 1-5 4.5h-11a5 5 0 0 1-5-4.5Z" fill="#6fc3f0" />
      <path d="M24 14h32l-4 50a6 6 0 0 1-6 5H34a6 6 0 0 1-6-5Z" fill="none" stroke="#fff" strokeWidth="2.5" />
      <circle cx="37" cy="48" r="2.5" fill="#fff" /><circle cx="44" cy="56" r="1.8" fill="#fff" />
    </>
  ),
  // A 1970s running shoe: cream leather, two stripes and a gum sole.
  walking: (
    <>
      <path d="M8 52c0-10 2-19 8-22l11 3c3 6 9 7 14 4 6 7 15 11 24 13 6 1 9 5 9 10v2H8Z" fill="#f1e6cf" />
      <path d="M8 52c0-10 2-19 8-22l5 1c-3 8-2 16 2 24L8 57Z" fill="#a8483a" />
      <path d="M26 58c6-9 14-15 24-17M36 59c6-8 13-12 21-13" fill="none" stroke="#a8483a" strokeWidth="4" strokeLinecap="round" />
      <path d="M31 36l7 8M37 37l7 8M43 41l5 6" stroke="#6d6252" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M61 51c7 1 12 3 13 9H60Z" fill="#d8c39c" />
      <path d="M6 57h68v3c0 4-3 7-7 7H12c-4 0-6-3-6-6Z" fill="#b98550" />
      <path d="M8 57h66" stroke="#fffaf0" strokeWidth="3" />
    </>
  ),
  training: (
    <>
      <rect x="22" y="36" width="36" height="8" rx="3" fill="#c9ced8" />
      {[[10, 26, 28], [18, 20, 40], [54, 20, 40], [62, 26, 28]].map(([x, y, h]) => <rect key={x} x={x} y={y} width="8" height={h} rx="3.5" fill="#2b2f3a" />)}
    </>
  ),
  // A cast-iron dumbbell with a knurled chrome handle.
  workoutShelf: (
    <g transform="rotate(-24 40 40)">
      <rect x="20" y="35" width="40" height="10" rx="3" fill="#cdd1da" />
      <path d="M31 35v10M36 35v10M41 35v10M46 35v10" stroke="#8a8f9c" strokeWidth="1.6" />
      {[9, 55].map((x) => (
        <g key={x}>
          <rect x={x} y="20" width="16" height="40" rx="7" fill="#2b2d35" />
          <rect x={x + 3} y="25" width="3.5" height="30" rx="1.7" fill="#5b5f6c" />
        </g>
      ))}
      <rect x="4" y="30" width="7" height="20" rx="3" fill="#41444f" /><rect x="69" y="30" width="7" height="20" rx="3" fill="#41444f" />
    </g>
  ),
  journal: (
    <>
      <rect x="16" y="10" width="44" height="60" rx="4" fill="#23262f" />
      <rect x="22" y="14" width="44" height="56" rx="3" fill="#8fa9cf" />
      {[22, 32, 42, 52, 62].map((y) => <circle key={y} cx="27" cy={y} r="2" fill="#e8edf5" />)}
      <path d="M54 58 70 22" stroke="#14161c" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  goals: (
    <>
      <circle cx="40" cy="40" r="30" fill="#f4f1ea" /><circle cx="40" cy="40" r="21" fill="#d9553f" />
      <circle cx="40" cy="40" r="12" fill="#f4f1ea" /><circle cx="40" cy="40" r="5" fill="#d9553f" />
      <path d="M42 38 66 14m-8 0h8v8" stroke="#2b2f3a" strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  ),
  reflection: (
    <>
      <rect x="14" y="16" width="42" height="42" rx="2" fill="#f7e29a" transform="rotate(-9 35 37)" />
      <g transform="rotate(5 45 43)">
        <rect x="24" y="22" width="42" height="42" rx="2" fill="#fdf0bd" />
        <path d="M33 37h24M32 46h24M31 55h14" stroke="#8a7a3a" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  ),
  progress: (
    <>
      <rect x="12" y="14" width="56" height="52" rx="8" fill="#fff" />
      <rect x="22" y="44" width="8" height="14" rx="2" fill="#8fa9cf" /><rect x="36" y="34" width="8" height="24" rx="2" fill="#4f74b3" />
      <rect x="50" y="24" width="8" height="34" rx="2" fill="#23407a" />
    </>
  ),
  library: (
    <>
      <rect x="14" y="54" width="52" height="11" rx="2" fill="#7d8b6a" /><rect x="18" y="43" width="46" height="11" rx="2" fill="#e8dcc2" />
      <rect x="12" y="32" width="54" height="11" rx="2" fill="#c9795f" /><rect x="20" y="21" width="44" height="11" rx="2" fill="#4f627e" />
      <path d="M20 59.5h32M24 48.5h26M18 37.5h34M26 26.5h24" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
    </>
  ),
  shelf: (
    <>
      <rect x="16" y="18" width="11" height="42" rx="2" fill="#c9795f" /><rect x="28" y="24" width="9" height="36" rx="2" fill="#e8dcc2" />
      <rect x="38" y="14" width="12" height="46" rx="2" fill="#4f627e" /><rect x="53" y="22" width="10" height="39" rx="2" fill="#7d8b6a" transform="rotate(12 58 60)" />
      <rect x="8" y="60" width="64" height="7" rx="2" fill="#8a6a4a" />
    </>
  ),
  playground: (
    <>
      <circle cx="28" cy="22" r="10" fill="#f4f1ea" /><path d="M20 34h16l-3 8 8 22H15l8-22Z" fill="#f4f1ea" /><rect x="12" y="62" width="32" height="8" rx="3" fill="#d9d4c8" />
      <path d="M46 38h9a5 5 0 1 1 9 0h9v11a5 5 0 1 0 0 9v12H46V58a5 5 0 1 0 0-9Z" fill="#d9553f" />
    </>
  ),
  profile: folder('#6ea3d6', '#93c2ee', <><circle cy="-5" r="6" fill="#2d5d92" /><path d="M-11 12a11 9 0 0 1 22 0Z" fill="#2d5d92" /></>),
  invite: (
    <>
      <rect x="10" y="20" width="60" height="42" rx="5" fill="#fbf7ee" />
      <path d="M12 24 40 45 68 24" fill="none" stroke="#c9bfa8" strokeWidth="3" />
      <circle cx="40" cy="45" r="8" fill="#c8483a" />
    </>
  ),
  settings: (
    <>
      <circle cx="40" cy="40" r="23" fill="none" stroke="#b8bfcc" strokeWidth="11" strokeDasharray="9 9.06" />
      <circle cx="40" cy="40" r="20" fill="#cfd5df" /><circle cx="40" cy="40" r="8" fill="#515868" />
    </>
  ),
  challenge: (
    <>
      <rect x="12" y="16" width="56" height="52" rx="8" fill="#fff" /><path d="M12 24a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v8H12Z" fill="#d9553f" />
      <text x="40" y="61" textAnchor="middle" fontSize="30" fontWeight="700" fill="#151a2b" fontFamily="var(--font-display)">30</text>
    </>
  ),
  habits: sheet('#fff', '#8fa9cf'),
  preview: sheet('#eef2f9', '#c2cbdc'),
  join: folder('#d8b36a', '#efd08e', <path d="M-9 0H9M0-9V9" stroke="#7a5a1e" strokeWidth="5" strokeLinecap="round" />),
  login: (
    <>
      <circle cx="30" cy="32" r="16" fill="none" stroke="#e8c573" strokeWidth="9" />
      <path d="M41 43 65 67m-11-10 8-8" stroke="#e8c573" strokeWidth="8" strokeLinecap="round" />
    </>
  ),
}

// Photo icons from public/icons. A name listed here replaces its drawing above.
const PHOTOS: Partial<Record<IconName, string>> = {
  journal: 'journal.png',
  preview: 'journal.png',
  training: 'workout.png',
  reflection: 'papers.png',
  invite: 'invite.png',
  shelf: 'shelf.png',
  goals: 'goals.png',
  playground: 'game.png',
  profile: 'profile.png',
  rituals: 'rituals.png',
  walking: 'walking club.png',
  progress: 'progress.png',
}

export function Icon({ name, className = 'w-16' }: { name: IconName; className?: string }) {
  const look = `drop-shadow-[0_6px_8px_rgb(0_0_0/.25)] ${className}`
  const photo = PHOTOS[name]
  return photo
    ? <img src={`${import.meta.env.BASE_URL}icons/${photo}`} alt="" draggable={false} className={`aspect-square object-contain ${look}`} />
    : <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false" className={look}>{ICONS[name]}</svg>
}

/** The club mark: a closed lock drawn in one weight. */
export const Mark = ({ className = 'w-12' }: { className?: string }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className={className} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
    <path d="M14 21v-4a10 10 0 0 1 20 0v4" />
    <rect x="9" y="21" width="30" height="22" rx="8" />
    <path d="M24 29v6" />
  </svg>
)
