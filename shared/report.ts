import { DOMAINS, type Category, type Domain, type GameState } from './types'

export interface Report {
  minutes: number; completed: number; skipped: number; points: number; miniGames: number
  topics: number; byDomain: Record<Domain, number>; byCategory: Partial<Record<Category, number>>
}
type R = Pick<GameState, 'log' | 'points' | 'startedAt' | 'finishedAt'>

/** Factual, non-evaluative session stats. Domain counts are exploration frequency, never a score. */
export function buildReport(s: R, now = Date.now()): Report {
  const done = s.log.filter((l) => l.status === 'completed')
  const byDomain = Object.fromEntries(DOMAINS.map((d) => [d, 0])) as Record<Domain, number>
  const byCategory: Partial<Record<Category, number>> = {}
  for (const l of done) { byDomain[l.domain]++; byCategory[l.category] = (byCategory[l.category] ?? 0) + 1 }
  return {
    minutes: Math.max(1, Math.round(((s.finishedAt ?? now) - s.startedAt) / 60000)),
    completed: done.length, skipped: s.log.length - done.length, points: s.points,
    miniGames: done.filter((l) => l.category === 'wild_card' || l.interaction === 'this_or_that' || l.interaction === 'guess' || l.interaction === 'dream_date' || l.interaction === 'priority').length,
    topics: new Set(done.map((l) => l.domain)).size, byDomain, byCategory,
  }
}
