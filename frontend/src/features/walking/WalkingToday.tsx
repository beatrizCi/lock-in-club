import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Card } from '../../components/ui'
import { today } from '../../lib/dates'
import { useFormat } from '../../lib/format'
import { dayOf, reached, walkingOf } from '../../lib/walking'
import { useAccount } from '../../state/session'

/** Today's walk, shown beside workouts. It only reads: it never touches the workout log. */
export function WalkingToday({ tone }: { tone?: 'bare' }) {
  const { t } = useTranslation()
  const { account } = useAccount()
  const fmt = useFormat()
  const day = dayOf(walkingOf(account), today())

  return (
    <Card title={t('walking.todayTitle')} tone={tone}>
      <p className="m-0 flex flex-wrap justify-between gap-x-2 text-xs">
        <strong className="tabular-nums">{t('walking.ofGoal', { steps: fmt.number(day.steps), goal: fmt.number(day.goal) })}</strong>
        <span className="text-accent">{reached(day) ? `✓ ${t('walking.reached')}` : fmt.number(day.steps / day.goal, { style: 'percent', maximumFractionDigits: 0 })}</span>
      </p>
      <progress className="h-2 w-full" max={day.goal} value={Math.min(day.steps, day.goal)} aria-label={t('walking.todayTitle')} />
      <Link to="/walking" className="link text-xs">{t('walking.open')}</Link>
    </Card>
  )
}
