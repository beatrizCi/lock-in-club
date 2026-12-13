import { useTranslation } from 'react-i18next'
import { useFormat } from '../../lib/format'
import type { Period, Range } from '../../lib/journal'
import { arrow } from './styles'

interface Props<P extends Period> {
  periods: readonly P[]
  period: P
  range: Range | null
  offset: number
  onPeriod: (p: P) => void
  onOffset: (n: number) => void
}

/** "This week · This month · All", with arrows through earlier periods. */
export function HistoryPeriodFilter<P extends Period>({ periods, period, range, offset, onPeriod, onOffset }: Props<P>) {
  const { t } = useTranslation()
  const { date } = useFormat()
  const short = { day: 'numeric', month: 'short' } as const
  const title = !range ? '' : period === 'month' ? date(range.from, { month: 'long', year: 'numeric' }) : `${date(range.from, short)} – ${date(range.to, short)}`

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label={t('journal.period')} className="flex overflow-hidden rounded-full border border-[#e5dfda]">
        {periods.map((p) => (
          <button key={p} type="button" aria-pressed={period === p} onClick={() => onPeriod(p)}
            className={`border-0 px-4 py-1.5 text-[.76rem] text-[#222] ${period === p ? 'rounded-full bg-[#f3e6e2]' : 'bg-transparent'}`}>
            {t(`journal.periods.${p as Period}`)}
          </button>
        ))}
      </div>
      {range && (
        <div className="flex items-center gap-1 text-[.8rem]">
          <button type="button" className={arrow} aria-label={t('journal.previous')} onClick={() => onOffset(offset - 1)}>‹</button>
          <span aria-live="polite" className="min-w-28 text-center first-letter:uppercase">{title}</span>
          <button type="button" className={arrow} aria-label={t('journal.next')} disabled={offset >= 0} onClick={() => onOffset(offset + 1)}>›</button>
        </div>
      )}
    </div>
  )
}
