/* eslint-disable react-refresh/only-export-components */
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { api, ApiError, type Account, type ApiErrorCode } from '../api'
import i18nInstance, { type Language } from '../i18n'
import type { ParseKeys } from 'i18next'

interface Session {
  status: 'loading' | 'ready'
  account: Account | null
  /** True right after logging out, so guards go to the landing page. */
  left: boolean
  language: Language
  setLanguage: (l: Language) => void
  /** Runs an API call that returns the account. Resolves false on failure. */
  run: (call: Promise<Account>) => Promise<boolean>
  signOut: (call: Promise<void>) => Promise<void>
  notify: (message: ParseKeys) => void
}

const SessionContext = createContext<Session | null>(null)

export const errorKey = (e: unknown): `errors.${ApiErrorCode}` => `errors.${e instanceof ApiError ? e.code : 'unknown'}`

export function SessionProvider({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const language = i18n.language as Language
  const [status, setStatus] = useState<Session['status']>('loading')
  const [account, setAccount] = useState<Account | null>(null)
  const [left, setLeft] = useState(false)
  const [toast, setToast] = useState<{ key: ParseKeys; n: number } | null>(null)

  const adopt = useCallback((next: Account) => {
    setLeft(false)
    setAccount(next)
    // The imported instance never changes identity. The one from useTranslation does
    // on every language switch, which would re-run the session effect below.
    if (next.user.language !== i18nInstance.language) void i18nInstance.changeLanguage(next.user.language)
  }, [])

  useEffect(() => {
    void api.getSession().then((a) => {
      if (a) adopt(a)
      setStatus('ready')
    })
  }, [adopt])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => { document.title = t('meta.title') }, [t, language])

  const notify = useCallback((key: ParseKeys) => setToast((old) => ({ key, n: (old?.n ?? 0) + 1 })), [])

  const value = useMemo<Session>(() => ({
    status,
    account,
    left,
    notify,
    language,
    setLanguage: (l) => {
      void i18n.changeLanguage(l)
      if (account) void api.updateUser({ language: l }).then(setAccount)
    },
    run: async (call) => {
      try {
        adopt(await call)
        return true
      } catch (e) {
        notify(errorKey(e))
        return false
      }
    },
    signOut: async (call) => {
      await call
      setLeft(true)
      setAccount(null)
    },
  }), [status, account, left, notify, adopt, i18n, language])

  return (
    <SessionContext value={value}>
      {children}
      <div role="status" aria-label={t('notifications.region')} className="pointer-events-none fixed inset-x-0 bottom-16 z-50 flex justify-center px-4">
        {toast && <p className="m-0 border border-accent bg-surface px-4 py-2 text-xs shadow-lg">{t(toast.key) as string}</p>}
      </div>
    </SessionContext>
  )
}

export function useSession() {
  const session = use(SessionContext)
  if (!session) throw new Error('useSession needs a SessionProvider')
  return session
}

/** For pages behind RequireAuth, where the account always exists. */
export function useAccount() {
  const { account, ...rest } = useSession()
  if (!account) throw new Error('useAccount used outside a protected route')
  return { account, ...rest }
}
