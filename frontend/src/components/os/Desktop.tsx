import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { api } from '../../api'
import { MiniChallenge } from '../../features/dashboard/Rituals'
import { ChallengeCalendar } from '../../features/dashboard/ChallengeCalendar'
import { daysBetween, today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { BADGES, challengeEnd, earnedBadges } from '../../lib/progress'
import { useAccount } from '../../state/session'
import { Icon, Mark, type IconName } from '../art/Icons'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { Avatar } from '../PhotoInput'
import { AppDock } from './AppDock'
import { Clock } from './Clock'
import { DesktopIcon } from './DesktopIcon'
import { MinimiseContext, useMinimiseState } from './minimise'
import { ChallengeWidgets, ThemeWidget } from './Widgets'

// Apps whose address differs from their icon name.
const APP_PATHS: Partial<Record<IconName, string>> = { workoutShelf: '/workout-shelf' }
const APPS = ['rituals', 'training', 'walking', 'workoutShelf', 'journal', 'goals', 'progress', 'library', 'shelf', 'playground', 'profile', 'invite', 'settings'] as const satisfies readonly IconName[]
// On wide screens these sit on the left edge instead of among the other apps.
const SIDE = ['profile', 'settings'] as const
const DOCK = ['rituals', 'training', 'workoutShelf', 'walking', 'journal', 'shelf', 'progress', 'invite'] as const
const MENU = [
  { to: '/dashboard', key: 'nav.dashboard' }, { to: '/library', key: 'nav.workouts' }, { to: '/profile', key: 'nav.profile' },
  { to: '/invite', key: 'nav.invite' }, { to: '/settings', key: 'nav.settings' },
] as const

export function Desktop() {
  const { t } = useTranslation()
  const { account, signOut } = useAccount()
  const { date } = useFormat()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const minimise = useMinimiseState()
  const windowOpen = pathname !== '/dashboard' && !minimise.minimised
  const logout = () => signOut(api.logout()).then(() => navigate('/'))

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'greetingMorning' : hour < 18 ? 'greetingAfternoon' : 'greetingEvening'
  const c = account.challenge!
  const day = daysBetween(c.startDate, today()) + 1
  const status =
    day < 1 ? t('dashboard.startsOn', { date: date(c.startDate) })
    : day > c.lengthDays ? t('dashboard.ended', { date: date(challengeEnd(c)) })
    : t('dashboard.dayOf', { day, total: c.lengthDays })
  const earned = earnedBadges(account)

  const links = (
    <>
      {MENU.map((m) => (
        <NavLink key={m.to} to={m.to} end onClick={() => setMenu(false)}
          className={({ isActive }) => `text-[.8rem] text-white no-underline ${isActive ? 'font-bold' : 'opacity-85'}`}>{t(m.key)}</NavLink>
      ))}
      <button type="button" className="border-0 bg-transparent p-0 text-left text-[.8rem] text-white opacity-85" onClick={logout}>{t('nav.logout')}</button>
    </>
  )

  return (
    <div className="wallpaper on-wall flex h-full flex-col">
      <header className="relative z-30 flex min-h-10 flex-none items-center gap-4 border-b border-white/20 bg-white/20 px-3 backdrop-blur-lg">
        <Link to="/dashboard" aria-label={t('desktop.home')} className="flex items-center gap-2 text-[.82rem] font-bold text-white no-underline"><Mark className="w-5" /><span className="hidden @xl:inline">{t('brand.name')}</span></Link>
        <nav aria-label={t('a11y.mainNav')} className="hidden items-center gap-4 @4xl:flex">{links}</nav>
        <div className="ml-auto flex items-center gap-3 text-[.75rem]">
          <LanguageSwitcher />
          <span className="hidden @3xl:inline"><Clock options={{ month: 'short', day: 'numeric' }} /></span>
          <Clock options={{ hour: 'numeric', minute: '2-digit' }} />
          <button type="button" className="glass rounded-lg px-2 py-0.5 text-white @4xl:hidden" aria-expanded={menu} aria-label={t(menu ? 'a11y.closeMenu' : 'a11y.openMenu')} onClick={() => setMenu(!menu)}>•••</button>
        </div>
        {menu && <nav aria-label={t('a11y.mainNav')} className="absolute right-2 top-11 flex min-w-44 flex-col gap-3 rounded-xl bg-ink/95 p-4 @4xl:hidden">{links}</nav>}
      </header>

      <div className="relative min-h-0 flex-1">
        {/* inert keeps keyboard focus out of the desktop while a window is open. */}
        <main id="content" inert={windowOpen} className="h-full overflow-y-auto">
          <div className="flex min-h-full flex-col gap-6 p-4 @5xl:flex-row @5xl:p-6">
            <div className="hidden flex-col justify-center gap-6 @5xl:-ml-6 @5xl:flex">
            <ul aria-label={t('desktop.apps')} className="m-0 flex list-none flex-col gap-2 p-0">
              {SIDE.map((app) => (
                <li key={app}>
                  <NavLink to={`/${app}`} className="glass flex w-20 flex-col items-center gap-1 rounded-r-3xl !border-l-0 py-2 text-[.7rem] font-semibold text-white no-underline transition-[width] hover:w-[5.5rem]">
                    <Icon name={app} className="w-10" />
                    {t(`apps.${app}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <ul aria-label={t('desktop.honors')} className="m-0 flex list-none flex-col gap-2 p-0">
              {BADGES.map((b) => (
                <li key={b} title={t(`profile.badges.${b}`)} className={`glass grid h-11 w-11 place-items-center rounded-r-full text-lg ${earned.has(b) ? '!bg-white text-accent' : 'opacity-60'}`}>
                  <span aria-hidden="true">{earned.has(b) ? '★' : '☆'}</span>
                  <span className="sr-only">{t(`profile.badges.${b}`)}, {t(earned.has(b) ? 'profile.earned' : 'profile.locked')}</span>
                </li>
              ))}
            </ul>
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-center gap-10 @5xl:pt-10">
              <div className="flex max-w-xl flex-col items-center gap-4 text-center @xl:flex-row @xl:text-left">
                <Avatar photo={account.profile.photo} name={account.user.firstName} className="h-24 w-24 text-4xl" />
                <div>
                  <p className="m-0 text-[.68rem] font-bold uppercase tracking-[.2em] opacity-90">{status}</p>
                  <h2 className="m-0 font-display text-4xl uppercase leading-none @3xl:text-5xl">{t(`dashboard.${greeting}`, { name: account.user.firstName })}</h2>
                  <p className="m-0 mt-1 text-sm opacity-90">{account.profile.motivation || t('landing.subtitle')}</p>
                </div>
              </div>
              <ul aria-label={t('desktop.apps')} className="m-0 grid w-full max-w-2xl list-none grid-cols-3 gap-x-3 gap-y-7 p-0 @xl:grid-cols-4">
                {APPS.map((app) => (
                  <li key={app} className={(SIDE as readonly string[]).includes(app) ? '@5xl:hidden' : ''}>
                    <DesktopIcon to={APP_PATHS[app] ?? `/${app}`} icon={app} label={t(`apps.${app}`)} />
                  </li>
                ))}
              </ul>
            </div>

            <aside aria-label={t('desktop.widgets')} className="flex w-full flex-none flex-col gap-3 @xl:mx-auto @xl:max-w-sm @5xl:mx-0 @5xl:w-80">
              <ThemeWidget />
              <ChallengeWidgets />
              <ChallengeCalendar />
              <MiniChallenge />
            </aside>
          </div>
        </main>
        <MinimiseContext value={minimise}><Outlet /></MinimiseContext>
      </div>

      <AppDock shelfTo="/shelf" items={DOCK.map((app) => ({ to: APP_PATHS[app] ?? `/${app}`, icon: app, label: t(`apps.${app}`) }))} />
    </div>
  )
}
