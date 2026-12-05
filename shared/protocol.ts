import type { GameConfig } from './types'
import type { PlayerView } from './engine'
import type { LunaResponse } from './ai'

export interface LobbyPlayer { id: string; name: string; avatar: string; color: string; ready: boolean; online: boolean }
export interface LobbyView {
  roomId: string; status: 'lobby' | 'playing'; hostId: string; config: GameConfig
  players: LobbyPlayer[]; myExcludedTags: string[]
  chat: { from: string; text: string; at: number }[]
}
export interface LunaView {
  available: boolean; demo: boolean; mode: 'classic' | 'companion'; consent: string[]
  voice: boolean; voiceDemo: boolean; used: number; max: number; status: 'idle' | 'processing'
  byCard: Record<string, LunaResponse>; report?: LunaResponse; reportApprovals: string[]
}
export interface RtcSignal { kind: 'offer' | 'answer' | 'ice' | 'hangup' | 'decline'; sdp?: string; candidate?: unknown }
export type ServerMsg =
  | { t: 'state'; lobby: LobbyView; game?: PlayerView; luna?: LunaView; error?: string }
  | { t: 'rtc'; data: RtcSignal }

export type ClientMsg =
  | { t: 'profile'; name: string; avatar: string; color: string }
  | { t: 'config'; config: GameConfig }
  | { t: 'boundaries'; tags: string[] }
  | { t: 'ready'; ready: boolean }
  | { t: 'start' }
  | { t: 'action'; action: unknown }
  | { t: 'chat'; text: string }
  | { t: 'ai-mode'; mode: 'classic' | 'companion' }
  | { t: 'ai-consent'; consent: boolean }
  | { t: 'luna'; kind: 'card' | 'report' }
  | { t: 'luna-approve' }
  | { t: 'rtc'; data: RtcSignal }
  | { t: 'ping' }
