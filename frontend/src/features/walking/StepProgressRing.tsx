import { useTranslation } from 'react-i18next'
import type { StepDay } from '../../api'
import { useFormat } from '../../lib/format'
import { distanceKm, reached } from '../../lib/walking'

const R = 70
const LENGTH = 2 * Math.PI * R

export function StepProgressRing({ day, strideCm, units, title }: { day: StepDay; strideCm: number; units: 'metric' | 'imperial'; title: string }) {
  const { t } = useTranslation()
  const fmt = useFormat(units)
  const share = day.steps / day.goal
  const done = reached(day)

  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="label m-0 !font-normal !tracking-[.22em] first-letter:uppercase">{title}</p>
      <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={day.goal} aria-valuenow={Math.min(day.steps, day.goal)}
        aria-valuetext={t('walking.ofGoal', { steps: fmt.number(day.steps), goal: fmt.number(day.goal) })} className="relative h-44 w-44">
        <svg aria-hidden="true" viewBox="0 0 160 160" className="h-full w-full -rotate-90" fill="none" strokeWidth="9">
          <circle cx="80" cy="80" r={R} stroke="var(--color-line)" />
          {day.steps > 0 && (
            <circle cx="80" cy="80" r={R} stroke="var(--color-accent)" strokeLinecap="round" strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - Math.min(1, share))} className="transition-[stroke-dashoffset] duration-500" />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-3xl tabular-nums">{fmt.number(day.steps)}</strong>
          <span className="text-[.68rem] text-muted">{t('walking.goalOf', { goal: fmt.number(day.goal) })}</span>
          <span className="text-[.8rem] font-semibold tabular-nums text-accent">{fmt.number(share, { style: 'percent', maximumFractionDigits: 0 })}</span>
        </div>
      </div>
      <p className="m-0 text-sm font-semibold" role="status">
        {done ? `✓ ${t('walking.reached')}` : day.rest ? t('walking.restDay') : t('walking.remaining', { steps: fmt.number(day.goal - day.steps) })}
      </p>
      <p className="m-0 text-[.72rem] text-muted">{t('walking.distance', { distance: fmt.distance(distanceKm(day.steps, strideCm)) })}</p>
    </div>
  )
}
