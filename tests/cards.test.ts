import { describe, it, expect } from 'vitest'
import { CATALOG } from '../shared/cards'
import { CardSchema } from '../shared/schema'
import { CATEGORIES } from '../shared/types'

describe('card catalog', () => {
  it('has 157 valid cards (25 per category, Wild Card 32)', () => {
    expect(CATALOG).toHaveLength(157)
    CATALOG.forEach((c) => expect(CardSchema.safeParse(c).success, c.id).toBe(true))
    CATEGORIES.forEach((cat) => expect(CATALOG.filter((c) => c.category === cat)).toHaveLength(cat === 'wild_card' ? 32 : 25))
  })
  it('has unique ids and unique prompts', () => {
    expect(new Set(CATALOG.map((c) => c.id)).size).toBe(157)
    expect(new Set(CATALOG.map((c) => c.prompt)).size).toBe(157)
  })
  it('covers all three depths in every category except pure-light ones', () => {
    for (const cat of ['deep_talk', 'mind_reader', 'perspective', 'emotional_check'] as const) {
      const depths = new Set(CATALOG.filter((c) => c.category === cat).map((c) => c.depth))
      expect(depths.size).toBe(3)
    }
  })
})
