import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { Card, RemoveButton, TextField } from '../../components/ui'
import { useFormat } from '../../lib/format'
import { challengeEnd, completedChallengeDays } from '../../lib/progress'
import { useAccount } from '../../state/session'

export function ImportantDates() {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const fmt = useFormat()
  const [date, setDate] = useState('')
  const [label, setLabel] = useState('')
  const c = account.challenge

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (date && label.trim() && (await run(api.addImportantDate({ date, label: label.trim() })))) { setDate(''); setLabel('') }
  }

  return (
    <Card title={t('dashboard.dates')} tone="blush">
      <ul className="m-0 list-none p-0 text-[.74rem]">
        {c && (
          <>
            <li className="py-1"><strong>{fmt.shortDate(c.startDate)}</strong> {t('dashboard.challengeStart')}</li>
            <li className="py-1"><strong>{fmt.shortDate(challengeEnd(c))}</strong> {t('dashboard.challengeEnd')}</li>
          </>
        )}
        {account.dates.map((d) => (
          <li key={d.id} className="flex items-center gap-1 py-1">
            <span className="min-w-0 break-words"><strong>{fmt.shortDate(d.date)}</strong> {d.label}</span>
            <RemoveButton name={d.label} onClick={() => run(api.removeImportantDate(d.id))} />
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="mt-2 flex flex-col gap-2">
        <TextField label={t('common.date')} type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField label={t('dashboard.dateLabel')} required maxLength={80} value={label} onChange={(e) => setLabel(e.target.value)} />
        <button type="submit" className="btn btn-soft">{t('common.add')}</button>
      </form>
    </Card>
  )
}

export function Progress() {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const stats = [
    { label: t('dashboard.statDays'), value: completedChallengeDays(account) },
    { label: t('dashboard.statWorkouts'), value: account.workouts.length },
    { label: t('dashboard.statMinutes'), value: account.workouts.reduce((s, w) => s + w.minutes, 0) },
    { label: t('dashboard.statEntries'), value: account.journal.length },
  ]
  return (
    <Card title={t('dashboard.progress')}>
      <dl className="m-0 grid grid-cols-2 gap-2 text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse border border-line bg-soft/60 p-2">
            <dt className="text-[.62rem] text-muted">{s.label}</dt>
            <dd className="m-0 font-display text-4xl tabular-nums text-accent">{fmt.number(s.value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
