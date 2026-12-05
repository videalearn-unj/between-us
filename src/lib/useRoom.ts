import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientMsg, LobbyView, LunaView, RtcSignal, ServerMsg } from '../../shared/protocol'
import type { PlayerView } from '../../shared/engine'
import type { Action } from '../../shared/types'
import type { Profile, Seat } from './session'
import { apiUrl, wsUrl } from './base'
import { retryDelay, shouldGiveUp, type RoomStatus } from './reconnect'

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
    let stop = false, tries = 0, timer: number, ping: number, sock: WebSocket | undefined
    /** Tanya server apakah ruangan masih ada. Gagal menjangkau server berarti 'unknown', bukan 'gone'. */
    const roomStatus = async (): Promise<RoomStatus> => {
      try { const r = await fetch(apiUrl(`/api/rooms/${roomId}`)); return r.status === 404 ? 'gone' : r.ok ? 'exists' : 'unknown' } catch { return 'unknown' }
    }
    const open = () => {
      clearTimeout(timer)
      if (sock && sock.readyState <= 1) return
      const s = new WebSocket(wsUrl(`/api/rooms/${roomId}/ws?token=${seat.token}`))
      sock = s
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
        if (stop || s !== sock) return
        setConn('reconnecting')
        void (async () => {
          const st = tries >= 2 ? await roomStatus() : 'unknown'
          if (stop || s !== sock) return
          if (shouldGiveUp(tries, st)) { setConn('forbidden'); return }
          timer = window.setTimeout(open, retryDelay(tries++))
        })()
      }
    }
    /** Jaringan kembali atau tab dibuka lagi: sambung sekarang juga, jangan menunggu jeda. */
    const wake = () => { if (stop) return; if (!sock || sock.readyState > 1) { tries = 0; open() } else if (sock.readyState === 1) sock.send('{"t":"ping"}') }
    const onVisible = () => { if (document.visibilityState === 'visible') wake() }
    addEventListener('online', wake)
    document.addEventListener('visibilitychange', onVisible)
    open()
    return () => { stop = true; clearTimeout(timer); clearInterval(ping); removeEventListener('online', wake); document.removeEventListener('visibilitychange', onVisible); sock?.close() }
  }, [roomId, seat?.token])

  const send = useCallback((m: ClientMsg) => { if (ws.current?.readyState === 1) ws.current.send(JSON.stringify(m)) }, [])
  const act = useCallback((a: Action) => send({ t: 'action', action: { ...a, actionId: crypto.randomUUID() } }), [send])
  const onRtc = useCallback((f: (s: RtcSignal) => void) => { rtc.current.add(f); return () => { rtc.current.delete(f) } }, [])
  return { lobby, game, luna, conn, error, send, act, onRtc }
}
