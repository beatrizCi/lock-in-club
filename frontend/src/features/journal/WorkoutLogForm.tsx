import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Workout } from '../../api'
import { LOG_ACTIVITIES, type Activity } from '../../content/catalog'
import { today } from '../../lib/dates'
import { caption, field, rose } from './styles'

interface Props {
  initial?: Workout // set when editing
  defaultActivity: Activity
  submitLabel: string
  /** Resolves false if nothing was saved, so the typing is kept. */
  onSave: (input: Omit<Workout, 'id'>) => Promise<boolean>
  stacked?: boolean
}

export function WorkoutLogForm({ initial, defaultActivity, submitLabel, onSave, stacked = false }: Props) {
  const { t } = useTranslation()
  const id = useId()
  const [activity, setActivity] = useState<Activity>(initial?.activity ?? defaultActivity)
  const [minutes, setMinutes] = useState(initial ? String(initial.minutes) : '')
  const [date, setDate] = useState(initial?.date ?? today())
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [showNotes, setShowNotes] = useState(!!initial?.notes)
  const [tried, setTried] = useState(false)
  const n = Number(minutes)
  const badMinutes = !Number.isInteger(n) || n < 1 || n > 600
  const badDate = !date || date > today()
  // An older record may use an activity the list no longer offers.
  const options: Activity[] = (LOG_ACTIVITIES as readonly Activity[]).includes(activity) ? [...LOG_ACTIVITIES] : [activity, ...LOG_ACTIVITIES]

  async function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (badMinutes || badDate) return
    if (await onSave({ activity, date, minutes: n, notes: notes.trim() })) {
      setMinutes('')
      setDate(today())
      setNotes('')
      setShowNotes(false)
      setTried(false)
    }
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className={`grid items-end gap-4 ${stacked ? '' : '@3xl:grid-cols-[1.4fr_1fr_1.2fr_auto]'}`}>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={caption}>{t('dashboard.activity')}</span>
          <select className={field} value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>
            {options.map((a) => <option key={a} value={a}>{a === 'strength' ? t('journal.strengthTraining') : t(`activities.${a}`)}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={caption}>{t('journal.minutes')}</span>
          <input type="number" min={1} max={600} inputMode="numeric" placeholder="45" className={field} value={minutes} onChange={(e) => setMinutes(e.target.value)}
            aria-invalid={tried && badMinutes ? true : undefined} aria-describedby={tried && badMinutes ? `${id}-error` : undefined} />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className={caption}>{t('common.date')}</span>
          <input type="date" max={today()} className={field} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={tried && badDate ? true : undefined} />
        </label>
        <button type="submit" className={rose}>{submitLabel}</button>
      </div>
      {showNotes ? (
        <label className="mt-3 flex flex-col gap-1.5">
          <span className={caption}>{t('common.notes')}</span>
          <input className={field} maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
      ) : (
        <button type="button" className="mt-3 border-0 bg-transparent p-0 text-[.74rem] text-[#8c8179] underline underline-offset-4" onClick={() => setShowNotes(true)}>+ {t('journal.addNotes')}</button>
      )}
      {tried && (badMinutes || badDate) && (
        <p id={`${id}-error`} role="alert" className="error mb-0 mt-2 text-[.74rem] font-semibold">{t(badMinutes ? 'journal.badMinutes' : 'validation.date')}</p>
      )}
    </form>
  )
}
