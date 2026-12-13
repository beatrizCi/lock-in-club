import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import { AuthLayout } from '../../components/os/Screen'
import { Check, Dialog, PasswordField, Select, TextField } from '../../components/ui'
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '../../i18n'
import * as v from '../../lib/validate'
import { errorKey, useSession } from '../../state/session'

export function Register() {
  const { t } = useTranslation()
  const { run, language, setLanguage } = useSession()
  const invite = useSearchParams()[0].get('invite') ?? undefined
  const [inviter, setInviter] = useState<string | null>(null)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' })
  const [accepted, setAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState<ReturnType<typeof errorKey> | null>(null)
  const [busy, setBusy] = useState(false)
  const [terms, setTerms] = useState(false)

  useEffect(() => {
    if (invite) void api.getInviter(invite).then((i) => setInviter(i?.firstName ?? null))
  }, [invite])

  const validate = () => v.collect({
    firstName: v.required(form.firstName),
    lastName: v.required(form.lastName),
    email: v.email(form.email),
    password: v.password(form.password),
    confirm: v.matches(form.password, form.confirm),
    terms: accepted ? undefined : ('validation.terms' as const),
  })
  const errors: ReturnType<typeof validate> = submitted ? validate() : {}

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validate()
    setSubmitted(true)
    setFailure(null)
    if (!v.isValid(found)) return v.focusInvalid(e.currentTarget)
    setBusy(true)
    try {
      const account = await api.register({ ...form, language, acceptedTerms: accepted, inviteCode: invite })
      await run(Promise.resolve(account))
    } catch (error) {
      setFailure(errorKey(error))
      setBusy(false)
    }
  }

  const bind = (key: keyof typeof form) => ({
    value: form[key], name: key, error: errors[key],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  })

  return (
    <AuthLayout title={t('auth.registerTitle')} lead={inviter ? t('auth.invitedBy', { name: inviter }) : t('auth.registerLead')}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        {failure && <p role="alert" className="m-0 error rounded-lg bg-[#fdecea] p-2 text-xs">{t(failure)}</p>}
        <div className="grid gap-4 @xl:grid-cols-2">
          <TextField label={t('auth.firstName')} autoComplete="given-name" {...bind('firstName')} />
          <TextField label={t('auth.lastName')} autoComplete="family-name" {...bind('lastName')} />
        </div>
        <TextField label={t('auth.email')} type="email" autoComplete="email" {...bind('email')} />
        <PasswordField label={t('auth.password')} autoComplete="new-password" hint={t('auth.passwordHint')} {...bind('password')} />
        <PasswordField label={t('auth.confirmPassword')} autoComplete="new-password" {...bind('confirm')} />
        <Select label={t('auth.preferredLanguage')} value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          {LANGUAGES.map((l) => <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>)}
        </Select>
        <div>
          <Check label={t('auth.accept')} checked={accepted} aria-invalid={errors.terms ? true : undefined} onChange={(e) => setAccepted(e.target.checked)} />
          <button type="button" className="link ml-6 text-[.72rem]" onClick={() => setTerms(true)}>{t('auth.readTerms')}</button>
          {errors.terms && <p role="alert" className="m-0 error text-[.72rem] font-semibold">{t(errors.terms)}</p>}
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>{t(busy ? 'auth.registering' : 'auth.registerButton')}</button>
      </form>
      <p className="mb-0 text-center text-xs">{t('auth.haveAccount')} <Link to="/login" className="link">{t('auth.loginLink')}</Link></p>

      <Dialog open={terms} title={t('legal.title')} onClose={() => setTerms(false)}>
        <p className="bg-tint p-2 text-xs">{t('legal.draft')}</p>
        <h3>{t('legal.privacyTitle')}</h3><p className="text-xs leading-relaxed">{t('legal.privacyText')}</p>
        <h3>{t('legal.termsTitle')}</h3><p className="text-xs leading-relaxed">{t('legal.termsText')}</p>
        <button type="button" className="btn btn-primary" onClick={() => setTerms(false)}>{t('common.close')}</button>
      </Dialog>
    </AuthLayout>
  )
}
