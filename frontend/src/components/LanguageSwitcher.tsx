import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../i18n'
import { useSession } from '../state/session'

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  const { language, setLanguage } = useSession()
  return (
    <div role="group" aria-label={t('a11y.language')} className={`flex flex-none items-center gap-1 text-[.75rem] ${className}`}>
      {LANGUAGES.map((l, i) => (
        <Fragment key={l}>
          {i > 0 && <span aria-hidden="true" className="opacity-40">|</span>}
          <button type="button" lang={l} aria-pressed={language === l} onClick={() => setLanguage(l)}
            className={`border-0 bg-transparent px-1 py-1 uppercase text-current ${language === l ? 'font-bold underline underline-offset-4' : 'opacity-70'}`}>
            {l === 'en' ? 'EN' : 'PT-BR'}
          </button>
        </Fragment>
      ))}
    </div>
  )
}
