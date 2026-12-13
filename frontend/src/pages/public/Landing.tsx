import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { Icon, Mark, type IconName } from '../../components/art/Icons'
import { AppDock } from '../../components/os/AppDock'
import { LanguageSwitcher } from '../../components/LanguageSwitcher'
import { Clock } from '../../components/os/Clock'
import { DesktopIcon } from '../../components/os/DesktopIcon'
import { MinimiseContext, useMinimiseState } from '../../components/os/minimise'
import { AppWindow } from '../../components/os/AppWindow'
import { ACTIVITIES, DECEMBER_CHALLENGE } from '../../content/catalog'
import { useFormat } from '../../lib/format'
import { useSession } from '../../state/session'
import { Shelf } from '../app/Shelf'

/** The front door: a clock, the club's name and a way in. */
export function LockScreen() {
  const { t } = useTranslation()
  const { account } = useSession()
  const navigate = useNavigate()
  const enter = () => void navigate(account ? '/dashboard' : '/explore')

  return (
    <div className="wallpaper on-wall h-full overflow-y-auto">
      <main id="content" className="flex min-h-full flex-col items-center gap-6 px-5 pb-8 pt-4 text-center">
        <LanguageSwitcher className="self-end" />
        <div>
          <p className="m-0 text-sm font-bold"><Clock options={{ weekday: 'short', month: 'short', day: 'numeric' }} /></p>
          <p className="m-0 font-display text-[6.5rem] font-medium leading-none tabular-nums text-white/55 @3xl:text-[11rem]"><Clock options={{ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }} /></p>
        </div>

        <div className="my-auto flex flex-col items-center gap-3">
          <Mark className="w-14" />
          <p className="m-0 text-xl font-bold">{t('brand.name')}</p>
          <p className="m-0 text-[.68rem] uppercase tracking-[.25em] opacity-90">{t('brand.tagline')}</p>
          <h1 className="m-0 mt-4 font-display text-5xl uppercase leading-none @3xl:text-6xl">{t('landing.headline')}</h1>
          <p className="m-0 max-w-md text-sm">{t('landing.subtitle')}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {account ? (
              <Link to="/dashboard" className="btn btn-glass">{t('nav.dashboard')}</Link>
            ) : (
              <>
                <Link to="/register" className="btn !bg-white text-ink">{t('landing.join')}</Link>
                <Link to="/login" className="btn btn-glass">{t('landing.login')}</Link>
              </>
            )}
          </div>
        </div>

        <button type="button" onClick={enter} className="glass rounded-full px-7 py-3 text-[.72rem] uppercase tracking-[.25em] text-white">{t('lock.unlock')}</button>
        <p className="m-0 text-[.65rem] opacity-80">{t('landing.footer')}</p>
      </main>
    </div>
  )
}

const TOPICS = ['challenge', 'habits', 'preview', 'library'] as const

/** The visitor's desktop: each icon explains one part of the club. */
export function Landing() {
  const { t } = useTranslation()
  const { account } = useSession()
  const { date } = useFormat()
  const { topic } = useParams()
  const open = TOPICS.find((x) => x === topic)
  const shelf = topic === 'shelf'
  const minimise = useMinimiseState()
  const member = account ? [['nav.dashboard', '/dashboard', 'rituals']] as const : [['apps.join', '/register', 'join'], ['apps.login', '/login', 'login']] as const

  const icon = (to: string, name: IconName, label: string) => (
    <li key={to} className="w-24">
      <DesktopIcon to={to} icon={name} label={label} size="w-20" />
    </li>
  )

  const habits = [['movement', 'training'], ['water', 'rituals'], ['sleep', 'reflection'], ['own', 'journal']] as const
  const titles = { challenge: t('landing.challengeTitle'), habits: t('landing.habitsTitle'), preview: t('landing.dashboardTitle'), library: t('landing.libraryTitle') }

  return (
    <div className="wallpaper on-wall flex h-full flex-col">
      <header className="flex min-h-10 flex-none items-center gap-3 border-b border-white/20 bg-white/20 px-3 text-[.78rem] backdrop-blur-lg">
        <Link to="/" aria-label={t('brand.home')} className="flex items-center gap-2 font-bold text-white no-underline"><Mark className="w-5" />{t('brand.name')}</Link>
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          {!account && <Link to="/login" className="text-white">{t('landing.login')}</Link>}
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <main id="content" inert={(!!open || shelf) && !minimise.minimised} className="h-full overflow-y-auto">
          <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center gap-10 px-4 py-8">
            <div className="text-center">
              <h1 className="m-0 font-display text-5xl uppercase leading-none @3xl:text-6xl">{t('landing.headline')}</h1>
              <p className="mb-0 mt-3 text-sm">{t('landing.subtitle')}</p>
            </div>
            <ul className="m-0 flex list-none flex-wrap justify-center gap-6 p-0">
              {TOPICS.map((x) => icon(`/explore/${x}`, x, t(`apps.${x}`)))}
              {icon('/explore/shelf', 'shelf', t('apps.shelf'))}
              {member.map(([label, to, name]) => icon(to, name, t(label)))}
            </ul>
            <p className="m-0 text-center text-[.65rem] opacity-80">{t('landing.footer')}</p>
          </div>
        </main>

        <MinimiseContext value={minimise}>
        {shelf && <Shelf closeTo="/explore" />}
        {open && (
          <AppWindow key={open} title={titles[open]} closeTo="/explore" size={open === 'habits' ? 'lg' : 'md'}>
            {open === 'challenge' && (
              <div className="text-center">
                <p className="m-0 font-display text-[9rem] font-bold leading-none text-accent">30</p>
                <p className="text-sm leading-relaxed">{t('landing.challengeText')}</p>
                <p className="text-sm font-bold">{t('landing.challengeDecember', { date: date(DECEMBER_CHALLENGE.startDate, { day: 'numeric', month: 'long' }) })}</p>
              </div>
            )}
            {open === 'habits' && (
              <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-2">
                {habits.map(([key, name]) => (
                  <li key={key} className="flex items-center gap-4 rounded-xl bg-soft p-4">
                    <Icon name={name} className="w-16 flex-none" />
                    <span><strong className="block">{t(`landing.${key}`)}</strong><span className="text-xs text-muted">{t(`landing.${key}Text`)}</span></span>
                  </li>
                ))}
              </ul>
            )}
            {open === 'preview' && (
              <>
                <p className="mt-0 text-sm leading-relaxed">{t('landing.dashboardText')}</p>
                <div aria-hidden="true" className="wallpaper grid grid-cols-[2fr_1fr] gap-4 rounded-xl p-5">
                  <div className="grid grid-cols-3 content-center justify-items-center gap-4">
                    {(['rituals', 'training', 'journal', 'goals', 'profile', 'invite'] as const).map((n) => <Icon key={n} name={n} className="w-12" />)}
                  </div>
                  <div className="space-y-2"><div className="h-8 rounded-lg bg-white/85" /><div className="h-16 rounded-lg bg-white/85" /><div className="h-24 rounded-lg bg-white/85" /></div>
                </div>
              </>
            )}
            {open === 'library' && (
              <>
                <p className="mt-0 text-sm leading-relaxed">{t('landing.libraryText')}</p>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {ACTIVITIES.map((a) => <li key={a} className="rounded-full bg-tint px-4 py-2 text-sm text-accent">{t(`activities.${a}`)}</li>)}
                </ul>
              </>
            )}
            {!account && <Link to="/register" className="btn btn-primary mt-5 w-full">{t('landing.join')}</Link>}
          </AppWindow>
        )}
        </MinimiseContext>
      </div>
      <AppDock shelfTo="/explore/shelf" items={[...TOPICS, 'shelf' as const].map((x) => ({ to: `/explore/${x}`, icon: x, label: t(`apps.${x}`) }))} />
    </div>
  )
}
