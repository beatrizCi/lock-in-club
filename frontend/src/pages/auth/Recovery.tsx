import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { api } from '../../api'
import { AuthLayout } from '../../components/os/Screen'
import { PasswordField, TextField } from '../../components/ui'
import * as v from '../../lib/validate'
import { errorKey, useAccount } from '../../state/session'

export function ForgotPassword() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<ReturnType<typeof v.email>>()
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<{ token: string | null } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const found = v.email(email)
    setError(found)
    if (found) return
    setBusy(true)
    const { simulatedToken } = await api.requestPasswordReset(email)
    setSent({ token: simulatedToken })
    setBusy(false)
  }

  return (
    <AuthLayout title={t('auth.forgotTitle')} lead={t('auth.forgotLead')}>
      {sent ? (
        <div role="status">
          <p className="text-sm leading-relaxed">{t('auth.forgotSent', { email })}</p>
          {sent.token && <Link to={`/reset-password?token=${sent.token}`} className="btn btn-soft">{t('auth.openPretendReset')}</Link>}
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <TextField label={t('auth.email')} type="email" autoComplete="email" value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={busy}>{t(busy ? 'auth.sending' : 'auth.forgotButton')}</button>
        </form>
      )}
      <p className="mb-0 text-center text-xs"><Link to="/login" className="link">{t('auth.backToLogin')}</Link></p>
    </AuthLayout>
  )
}

export function ResetPassword() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const token = useSearchParams()[0].get('token') ?? ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState<ReturnType<typeof errorKey> | null>(null)
  const [busy, setBusy] = useState(false)
  const validate = () => v.collect({ password: v.password(form.password), confirm: v.matches(form.password, form.confirm) })
  const errors: ReturnType<typeof validate> = submitted ? validate() : {}

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validate()
    setSubmitted(true)
    if (!v.isValid(found)) return v.focusInvalid(e.currentTarget)
    setBusy(true)
    try {
      await api.resetPassword(token, form.password)
      void navigate('/login', { state: { resetDone: true } })
    } catch (error) {
      setFailure(errorKey(error))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('auth.resetTitle')} lead={t('auth.passwordHint')}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {failure && <p role="alert" className="m-0 error rounded-lg bg-[#fdecea] p-2 text-xs">{t(failure)}</p>}
        <PasswordField label={t('auth.newPassword')} autoComplete="new-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <PasswordField label={t('auth.confirmPassword')} autoComplete="new-password" value={form.confirm} error={errors.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{t(busy ? 'auth.resetting' : 'auth.resetButton')}</button>
      </form>
      <p className="mb-0 text-center text-xs"><Link to="/forgot-password" className="link">{t('auth.forgotButton')}</Link></p>
    </AuthLayout>
  )
}

export function VerifyEmail() {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const [busy, setBusy] = useState(false)
  const { emailVerified, email } = account.user

  return (
    <AuthLayout title={t('auth.verifyTitle')} lead={emailVerified ? t('auth.verified') : t('auth.verifyLead', { email })}>
      {emailVerified ? (
        <Link to={account.journey ? '/dashboard' : '/onboarding'} className="btn btn-primary w-full">{t('auth.continue')}</Link>
      ) : (
        <button type="button" className="btn btn-soft w-full" disabled={busy}
          onClick={async () => { setBusy(true); await run(api.verifyEmail()); setBusy(false) }}>
          {t(busy ? 'auth.verifying' : 'auth.verifyButton')}
        </button>
      )}
    </AuthLayout>
  )
}
