// Each "app" is a window holding one group of journal panels.
import { useTranslation } from 'react-i18next'
import { AppWindow } from '../../components/os/AppWindow'
import { VisionBoard } from '../../features/goals/VisionBoard'
import { TodayRituals, WeekTable } from '../../features/dashboard/Rituals'
import { ChallengeCalendar } from '../../features/dashboard/ChallengeCalendar'
import { ImportantDates, Progress } from '../../features/dashboard/Sidebar'
import { FitnessJournal } from '../../features/journal/FitnessJournal'
import { Goals, Journal, WeeklyReflection } from '../../features/dashboard/Writing'
import { WalkingToday } from '../../features/walking/WalkingToday'

export function RitualsApp() {
  const { t } = useTranslation()
  return <AppWindow title={t('apps.rituals')}><div className="flex flex-col gap-5"><TodayRituals /><WeekTable /></div></AppWindow>
}

export function TrainingApp() {
  const { t } = useTranslation()
  return <AppWindow title={t('journal.nav.log')} size="xxl" look="journal" flush><FitnessJournal /></AppWindow>
}

/** Daily entries, with the weekly reflection beside them (below on phones). */
export function JournalApp() {
  const { t } = useTranslation()
  return <AppWindow title={t('apps.journal')} size="lg"><div className="grid items-start gap-4 @3xl:grid-cols-2"><Journal /><WeeklyReflection /></div></AppWindow>
}

export function GoalsApp() {
  const { t } = useTranslation()
  return <AppWindow title={t('apps.goals')} size="lg"><div className="grid items-start gap-4 @3xl:grid-cols-2"><div className="@3xl:col-span-2"><VisionBoard /></div><Goals /><ImportantDates /></div></AppWindow>
}

export function ProgressApp() {
  const { t } = useTranslation()
  return <AppWindow title={t('apps.progress')} size="lg"><div className="grid items-start gap-4 @3xl:grid-cols-2"><div className="flex min-w-0 flex-col gap-4"><Progress /><WalkingToday /></div><div className="mx-auto w-full max-w-sm"><ChallengeCalendar /></div></div></AppWindow>
}
