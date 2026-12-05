import { CATALOG } from '../../shared/cards'
import type { PlayerView } from '../../shared/engine'
import type { ClientMsg, LunaView } from '../../shared/protocol'
import { LunaCard, Orb } from './LunaCard'

export function LunaPanel({ luna, view, send }: { luna: LunaView; view: PlayerView; send: (m: ClientMsg) => void }) {
  if (luna.mode !== 'companion') return null
  const me = view.me
  const names = [view.players[0].name, view.players[1].name] as [string, string]
  const mine = luna.consent.includes(me)
  const both = view.players.every((p) => luna.consent.includes(p.id))
  const a = view.active
  const card = a && CATALOG.find((c) => c.id === a.cardId)
  const response = a && luna.byCard[a.instanceId]
  const can = both && a?.revealed && card?.aiEligible && !response && luna.used < luna.max && luna.status === 'idle'
  return (
    <section className="card p-4 space-y-3" aria-label="LUNA">
      <div className="flex items-center gap-3">
        <Orb state={!luna.available ? 'unavailable' : luna.status === 'processing' ? 'processing' : response ? 'responding' : 'idle'} />
        <div className="flex-1"><p className="font-semibold">LUNA</p>
          <p className="text-xs text-[var(--color-muted)]" role="status">{!luna.available ? 'Tidak tersedia' : luna.status === 'processing' ? 'Sedang berpikir…' : 'Pendamping refleksi'}{luna.demo ? ' · Demo Mode' : ''} · {luna.used}/{luna.max}</p></div>
      </div>
      {!mine ? (
        <div className="text-sm space-y-2">
          <p className="text-[var(--color-muted)]">LUNA hanya memakai jawaban yang sudah dibuka untuk kalian berdua, dan hanya saat diminta. Obrolan tidak pernah dikirim.</p>
          <button className="btn btn-ghost w-full" onClick={() => send({ t: 'ai-consent', consent: true })}>Izinkan LUNA memakai jawaban terbuka</button>
        </div>
      ) : !both ? <p className="text-sm text-[var(--color-muted)]">Menunggu pasangan menyetujui…</p> : null}
      {mine && <button className="text-xs underline text-[var(--color-muted)] min-h-11" onClick={() => send({ t: 'ai-consent', consent: false })}>Cabut persetujuan AI</button>}
      {can && <button className="btn btn-primary w-full" onClick={() => send({ t: 'luna', kind: 'card' })}>Tanya LUNA tentang kartu ini</button>}
      {response && <LunaCard r={response} names={names} />}
    </section>
  )
}
