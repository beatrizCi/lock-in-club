// Client-side routing guards are for convenience only. The Go server must check
// the session on every request.
import { Navigate, Outlet } from 'react-router'
import type { Account } from '../../api'
import { useSession } from '../../state/session'

function nextStep(a: Account) {
  if (a.journey) return '/dashboard'
  return a.user.emailVerified ? '/onboarding' : '/verify-email'
}

export function PublicOnly() {
  const { account } = useSession()
  return account ? <Navigate to={nextStep(account)} replace /> : <Outlet />
}

export function RequireStage({ stage }: { stage: 'verify' | 'onboarding' | 'app' }) {
  const { account, left } = useSession()
  if (!account) return <Navigate to={left ? '/' : '/login'} replace />
  if (stage === 'app' && !account.journey) return <Navigate to={nextStep(account)} replace />
  if (stage === 'onboarding' && account.journey) return <Navigate to="/welcome" replace />
  if (stage === 'onboarding' && !account.user.emailVerified) return <Navigate to="/verify-email" replace />
  return <Outlet />
}
