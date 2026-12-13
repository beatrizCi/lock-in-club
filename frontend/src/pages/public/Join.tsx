import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import { Icon } from '../../components/art/Icons'
import { Screen } from '../../components/os/Screen'
import { useSession } from '../../state/session'

export function Join() {
  const { t } = useTranslation()
  const { code = '' } = useParams()
  const { account } = useSession()
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    void api.getInviter(code).then((inviter) => setName(inviter?.firstName ?? null))
  }, [code])

  return (
    <Screen>
      <div id="content" className="window-in m-auto w-full max-w-md px-4 py-8">
        <div className="rounded-xl bg-surface p-6 text-center text-ink shadow-2xl">
          <Icon name="invite" className="mx-auto w-24" />
          <h1 className="font-display text-4xl uppercase">{t('invite.joinTitle')}</h1>
          <p>{name ? t('invite.joinText', { name }) : t('invite.joinUnknown')}</p>
          {account ? (
            <>
              <p className="text-xs text-muted">{t('invite.signedIn')}</p>
              <Link to="/invite" className="btn btn-ghost">{t('common.back')}</Link>
            </>
          ) : (
            <Link to={`/register?invite=${encodeURIComponent(code)}`} className="btn btn-primary">{t('invite.accept')}</Link>
          )}
        </div>
      </div>
    </Screen>
  )
}

export function NotFound() {
  const { t } = useTranslation()
  return (
    <Screen>
      <div id="content" className="m-auto px-5 py-12 text-center">
        <p className="m-0 font-display text-[8rem] font-bold leading-none opacity-60">404</p>
        <h1>{t('notFound.title')}</h1>
        <Link to="/" className="btn btn-glass">{t('notFound.back')}</Link>
      </div>
    </Screen>
  )
}
