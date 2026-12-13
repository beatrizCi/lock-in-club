import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PolaroidImage } from '../../components/PolaroidImage'
import { Bow, NavIcon } from './icons'

const VIEWS = ['log', 'history', 'habits', 'progress'] as const
export type View = (typeof VIEWS)[number]

/** A diary's contents page on wide windows; a row of tabs on narrow ones. */
export function FitnessSidebar({ view, onView }: { view: View; onView: (v: View) => void }) {
  const { t } = useTranslation()
  const item = 'flex items-center gap-3 whitespace-nowrap rounded-lg border-0 px-3 py-2.5 text-left text-[.85rem] text-[#222] no-underline'

  return (
    <div className="flex min-w-0 flex-col items-center gap-4 border-b border-[#e5dfda] p-3 @3xl:w-[23%] @3xl:flex-none @3xl:border-b-0 @3xl:border-r @3xl:p-5">
      <div className="hidden flex-col items-center gap-1 @3xl:flex">
        <Bow />
        <h2 className="m-0 text-center font-serif text-[1.9rem] font-medium leading-tight">{t('journal.title')}</h2>
      </div>
      <nav aria-label={t('journal.title')} className="flex w-full gap-1 overflow-x-auto @3xl:flex-col">
        {VIEWS.map((v) => (
          <button key={v} type="button" aria-current={view === v ? 'page' : undefined} onClick={() => onView(v)}
            className={`${item} ${view === v ? 'bg-[#f3e6e2]' : 'bg-transparent hover:bg-[#f5f0eb]'}`}>
            <NavIcon name={v} />{t(`journal.nav.${v}`)}
          </button>
        ))}
        <Link to="/walking" className={`${item} hover:bg-[#f5f0eb]`}><NavIcon name="walking" />{t('journal.nav.walking')}</Link>
      </nav>
      <PolaroidImage src={`${import.meta.env.BASE_URL}images/fitness-journal/sidebar-polaroid.webp`} className="mt-auto hidden @3xl:block" />
    </div>
  )
}
