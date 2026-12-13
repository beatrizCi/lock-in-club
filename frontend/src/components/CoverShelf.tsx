import { animate } from 'motion'
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

const LOOP_FROM = 6 // fewer than this would show the same cover twice at once
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props<T> {
  items: T[]
  selectedId: string
  onSelect: (id: string) => void
  galleryLabel: string
  label: (item: T) => string
  renderCover: (item: T) => ReactNode
}

/**
 * A row of covers. Scrolling and touch are the browser's own, with CSS scroll
 * snap; only mouse dragging is added by hand. For the endless loop the list is
 * drawn three times, and once scrolling stops we jump back to the middle copy,
 * which looks identical.
 */
export function CoverShelf<T extends { id: string }>({ items, selectedId, onSelect, galleryLabel, label, renderCover }: Props<T>) {
  const uid = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const count = items.length
  const loop = count >= LOOP_FROM
  const home = loop ? count : 0 // index where the middle copy starts
  const slots = loop ? [...items, ...items, ...items] : items
  const start = () => home + Math.max(0, items.findIndex((i) => i.id === selectedId))
  const [centre, setCentre] = useState(start)
  const centreRef = useRef(centre)
  const idle = useRef<number>(undefined)
  const glide = useRef<{ stop: () => void } | null>(null)
  const drag = useRef<{ x: number; left: number; lastX: number; time: number; velocity: number; moved: boolean } | null>(null)
  const dragged = useRef(false)

  const slot = (i: number) => scroller.current?.children[i] as HTMLElement | undefined
  const leftFor = (i: number) => {
    const el = slot(i)
    return el ? el.offsetLeft + el.offsetWidth / 2 - scroller.current!.clientWidth / 2 : 0
  }
  const nearest = (scrollLeft: number) => {
    const box = scroller.current!
    const middle = scrollLeft + box.clientWidth / 2
    let best = 0
    let gap = Infinity
    Array.from(box.children as HTMLCollectionOf<HTMLElement>).forEach((el, i) => {
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle)
      if (d < gap) { gap = d; best = i }
    })
    return best
  }
  const mark = (i: number) => {
    centreRef.current = i
    setCentre(i)
  }
  const goTo = (i: number) => scroller.current?.scrollTo({ left: leftFor(i), behavior: reducedMotion() ? 'instant' : 'smooth' })

  const snapTo = (i: number) => scroller.current?.scrollTo({ left: leftFor(i), behavior: 'instant' })

  // On mount, and when records are added or reordered: put the selected one in
  // the middle. The scroll event that follows updates the highlighted cover.
  const ids = items.map((i) => i.id).join()
  const layout = useRef({ start, leftFor })
  useLayoutEffect(() => { layout.current = { start, leftFor } })
  useLayoutEffect(() => {
    scroller.current?.scrollTo({ left: layout.current.leftFor(layout.current.start()), behavior: 'instant' })
  }, [ids])

  // Resizing, maximising or restoring the window moves the middle.
  useEffect(() => {
    const box = scroller.current!
    const observer = new ResizeObserver(() => box.clientWidth && box.scrollTo({ left: layout.current.leftFor(centreRef.current), behavior: 'instant' }))
    observer.observe(box)
    return () => {
      observer.disconnect()
      clearTimeout(idle.current)
      glide.current?.stop()
    }
  }, [])

  function recentre() {
    const i = centreRef.current
    if (!loop || drag.current || (i >= count && i < count * 2)) return
    mark(count + (i % count)) // before scrolling, so it is not seen as a new selection
    snapTo(count + (i % count))
  }

  function onScroll() {
    if (!scroller.current?.clientWidth) return
    const i = nearest(scroller.current.scrollLeft)
    if (i !== centreRef.current) {
      mark(i)
      onSelect(items[i % count].id)
    }
    clearTimeout(idle.current)
    idle.current = window.setTimeout(recentre, 160)
  }

  function stopGlide() {
    glide.current?.stop()
    glide.current = null
  }

  // Touch and pens already scroll natively, with the system's own momentum.
  function down(e: PointerEvent<HTMLDivElement>) {
    stopGlide()
    dragged.current = false
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, lastX: e.clientX, time: e.timeStamp, velocity: 0, moved: false }
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 5) return
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.style.scrollSnapType = 'none' // snapping would fight the pointer
    }
    d.velocity = ((d.lastX - e.clientX) / Math.max(1, e.timeStamp - d.time)) * 1000 // px per second
    d.lastX = e.clientX
    d.time = e.timeStamp
    e.currentTarget.scrollLeft = d.left + d.x - e.clientX
  }

  function up(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    dragged.current = true
    const box = e.currentTarget
    const velocity = e.timeStamp - d.time > 80 ? 0 : d.velocity // a pause means no flick
    // Project where the flick would end, then aim for the cover nearest to it.
    const target = leftFor(nearest(box.scrollLeft + velocity * 0.25))
    const settle = () => { box.style.scrollSnapType = ''; recentre() }
    if (reducedMotion()) {
      box.scrollLeft = target
      settle()
      return
    }
    glide.current = animate(box.scrollLeft, target, {
      type: 'spring', velocity, stiffness: 90, damping: 20, restDelta: 0.5,
      onUpdate: (v) => { box.scrollLeft = v },
      onComplete: settle,
    })
  }

  function key(e: KeyboardEvent) {
    const next = { ArrowLeft: centreRef.current - 1, ArrowRight: centreRef.current + 1, Home: home, End: home + count - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    stopGlide()
    goTo(Math.min(slots.length - 1, Math.max(0, next)))
  }

  const selected = items.findIndex((i) => i.id === selectedId)

  return (
    <div ref={scroller} role="listbox" tabIndex={0} aria-label={galleryLabel} aria-orientation="horizontal"
      aria-activedescendant={selected < 0 ? undefined : `${uid}-${home + selected}`}
      onScroll={onScroll} onKeyDown={key} onWheel={stopGlide}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      className="no-scrollbar focus-visible:!-outline-offset-2 rounded-md relative -mx-4 flex cursor-grab snap-x snap-mandatory select-none gap-3 overflow-x-auto overscroll-x-contain px-[calc(50%-48px)] pb-8 pt-5 @3xl:-mx-6 @3xl:gap-8 @3xl:px-[calc(50%-62.5px)]">
      {slots.map((item, i) => {
        const clone = loop && (i < count || i >= count * 2)
        return (
          <div key={`${i}-${item.id}`} id={`${uid}-${i}`} role="option" aria-selected={!clone && item.id === selectedId} aria-hidden={clone || undefined}
            aria-label={label(item)}
            onClick={() => !dragged.current && goTo(i)}
            className={`flex-none snap-center transition-[translate,scale] duration-300 hover:-translate-y-1.5 ${i === centre ? 'scale-[1.08]' : ''}`}>
            {renderCover(item)}
          </div>
        )
      })}
    </div>
  )
}
