import { useTranslation } from 'react-i18next'
import type { Walking } from '../../api'
import { useFormat } from '../../lib/format'
import { walkingStats } from '../../lib/walking'

export function WalkingStatistics({ walking }: { walking: Walking }) {
  const { t } = useTranslation()
  const fmt = useFormat()
  const s = walkingStats(walking)
  const rows = [
    ['walking.average', s.average], ['walking.total', s.total], ['walking.current', s.currentStreak],
    ['walking.longest', s.longestStreak], ['walking.achieved', s.achieved],
  ] as const

  return (
    <section aria-label={t('walking.stats')} className="text-center">
      <dl className="m-0 flex flex-wrap justify-center gap-x-8 gap-y-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[.68rem] text-muted">{t(label)}</dt>
            <dd className="m-0 text-xl font-semibold tabular-nums">{fmt.number(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-0 mt-2 text-[.65rem] text-muted">{t('walking.streakNote')}</p>
    </section>
  )
}
