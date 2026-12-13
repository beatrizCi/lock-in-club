import { motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useMinimise } from './minimise'
import { WindowControls } from './WindowControls'

const WIDTHS = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-[1000px]', xxl: 'max-w-[1360px]' }

const LOOKS = {
  plain: { overlay: 'bg-black/30 backdrop-blur-md', window: 'bg-surface @3xl:rounded-xl', bar: 'min-h-11 border-line bg-soft' },
  // The fitness journal: warm ivory, with all three window lights in colour.
  journal: { overlay: 'bg-[#2f4067]/85 backdrop-blur-2xl p-2', window: 'bg-[#faf7f4] rounded-xl', bar: 'min-h-11 border-[#e5dfda] bg-[#efedee]' },
  // A muted navy desktop, strongly blurred, with an off-white window.
  shelf: { overlay: 'bg-[#283552]/85 backdrop-blur-2xl p-2', window: 'bg-[#f8f7f3] rounded-xl', bar: 'min-h-9 border-[#dcdcdc] bg-[#e9e9e9]' },
}

interface Props { title: string; closeTo?: string; size?: keyof typeof WIDTHS; look?: keyof typeof LOOKS; flush?: boolean; children: ReactNode }

/**
 * A window over the desktop. It stays inside its parent (so the phone preview
 * works), closes with Escape, and can be dragged, minimised and maximised.
 */
export function AppWindow({ title, closeTo = '/dashboard', size = 'md', look = 'plain', flush = false, children }: Props) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const { minimised, minimise, restore } = useMinimise()
  const [maximised, setMaximised] = useState(false)
  const [closing, setClosing] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  // Play the closing animation first; leaving the route then removes the window.
  const close = () => setClosing(true)
  const style = LOOKS[look]

  useEffect(() => {
    if (!minimised) ref.current?.focus()
  }, [minimised])

  function start(e: PointerEvent<HTMLElement>) {
    // Phones show a full sheet, and buttons in the title bar must stay clickable.
    if (maximised || (ref.current?.parentElement?.clientWidth ?? 0) < 768 || (e.target as HTMLElement).closest('button')) return
    drag.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  return (
    <>
      {/* Hidden rather than removed, so half-typed forms survive minimising. */}
      <div hidden={minimised} onPointerDown={(e) => e.target === e.currentTarget && close()}
        className={`absolute inset-0 z-20 flex items-stretch justify-center transition-opacity duration-200 @3xl:items-center ${closing ? 'opacity-0' : ''} ${minimised ? '!hidden' : ''} ${style.overlay} ${maximised ? '@3xl:p-0' : '@3xl:p-6'}`}>
        <motion.div ref={ref} role="dialog" aria-labelledby={id} tabIndex={-1}
          initial={{ opacity: 0, scale: 0.94, y: 18 }} animate={closing ? { opacity: 0, scale: 0.94, y: 18 } : { opacity: 1, scale: 1, y: 0 }}
          transition={closing ? { duration: 0.18 } : { type: 'spring', duration: 0.35, bounce: 0.15 }}
          onAnimationComplete={() => closing && void navigate(closeTo)}
          // Escape inside a dialog closes that dialog, not the window behind it.
          onKeyDown={(e) => e.key === 'Escape' && !(e.target as HTMLElement).closest('dialog') && close()}
          style={{ translate: maximised ? '0 0' : `${offset.x}px ${offset.y}px` }}
          className={`flex max-h-full w-full flex-col overflow-hidden text-ink shadow-2xl outline-none ${style.window} ${maximised ? 'h-full !rounded-none' : WIDTHS[size]}`}>
          <header className={`relative flex flex-none select-none items-center justify-center border-b px-20 ${style.bar} ${maximised ? '' : '@3xl:cursor-grab @3xl:touch-none'}`}
            onPointerDown={start} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
            onDoubleClick={(e) => !(e.target as HTMLElement).closest('button') && setMaximised((m) => !m)}
            onPointerMove={(e) => drag.current && setOffset({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })}>
            <WindowControls coloured={look === 'journal'} maximised={maximised} onClose={close} onMinimise={minimise} onMaximise={() => setMaximised(!maximised)} />
            <h1 id={id} className="m-0 truncate text-[.82rem]">{title}</h1>
          </header>
          <div data-window-body className={`min-h-0 flex-1 overflow-y-auto ${flush ? '' : 'p-4 @3xl:p-6'}`}>{children}</div>
        </motion.div>
      </div>
      {minimised && (
        <button type="button" onClick={restore} className="glass absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full px-4 py-1.5 text-xs text-white">
          {t('desktop.restore', { name: title })}
        </button>
      )}
    </>
  )
}
