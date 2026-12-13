import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { StepDay, Walking } from '../../api'
import { Check, TextField } from '../../components/ui'
import { today, type ISODate } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { LIMITS, QUICK_ADD } from '../../lib/walking'

interface Props {
  date: ISODate
  day: StepDay
  recorded: boolean
  walking: Walking
  busy: boolean
  onDate: (date: ISODate) => void
  onAdd: (steps: number) => void
  onSave: (patch: { steps?: number; rest?: boolean }) => Promise<boolean>
  onClear: () => void
  onSettings: (patch: { goal: number; strideCm: number }) => void
}

const within = (text: string, [min, max]: readonly [number, number]) => {
  const n = Number(text)
  return text.trim() !== '' && Number.isInteger(n) && n >= min && n <= max
}

export function StepLogger({ date, day, recorded, walking, busy, onDate, onAdd, onSave, onClear, onSettings }: Props) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const [count, setCount] = useState('')
  const [goal, setGoal] = useState(String(walking.goal))
  const [stride, setStride] = useState(String(walking.strideCm))
  const [tried, setTried] = useState<'count' | 'settings' | null>(null)

  async function saveCount(e: FormEvent) {
    e.preventDefault()
    if (!within(count, LIMITS.steps)) return setTried('count')
    setTried(null)
    if (await onSave({ steps: Number(count) })) setCount('')
  }

  function saveSettings(e: FormEvent) {
    e.preventDefault()
    if (!within(goal, LIMITS.goal) || !within(stride, LIMITS.strideCm)) return setTried('settings')
    setTried(null)
    onSettings({ goal: Number(goal), strideCm: Number(stride) })
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <TextField label={t('common.date')} type="date" max={today()} value={date}
        onChange={(e) => e.target.value && e.target.value <= today() && onDate(e.target.value)} />
      <div role="group" aria-label={t('walking.quickAdd')} className="flex flex-wrap gap-2">
        {QUICK_ADD.map((n) => <button key={n} type="button" disabled={busy} className="btn btn-ghost flex-1" onClick={() => onAdd(n)}>+{fmt.number(n)}</button>)}
      </div>
      <form noValidate onSubmit={saveCount} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField label={t('walking.manual')} type="number" inputMode="numeric" min={0} max={LIMITS.steps[1]} placeholder={String(day.steps)}
            value={count} onChange={(e) => setCount(e.target.value)} error={tried === 'count' ? 'walking.badSteps' : undefined} />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary">{t('common.save')}</button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Check label={t('walking.markRest')} checked={day.rest} onChange={(e) => void onSave({ rest: e.target.checked })} />
        {recorded && <button type="button" className="link text-xs" onClick={onClear}>{t('walking.clear')}</button>}
      </div>
      <details className="border-t border-line pt-2">
        <summary className="text-xs text-muted">{t('walking.settings')}</summary>
        <form noValidate onSubmit={saveSettings} className="mt-2 grid grid-cols-2 items-end gap-2">
          <TextField label={t('walking.goal')} type="number" step={500} value={goal} onChange={(e) => setGoal(e.target.value)} />
          <TextField label={t('walking.stride')} type="number" value={stride} onChange={(e) => setStride(e.target.value)} />
          {tried === 'settings' && <p role="alert" className="error col-span-2 m-0 text-[.72rem] font-semibold">{t('walking.badSettings')}</p>}
          <button type="submit" disabled={busy} className="btn btn-soft col-span-2">{t('walking.saveSettings')}</button>
        </form>
      </details>
      <p className="m-0 text-[.68rem] text-muted">{t('walking.devices')}</p>
    </div>
  )
}
