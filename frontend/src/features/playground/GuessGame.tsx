import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../../api'
import { TextField } from '../../components/ui'
import { PUZZLES, type Puzzle, type PuzzleCategory } from '../../content/puzzles'
import { useAccount } from '../../state/session'

// Ignores case, accents, punctuation, spaces and a leading article.
const normalise = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/^(the|a|an|o|as|os)\s+/, '').replace(/[^a-z0-9]/g, '')

const imageUrl = (p: Puzzle) => `${import.meta.env.BASE_URL}play/${p.id}.jpg`

/** Shows a square detail of the picture. `zoom` above 1 widens the view. */
function Detail({ puzzle, zoom, label }: { puzzle: Puzzle; zoom: number; label: string }) {
  const [ratio, setRatio] = useState<number | null>(null) // height ÷ width
  const width = Math.min(1, puzzle.width * zoom)
  return (
    <div role="img" aria-label={label} className="relative mx-auto aspect-square w-full max-w-72 overflow-hidden rounded-xl bg-soft">
      <img src={imageUrl(puzzle)} alt="" draggable={false} onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
        className={`absolute max-w-none ${ratio === null ? 'invisible' : ''}`}
        style={{ width: `${100 / width}%`, left: `${50 - (puzzle.x * 100) / width}%`, top: `${50 - (puzzle.y * (ratio ?? 1) * 100) / width}%` }} />
    </div>
  )
}

export function GuessGame({ category }: { category: PuzzleCategory }) {
  const { t } = useTranslation()
  const { account, run } = useAccount()
  const puzzles = PUZZLES.filter((p) => p.category === category)
  const solved = new Set(account.solved ?? [])
  // Start at the first unsolved picture.
  const [index, setIndex] = useState(() => Math.max(0, puzzles.findIndex((p) => !solved.has(p.id))))
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<'right' | 'wrong' | null>(null)
  const [zoom, setZoom] = useState(1)
  const puzzle = puzzles[index]

  async function check(e: FormEvent) {
    e.preventDefault()
    const guess = normalise(answer)
    if (!guess) return
    const right = puzzle.answers.some((a) => normalise(a) === guess)
    setResult(right ? 'right' : 'wrong')
    if (right) await run(api.markSolved(puzzle.id))
  }

  function next() {
    setIndex((index + 1) % puzzles.length)
    setAnswer(''); setResult(null); setZoom(1)
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="label m-0">{t('play.guess.solved', { done: puzzles.filter((p) => solved.has(p.id)).length, total: puzzles.length })}</p>
      <h2 className="m-0 text-lg">{t(`play.guess.${category}`)}</h2>

      {result === 'right' ? (
        <figure className="window-in m-0">
          <img src={imageUrl(puzzle)} alt={t(`play.items.${puzzle.id}`)} className="mx-auto max-h-96 max-w-full rounded-xl shadow-lg" />
          <figcaption className="mt-3">
            <strong className="block font-display text-3xl uppercase">{t(`play.items.${puzzle.id}`)}</strong>
            <span className="text-[.7rem] text-muted">{puzzle.artist} · {puzzle.license} · <a className="link" href={puzzle.source} target="_blank" rel="noreferrer">{t('play.guess.source')}</a></span>
          </figcaption>
        </figure>
      ) : (
        <Detail key={puzzle.id} puzzle={puzzle} zoom={zoom} label={t('play.guess.detail')} />
      )}

      <p role="status" className={`m-0 min-h-5 text-sm font-bold ${result === 'wrong' ? 'error' : 'text-accent'}`}>{result && t(`play.guess.${result}`)}</p>

      {result !== 'right' && (
        <form onSubmit={check} className="flex w-full max-w-sm items-end gap-2 text-left">
          <div className="min-w-0 flex-1"><TextField label={t('play.guess.answer')} autoComplete="off" value={answer} onChange={(e) => { setAnswer(e.target.value); setResult(null) }} /></div>
          <button type="submit" className="btn btn-primary">{t('play.guess.check')}</button>
        </form>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {result !== 'right' && zoom < 3 && <button type="button" className="btn btn-soft" onClick={() => setZoom(zoom + 0.7)}>{t('play.guess.more')}</button>}
        <button type="button" className="btn btn-ghost" onClick={next}>{t('play.guess.next')}</button>
      </div>
    </div>
  )
}
