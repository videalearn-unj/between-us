export const CATEGORIES = ['deep_talk', 'mind_reader', 'perspective', 'emotional_check', 'love_challenge', 'wild_card'] as const
export type Category = (typeof CATEGORIES)[number]
export type Depth = 'light' | 'deep' | 'unspoken'
export type DepthPref = Depth | 'mixed'
export type Interaction = 'text' | 'choice' | 'multi' | 'emotion' | 'this_or_that' | 'guess' | 'conversation' | 'dream_date' | 'priority'
export const DOMAINS = ['emotional_intimacy', 'communication', 'empathy', 'trust_security', 'conflict_understanding', 'romantic_connection', 'future_alignment', 'personal_boundaries'] as const
export type Domain = (typeof DOMAINS)[number]

export interface Card {
  id: string
  category: Category
  title: string
  depth: Depth
  prompt: string
  instruction: string
  interactionType: Interaction
  answerOptions?: string[]
  /** dream_date: satu pilihan per kelompok, urutan jawaban = urutan kelompok */
  answerGroups?: { label: string; options: string[] }[]
  playerRoles: 'both' | 'self_and_guess'
  estimatedDuration: number
  psychologicalDomain: Domain
  theoryReferenceId?: string
  staticInsight: string
  discussionPrompt: string
  /** Kartu kejutan: isi kartu disembunyikan di bawah lapisan gosok (kosmetik saja; isi bukan rahasia). */
  mystery?: boolean
  reflectionOptions?: string[]
  sensitivityTags: string[]
  skipAllowed: boolean
  aiEligible: boolean
  missionId?: string
  contentVersion: number
}

export type TileKind = 'start' | 'finish' | 'category'
export interface Tile { index: number; kind: TileKind; category?: Category }

export interface GameConfig { length: 12 | 24 | 36 | 60; depth: DepthPref }

export interface Player {
  id: string; name: string; avatar: string; color: string
  pos: number; finished: boolean; excludedTags: string[]
}
export interface Answer { text?: string; choice?: string[] }

export type Phase =
  | 'WAITING_ROLL' | 'CARD_ACTIVE' | 'ANSWER_REVEAL' | 'PAUSED' | 'GAME_FINISHED'

export interface ActiveCard {
  instanceId: string; cardId: string; turnPlayer: number
  answers: Record<string, Answer>; locked: string[]; revealed: boolean; confirms: string[]
}
export interface LogEntry {
  cardId: string; category: Category; domain: Domain; interaction: Interaction
  status: 'completed' | 'skipped'; turnPlayer: number
}
export interface GameState {
  rev: number; phase: Phase; pausedFrom?: Phase; config: GameConfig
  players: Player[]; turn: number; turnNo: number; tiles: Tile[]
  rng: number; dice?: number; used: string[]; active?: ActiveCard
  points: number; log: LogEntry[]; startedAt: number; finishedAt?: number
  seen: string[]; checkIns: Record<string, string>
}

export type Action =
  | { type: 'roll' } | { type: 'submit'; answer: Answer } | { type: 'unlock' }
  | { type: 'confirm' } | { type: 'skip' } | { type: 'pause' } | { type: 'resume' }
  | { type: 'finish' } | { type: 'checkin'; value: string }
export type ActionEnvelope = Action & { actionId: string }

export interface ApplyResult { state: GameState; error?: string }
