import { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientMsg, RtcSignal } from '../../shared/protocol'
import { apiUrl } from './base'

export type CallState = 'idle' | 'calling' | 'incoming' | 'connecting' | 'connected' | 'failed' | 'unsupported'
type Send = (m: ClientMsg) => void

async function iceServers(roomId: string, token: string): Promise<RTCIceServer[]> {
  try {
    const r = await fetch(apiUrl(`/api/rooms/${roomId}/ice`), { headers: { 'x-token': token } })
    if (r.ok) return ((await r.json()) as { iceServers: RTCIceServer[] }).iceServers
  } catch { /* fall through to public STUN */ }
  return [{ urls: 'stun:stun.l.google.com:19302' }]
}

/** 1:1 voice call. Signaling goes through the room WebSocket; media is peer-to-peer. */
export function useCall(roomId: string, token: string, send: Send, onRtc: (f: (s: RtcSignal) => void) => () => void) {
  const supported = typeof RTCPeerConnection !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)
  const [state, setState] = useState<CallState>(supported ? 'idle' : 'unsupported')
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState<string>()
  const pc = useRef<RTCPeerConnection | undefined>(undefined)
  const local = useRef<MediaStream | undefined>(undefined)
  const pendingOffer = useRef<string | undefined>(undefined)
  const queued = useRef<unknown[]>([])
  const audio = useRef<HTMLAudioElement | null>(null)
  const st = useRef(state); st.current = state
  const signal = useCallback((data: RtcSignal) => send({ t: 'rtc', data }), [send])

  const cleanup = useCallback(() => {
    pc.current?.close(); pc.current = undefined
    local.current?.getTracks().forEach((t) => t.stop()); local.current = undefined
    pendingOffer.current = undefined; queued.current = []
    if (audio.current) audio.current.srcObject = null
    setMuted(false)
  }, [])

  const build = useCallback(async () => {
    local.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    const p = new RTCPeerConnection({ iceServers: await iceServers(roomId, token) })
    pc.current = p
    local.current.getTracks().forEach((t) => p.addTrack(t, local.current!))
    p.onicecandidate = (e) => e.candidate && signal({ kind: 'ice', candidate: e.candidate.toJSON() })
    p.ontrack = (e) => { if (audio.current) { audio.current.srcObject = e.streams[0]; void audio.current.play().catch(() => undefined) } }
    p.onconnectionstatechange = () => {
      if (p.connectionState === 'connected') setState('connected')
      else if (p.connectionState === 'failed') { setError('Koneksi suara gagal. Jaringan tertentu butuh server TURN.'); setState('failed') }
      else if (p.connectionState === 'disconnected') setState('connecting')
    }
    return p
  }, [roomId, token, signal])

  const micError = () => { cleanup(); setError('Izin mikrofon ditolak atau mikrofon tidak tersedia. Kalian tetap bisa memakai obrolan teks atau WhatsApp Call.'); setState('failed') }

  const start = useCallback(async () => {
    if (st.current !== 'idle' && st.current !== 'failed') return
    setError(undefined); setState('calling')
    try {
      const p = await build()
      const offer = await p.createOffer(); await p.setLocalDescription(offer)
      signal({ kind: 'offer', sdp: offer.sdp })
    } catch { micError() }
  }, [build, signal]) // eslint-disable-line react-hooks/exhaustive-deps

  const accept = useCallback(async () => {
    if (st.current !== 'incoming' || !pendingOffer.current) return
    setError(undefined); setState('connecting')
    try {
      const p = await build()
      await p.setRemoteDescription({ type: 'offer', sdp: pendingOffer.current })
      for (const c of queued.current) await p.addIceCandidate(c as RTCIceCandidateInit)
      queued.current = []
      const ans = await p.createAnswer(); await p.setLocalDescription(ans)
      signal({ kind: 'answer', sdp: ans.sdp })
    } catch { signal({ kind: 'decline' }); micError() }
  }, [build, signal]) // eslint-disable-line react-hooks/exhaustive-deps

  const decline = useCallback(() => { signal({ kind: 'decline' }); cleanup(); setState('idle') }, [signal, cleanup])
  const hangup = useCallback(() => { signal({ kind: 'hangup' }); cleanup(); setState('idle') }, [signal, cleanup])
  const toggleMute = useCallback(() => { const t = local.current?.getAudioTracks()[0]; if (t) { t.enabled = !t.enabled; setMuted(!t.enabled) } }, [])

  useEffect(() => onRtc(async (s) => {
    try {
      if (s.kind === 'offer') {
        if (st.current !== 'idle') return signal({ kind: 'decline' }) // already busy
        pendingOffer.current = s.sdp; queued.current = []; setError(undefined); setState('incoming')
      } else if (s.kind === 'answer' && pc.current && st.current === 'calling') {
        setState('connecting'); await pc.current.setRemoteDescription({ type: 'answer', sdp: s.sdp })
        for (const c of queued.current) await pc.current.addIceCandidate(c as RTCIceCandidateInit)
        queued.current = []
      } else if (s.kind === 'ice' && s.candidate) {
        if (pc.current?.remoteDescription) await pc.current.addIceCandidate(s.candidate as RTCIceCandidateInit)
        else queued.current.push(s.candidate)
      } else if (s.kind === 'hangup' || s.kind === 'decline') {
        if (st.current !== 'idle') { cleanup(); setError(s.kind === 'decline' ? 'Pasanganmu menolak atau sedang sibuk.' : undefined); setState('idle') }
      }
    } catch { setError('Terjadi masalah pada panggilan.'); cleanup(); setState('failed') }
  }), [onRtc, signal, cleanup])

  useEffect(() => cleanup, [cleanup])
  return { state, muted, error, start, accept, decline, hangup, toggleMute, audio }
}
