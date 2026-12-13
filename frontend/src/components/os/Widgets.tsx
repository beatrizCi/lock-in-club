import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { daysBetween, today } from '../../lib/dates'
import { ML_PER_FLOZ, useFormat } from '../../lib/format'
import { completedChallengeDays } from '../../lib/progress'
import { useAccount } from '../../state/session'
import { THEMES, useTheme } from '../../state/theme'

const SWATCHES = { sky: ['#dbeafe', '#4f86cf'], dusk: ['#e0a5b8', '#3a2f63'], meadow: ['#cfe8b0', '#4c8a55'], night: ['#4b5162', '#0b0d14'] }

export function ThemeWidget() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  return (
    <div className="widget flex items-center justify-between gap-2 p-3" role="group" aria-label={t('theme.label')}>
      <span className="label">{t('theme.label')}</span>
      <span className="flex gap-1.5">
        {THEMES.map((id) => (
          <button key={id} type="button" aria-pressed={theme === id} aria-label={t(`theme.${id}`)} title={t(`theme.${id}`)} onClick={() => setTheme(id)}
            className={`h-6 w-6 rounded-full border-2 ${theme === id ? 'border-ink' : 'border-white'}`}
            style={{ background: `linear-gradient(135deg, ${SWATCHES[id][0]}, ${SWATCHES[id][1]})` }} />
        ))}
      </span>
    </div>
  )
}

export function ChallengeWidgets() {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const fmt = useFormat(account.preferences.units)
  const [busy, setBusy] = useState(false)
  const c = account.challenge!
  const day = Math.min(c.lengthDays, Math.max(0, daysBetween(c.startDate, today()) + 1))
  const water = account.days[today()]?.waterMl ?? 0
  const glass = account.preferences.units === 'metric' ? 250 : 8 * ML_PER_FLOZ

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="widget p-3">
        <p className="label m-0">{t('apps.challenge')}</p>
        <p className="m-0 font-display text-5xl font-bold tabular-nums">{fmt.number(day)}<span className="text-xl text-muted">/{fmt.number(c.lengthDays)}</span></p>
        <p className="m-0 text-xs text-muted">{t('dashboard.statDays')}: {fmt.number(completedChallengeDays(account))}</p>
      </div>
      <div className="widget flex flex-col items-start p-3">
        <p className="label m-0">{t('dashboard.water')}</p>
        <p className="m-0 font-display text-3xl font-bold tabular-nums">{fmt.water(water)}</p>
        <button type="button" className="btn btn-soft mt-auto !px-3 !py-1 !text-xs" disabled={busy}
          onClick={async () => { setBusy(true); await run(api.updateDay(today(), { waterMl: water + glass })); setBusy(false) }}>
          + {fmt.water(glass)}
        </button>
      </div>
    </div>
  )
}
