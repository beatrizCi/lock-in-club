import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'
import { Desktop } from './components/os/Desktop'
import { PublicOnly, RequireStage } from './components/layout/Guards'
import { PreviewBar, type Preview } from './components/layout/PreviewBar'
import * as Apps from './pages/app/Apps'
import { Invite } from './pages/app/Invite'
import { Playground } from './pages/app/Playground'
import { Profile } from './pages/app/Profile'
import { Settings } from './pages/app/Settings'
import { Shelf } from './pages/app/Shelf'
import { WalkingClub } from './pages/app/WalkingClub'
import { Workouts } from './pages/app/Workouts'
import { WorkoutShelfApp } from './pages/app/WorkoutShelfApp'
import { ForgotPassword, ResetPassword, VerifyEmail } from './pages/auth/Recovery'
import { Login } from './pages/auth/Login'
import { Register } from './pages/auth/Register'
import { Onboarding, Welcome } from './pages/auth/Onboarding'
import { Landing, LockScreen } from './pages/public/Landing'
import { Join, NotFound } from './pages/public/Join'
import { useSession } from './state/session'

export default function App() {
  const { t } = useTranslation()
  const { status, account } = useSession()
  const [preview, setPreview] = useState<Preview>('desktop')
  const phone = preview === 'mobile'

  return (
    <>
      <button type="button" className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-2 focus:top-2 focus:z-50"
        onClick={() => { const main = document.getElementById('content'); main?.setAttribute('tabindex', '-1'); main?.focus() }}>
        {t('a11y.skip')}
      </button>
      {/* Layouts respond to this container, not the window, so the phone preview is faithful. */}
      <div className={`@container overflow-hidden ${phone ? 'mx-auto my-3 h-[min(844px,calc(100dvh-5rem))] w-[390px] max-w-full rounded-[2.5rem] border-8 border-ink shadow-2xl' : 'h-dvh'}`}>
        {status === 'loading' ? (
          <p className="wallpaper h-full p-10 text-center">{t('common.loading')}</p>
        ) : (
          // The key resets all form state when a different member signs in.
          <Routes key={account?.user.id ?? 'guest'}>
            <Route path="/" element={<LockScreen />} />
            <Route path="/explore/:topic?" element={<Landing />} />
            <Route path="/join/:code" element={<Join />} />
            <Route element={<PublicOnly />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>
            <Route element={<RequireStage stage="verify" />}>
              <Route path="/verify-email" element={<VerifyEmail />} />
            </Route>
            <Route element={<RequireStage stage="onboarding" />}>
              <Route path="/onboarding" element={<Onboarding />} />
            </Route>
            <Route element={<RequireStage stage="app" />}>
              <Route path="/welcome" element={<Welcome />} />
              {/* The desktop stays mounted; each route below opens a window on it. */}
              <Route element={<Desktop />}>
                <Route path="/dashboard" element={null} />
                <Route path="/rituals" element={<Apps.RitualsApp />} />
                <Route path="/training" element={<Apps.TrainingApp />} />
                <Route path="/walking" element={<WalkingClub />} />
                <Route path="/workout-shelf" element={<WorkoutShelfApp />} />
                {/* The weight log now lives inside the Workout Shelf. */}
                <Route path="/weights" element={<Navigate to="/workout-shelf" replace />} />
                <Route path="/journal" element={<Apps.JournalApp />} />
                {/* Old links still work: the reflection now lives in the journal. */}
                <Route path="/reflection" element={<Navigate to="/journal" replace />} />
                <Route path="/goals" element={<Apps.GoalsApp />} />
                <Route path="/progress" element={<Apps.ProgressApp />} />
                <Route path="/library" element={<Workouts />} />
                <Route path="/shelf" element={<Shelf />} />
                <Route path="/playground/:game?" element={<Playground />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/invite" element={<Invite />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        )}
      </div>
      <PreviewBar value={preview} onChange={setPreview} />
    </>
  )
}
