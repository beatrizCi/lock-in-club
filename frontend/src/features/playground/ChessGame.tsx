import { Chess, type Square } from 'chess.js'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { bestMove } from './opponent'

// U+FE0E asks for the text form, so the pawn is not drawn as an emoji.
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟︎' } as const
const FILES = 'abcdefgh'

export function ChessGame() {
  const { t } = useTranslation()
  // The board is stored as a FEN string; a fresh Chess object reads it each time.
  const [fen, setFen] = useState(() => new Chess().fen())
  const [selected, setSelected] = useState<Square | null>(null)
  const game = new Chess(fen)
  const targets = selected ? game.moves({ square: selected, verbose: true }).map((m) => m.to) : []
  const computerTurn = game.turn() === 'b' && !game.isGameOver()

  useEffect(() => {
    if (!computerTurn) return
    const timer = setTimeout(() => {
      const next = new Chess(fen)
      next.move(bestMove(next))
      setFen(next.fen())
    }, 350)
    return () => clearTimeout(timer)
  }, [fen, computerTurn])

  function press(square: Square) {
    if (computerTurn) return
    if (selected && targets.includes(square)) {
      const next = new Chess(fen)
      next.move({ from: selected, to: square, promotion: 'q' })
      setFen(next.fen())
      setSelected(null)
    } else {
      setSelected(game.get(square)?.color === 'w' ? square : null)
    }
  }

  const status = game.isCheckmate() ? (game.turn() === 'w' ? 'lose' : 'win')
    : game.isDraw() ? 'draw' : computerTurn ? 'thinking' : game.inCheck() ? 'check' : 'yourTurn'

  return (
    <div className="flex flex-col items-center gap-3">
      <p role="status" className="m-0 text-sm font-bold">{t(`play.chess.${status}`)}</p>
      <div role="group" aria-label={t('play.chess.board')} className="grid aspect-square w-full max-w-md grid-cols-8 grid-rows-8 overflow-hidden rounded-lg border-4 border-ink">
        {game.board().flatMap((row, y) => row.map((piece, x) => {
          const square = `${FILES[x]}${8 - y}` as Square
          const target = targets.includes(square)
          const name = piece ? `${t(`play.chess.pieces.${piece.type}`)} ${t(piece.color === 'w' ? 'play.chess.white' : 'play.chess.black')}` : t('play.chess.empty')
          return (
            <button key={square} type="button" onClick={() => press(square)} aria-pressed={selected === square}
              aria-label={[square, name, target && t('play.chess.canMove')].filter(Boolean).join(', ')}
              className={`relative grid min-h-0 min-w-0 place-items-center border-0 p-0 text-[clamp(1.3rem,7cqw,2.4rem)] leading-none ${selected === square ? 'bg-[#f7d774]' : (x + y) % 2 ? 'bg-[#7c93b8]' : 'bg-[#e9eef6]'}`}>
              {piece && <span aria-hidden="true" className={piece.color === 'w' ? 'text-white [text-shadow:0_0_2px_#000,0_0_2px_#000]' : 'text-ink'}>{GLYPH[piece.type]}</span>}
              {target && <span aria-hidden="true" className={`absolute rounded-full ${piece ? 'inset-0.5 border-4 border-black/30' : 'h-1/4 w-1/4 bg-black/30'}`} />}
            </button>
          )
        }))}
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => { setFen(new Chess().fen()); setSelected(null) }}>{t('play.chess.new')}</button>
    </div>
  )
}
