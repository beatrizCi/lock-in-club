import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Icon, Mark } from '../../components/art/Icons'
import { AppWindow } from '../../components/os/AppWindow'
import { Card, TextArea, TextField } from '../../components/ui'
import { useAccount } from '../../state/session'

export function Invite() {
  const { t } = useTranslation()
  const { account, notify } = useAccount()
  const [edited, setEdited] = useState<string | null>(null)
  const [options, setOptions] = useState(false)
  const message = edited ?? t('invite.defaultMessage') // follows the language until edited
  const code = account.user.inviteCode
  const link = `https://lockin.example/join/${code}` // the Go server will own this URL
  const signature = account.preferences.showNameOnInvites ? t('invite.from', { name: account.user.firstName }) : ''
  const full = [message, signature, link].filter(Boolean).join('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      notify('common.copied')
    } catch {
      notify('common.copyFailed')
    }
  }

  async function share() {
    if (navigator.share && window.self === window.top) {
      try {
        await navigator.share({ title: t('invite.subject'), text: message, url: link })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    setOptions(true)
  }

  return (
    <AppWindow title={t('invite.title')} size="lg">
      <p className="mt-0 text-sm text-muted">{t('invite.lead')}</p>
      <div className="grid items-start gap-6 @4xl:grid-cols-[1.4fr_1fr]">
        <div className="wallpaper rounded-xl p-4 @xl:p-8">
          <article aria-label={t('invite.postcard')} className="grid gap-4 rounded-lg bg-surface p-5 text-ink shadow-xl @xl:-rotate-1 @xl:grid-cols-[1.4fr_1fr]">
            <div className="min-w-0 @xl:border-r @xl:border-line @xl:pr-4">
              <p className="m-0 font-display text-3xl font-bold uppercase">{t('invite.dear')}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{message}</p>
              <p className="m-0 text-sm font-bold text-accent">{signature}</p>
            </div>
            <div className="flex flex-col items-center justify-between gap-3">
              <Icon name="invite" className="w-16 self-end" />
              <p className="m-0 flex items-center gap-2 font-bold"><Mark className="w-7 text-accent" />{t('brand.name')}</p>
              <p className="m-0 break-all text-center text-[.65rem] text-muted">{link}</p>
            </div>
          </article>
        </div>
        <Card>
          <div className="flex flex-col gap-3">
            <TextArea label={t('invite.message')} rows={4} maxLength={240} value={message} onChange={(e) => setEdited(e.target.value)} />
            <TextField label={t('invite.link')} readOnly value={link} onFocus={(e) => e.target.select()} />
            <button type="button" className="btn btn-primary" onClick={copy}>{t('invite.copyLink')}</button>
            <button type="button" className="btn btn-soft" onClick={share}>{t('invite.share')}</button>
            {options && (
              <p className="m-0 flex flex-wrap justify-center gap-3 text-xs">
                <a className="link" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(full)}`}>{t('invite.whatsapp')}</a>
                <a className="link" href={`mailto:?subject=${encodeURIComponent(t('invite.subject'))}&body=${encodeURIComponent(full)}`}>{t('invite.emailShare')}</a>
              </p>
            )}
            <p className="m-0 bg-soft p-2 text-[.7rem]">{t('invite.simulated')}</p>
            <Link to={`/join/${code}`} className="btn btn-ghost">{t('invite.preview')}</Link>
            <p className="m-0 text-[.7rem] text-muted">🔒 {t('invite.privacy')}</p>
          </div>
        </Card>
      </div>
    </AppWindow>
  )
}
