import type { Card, Category, DepthPref, GameState } from './types'
import { nextInt } from './rng'

export function eligibleCards(catalog: Card[], used: string[], depth: DepthPref, excluded: string[]): Card[] {
  return catalog.filter(
    (c) => !used.includes(c.id) && (depth === 'mixed' || c.depth === depth || c.depth === 'light') &&
      !c.sensitivityTags.some((t) => excluded.includes(t)),
  )
}

/** Pick a card for a category; falls back to any eligible category, then to already-used cards of that category. */
export function drawCard(
  catalog: Card[], state: Pick<GameState, 'used' | 'rng' | 'players' | 'config' | 'log'>, category: Category,
): { card?: Card; rng: number } {
  const excluded = [...new Set(state.players.flatMap((p) => p.excludedTags))]
  let pool = eligibleCards(catalog, state.used, state.config.depth, excluded)
  let own = pool.filter((c) => c.category === category)
  // After a deep card, prefer a light one.
  const last = catalog.find((c) => c.id === state.log[state.log.length - 1]?.cardId)
  if (last && last.depth !== 'light') {
    const light = own.filter((c) => c.depth === 'light')
    if (light.length) own = light
  }
  if (own.length === 0) own = pool
  if (own.length === 0) {
    own = eligibleCards(catalog, [], state.config.depth, excluded).filter((c) => c.category === category)
  }
  if (own.length === 0) return { rng: state.rng }
  const r = nextInt(state.rng, 0, own.length - 1)
  return { card: own[r.value], rng: r.state }
}
