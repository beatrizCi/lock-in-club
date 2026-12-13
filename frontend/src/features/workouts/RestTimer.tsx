import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const PRESETS = [30, 60, 90, 120]
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Counts down to a fixed end time, so a slow or hidden tab cannot make it drift. */
export function RestTimer() {
  const { t } = useTranslation()
  const [length, setLength] = useState(60)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [left, setLeft] = useState(60)
  const [over, setOver] = useState(false)

  useEffect(() => {
    if (endsAt === null) return
    const id = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) {
        setEndsAt(null)
        setOver(true)
      }
    }, 250)
    return () => clearInterval(id)
  }, [endsAt])

  function choose(seconds: number) {
    setLength(seconds)
    setLeft(seconds)
    setEndsAt(null)
    setOver(false)
  }

  function toggle() {
    if (endsAt !== null) return choose(length)
    setLeft(length)
    setOver(false)
    setEndsAt(Date.now() + length * 1000)
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-[.74rem]">
      <span className="label">{t('workoutShelf.rest')}</span>
      <span role="timer" className="w-12 text-center text-lg font-semibold tabular-nums">{clock(left)}</span>
      {PRESETS.map((s) => (
        <button key={s} type="button" aria-pressed={length === s} onClick={() => choose(s)}
          className={`border-0 border-b bg-transparent px-0 ${length === s ? 'border-ink font-semibold' : 'border-transparent text-muted'}`}>{clock(s)}</button>
      ))}
      <button type="button" className="btn btn-ghost !py-1" onClick={toggle}>{t(endsAt === null ? 'workoutShelf.startRest' : 'workoutShelf.stopRest')}</button>
      <span role="status" className="font-semibold text-accent">{over && t('workoutShelf.restOver')}</span>
    </div>
  )
}
