import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api, type Account } from '../../api'
import { AppWindow } from '../../components/os/AppWindow'
import { StepLogger } from '../../features/walking/StepLogger'
import { StepProgressRing } from '../../features/walking/StepProgressRing'
import { WalkingCalendar } from '../../features/walking/WalkingCalendar'
import { WalkingGallery } from '../../features/walking/WalkingGallery'
import { WalkingStatistics } from '../../features/walking/WalkingStatistics'
import { WeeklyStepsChart } from '../../features/walking/WeeklyStepsChart'
import { today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { ritualsOn } from '../../lib/progress'
import { dayOf, walkingOf } from '../../lib/walking'
import { errorKey, useAccount } from '../../state/session'

const divider = 'mt-5 border-t border-[#dddcd6] pt-5'

/** The window holds the selected date; every panel reads from the signed-in account. */
export function WalkingClub() {
  const { t } = useTranslation()
  const { account, run, notify } = useAccount()
  const fmt = useFormat()
  const [date, setDate] = useState(today)
  const [busy, setBusy] = useState(false)
  const walking = walkingOf(account)
  const day = dayOf(walking, date)

  async function change(call: Promise<Account>) {
    setBusy(true)
    try {
      const next = await call
      await run(Promise.resolve(next))
      if (date === today() && !ritualsOn(account, date).complete && ritualsOn(next, date).complete) notify('notifications.dayComplete')
      return true
    } catch (e) {
      notify(errorKey(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <AppWindow title={t('walking.window')} size="xl" look="shelf">
      <div className="grid items-start gap-6 @3xl:grid-cols-2 @3xl:gap-10">
        <StepProgressRing day={day} strideCm={walking.strideCm} units={account.preferences.units}
          title={date === today() ? t('walking.today') : fmt.date(date, { weekday: 'long', day: 'numeric', month: 'long' })} />
        <StepLogger key={date} date={date} day={day} recorded={date in walking.days} walking={walking} busy={busy} onDate={setDate}
          onAdd={(steps) => void change(api.addSteps(date, steps))}
          onSave={(patch) => change(api.saveStepDay(date, patch))}
          onClear={() => void change(api.removeStepDay(date))}
          onSettings={(patch) => void change(api.updateWalking(patch))} />
      </div>
      <div className={divider}><WalkingGallery /></div>
      <div className={divider}><WalkingStatistics walking={walking} /></div>
      <div className={`grid items-start gap-8 @3xl:grid-cols-2 @3xl:gap-10 ${divider}`}>
        <WeeklyStepsChart walking={walking} selected={date} onSelect={setDate} />
        <WalkingCalendar walking={walking} selected={date} onSelect={setDate} />
      </div>
    </AppWindow>
  )
}
