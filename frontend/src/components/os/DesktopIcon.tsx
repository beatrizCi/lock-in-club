import { Link } from 'react-router'
import { Icon, type IconName } from '../art/Icons'

export function DesktopIcon({ to, icon, label, size = 'w-16 @3xl:w-20' }: { to: string; icon: IconName; label: string; size?: string }) {
  return (
    <Link to={to} className="group flex flex-col items-center gap-1 text-center text-xs font-semibold text-white no-underline [text-shadow:0_1px_3px_rgb(0_0_0/.5)]">
      <Icon name={icon} className={`${size} transition-transform group-hover:-translate-y-1`} />
      {label}
    </Link>
  )
}
