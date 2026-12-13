import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { api, DEMO_MEMBERS, DEMO_PASSWORD } from '../../api'
import { AuthLayout } from '../../components/os/Screen'
import { PasswordField, TextField } from '../../components/ui'
import * as v from '../../lib/validate'
import { errorKey, useSession } from '../../state/session'

export function Login() {
  const { t } = useTranslation()
  const { run } = useSession()
  const { state } = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState<ReturnType<typeof errorKey> | null>(null)
  const [busy, setBusy] = useState(false)

  const validate = () => v.collect({ email: v.email(form.email), password: v.required(form.password) })
  const errors: ReturnType<typeof validate> = submitted ? validate() : {}

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validate()
    setSubmitted(true)
    setFailure(null)
    if (!v.isValid(found)) return v.focusInvalid(e.currentTarget)
    setBusy(true)
    // The error is caught here so it shows next to the form instead of a toast.
    try {
      const account = await api.login(form.email, form.password)
      await run(Promise.resolve(account))
    } catch (error) {
      setFailure(errorKey(error))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('auth.loginTitle')} lead={t('auth.loginLead')}>
      {state?.resetDone && <p role="status" className="bg-soft p-2 text-xs">{t('auth.resetDone')}</p>}
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {failure && <p role="alert" className="m-0 error rounded-lg bg-[#fdecea] p-2 text-xs">{t(failure)}</p>}
        <TextField label={t('auth.email')} type="email" autoComplete="email" value={form.email} error={errors.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <PasswordField label={t('auth.password')} autoComplete="current-password" value={form.password} error={errors.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Link to="/forgot-password" className="link self-end text-[.72rem]">{t('auth.forgot')}</Link>
        <button type="submit" className="btn btn-primary" disabled={busy}>{t(busy ? 'auth.loggingIn' : 'auth.loginButton')}</button>
      </form>
      <p className="text-center text-xs">{t('auth.noAccount')} <Link to="/register" className="link">{t('auth.createLink')}</Link></p>
      <div className="border-t border-dashed border-line pt-3">
        <p className="label m-0">{t('auth.demoTitle')}</p>
        <p className="mb-2 mt-1 text-[.7rem] text-muted">{t('auth.demoText', { password: DEMO_PASSWORD })}</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_MEMBERS.map((m) => (
            <button key={m.id} type="button" className="btn btn-soft" onClick={() => { setForm({ email: m.email, password: DEMO_PASSWORD }); setSubmitted(false); setFailure(null) }}>
              {t('auth.useDemo', { name: m.firstName })}
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  )
}
