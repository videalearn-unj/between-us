import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CallPanel } from '../components/CallPanel'
import { Chat } from '../components/Chat'
import { GameScreen } from '../components/GameScreen'
import { Shell } from '../components/Shell'
import { DEPTHS, LENGTHS, TAGS } from '../lib/meta'
import { forgetRoom, loadSeat } from '../lib/session'
import { Avatar } from '../components/Avatar'
import { pageUrl } from '../lib/base'
import { transcribeAudio, useRoom } from '../lib/useRoom'

export default function Room() {
  const { roomId = '' } = useParams()
  const nav = useNavigate()
  const seat = loadSeat(roomId)
  const { lobby, game, luna, conn, error, send, act, onRtc } = useRoom(roomId, seat)
  const [copied, setCopied] = useState(false)

  if (!seat || conn === 'forbidden') return (
    <Shell title="Ruangan tidak dapat dibuka">
      <p className="text-[var(--color-muted)] mb-4">Ruangan tidak ditemukan, sudah kedaluwarsa, atau kamu belum bergabung.</p>
      <Link className="btn btn-primary" to={`/join/${roomId}`}>Bergabung dengan undangan</Link>
    </Shell>
  )
  if (!lobby) return (
    <div className="min-h-screen grid place-items-center p-6">
      <div className="w-full max-w-md space-y-4" role="status" aria-label="Menghubungkan">
        <div className="orb w-16 h-16 rounded-full mx-auto" />
        <div className="skeleton h-6 w-2/3 mx-auto" /><div className="skeleton h-24 w-full" /><div className="skeleton h-12 w-full" />
        <p className="text-center text-sm text-[var(--color-muted)]">Menghubungkan ke ruangan…</p>
      </div>
    </div>
  )

  const me = seat.uid
  const exit = () => { forgetRoom(roomId); nav('/menu') }
  const partner = lobby.players.find((p) => p.id !== me)
  const banner = (conn !== 'open' || (partner && !partner.online)) && (
    <div role="status" className="bg-[var(--color-elev)] text-center text-sm py-2">{conn !== 'open' ? 'Menyambung kembali…' : `${partner!.name} sedang terputus. Progres tetap aman, menunggu tersambung kembali.`}</div>
  )
  const err = error && <div role="alert" className="fixed top-3 left-1/2 -translate-x-1/2 z-50 card px-4 py-2 text-[var(--color-err)]">{error}</div>
  const call = partner && <CallPanel roomId={roomId} token={seat.token} send={send} onRtc={onRtc} partnerOnline={partner.online} partnerName={partner.name} />
  const chat = <Chat lobby={lobby} me={me} send={(text) => send({ t: 'chat', text })} />
  const floating = <div className="fixed bottom-2 left-2 right-2 sm:left-auto sm:w-96 z-40">{call}</div>

  if (lobby.status === 'playing' && game) return <><div>{banner}{err}</div><GameScreen view={game} act={act} onExit={exit} side={chat} luna={luna} send={send} voice={luna?.voice ? { demo: luna.voiceDemo, transcribe: (b) => transcribeAudio(roomId, seat.token, b) } : undefined} />{floating}</>

  const isHost = lobby.hostId === me
  const mine = lobby.players.find((p) => p.id === me)!
  const link = pageUrl(`join/${roomId}`)
  const copy = async () => { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const bothIn = lobby.players.length === 2
  const toggleTag = (t: string) => send({ t: 'boundaries', tags: lobby.myExcludedTags.includes(t) ? lobby.myExcludedTags.filter((x) => x !== t) : [...lobby.myExcludedTags, t] })

  return (
    <>
    <div>{banner}{err}</div>
    <Shell title="Our Little World">
      <div className="space-y-4">
        <section className="card p-6 text-center">
          <p className="text-xs tracking-[.3em] text-[var(--color-muted)]">TAUTAN UNDANGAN</p>
          <p className="font-mono text-sm break-all my-2">{link}</p>
          <div className="flex gap-2 justify-center flex-wrap">
            <button className="btn btn-ghost" onClick={copy}>{copied ? 'Tersalin ✓' : 'Salin tautan'}</button>
            <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Ayo main BETWEEN US bersamaku: ${link}`)}`}>Bagikan lewat WhatsApp</a>
          </div>
        </section>
        <section className="card p-6 grid grid-cols-2 gap-4 text-center" aria-label="Pemain">
          {[0, 1].map((i) => { const p = lobby.players[i]; return p ? (
            <div key={p.id}><div><Avatar id={p.avatar} size={64} /></div><p className="font-semibold">{p.name}{p.id === me ? ' (kamu)' : ''}</p>
              <p className="text-xs" style={{ color: p.online ? 'var(--color-ok)' : 'var(--color-muted)' }}>{p.online ? 'Online' : 'Offline'} · {p.ready ? 'Siap ✓' : 'Belum siap'}</p></div>
          ) : <div key={i} className="opacity-60"><div className="text-5xl">…</div><p>Menunggu pasangan</p></div> })}
        </section>
        <section className="card p-6 space-y-4">
          <h2 className="font-display text-xl">Pengaturan permainan {isHost ? '' : '(diatur host)'}</h2>
          <div className="grid grid-cols-2 gap-2">{LENGTHS.map(([n, t, d]) => (
            <button key={n} className="chip" disabled={!isHost} aria-pressed={lobby.config.length === n} onClick={() => send({ t: 'config', config: { ...lobby.config, length: n } })}><span className="block font-semibold">{t}</span><span className="text-xs text-[var(--color-muted)]">{n} petak · {d}</span></button>
          ))}</div>
          <div className="grid grid-cols-2 gap-2">{DEPTHS.map(([k, t]) => (
            <button key={k} className="chip" disabled={!isHost} aria-pressed={lobby.config.depth === k} onClick={() => send({ t: 'config', config: { ...lobby.config, depth: k } })}>{t}</button>
          ))}</div>
          <fieldset><legend className="text-sm mb-2">Topik yang ingin kamu hindari (pasangan tidak akan melihat pilihanmu)</legend>
            <div className="flex flex-wrap gap-2">{TAGS.map(([t, l]) => <button key={t} className="chip" aria-pressed={lobby.myExcludedTags.includes(t)} onClick={() => toggleTag(t)}>{l}</button>)}</div></fieldset>
          {luna && (
            <fieldset><legend className="text-sm mb-2">Mode LUNA</legend>
              <div className="grid grid-cols-2 gap-2">
                <button className="chip" disabled={!isHost} aria-pressed={luna.mode === 'classic'} onClick={() => send({ t: 'ai-mode', mode: 'classic' })}><span className="block font-semibold">Classic</span><span className="text-xs text-[var(--color-muted)]">Tanpa AI</span></button>
                <button className="chip" disabled={!isHost || !luna.available} aria-pressed={luna.mode === 'companion'} onClick={() => send({ t: 'ai-mode', mode: 'companion' })}><span className="block font-semibold">Smart Companion</span><span className="text-xs text-[var(--color-muted)]">{luna.demo ? 'Demo Mode' : 'AI, hanya jawaban terbuka'}</span></button>
              </div>
              {luna.mode === 'companion' && (
                <label className="flex gap-3 items-start mt-3 min-h-11 text-sm"><input type="checkbox" className="w-6 h-6 shrink-0" checked={luna.consent.includes(me)} onChange={(e) => send({ t: 'ai-consent', consent: e.target.checked })} />
                  <span>Aku mengizinkan jawaban yang sudah dibuka untuk kami berdua dikirim ke penyedia AI saat diminta. Obrolan tidak dikirim. {luna.demo ? 'Demo Mode tidak mengirim apa pun keluar.' : ''}</span></label>)}
            </fieldset>)}
          <p className="text-xs text-[var(--color-muted)]">Jawaban dikunci dulu dan dibuka bersamaan.</p>
        </section>
        <div className="flex gap-3">
          <button className="btn btn-primary flex-1" disabled={!bothIn} onClick={() => send({ t: 'ready', ready: !mine.ready })}>{mine.ready ? 'Batal siap' : 'Aku siap'}</button>
          {isHost && <button className="btn btn-primary flex-1" disabled={!bothIn || !lobby.players.every((p) => p.ready)} onClick={() => send({ t: 'start' })}>Start Journey</button>}
        </div>
        {chat}
        <button className="btn btn-ghost w-full" onClick={exit}>Tinggalkan ruangan</button>
      </div>
    </Shell>
    {floating}
    </>
  )
}
