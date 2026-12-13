import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router'
import { AppWindow } from '../../components/os/AppWindow'
import { ChessGame } from '../../features/playground/ChessGame'
import { GuessGame } from '../../features/playground/GuessGame'
import { Synth } from '../../features/playground/Synth'
import { today } from '../../lib/dates'
import { GAMES, gamesOpenOn, hasCompletedADay, type GameId } from '../../lib/playground'
import { useAccount } from '../../state/session'

const EMOJI: Record<GameId, string> = { chess: '♞', synth: '🎹', art: '🖼️', city: '🏙️', opera: '🎭' }

function Game({ id }: { id: GameId }) {
  if (id === 'chess') return <ChessGame />
  if (id === 'synth') return <Synth />
  return <GuessGame key={id} category={id} />
}

export function Playground() {
  const { t } = useTranslation()
  const { account } = useAccount()
  const { game } = useParams()
  // Only offered by `npm run dev`; production builds remove it.
  const [testing, setTesting] = useState(false)

  const unlocked = testing || hasCompletedADay(account)
  const todayOpen = gamesOpenOn(account, today())
  const isOpen = (id: GameId) => testing || (unlocked && todayOpen[id])
  const current = GAMES.find((g) => g === game)

  if (game && (!current || !isOpen(current))) return <Navigate to="/playground" replace />

  if (current) {
    return (
      <AppWindow title={t(`play.games.${current}`)} closeTo="/playground">
        <Link to="/playground" className="link mb-4 inline-block text-xs">← {t('play.back')}</Link>
        <Game id={current} />
      </AppWindow>
    )
  }

  return (
    <AppWindow title={t('apps.playground')} size="lg">
      <p className="mt-0 text-sm">{t(unlocked ? 'play.intro' : 'play.closed')}</p>
      <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-2 @3xl:grid-cols-3">
        {GAMES.map((id) => {
          const open = isOpen(id)
          return (
            <li key={id} className={`flex flex-col items-start gap-2 rounded-xl border p-4 ${open ? 'border-accent bg-tint' : 'border-line bg-soft'}`}>
              <span aria-hidden="true" className={`text-4xl leading-none ${open ? '' : 'opacity-40 grayscale'}`}>{EMOJI[id]}</span>
              <strong>{t(`play.games.${id}`)}</strong>
              <span className="text-xs text-muted">{todayOpen[id] ? '✓ ' : ''}{t(`play.needs.${id}`)}</span>
              {open
                ? <Link to={`/playground/${id}`} className="btn btn-primary mt-auto" aria-label={`${t('play.play')}: ${t(`play.games.${id}`)}`}>{t('play.play')}</Link>
                : <span className="mt-auto text-xs font-bold text-muted">🔒 {t('play.locked')}</span>}
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/rituals" className="btn btn-soft">{t('play.goRituals')}</Link>
        {import.meta.env.DEV && (
          <label className="flex items-center gap-2 text-[.7rem] text-muted">
            <input type="checkbox" checked={testing} onChange={(e) => setTesting(e.target.checked)} />
            {t('play.devUnlock')}
          </label>
        )}
      </div>
    </AppWindow>
  )
}
