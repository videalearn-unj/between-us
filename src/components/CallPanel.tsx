import type { ClientMsg, RtcSignal } from '../../shared/protocol'
import { useCall } from '../lib/useCall'

export function CallPanel({ roomId, token, send, onRtc, partnerOnline, partnerName }: { roomId: string; token: string; send: (m: ClientMsg) => void; onRtc: (f: (s: RtcSignal) => void) => () => void; partnerOnline: boolean; partnerName: string }) {
  const c = useCall(roomId, token, send, onRtc)
  if (c.state === 'unsupported') return <p className="text-xs text-[var(--color-muted)] card p-3">Panggilan suara tidak didukung browser ini. Gunakan WhatsApp Call atau Discord, lalu kembali ke permainan.</p>
  const label: Record<string, string> = { idle: 'Panggilan suara', calling: `Memanggil ${partnerName}…`, incoming: `${partnerName} memanggil`, connecting: 'Menyambungkan…', connected: 'Tersambung', failed: 'Panggilan gagal' }
  return (
    <section className="card p-4 space-y-2" aria-label="Panggilan suara">
      <audio ref={c.audio} autoPlay />
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold" role="status">{c.state === 'connected' ? '🟢 ' : ''}{label[c.state]}</p>
        <div className="flex gap-2">
          {(c.state === 'idle' || c.state === 'failed') && <button className="btn btn-ghost" disabled={!partnerOnline} onClick={c.start}>{c.state === 'failed' ? 'Coba lagi' : 'Telepon'}</button>}
          {c.state === 'incoming' && <><button className="btn btn-primary" onClick={c.accept}>Terima</button><button className="btn btn-ghost" onClick={c.decline}>Tolak</button></>}
          {(c.state === 'calling' || c.state === 'connecting') && <button className="btn btn-ghost" onClick={c.hangup}>Batal</button>}
          {c.state === 'connected' && <><button className="btn btn-ghost" aria-pressed={c.muted} onClick={c.toggleMute}>{c.muted ? 'Suara mati' : 'Bisukan'}</button><button className="btn btn-primary" onClick={c.hangup}>Akhiri</button></>}
        </div>
      </div>
      {!partnerOnline && c.state === 'idle' && <p className="text-xs text-[var(--color-muted)]">Menunggu {partnerName} online.</p>}
      {c.error && <p role="alert" className="text-sm text-[var(--color-err)]">{c.error}</p>}
      <p className="text-xs text-[var(--color-muted)]">Suara langsung antar perangkat, tidak direkam. Panggilan terpisah dari jawaban suara.</p>
    </section>
  )
}
