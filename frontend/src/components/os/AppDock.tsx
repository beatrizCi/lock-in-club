import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { Icon, type IconName } from '../art/Icons'

export interface DockItem { to: string; icon: IconName; label: string }

/** The floating dock, with the little computer in the corner that opens the shelf. */
export function AppDock({ items, shelfTo }: { items: DockItem[]; shelfTo: string }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('desktop.dock')} className="relative z-10 flex flex-none justify-center px-3 pb-3">
      <ul className="glass m-0 flex list-none gap-1.5 rounded-2xl p-2 @3xl:gap-3">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} title={item.label} aria-label={item.label}
              className="grid h-9 w-9 place-items-center rounded-xl bg-white/85 transition-transform hover:-translate-y-1 @3xl:h-12 @3xl:w-12">
              <Icon name={item.icon} className="w-7 @3xl:w-10" />
            </NavLink>
          </li>
        ))}
      </ul>
      <Link to={shelfTo} title={t('shelf.window')} aria-label={t('shelf.open')}
        className="absolute bottom-full right-3 transition-transform hover:-translate-y-1 @3xl:bottom-3">
        <RetroMac />
      </Link>
    </nav>
  )
}

const RetroMac = () => (
  <svg aria-hidden="true" viewBox="0 0 48 56" className="w-9 drop-shadow-lg @3xl:w-11">
    <rect x="4" y="2" width="40" height="48" rx="5" fill="#e8e2d0" />
    <rect x="9" y="7" width="30" height="24" rx="3" fill="#2b2f3a" />
    <rect x="11" y="9" width="26" height="20" rx="2" fill="#b9d4cc" />
    <path d="M19 15v4M29 15v4M24 15v7h-2M19 24q5 3 10 0" fill="none" stroke="#2b2f3a" strokeWidth="1.6" />
    <path d="M26 40h13M10 40h4" stroke="#8d8878" strokeWidth="2.2" />
    <rect x="8" y="50" width="32" height="4" rx="1.5" fill="#cfc8b4" />
  </svg>
)
