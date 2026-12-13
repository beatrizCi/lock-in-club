// A deliberately modest computer player: it looks two moves ahead and counts material.
import type { Chess, Move } from 'chess.js'

const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 } as const

/** Positive when the side to move is ahead. */
function score(game: Chess): number {
  let total = 0
  game.board().forEach((row, y) => row.forEach((piece, x) => {
    if (!piece) return
    const centre = piece.type === 'k' ? 0 : 14 - 2 * (Math.abs(3.5 - x) + Math.abs(3.5 - y))
    total += (piece.color === game.turn() ? 1 : -1) * (VALUE[piece.type] + centre)
  }))
  return total
}

// Negamax with alpha-beta pruning.
function search(game: Chess, depth: number, alpha: number, beta: number): number {
  if (game.isCheckmate()) return -100_000 - depth
  if (game.isDraw()) return 0
  if (depth === 0) return score(game)
  for (const move of game.moves()) {
    game.move(move)
    const value = -search(game, depth - 1, -beta, -alpha)
    game.undo()
    if (value >= beta) return beta
    alpha = Math.max(alpha, value)
  }
  return alpha
}

export function bestMove(game: Chess): Move {
  let best: Move[] = []
  let top = -Infinity
  for (const move of game.moves({ verbose: true })) {
    game.move(move)
    const value = -search(game, 1, -Infinity, Infinity)
    game.undo()
    if (value > top) { top = value; best = [move] } else if (value === top) best.push(move)
  }
  return best[Math.floor(Math.random() * best.length)]
}
