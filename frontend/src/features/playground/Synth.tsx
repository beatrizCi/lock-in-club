// A tiny polyphonic synthesizer built on the Web Audio API.
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '../../components/ui'

const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E']
const KEYS = ['a', 'w', 's', 'e', 'd', 'f', 't', 'g', 'y', 'h', 'u', 'j', 'k', 'o', 'l', 'p', ';']
const WAVES = ['sine', 'triangle', 'square', 'sawtooth'] as const
const frequency = (step: number) => 261.63 * 2 ** (step / 12) // from middle C

interface Voice { osc: OscillatorNode; gain: GainNode }

export function Synth() {
  const { t } = useTranslation()
  const [wave, setWave] = useState<(typeof WAVES)[number]>('triangle')
  const [tone, setTone] = useState(3000)
  const [release, setRelease] = useState(0.4)
  const [down, setDown] = useState<ReadonlySet<number>>(new Set())
  // Audio objects live in refs: changing them must not re-render.
  const audio = useRef<AudioContext | null>(null)
  const voices = useRef(new Map<number, Voice>())

  function start(step: number) {
    if (voices.current.has(step)) return
    // Browsers only allow sound after a user gesture, so create it lazily.
    const ctx = (audio.current ??= new AudioContext())
    void ctx.resume()
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    osc.type = wave
    osc.frequency.value = frequency(step)
    filter.frequency.value = tone
    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.02)
    osc.connect(filter).connect(gain).connect(ctx.destination)
    osc.start()
    voices.current.set(step, { osc, gain })
    setDown(new Set(voices.current.keys()))
  }

  function stop(step: number) {
    const voice = voices.current.get(step)
    const ctx = audio.current
    if (!voice || !ctx) return
    voice.gain.gain.cancelScheduledValues(ctx.currentTime)
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, ctx.currentTime)
    voice.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + release)
    voice.osc.stop(ctx.currentTime + release)
    voices.current.delete(step)
    setDown(new Set(voices.current.keys()))
  }

  // No dependency list on purpose: the listeners always see the latest settings.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const step = KEYS.indexOf(e.key.toLowerCase())
      if (step >= 0 && !e.repeat && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLSelectElement)) start(step)
    }
    const onUp = (e: KeyboardEvent) => stop(KEYS.indexOf(e.key.toLowerCase()))
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp) }
  })

  useEffect(() => () => { void audio.current?.close(); audio.current = null }, [])

  const white = NOTES.map((n, i) => ({ n, i })).filter((k) => !k.n.includes('♯'))

  const key = (step: number, className: string, style?: { left: string }) => (
    <button key={step} type="button" style={style} aria-label={t('play.synth.key', { note: NOTES[step] })}
      onPointerDown={() => start(step)} onPointerUp={() => stop(step)} onPointerLeave={() => stop(step)} onPointerCancel={() => stop(step)}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(step) } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(step) }} onBlur={() => stop(step)}
      className={`${className} flex touch-none select-none items-end justify-center pb-1 text-[.6rem] uppercase ${down.has(step) ? '!bg-accent !text-white' : ''}`}>
      {KEYS[step]}
    </button>
  )

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-ink p-4 text-white">
      <div className="grid items-end gap-4 @xl:grid-cols-3">
        <div className="text-ink [&_label]:!text-white/80">
          <Select label={t('play.synth.wave')} value={wave} onChange={(e) => setWave(e.target.value as typeof wave)}>
            {WAVES.map((w) => <option key={w} value={w}>{t(`play.synth.waves.${w}`)}</option>)}
          </Select>
        </div>
        <label className="text-xs">{t('play.synth.tone')}<input type="range" className="w-full" min={300} max={8000} step={100} value={tone} onChange={(e) => setTone(Number(e.target.value))} /></label>
        <label className="text-xs">{t('play.synth.release')}<input type="range" className="w-full" min={0.05} max={2} step={0.05} value={release} onChange={(e) => setRelease(Number(e.target.value))} /></label>
      </div>
      <div role="group" aria-label={t('play.synth.keys')} className="relative flex h-44">
        {white.map((k) => key(k.i, 'flex-1 rounded-b-md border border-ink bg-white text-muted'))}
        {NOTES.map((n, i) => n.includes('♯') && key(i, 'absolute top-0 h-28 w-[6.5%] rounded-b-md border border-white/20 bg-black text-white/70',
          // A black key straddles the gap after the white keys to its left.
          { left: `${(white.filter((w) => w.i < i).length / white.length) * 100 - 3.25}%` }))}
      </div>
      <p className="m-0 text-[.7rem] text-white/70">{t('play.synth.hint')}</p>
    </div>
  )
}
