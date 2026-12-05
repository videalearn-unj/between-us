import { useEffect, useRef, useState } from 'react'
import { duck } from '../lib/audio'

const MAX_SECONDS = 90
type St = 'idle' | 'recording' | 'recorded' | 'transcribing' | 'done'
const MIMES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
const ERR: Record<string, string> = {
  quota: 'Kuota transkripsi untuk sesi ini sudah habis. Silakan ketik jawabanmu.',
  too_large: 'Rekaman terlalu panjang. Coba lebih singkat atau ketik jawabanmu.',
  stt_unavailable: 'Transkripsi suara belum tersedia. Silakan ketik jawabanmu.',
  failed: 'Transkripsi gagal. Coba lagi, atau ketik jawabanmu.',
}

/** Voice answer: explicit start/stop, visible indicator, playback, user-confirmed upload, editable transcript. Raw audio is dropped after transcription. */
export function VoiceAnswer({ transcribe, onText, demo }: { transcribe: (b: Blob, mime: string) => Promise<string>; onText: (t: string) => void; demo: boolean }) {
  const supported = typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)
  const [open, setOpen] = useState(false)
  const [agree, setAgree] = useState(false)
  const [st, setSt] = useState<St>('idle')
  const [secs, setSecs] = useState(0)
  const [err, setErr] = useState<string>()
  const [url, setUrl] = useState<string>()
  const rec = useRef<MediaRecorder | undefined>(undefined)
  const stream = useRef<MediaStream | undefined>(undefined)
  const chunks = useRef<Blob[]>([])
  const blob = useRef<Blob | undefined>(undefined)
  const timer = useRef<number | undefined>(undefined)

  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const meter = useRef<{ ctx: AudioContext; raf: number } | undefined>(undefined)
  const stopMeter = () => { if (meter.current) { cancelAnimationFrame(meter.current.raf); void meter.current.ctx.close().catch(() => undefined); meter.current = undefined } }
  /** Waveform dari level audio mikrofon yang sebenarnya; hanya berjalan selama merekam. Opsional: gagal = tanpa waveform. */
  const startMeter = (s: MediaStream) => {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      const ctx = new AC(), an = ctx.createAnalyser()
      an.fftSize = 64; ctx.createMediaStreamSource(s).connect(an)
      const data = new Uint8Array(an.frequencyBinCount)
      const m = { ctx, raf: 0 }; meter.current = m
      const tick = () => { an.getByteFrequencyData(data); bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleY(${0.12 + (data[i % data.length] / 255) * 0.88})` }); m.raf = requestAnimationFrame(tick) }
      m.raf = requestAnimationFrame(tick)
    } catch { /* waveform opsional */ }
  }
  const ducking = useRef(false)
  const releaseMic = () => { if (ducking.current) { duck(false); ducking.current = false } stopMeter(); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = undefined }
  const drop = () => { blob.current = undefined; setUrl((u) => { if (u) URL.revokeObjectURL(u); return undefined }) }
  useEffect(() => () => { clearInterval(timer.current); if (rec.current?.state === 'recording') rec.current.stop(); releaseMic() }, [])

  async function start() {
    setErr(undefined); drop()
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch { return setErr('Izin mikrofon ditolak atau mikrofon tidak tersedia. Kamu bisa mengetik jawabanmu atau berbicara langsung dengan pasangan.') }
    const mime = MIMES.find((m) => MediaRecorder.isTypeSupported(m))
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined)
    chunks.current = []
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
    r.onstop = () => {
      clearInterval(timer.current); releaseMic()
      blob.current = new Blob(chunks.current, { type: r.mimeType || 'audio/webm' })
      if (blob.current.size === 0) { setErr('Rekaman gagal. Coba lagi atau ketik jawabanmu.'); return setSt('idle') }
      setUrl(URL.createObjectURL(blob.current)); setSt('recorded')
    }
    r.onerror = () => { setErr('Rekaman gagal. Coba lagi atau ketik jawabanmu.'); releaseMic(); setSt('idle') }
    rec.current = r; r.start(); setSecs(0); setSt('recording'); if (stream.current) startMeter(stream.current)
    if (!ducking.current) { duck(true); ducking.current = true }
    timer.current = window.setInterval(() => setSecs((s) => { if (s + 1 >= MAX_SECONDS) r.stop(); return s + 1 }), 1000)
  }
  const stop = () => rec.current?.state === 'recording' && rec.current.stop()
  async function send() {
    if (!blob.current) return
    setSt('transcribing'); setErr(undefined)
    try { onText(await transcribe(blob.current, blob.current.type)); drop(); setSt('done') }
    catch (e) { setErr(ERR[(e as Error).message] ?? ERR.failed); setSt('recorded') }
  }

  if (!supported) return <p className="text-xs text-[var(--color-muted)]">Perekaman suara tidak didukung di browser ini. Ketik jawabanmu, atau bicarakan langsung dengan pasangan.</p>
  if (!open) return <button type="button" className="btn btn-ghost w-full" onClick={() => setOpen(true)}>🎙 Jawab dengan suara</button>
  const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0')
  return (
    <div className="rounded-2xl border border-white/15 p-4 space-y-3" aria-label="Jawaban suara">
      {st === 'idle' && (
        <>
          <label className="flex gap-3 items-start text-sm min-h-11"><input type="checkbox" className="w-6 h-6 shrink-0" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>Aku mengizinkan mikrofon dan pengiriman rekaman ini ke server untuk diubah menjadi teks. Rekaman tidak disimpan. {demo ? 'Demo Mode: tidak diproses model suara.' : ''}</span></label>
          <button type="button" className="btn btn-primary w-full" disabled={!agree} onClick={start}>Mulai rekam</button>
        </>
      )}
      {st === 'recording' && (
        <>
          <p role="status" className="flex items-center gap-2 text-[var(--color-err)] font-semibold"><span className="inline-block w-3 h-3 rounded-full bg-[var(--color-err)] animate-pulse" aria-hidden />Merekam {mm}:{ss}</p>
          <div aria-hidden className="flex items-end gap-0.5 h-8">{Array.from({ length: 24 }, (_, i) => <span key={i} ref={(el) => { bars.current[i] = el }} className="flex-1 h-full rounded bg-[var(--color-rose-soft)] origin-bottom" style={{ transform: 'scaleY(.12)' }} />)}</div>
          <button type="button" className="btn btn-primary w-full" onClick={stop}>Berhenti</button>
        </>
      )}
      {(st === 'recorded' || st === 'transcribing') && url && (
        <>
          <audio controls src={url} className="w-full" aria-label="Putar ulang rekaman" />
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost flex-1" disabled={st === 'transcribing'} onClick={() => { drop(); setSt('idle') }}>Rekam ulang</button>
            <button type="button" className="btn btn-primary flex-1" disabled={st === 'transcribing'} onClick={send}>{st === 'transcribing' ? 'Mengubah ke teks…' : 'Ubah jadi teks'}</button>
          </div>
        </>
      )}
      {st === 'done' && <p role="status" className="text-sm text-[var(--color-ok)]">Transkrip sudah masuk ke kolom jawaban. Periksa dan koreksi sebelum mengunci. Rekaman sudah dibuang.</p>}
      {err && <p role="alert" className="text-sm text-[var(--color-err)]">{err}</p>}
      {st !== 'recording' && <button type="button" className="text-xs underline text-[var(--color-muted)] min-h-11" onClick={() => { drop(); setSt('idle'); setOpen(false) }}>Tutup, ketik saja</button>}
    </div>
  )
}
