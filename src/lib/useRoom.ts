import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientMsg, LobbyView, LunaView, RtcSignal, ServerMsg } from '../../shared/protocol'
import type { PlayerView } from '../../shared/engine'
import type { Action } from '../../shared/types'
import type { Profile, Seat } from './session'
import { apiUrl, wsUrl } from './base'

export type Conn = 'connecting' | 'open' | 'reconnecting' | 'forbidden'

export async function createRoom(p: Profile): Promise<{ roomId: string; uid: string; token: string }> {
  const r = await fetch(apiUrl('/api/rooms'), { method: 'POST', body: JSON.stringify(p) })
  if (!r.ok) throw new Error('Gagal membuat ruangan. Coba lagi.')
  return r.json()
}
export async function joinRoom(roomId: string, p: Profile): Promise<Seat> {
  const r = await fetch(apiUrl(`/api/rooms/${roomId}/join`), { method: 'POST', body: JSON.stringify(p) })
  if (r.status === 404) throw new Error('Kode ruangan tidak ditemukan atau sudah kedaluwarsa.')
  if (r.status === 409) throw new Error('Ruangan ini sudah terisi dua pemain.')
  if (!r.ok) throw new Error('Gagal bergabung. Coba lagi.')
  return r.json()
}

export async function transcribeAudio(roomId: string, token: string, blob: Blob): Promise<string> {
  const r = await fetch(apiUrl(`/api/rooms/${roomId}/transcribe`), { method: 'POST', headers: { 'x-token': token, 'content-type': blob.type || 'application/octet-stream' }, body: blob })
  const j = (await r.json().catch(() => ({}))) as { text?: string; error?: string }
  if (!r.ok || !j.text) throw new Error(j.error ?? 'failed')
  return j.text
}

export function useRoom(roomId: string, seat: Seat | undefined) {
  const [lobby, setLobby] = useState<LobbyView>()
  const [game, setGame] = useState<PlayerView>()
  const [luna, setLuna] = useState<LunaView>()
  const [conn, setConn] = useState<Conn>('connecting')
  const [error, setError] = useState<string>()
  const ws = useRef<WebSocket | undefined>(undefined)
  const rtc = useRef(new Set<(s: RtcSignal) => void>())

  useEffect(() => {
    if (!seat) { setConn('forbidden'); return }
    let stop = false, tries = 0, timer: number, ping: number
    const open = () => {
      const s = new WebSocket(wsUrl(`/api/rooms/${roomId}/ws?token=${seat.token}`))
      ws.current = s
      s.onopen = () => { tries = 0; setConn('open'); ping = window.setInterval(() => s.readyState === 1 && s.send('{"t":"ping"}'), 25000) }
      s.onmessage = (e) => {
        const m = JSON.parse(e.data) as ServerMsg
        if (m.t === 'rtc') { rtc.current.forEach((f) => f(m.data)); return }
        setLobby(m.lobby); setGame(m.game); setLuna(m.luna); setError(m.error)
        if (m.error) window.setTimeout(() => setError(undefined), 4000)
      }
      s.onclose = () => {
        clearInterval(ping)
        if (stop) return
        setConn(tries > 6 ? 'forbidden' : 'reconnecting')
        timer = window.setTimeout(open, Math.min(1000 * 2 ** tries++, 8000))
      }
    }
    open()
    return () => { stop = true; clearTimeout(timer); clearInterval(ping); ws.current?.close() }
  }, [roomId, seat?.token])

  const send = useCallback((m: ClientMsg) => { if (ws.current?.readyState === 1) ws.current.send(JSON.stringify(m)) }, [])
  const act = useCallback((a: Action) => send({ t: 'action', action: { ...a, actionId: crypto.randomUUID() } }), [send])
  const onRtc = useCallback((f: (s: RtcSignal) => void) => { rtc.current.add(f); return () => { rtc.current.delete(f) } }, [])
  return { lobby, game, luna, conn, error, send, act, onRtc }
}
