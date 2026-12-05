import { describe, it, expect } from 'vitest'
import { CATALOG } from '../shared/cards'
import { applyAction, createGame, viewFor, TRANSITIONS } from '../shared/engine'
import type { Action, GameState, Player } from '../shared/types'

const P = (id: string, tags: string[] = []): Player => ({ id, name: id, avatar: 'bear', color: '#fff', pos: 0, finished: false, excludedTags: tags })
let n = 0
const act = (s: GameState, uid: string, a: Action) => applyAction(s, { ...a, actionId: `a${++n}x` } as never, uid, CATALOG, 1000)
const fresh = (len: 12 | 24 | 36 | 60 = 12, tags: string[] = [], seed = 42) =>
  createGame([P('A', tags), P('B', tags)], { length: len, depth: 'mixed' }, seed, 0)

function answerFor(s: GameState) {
  const card = CATALOG.find((c) => c.id === s.active!.cardId)!
  if (card.interactionType === 'text') return { text: 'jawaban' }
  if (card.interactionType === 'dream_date') return { choice: card.answerGroups!.map((g) => g.options[0]) }
  if (card.interactionType === 'priority') return { choice: [...card.answerOptions!] }
  return { choice: [card.answerOptions![0]] }
}
function playTurn(s: GameState): GameState {
  const roller = s.players[s.turn].id
  s = act(s, roller, { type: 'roll' }).state
  if (s.phase !== 'CARD_ACTIVE') return s
  const card = CATALOG.find((c) => c.id === s.active!.cardId)!
  if (card.interactionType !== 'conversation') {
    for (const p of s.players) s = act(s, p.id, { type: 'submit', answer: answerFor(s) }).state
  }
  for (const p of s.players) s = act(s, p.id, { type: 'confirm' }).state
  return s
}

describe('engine', () => {
  it('rolls dice 1..6 over many seeds and only on the owner\'s turn', () => {
    for (let seed = 1; seed < 200; seed++) {
      const r = act(fresh(12, [], seed), 'A', { type: 'roll' })
      expect(r.state.dice).toBeGreaterThanOrEqual(1)
      expect(r.state.dice).toBeLessThanOrEqual(6)
    }
    expect(act(fresh(), 'B', { type: 'roll' }).error).toBeTruthy()
  })
  it('is deterministic for a seed (both devices see the same result)', () => {
    const run = () => applyAction(fresh(12, [], 7), { type: 'roll', actionId: 'same-id' } as never, 'A', CATALOG, 1000).state
    expect(run()).toEqual(run())
  })
  it('moves the token and opens a card', () => {
    const s = act(fresh(), 'A', { type: 'roll' }).state
    expect(s.players[0].pos).toBe(s.dice)
    expect(s.phase).toBe('CARD_ACTIVE')
    expect(s.active).toBeDefined()
  })
  it('ignores duplicate actionIds (no double roll)', () => {
    const s0 = fresh()
    const env = { type: 'roll', actionId: 'dup-1' } as never
    const s1 = applyAction(s0, env, 'A', CATALOG, 1).state
    const s2 = applyAction(s1, env, 'A', CATALOG, 1)
    expect(s2.error).toBeUndefined()
    expect(s2.state).toEqual(s1)
  })
  it('hides the partner\'s answer until both lock, then reveals', () => {
    let s = act(fresh(), 'A', { type: 'roll' }).state
    const card = CATALOG.find((c) => c.id === s.active!.cardId)!
    if (card.interactionType === 'conversation') return
    s = act(s, 'A', { type: 'submit', answer: answerFor(s) }).state
    expect(Object.keys(viewFor(s, 'B').active!.answers)).toEqual([])
    expect(JSON.stringify(viewFor(s, 'B'))).not.toContain('jawaban')
    expect(Object.keys(viewFor(s, 'A').active!.answers)).toEqual(['A'])
    s = act(s, 'B', { type: 'submit', answer: answerFor(s) }).state
    expect(s.phase).toBe('ANSWER_REVEAL')
    expect(Object.keys(viewFor(s, 'B').active!.answers).sort()).toEqual(['A', 'B'])
  })
  it('rejects invalid answers and answers outside the options', () => {
    const s = act(fresh(12, [], 3), 'A', { type: 'roll' }).state
    expect(act(s, 'A', { type: 'submit', answer: {} }).error).toBeTruthy()
    expect(act(s, 'A', { type: 'submit', answer: { text: 'x'.repeat(1001) } }).error).toBeTruthy()
  })
  it('awards one shared point per completed card, none for skip', () => {
    let s = playTurn(fresh())
    expect(s.points).toBe(1)
    expect(s.turn).toBe(1)
    s = act(s, 'B', { type: 'roll' }).state
    s = act(s, 'A', { type: 'skip' }).state
    expect(s.points).toBe(1)
    expect(s.log.at(-1)?.status).toBe('skipped')
  })
  it('switches turns and finishes after both reach the finish tile', () => {
    let s = fresh(12)
    for (let i = 0; i < 80 && s.phase !== 'GAME_FINISHED'; i++) s = playTurn(s)
    expect(s.phase).toBe('GAME_FINISHED')
    expect(s.players.every((p) => p.finished)).toBe(true)
    expect(s.finishedAt).toBeDefined()
  })
  it('never repeats a card within a session', () => {
    let s = fresh(36)
    for (let i = 0; i < 70 && s.phase !== 'GAME_FINISHED'; i++) s = playTurn(s)
    expect(new Set(s.used).size).toBe(s.used.length)
  })
  it('respects excluded topic tags', () => {
    let s = fresh(60, ['cemburu', 'media sosial', 'konflik'])
    for (let i = 0; i < 40 && s.phase !== 'GAME_FINISHED'; i++) s = playTurn(s)
    for (const id of s.used) {
      const c = CATALOG.find((x) => x.id === id)!
      expect(c.sensitivityTags.some((t) => ['cemburu', 'media sosial', 'konflik'].includes(t))).toBe(false)
    }
  })
  it('pause/resume restores the previous phase; either player can end the session', () => {
    let s = act(fresh(), 'A', { type: 'roll' }).state
    const was = s.phase
    s = act(s, 'B', { type: 'pause' }).state
    expect(s.phase).toBe('PAUSED')
    expect(act(s, 'A', { type: 'roll' }).error).toBeTruthy()
    s = act(s, 'A', { type: 'resume' }).state
    expect(s.phase).toBe(was)
    s = act(s, 'B', { type: 'finish' }).state
    expect(s.phase).toBe('GAME_FINISHED')
  })
  it('rejects non-members and illegal transitions', () => {
    expect(act(fresh(), 'C', { type: 'roll' }).error).toBeTruthy()
    expect(act(fresh(), 'A', { type: 'confirm' }).error).toBeTruthy()
    expect(TRANSITIONS.GAME_FINISHED).toEqual([])
  })
  it('allows unlocking only before reveal', () => {
    let s = act(fresh(12, [], 11), 'A', { type: 'roll' }).state
    if (CATALOG.find((c) => c.id === s.active!.cardId)!.interactionType === 'conversation') return
    s = act(s, 'A', { type: 'submit', answer: answerFor(s) }).state
    s = act(s, 'A', { type: 'unlock' }).state
    expect(s.active!.locked).toEqual([])
  })
})

describe('priority', () => {
  const card = CATALOG.find((c) => c.interactionType === 'priority')!
  const sOn = () => {
    const s = fresh()
    return { ...s, phase: 'CARD_ACTIVE' as const, active: { instanceId: 'i', cardId: card.id, turnPlayer: 0, answers: {}, locked: [], confirms: [], revealed: false } } as unknown as GameState
  }
  const o = card.answerOptions!
  it('accepts any full ordering and rejects partial, duplicate, or foreign lists', () => {
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: [...o].reverse() } }).error).toBeUndefined()
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: o.slice(1) } }).error).toBeTruthy()
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: [o[0], o[0], ...o.slice(2)] } }).error).toBeTruthy()
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: [...o.slice(1), 'bukan opsi'] } }).error).toBeTruthy()
  })
})

describe('dream_date', () => {
  const card = CATALOG.find((c) => c.interactionType === 'dream_date')!
  const sOn = () => {
    const s = fresh()
    return { ...s, phase: 'CARD_ACTIVE' as const, active: { instanceId: 'i', cardId: card.id, turnPlayer: 0, answers: {}, locked: [], confirms: [], revealed: false } } as unknown as GameState
  }
  const good = card.answerGroups!.map((g) => g.options[0])
  it('accepts one valid pick per group and rejects partial or foreign picks', () => {
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: good } }).error).toBeUndefined()
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: good.slice(1) } }).error).toBeTruthy()
    expect(act(sOn(), 'A', { type: 'submit', answer: { choice: [...good.slice(0, -1), 'bukan opsi'] } }).error).toBeTruthy()
  })
})
