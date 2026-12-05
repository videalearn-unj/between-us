import { z } from 'zod'
import { CATALOG } from '../shared/cards'
import { applyAction, createGame, viewFor } from '../shared/engine'
import { ActionSchema } from '../shared/schema'
import type { ClientMsg, LobbyView, LunaView, ServerMsg } from '../shared/protocol'
import { SAFETY_RESPONSE, fallbackFor, hasSafetyConcern, type AnswerItem, type LunaResponse } from '../shared/ai'
import { buildReport } from '../shared/report'
import { aiConfigured, askLuna, isMock, maxPerRoom } from './ai'
import { MAX_AUDIO_BYTES, maxVoice, sttConfigured, sttDemo, transcribe } from './stt'
import type { Env } from './env'
import type { GameConfig, GameState, Player } from '../shared/types'

interface Seat { id: string; tokenHash: string; name: string; avatar: string; color: string; ready: boolean; excludedTags: string[] }
interface Revealed { instanceId: string; cardId: string; answers: (string | undefined)[] }
interface AiState { mode: 'classic' | 'companion'; consent: string[]; used: number; busy: boolean; lastAt: number; byCard: Record<string, LunaResponse>; report?: LunaResponse; approvals: string[]; revealed: Revealed[]; voiceUsed?: number }
const newAi = (): AiState => ({ mode: 'classic', consent: [], used: 0, busy: false, lastAt: 0, byCard: {}, approvals: [], revealed: [] })
interface Stored { roomId: string; status: 'lobby' | 'playing'; hostId: string; config: GameConfig; seats: Seat[]; game?: GameState; chat: { from: string; text: string; at: number }[]; ai?: AiState }

const TTL_MS = 24 * 3600 * 1000
const Profile = z.object({ name: z.string().trim().min(1).max(24), avatar: z.string().max(24), color: z.string().regex(/^#[0-9a-fA-F]{6}$/) })
const Config = z.object({ length: z.union([z.literal(12), z.literal(24), z.literal(36), z.literal(60)]), depth: z.enum(['light', 'deep', 'unspoken', 'mixed']) })
const Msg = z.discriminatedUnion('t', [
  Profile.extend({ t: z.literal('profile') }), z.object({ t: z.literal('config'), config: Config }),
  z.object({ t: z.literal('boundaries'), tags: z.array(z.string().max(40)).max(20) }), z.object({ t: z.literal('ready'), ready: z.boolean() }),
  z.object({ t: z.literal('start') }), z.object({ t: z.literal('action'), action: z.unknown() }),
  z.object({ t: z.literal('chat'), text: z.string().trim().min(1).max(500) }), z.object({ t: z.literal('ai-mode'), mode: z.enum(['classic', 'companion']) }), z.object({ t: z.literal('ai-consent'), consent: z.boolean() }),
  z.object({ t: z.literal('luna'), kind: z.enum(['card', 'report']) }), z.object({ t: z.literal('luna-approve') }),
  z.object({ t: z.literal('rtc'), data: z.object({ kind: z.enum(['offer', 'answer', 'ice', 'hangup', 'decline']), sdp: z.string().max(12000).optional(), candidate: z.unknown().optional() }) }),
  z.object({ t: z.literal('ping') }),
])

async function sha(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('')
}
const rand = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('')
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export class Room {
  private data?: Stored
  private sockets = new Map<WebSocket, { uid: string; hits: number[] }>()
  constructor(private state: DurableObjectState, private env: Env) {}

  private async load(): Promise<Stored | undefined> {
    this.data ??= await this.state.storage.get<Stored>('room')
    if (this.data) this.data.ai ??= newAi()
    return this.data
  }
  private async save(): Promise<void> {
    if (!this.data) return
    await this.state.storage.put('room', this.data)
    await this.state.storage.setAlarm(Date.now() + TTL_MS) // retention: whole room expires 24h after last activity
  }
  async alarm(): Promise<void> {
    for (const ws of this.sockets.keys()) ws.close(1000, 'expired')
    await this.state.storage.deleteAll()
    this.data = undefined
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url)
    const path = url.pathname.slice(1)
    if (path === 'create' && req.method === 'POST') return this.create(req)
    const d = await this.load()
    if (!d) return json({ error: 'room_not_found' }, 404)
    if (path === 'info') return json({ exists: true, full: d.seats.length >= 2, status: d.status })
    if (path === 'join' && req.method === 'POST') return this.join(req, d)
    if (path === 'ws') return this.connect(req, d, url)
    if (path === 'ice') return this.iceRoute(req, d)
    if (path === 'transcribe' && req.method === 'POST') return this.transcribeRoute(req, d)
    return json({ error: 'not_found' }, 404)
  }

  /** ICE servers for WebRTC. Free public STUN by default; optional TURN credentials are only revealed to room members. */
  private async iceRoute(req: Request, d: Stored): Promise<Response> {
    const hash = await sha(req.headers.get('x-token') ?? '')
    if (!d.seats.some((s) => s.tokenHash === hash)) return json({ error: 'forbidden' }, 403)
    const iceServers: { urls: string | string[]; username?: string; credential?: string }[] = [{ urls: 'stun:stun.l.google.com:19302' }]
    if (this.env.TURN_URL) iceServers.push({ urls: this.env.TURN_URL, username: this.env.TURN_USERNAME, credential: this.env.TURN_CREDENTIAL })
    const cf = await this.cloudflareTurn()
    if (cf) iceServers.push(...cf)
    return json({ iceServers, turn: Boolean(this.env.TURN_URL) || cf !== null })
  }

  /** Kredensial TURN berumur pendek dari Cloudflare Realtime (gratis). Null jika tidak dikonfigurasi atau gagal: panggilan tetap mencoba STUN. */
  private async cloudflareTurn(): Promise<{ urls: string | string[]; username?: string; credential?: string }[] | null> {
    const { TURN_KEY_ID: id, TURN_KEY_API_TOKEN: token } = this.env
    if (!id || !token) return null
    try {
      const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(id)}/credentials/generate-ice-servers`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ ttl: 3600 }),
      })
      if (!r.ok) return null
      const j = (await r.json()) as { iceServers?: { urls: string | string[]; username?: string; credential?: string }[] }
      return Array.isArray(j.iceServers) ? j.iceServers : null
    } catch {
      return null
    }
  }

  private async transcribeRoute(req: Request, d: Stored): Promise<Response> {
    const hash = await sha(req.headers.get('x-token') ?? '')
    if (!d.seats.some((s) => s.tokenHash === hash)) return json({ error: 'forbidden' }, 403)
    if (!sttConfigured(this.env)) return json({ error: 'stt_unavailable' }, 503)
    if (Number(req.headers.get('content-length') ?? 0) > MAX_AUDIO_BYTES) return json({ error: 'too_large' }, 413)
    const audio = await req.arrayBuffer()
    if (audio.byteLength === 0) return json({ error: 'empty' }, 400)
    if (audio.byteLength > MAX_AUDIO_BYTES) return json({ error: 'too_large' }, 413)
    const ai = d.ai!
    if ((ai.voiceUsed ?? 0) >= maxVoice(this.env)) return json({ error: 'quota' }, 429)
    ai.voiceUsed = (ai.voiceUsed ?? 0) + 1
    await this.save()
    const text = await transcribe(this.env, audio)
    return text ? json({ text }) : json({ error: 'failed' }, 502)
  }

  private async seat(profile: z.infer<typeof Profile>): Promise<{ seat: Seat; token: string }> {
    const token = rand(24)
    return { token, seat: { id: rand(6), tokenHash: await sha(token), ...profile, ready: false, excludedTags: [] } }
  }
  private async create(req: Request): Promise<Response> {
    const p = Profile.safeParse(await req.json().catch(() => null))
    if (!p.success) return json({ error: 'invalid_profile' }, 400)
    const { seat, token } = await this.seat(p.data)
    this.data = { roomId: req.headers.get('x-room-id')!, status: 'lobby', hostId: seat.id, config: { length: 12, depth: 'mixed' }, seats: [seat], chat: [], ai: newAi() }
    await this.save()
    return json({ roomId: this.data.roomId, uid: seat.id, token })
  }
  private async join(req: Request, d: Stored): Promise<Response> {
    if (d.seats.length >= 2) return json({ error: 'room_full' }, 409)
    const p = Profile.safeParse(await req.json().catch(() => null))
    if (!p.success) return json({ error: 'invalid_profile' }, 400)
    const { seat, token } = await this.seat(p.data)
    d.seats.push(seat)
    for (const s of d.seats) s.ready = false
    await this.save()
    this.broadcast()
    return json({ roomId: d.roomId, uid: seat.id, token })
  }
  private async connect(req: Request, d: Stored, url: URL): Promise<Response> {
    if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'expected_websocket' }, 426)
    const hash = await sha(url.searchParams.get('token') ?? '')
    const seat = d.seats.find((s) => s.tokenHash === hash)
    if (!seat) return json({ error: 'forbidden' }, 403)
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair)
    server.accept()
    this.sockets.set(server, { uid: seat.id, hits: [] })
    server.addEventListener('message', (e) => void this.onMessage(server, String(e.data)))
    server.addEventListener('close', () => { this.sockets.delete(server); this.broadcast() })
    server.addEventListener('error', () => { this.sockets.delete(server); this.broadcast() })
    this.broadcast()
    return new Response(null, { status: 101, webSocket: client })
  }

  private async onMessage(ws: WebSocket, raw: string): Promise<void> {
    const conn = this.sockets.get(ws)
    const d = await this.load()
    if (!conn || !d || raw.length > 14000) return
    const now = Date.now()
    conn.hits = conn.hits.filter((t) => now - t < 10_000)
    if (conn.hits.length >= 120) return this.send(ws, conn.uid, 'Terlalu cepat, tunggu sebentar')
    conn.hits.push(now)
    let msg: ClientMsg
    try { msg = Msg.parse(JSON.parse(raw)) as ClientMsg } catch { return this.send(ws, conn.uid, 'Pesan tidak valid') }
    const seat = d.seats.find((s) => s.id === conn.uid)!
    const resetReady = () => d.seats.forEach((s) => (s.ready = false))
    let error: string | undefined

    switch (msg.t) {
      case 'ping': return
      case 'profile': if (d.status === 'lobby') { Object.assign(seat, { name: msg.name, avatar: msg.avatar, color: msg.color }) } break
      case 'config':
        if (d.status !== 'lobby') error = 'Permainan sudah dimulai'
        else if (seat.id !== d.hostId) error = 'Hanya host yang mengubah pengaturan'
        else { d.config = msg.config; resetReady() }
        break
      case 'boundaries': if (d.status === 'lobby') { seat.excludedTags = msg.tags; resetReady() } break
      case 'ready': if (d.status === 'lobby') seat.ready = msg.ready; break
      case 'start':
        if (d.status !== 'lobby') error = 'Sudah dimulai'
        else if (d.seats.length < 2 || !d.seats.every((s) => s.ready)) error = 'Kedua pemain harus siap'
        else if (seat.id !== d.hostId) error = 'Hanya host yang memulai'
        else {
          const players: Player[] = d.seats.map((s) => ({ id: s.id, name: s.name, avatar: s.avatar, color: s.color, pos: 0, finished: false, excludedTags: s.excludedTags }))
          d.game = createGame(players, d.config, crypto.getRandomValues(new Uint32Array(1))[0], now)
          d.status = 'playing'
        }
        break
      case 'chat':
        d.chat = [...d.chat, { from: seat.id, text: msg.text, at: now }].slice(-50)
        break
      case 'rtc':
        for (const [other, c] of this.sockets) if (c.uid !== seat.id) { try { other.send(JSON.stringify({ t: 'rtc', data: msg.data })) } catch { /* closed */ } }
        return
      case 'ai-mode':
        if (d.status !== 'lobby') error = 'Mode AI diatur sebelum permainan dimulai'
        else if (seat.id !== d.hostId) error = 'Hanya host yang mengubah mode AI'
        else { d.ai!.mode = msg.mode; resetReady() }
        break
      case 'ai-consent': {
        const c = new Set(d.ai!.consent)
        if (msg.consent) c.add(seat.id); else { c.delete(seat.id); d.ai!.approvals = d.ai!.approvals.filter((x) => x !== seat.id) }
        d.ai!.consent = [...c]
        if (d.status === 'lobby') seat.ready = false
        break
      }
      case 'luna-approve':
        if (d.game?.phase !== 'GAME_FINISHED') error = 'Persetujuan laporan hanya setelah permainan selesai'
        else if (!d.ai!.consent.includes(seat.id)) error = 'Aktifkan persetujuan AI lebih dulu'
        else d.ai!.approvals = [...new Set([...d.ai!.approvals, seat.id])]
        break
      case 'luna':
        await this.save()
        return void this.broadcast((error = await this.runLuna(d, seat.id, msg.kind)) ? { uid: seat.id, error } : undefined)
      case 'action': {
        if (!d.game) { error = 'Permainan belum dimulai'; break }
        const parsed = ActionSchema.safeParse(msg.action)
        if (!parsed.success) { error = 'Aksi tidak valid'; break }
        const r = applyAction(d.game, parsed.data as never, seat.id, CATALOG, now)
        d.game = r.state
        error = r.error
        this.recordReveal(d)
        break
      }
    }
    await this.save()
    this.broadcast(error ? { uid: seat.id, error } : undefined)
  }

  private recordReveal(d: Stored): void {
    const a = d.game?.active
    if (!d.game || !a || !a.revealed || d.ai!.revealed.some((r) => r.instanceId === a.instanceId)) return
    const text = (id: string) => { const x = a.answers[id]; return x ? (x.text ?? x.choice?.join(', ')) : undefined }
    d.ai!.revealed.push({ instanceId: a.instanceId, cardId: a.cardId, answers: d.game.players.map((p) => text(p.id)) })
  }

  private items(d: Stored, entries: Revealed[]): AnswerItem[] {
    const out: AnswerItem[] = []
    for (const e of entries) {
      const card = CATALOG.find((c) => c.id === e.cardId)
      if (!card) continue
      e.answers.forEach((ans, i) => { if (ans) out.push({ id: 'a' + (out.length + 1), card: card.prompt.replaceAll('{name}', 'pemain yang sedang giliran'), player: i === 0 ? 'player1' : 'player2', answer: ans.slice(0, 600) }) })
    }
    return out
  }

  /** Returns an error message for the requesting player, or undefined on success. */
  private async runLuna(d: Stored, uid: string, kind: 'card' | 'report'): Promise<string | undefined> {
    const ai = d.ai!
    if (!d.game) return 'Permainan belum dimulai'
    if (ai.mode !== 'companion' || !aiConfigured(this.env)) return 'LUNA tidak aktif untuk ruangan ini'
    if (!d.seats.every((s) => ai.consent.includes(s.id))) return 'Kedua pemain harus menyetujui penggunaan AI'
    if (ai.busy) return 'LUNA sedang berpikir'
    if (Date.now() - ai.lastAt < 3000) return 'Tunggu sebentar sebelum meminta lagi'
    let entries: Revealed[], key = '', card
    if (kind === 'card') {
      const a = d.game.active
      card = a && CATALOG.find((c) => c.id === a.cardId)
      if (!a || !a.revealed || !card?.aiEligible) return 'LUNA hanya merespons setelah jawaban dibuka'
      if (ai.byCard[a.instanceId]) return undefined
      key = a.instanceId
      entries = ai.revealed.filter((r) => r.instanceId === key)
    } else {
      if (d.game.phase !== 'GAME_FINISHED') return 'Ringkasan dibuat setelah permainan selesai'
      if (!d.seats.every((s) => ai.approvals.includes(s.id))) return 'Kedua pemain harus menyetujui ringkasan'
      if (ai.report) return undefined
      entries = ai.revealed.slice(-20)
    }
    if (ai.used >= maxPerRoom(this.env)) return 'Kuota LUNA untuk sesi ini sudah habis'
    const items = this.items(d, entries)
    const hints = [...new Set(entries.map((e) => CATALOG.find((c) => c.id === e.cardId)?.theoryReferenceId).filter(Boolean) as string[])]
    let result: LunaResponse | undefined
    if (hasSafetyConcern(items.map((i) => i.answer))) result = SAFETY_RESPONSE
    else {
      ai.busy = true; ai.lastAt = Date.now(); this.broadcast()
      try {
        const rp = buildReport(d.game)
        result = await askLuna(this.env, { kind, answers: items, referenceHints: hints, stats: kind === 'report' ? { menit: rp.minutes, kartuSelesai: rp.completed, dilewati: rp.skipped, poin: rp.points } : undefined })
        ai.used += 1
      } finally { ai.busy = false }
      result ??= kind === 'card' ? fallbackFor(card!.staticInsight, card!.discussionPrompt, hints) : fallbackFor('Ringkasan statis: kalian sudah meluangkan waktu untuk saling bertanya dan mendengarkan.', 'Apa satu hal dari sesi ini yang ingin kalian ulangi minggu ini?', hints)
    }
    if (kind === 'card') ai.byCard[key] = result; else ai.report = result
    await this.save()
    return undefined
  }

  private lunaFor(d: Stored): LunaView {
    const ai = d.ai!
    return { available: aiConfigured(this.env), demo: isMock(this.env), mode: ai.mode, consent: ai.consent, voice: sttConfigured(this.env), voiceDemo: sttDemo(this.env), used: ai.used, max: maxPerRoom(this.env), status: ai.busy ? 'processing' : 'idle', byCard: ai.byCard, report: ai.report, reportApprovals: ai.approvals }
  }

  private lobbyFor(d: Stored, uid: string): LobbyView {
    const online = new Set([...this.sockets.values()].map((c) => c.uid))
    return {
      roomId: d.roomId, status: d.status, hostId: d.hostId, config: d.config,
      players: d.seats.map((s) => ({ id: s.id, name: s.name, avatar: s.avatar, color: s.color, ready: s.ready, online: online.has(s.id) })),
      myExcludedTags: d.seats.find((s) => s.id === uid)?.excludedTags ?? [], chat: d.chat,
    }
  }
  private send(ws: WebSocket, uid: string, error?: string): void {
    const d = this.data
    if (!d) return
    const msg: ServerMsg = { t: 'state', lobby: this.lobbyFor(d, uid), game: d.game ? viewFor(d.game, uid) : undefined, luna: this.lunaFor(d), error }
    try { ws.send(JSON.stringify(msg)) } catch { /* socket closed */ }
  }
  private broadcast(err?: { uid: string; error: string }): void {
    for (const [ws, c] of this.sockets) this.send(ws, c.uid, err && err.uid === c.uid ? err.error : undefined)
  }
}
