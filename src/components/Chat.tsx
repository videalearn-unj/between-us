import { useState } from 'react'
import type { LobbyView } from '../../shared/protocol'

export function Chat({ lobby, me, send }: { lobby: LobbyView; me: string; send: (t: string) => void }) {
  const [text, setText] = useState('')
  const name = (id: string) => lobby.players.find((p) => p.id === id)?.name ?? '?'
  return (
    <section className="card p-4" aria-label="Obrolan">
      <h2 className="font-semibold mb-2">Obrolan</h2>
      <ul className="max-h-48 overflow-y-auto space-y-1 text-sm mb-2" aria-live="polite">
        {lobby.chat.length === 0 && <li className="text-[var(--color-muted)]">Belum ada pesan.</li>}
        {lobby.chat.map((m, i) => <li key={i} className={m.from === me ? 'text-right' : ''}><span className="text-xs text-[var(--color-muted)]">{name(m.from)} · {new Date(m.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span><br />{m.text}</li>)}
      </ul>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send(text.trim()); setText('') } }}>
        <label htmlFor="chat" className="sr-only">Pesan</label>
        <input id="chat" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} className="flex-1 min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-3" placeholder="Tulis pesan…" />
        <button className="btn btn-primary" disabled={!text.trim()}>Kirim</button>
      </form>
      <p className="text-xs text-[var(--color-muted)] mt-2">Obrolan tidak pernah dikirim ke AI.</p>
    </section>
  )
}
