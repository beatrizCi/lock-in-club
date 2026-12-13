import { useTranslation } from 'react-i18next'
import type { Account, Workout } from '../../api'
import { useFormat } from '../../lib/format'
import { trainingOf } from '../../lib/workouts'
import { walkingOf } from '../../lib/walking'
import { ActivityIcon } from './icons'
import { RowMenu } from './RowMenu'
import { caption, cell } from './styles'

export function WorkoutHistoryTable({ account, workouts, onEdit, onDelete }: { account: Account; workouts: Workout[]; onEdit: (w: Workout) => void; onDelete: (id: string) => void }) {
  const { t } = useTranslation()
  const fmt = useFormat()

  // With no note of its own, a row can say something from the records it came from.
  function noteFor(w: Workout) {
    if (w.notes) return w.notes
    const session = trainingOf(account).sessions.find((s) => s.workoutLogId === w.id)
    if (session) return t(`workoutShelf.names.${session.workoutId}`)
    const steps = walkingOf(account).days[w.date]?.steps
    return w.activity === 'walking' && steps ? t('journal.steps', { steps: fmt.number(steps) }) : ''
  }

  return (
    <table className="w-full border-collapse text-[.82rem]">
      <thead>
        <tr className="border-t border-[#e5dfda]">
          {(['date', 'activity', 'duration', 'notes'] as const).map((c) => (
            <th key={c} scope="col" className={`${cell} ${caption} ${c === 'notes' ? 'hidden @3xl:table-cell' : ''}`}>{t(`journal.columns.${c}`)}</th>
          ))}
          <th scope="col" className={cell}><span className="sr-only">{t('journal.columns.actions')}</span></th>
        </tr>
      </thead>
      <tbody>
        {workouts.map((w) => {
          const note = noteFor(w)
          const day = fmt.date(w.date, { day: '2-digit', month: 'short' })
          return (
            <tr key={w.id}>
              <td className={`${cell} whitespace-nowrap`}>{day}</td>
              <td className={cell}>
                <span className="flex items-center gap-3"><ActivityIcon activity={w.activity} />{t(`activities.${w.activity}`)}</span>
                {note && <span className="mt-0.5 block break-words text-[.72rem] text-[#8c8179] @3xl:hidden">{note}</span>}
              </td>
              <td className={`${cell} whitespace-nowrap`}>{fmt.minutes(w.minutes)}</td>
              <td className={`${cell} hidden break-words @3xl:table-cell`}>{note}</td>
              <td className={cell}><RowMenu name={`${t(`activities.${w.activity}`)}, ${day}`} onEdit={() => onEdit(w)} onDelete={() => onDelete(w.id)} /></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
