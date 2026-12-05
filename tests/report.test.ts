import { describe, it, expect } from 'vitest'
import { buildReport } from '../shared/report'

describe('report', () => {
  it('counts only facts: completed, skipped, points, domains', () => {
    const r = buildReport({
      points: 2, startedAt: 0, finishedAt: 45 * 60000,
      log: [
        { cardId: 'a', category: 'deep_talk', domain: 'empathy', interaction: 'text', status: 'completed', turnPlayer: 0 },
        { cardId: 'b', category: 'wild_card', domain: 'communication', interaction: 'this_or_that', status: 'completed', turnPlayer: 1 },
        { cardId: 'c', category: 'perspective', domain: 'empathy', interaction: 'text', status: 'skipped', turnPlayer: 0 },
      ],
    })
    expect(r).toMatchObject({ minutes: 45, completed: 2, skipped: 1, points: 2, miniGames: 1, topics: 2 })
    expect(r.byDomain.empathy).toBe(1)
  })
})
