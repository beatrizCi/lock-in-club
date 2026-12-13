import { useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { api, type Preferences } from '../../api'
import { AppWindow } from '../../components/os/AppWindow'
import { Avatar, PhotoInput } from '../../components/PhotoInput'
import { Card, Check, Dialog, PasswordField, Select, TextArea, TextField } from '../../components/ui'
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '../../i18n'
import { today } from '../../lib/dates'
import * as v from '../../lib/validate'
import { useAccount } from '../../state/session'

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card title={title} className="mb-4 break-inside-avoid"><div className="flex flex-col items-start gap-3">{children}</div></Card>
)

export function Settings() {
  const { t } = useTranslation()
  const { account, run, notify, language, setLanguage, signOut } = useAccount()
  const navigate = useNavigate()
  const { user, preferences, profile } = account
  const update = (patch: Partial<Preferences>) => run(api.updatePreferences(patch))
  const toggle = (key: 'notifyDaily' | 'notifyWeekly' | 'notifyFriends' | 'showNameOnInvites', label: string) => (
    <Check label={label} checked={preferences[key]} onChange={(e) => update({ [key]: e.target.checked })} />
  )

  return (
    <AppWindow title={t('settings.title')} size="lg">
      <div className="@3xl:columns-2">
        <Section title={t('settings.personal')}><PersonalForm /></Section>
        <Section title={t('settings.picture')}>
          <div className="flex flex-wrap items-center gap-3">
            <Avatar photo={profile.photo} name={profile.displayName} />
            <PhotoInput label={t('profile.uploadPhoto')} onPick={(photo) => void run(api.updateProfile({ photo })).then((ok) => ok && notify('common.saved'))} />
            {profile.photo && <button type="button" className="link text-xs" onClick={() => run(api.updateProfile({ photo: null }))}>{t('profile.removePhoto')}</button>}
          </div>
        </Section>
        <Section title={t('settings.emailTitle')}>
          <p className="m-0 break-all text-xs">{user.email}</p>
          {!user.emailVerified && <Link to="/verify-email" className="link text-xs">{t('auth.verifyTitle')}</Link>}
          <EmailForm />
        </Section>
        <Section title={t('settings.passwordTitle')}><PasswordForm /></Section>
        <Section title={t('settings.language')}>
          <Select label={t('auth.preferredLanguage')} value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
            {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
          </Select>
        </Section>
        <Section title={t('settings.notifications')}>
          {toggle('notifyDaily', t('settings.notifyDaily'))}
          {toggle('notifyWeekly', t('settings.notifyWeekly'))}
          {toggle('notifyFriends', t('settings.notifyFriends'))}
          <p className="m-0 text-[.7rem] text-muted">{t('settings.notifyNote')}</p>
        </Section>
        <Section title={t('settings.measurements')}>
          <Select label={t('settings.units')} value={preferences.units} onChange={(e) => update({ units: e.target.value as Preferences['units'] })}>
            <option value="metric">{t('settings.metric')}</option>
            <option value="imperial">{t('settings.imperial')}</option>
          </Select>
        </Section>
        <Section title={t('settings.privacy')}>
          <p className="m-0 text-[.7rem] text-muted">{t('settings.privateText')}</p>
          {toggle('showNameOnInvites', t('settings.showName'))}
        </Section>
        <Section title={t('settings.export')}><ExportData /></Section>
        <Section title={t('settings.delete')}><DeleteAccount /></Section>
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => signOut(api.logout()).then(() => navigate('/'))}>{t('nav.logout')}</button>
    </AppWindow>
  )
}

function PersonalForm() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const [form, setForm] = useState({ firstName: account.user.firstName, lastName: account.user.lastName })
  const [tried, setTried] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (v.required(form.firstName) || v.required(form.lastName)) return
    if (await run(api.updateUser({ firstName: form.firstName.trim(), lastName: form.lastName.trim() }))) notify('common.saved')
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col items-start gap-3">
      <div className="grid w-full gap-3 @xl:grid-cols-2">
        <TextField label={t('auth.firstName')} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} error={tried ? v.required(form.firstName) : undefined} />
        <TextField label={t('auth.lastName')} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} error={tried ? v.required(form.lastName) : undefined} />
      </div>
      <button type="submit" className="btn btn-primary">{t('common.save')}</button>
    </form>
  )
}

function EmailForm() {
  const { t } = useTranslation()
  const { run, notify } = useAccount()
  const [form, setForm] = useState({ email: '', password: '' })
  const [tried, setTried] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (v.email(form.email) || v.required(form.password)) return
    if (await run(api.changeEmail(form.email, form.password))) {
      notify('settings.emailChanged')
      setForm({ email: '', password: '' })
      setTried(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col items-start gap-3">
      <div className="w-full"><TextField label={t('settings.newEmail')} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={tried ? v.email(form.email) : undefined} /></div>
      <div className="w-full"><PasswordField label={t('auth.currentPassword')} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={tried ? v.required(form.password) : undefined} /></div>
      <button type="submit" className="btn btn-soft">{t('settings.changeEmail')}</button>
    </form>
  )
}

function PasswordForm() {
  const { t } = useTranslation()
  const { notify } = useAccount()
  const empty = { current: '', next: '', confirm: '' }
  const [form, setForm] = useState(empty)
  const [tried, setTried] = useState(false)
  const errors = { current: v.required(form.current), next: v.password(form.next), confirm: v.matches(form.next, form.confirm) }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (errors.current || errors.next || errors.confirm) return
    try {
      await api.changePassword(form.current, form.next)
      notify('settings.passwordChanged')
      setForm(empty)
      setTried(false)
    } catch {
      notify('errors.wrongPassword')
    }
  }

  const field = (key: keyof typeof form, label: string) => (
    <div className="w-full">
      <PasswordField label={label} autoComplete={key === 'current' ? 'current-password' : 'new-password'} value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} error={tried ? errors[key] : undefined} />
    </div>
  )

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col items-start gap-3">
      {field('current', t('auth.currentPassword'))}
      {field('next', t('auth.newPassword'))}
      {field('confirm', t('auth.confirmPassword'))}
      <button type="submit" className="btn btn-soft">{t('settings.changePassword')}</button>
    </form>
  )
}

function ExportData() {
  const { t } = useTranslation()
  const { account, notify } = useAccount()
  const [json, setJson] = useState<string | null>(null)

  if (json === null) {
    return <button type="button" className="btn btn-ghost" onClick={async () => {
      const suggestions = (await api.listSuggestions()).filter((r) => r.mine)
      setJson(JSON.stringify({ ...account, suggestions }, null, 2))
    }}>{t('settings.exportButton')}</button>
  }
  return (
    <>
      <div className="w-full"><TextArea label={t('settings.exportLabel')} readOnly rows={8} value={json} /></div>
      <button type="button" className="btn btn-primary" onClick={() => navigator.clipboard.writeText(json).then(() => notify('common.copied'), () => notify('common.copyFailed'))}>{t('common.copy')}</button>
      {/* Sandboxed previews block downloads, so offer the file only outside a frame. */}
      {window.self === window.top && (
        <a className="link text-xs" download={`lock-in-club-${today()}.json`} href={`data:application/json;charset=utf-8,${encodeURIComponent(json)}`}>{t('settings.download')}</a>
      )}
    </>
  )
}

function DeleteAccount() {
  const { t } = useTranslation()
  const { signOut, notify } = useAccount()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const word = t('settings.deleteWord')

  async function remove(e: FormEvent) {
    e.preventDefault()
    if (typed !== word) return
    setBusy(true)
    await signOut(api.deleteAccount())
    notify('settings.deleted')
    void navigate('/')
  }

  return (
    <>
      <p className="m-0 text-xs">{t('settings.deleteText')}</p>
      <button type="button" className="btn btn-ghost !border-accent !text-accent" onClick={() => { setTyped(''); setOpen(true) }}>{t('settings.deleteButton')}</button>
      <Dialog open={open} title={t('settings.deleteTitle')} onClose={() => setOpen(false)}>
        <p className="text-xs">{t('settings.deleteText')}</p>
        <form onSubmit={remove} className="flex flex-col gap-3">
          <TextField label={t('settings.deleteConfirm', { word })} value={typed} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
            <button type="submit" className="btn !bg-accent text-white disabled:opacity-40" disabled={typed !== word || busy}>{t('settings.deleteFinal')}</button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
