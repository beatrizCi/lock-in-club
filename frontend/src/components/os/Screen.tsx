import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { Mark } from '../art/Icons'

/** A scrolling wallpaper with a slim top bar, for pages outside the desktop. */
export function Screen({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="wallpaper on-wall flex h-full flex-col overflow-y-auto">
      <header className="flex flex-none items-center justify-between px-4 py-3">
        <Link to="/" aria-label={t('brand.home')} className="flex items-center gap-2 text-sm font-bold text-white no-underline">
          <Mark className="w-6" />{t('brand.name')}
        </Link>
        <LanguageSwitcher />
      </header>
      {children}
    </div>
  )
}

export function AuthLayout({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <Screen>
      <div id="content" className="m-auto w-full max-w-md px-4 py-6">
        <div className="window-in overflow-hidden rounded-xl bg-surface text-ink shadow-2xl">
          <div aria-hidden="true" className="flex h-10 items-center gap-1.5 border-b border-line bg-soft px-4">
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />)}
          </div>
          <div className="p-6">
            <div className="mb-5 text-center">
              <Mark className="mx-auto w-10 text-accent" />
              <h1 className="mb-0 mt-2 font-display text-4xl uppercase">{title}</h1>
              <p className="m-0 text-sm text-muted">{lead}</p>
            </div>
            {children}
          </div>
        </div>
        <p className="glass mt-4 rounded-xl p-3 text-xs leading-relaxed">
          <strong className="block">{t('auth.prototypeTitle')}</strong>
          {t('auth.prototypeText')}
        </p>
      </div>
    </Screen>
  )
}
