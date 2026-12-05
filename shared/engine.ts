import type { ActionEnvelope, ApplyResult, Card, GameConfig, GameState, Phase, Player } from './types'
import { buildBoard } from './board'
import { drawCard } from './deck'
import { nextInt } from './rng'

export const TRANSITIONS: Record<Phase, Phase[]> = {
  WAITING_ROLL: ['CARD_ACTIVE', 'PAUSED', 'GAME_FINISHED'],
  CARD_ACTIVE: ['ANSWER_REVEAL', 'WAITING_ROLL', 'PAUSED', 'GAME_FINISHED'],
  ANSWER_REVEAL: ['WAITING_ROLL', 'PAUSED', 'GAME_FINISHED'],
  PAUSED: ['WAITING_ROLL', 'CARD_ACTIVE', 'ANSWER_REVEAL', 'GAME_FINISHED'],
  GAME_FINISHED: [],
}
export const MAX_TEXT = 1000

export function createGame(players: Player[], config: GameConfig, seed: number, now: number): GameState {
  const board = buildBoard(config.length, seed >>> 0)
  return {
    rev: 0, phase: 'WAITING_ROLL', config, players: players.map((p) => ({ ...p, pos: 0, finished: false })),
    turn: 0, turnNo: 1, tiles: board.tiles, rng: board.rng, used: [], points: 0, log: [],
    startedAt: now, seen: [], checkIns: {},
  }
}

function go(s: GameState, next: Phase): string | undefined {
  if (!TRANSITIONS[s.phase].includes(next)) return `Transisi ${s.phase} → ${next} tidak diizinkan`
  s.phase = next
}

function completeTurn(s: GameState, status: 'completed' | 'skipped', catalog: Card[]): void {
  const a = s.active
  if (a) {
    const card = catalog.find((c) => c.id === a.cardId)
    if (card) {
      s.log.push({ cardId: card.id, category: card.category, domain: card.psychologicalDomain, interaction: card.interactionType, status, turnPlayer: a.turnPlayer })
    }
    if (status === 'completed') s.points += 1
  }
  s.active = undefined
  s.dice = undefined
  s.turnNo += 1
  if (s.players.every((p) => p.finished)) { s.phase = 'GAME_FINISHED'; return }
  const other = (s.turn + 1) % s.players.length
  s.turn = s.players[other].finished ? s.turn : other
  s.phase = 'WAITING_ROLL'
}

function validAnswer(card: Card, a: { text?: string; choice?: string[] }): boolean {
  const k = card.interactionType
  if (k === 'text') return typeof a.text === 'string' && a.text.trim().length > 0 && a.text.length <= MAX_TEXT
  const c = a.choice
  if (k === 'dream_date') {
    const g = card.answerGroups ?? []
    return !!c && c.length === g.length && g.every((grp, i) => grp.options.includes(c[i]))
  }
  const opts = card.answerOptions ?? []
  if (k === 'priority') return !!c && c.length === opts.length && new Set(c).size === opts.length && c.every((x) => opts.includes(x))
  if (!c || c.length === 0) return false
  if (!c.every((x) => opts.includes(x))) return false
  return k === 'multi' ? c.length <= opts.length : c.length === 1
}

export function applyAction(
  prev: GameState, env: ActionEnvelope, uid: string, catalog: Card[], now: number,
): ApplyResult {
  if (prev.seen.includes(env.actionId)) return { state: prev } // idempotent replay
  const pi = prev.players.findIndex((p) => p.id === uid)
  if (pi < 0) return { state: prev, error: 'Bukan anggota ruangan' }
  const s = structuredClone(prev)
  const fail = (error: string): ApplyResult => ({ state: prev, error })
  const done = (): ApplyResult => {
    s.rev += 1
    s.seen = [...s.seen, env.actionId].slice(-50)
    if (s.phase === 'GAME_FINISHED' && !s.finishedAt) s.finishedAt = now
    return { state: s }
  }
  const card = s.active ? catalog.find((c) => c.id === s.active!.cardId) : undefined

  switch (env.type) {
    case 'roll': {
      if (s.phase !== 'WAITING_ROLL') return fail('Belum waktunya melempar dadu')
      if (s.turn !== pi) return fail('Bukan giliranmu')
      const r = nextInt(s.rng, 1, 6)
      s.rng = r.state; s.dice = r.value
      const me = s.players[pi]
      me.pos = Math.min(me.pos + r.value, s.config.length)
      const tile = s.tiles[me.pos]
      if (tile.kind === 'finish') me.finished = true
      const drawn = drawCard(catalog, s, tile.category ?? 'love_challenge')
      s.rng = drawn.rng
      if (!drawn.card) { completeTurn(s, 'skipped', catalog); return done() }
      s.used = [...s.used, drawn.card.id]
      s.active = { instanceId: `${s.turnNo}-${drawn.card.id}`, cardId: drawn.card.id, turnPlayer: pi, answers: {}, locked: [], revealed: false, confirms: [] }
      go(s, 'CARD_ACTIVE')
      return done()
    }
    case 'submit': {
      if (s.phase !== 'CARD_ACTIVE' || !s.active || !card) return fail('Tidak ada kartu aktif')
      if (card.interactionType === 'conversation') return fail('Kartu ini tidak memakai jawaban tertulis')
      if (s.active.locked.includes(uid)) return fail('Jawaban sudah dikunci')
      if (!validAnswer(card, env.answer)) return fail('Jawaban tidak valid')
      s.active.answers[uid] = { text: env.answer.text?.trim(), choice: env.answer.choice }
      s.active.locked.push(uid)
      if (s.active.locked.length === s.players.length) { s.active.revealed = true; go(s, 'ANSWER_REVEAL') }
      return done()
    }
    case 'unlock': {
      if (s.phase !== 'CARD_ACTIVE' || !s.active) return fail('Tidak bisa mengubah jawaban sekarang')
      if (!s.active.locked.includes(uid)) return fail('Jawaban belum dikunci')
      s.active.locked = s.active.locked.filter((x) => x !== uid)
      return done()
    }
    case 'confirm': {
      const ok = s.phase === 'ANSWER_REVEAL' || (s.phase === 'CARD_ACTIVE' && card?.interactionType === 'conversation')
      if (!ok || !s.active) return fail('Belum bisa dikonfirmasi')
      if (!s.active.confirms.includes(uid)) s.active.confirms.push(uid)
      if (s.active.confirms.length === s.players.length) completeTurn(s, 'completed', catalog)
      return done()
    }
    case 'skip': {
      if (!s.active || !card) return fail('Tidak ada kartu untuk dilewati')
      if (s.phase !== 'CARD_ACTIVE' && s.phase !== 'ANSWER_REVEAL') return fail('Tidak bisa melewati sekarang')
      if (!card.skipAllowed) return fail('Kartu ini tidak bisa dilewati')
      completeTurn(s, 'skipped', catalog)
      return done()
    }
    case 'pause': {
      if (s.phase === 'PAUSED' || s.phase === 'GAME_FINISHED') return fail('Tidak bisa dijeda')
      s.pausedFrom = s.phase
      go(s, 'PAUSED')
      return done()
    }
    case 'resume': {
      if (s.phase !== 'PAUSED' || !s.pausedFrom) return fail('Permainan tidak sedang dijeda')
      const back = s.pausedFrom
      s.pausedFrom = undefined
      go(s, back)
      return done()
    }
    case 'finish': {
      if (s.phase === 'GAME_FINISHED') return fail('Permainan sudah selesai')
      s.active = undefined
      go(s, 'GAME_FINISHED')
      return done()
    }
    case 'checkin': {
      if (s.phase !== 'GAME_FINISHED') return fail('Check-in hanya setelah permainan selesai')
      if (typeof env.value !== 'string' || env.value.length === 0 || env.value.length > 60) return fail('Check-in tidak valid')
      s.checkIns[uid] = env.value
      return done()
    }
    default:
      return fail('Aksi tidak dikenal')
  }
}

/** What a given player may see. Private answers never leave the server before reveal. */
export type PlayerView = Omit<GameState, 'rng' | 'seen' | 'checkIns'> & { me: string; myCheckIn?: string }
export function viewFor(s: GameState, uid: string): PlayerView {
  const { rng: _r, seen: _s, checkIns, ...rest } = structuredClone(s)
  if (rest.active && !rest.active.revealed) {
    const mine = rest.active.answers[uid]
    rest.active.answers = mine ? { [uid]: mine } : {}
  }
  // A player's topic boundaries are never shown to the partner.
  rest.players.forEach((p) => { if (p.id !== uid) p.excludedTags = [] })
  return { ...rest, me: uid, myCheckIn: checkIns[uid] }
}
