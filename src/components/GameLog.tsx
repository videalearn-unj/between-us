import { CircleCheck, SkipForward } from 'lucide-react'
import type { PlayerView } from '../../shared/engine'
import { CAT } from '../lib/meta'

/** Riwayat singkat kartu yang sudah dimainkan (5 terakhir). Hanya membaca `view.log`; tidak menampilkan isi jawaban. */
export function GameLog({ view }: { view: PlayerView }) {
  const items = view.log.slice(-5).reverse()
  if (!items.length) return null
  return (
    <section className="card p-4" aria-label="Riwayat permainan">
      <h2 className="font-semibold text-sm mb-2">Riwayat permainan</h2>
      <ol className="space-y-1.5 text-xs text-[var(--color-muted)]">
        {items.map((e, i) => {
          const who = view.players[e.turnPlayer]?.name ?? 'Pemain'
          const done = e.status === 'completed'
          return (
            <li key={`${view.log.length - i}`} className="flex items-center gap-2">
              {done ? <CircleCheck aria-hidden size={14} className="text-[var(--color-ok)] shrink-0" /> : <SkipForward aria-hidden size={14} className="shrink-0" />}
              <span className="inline-block w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: CAT[e.category].color }} aria-hidden />
              <span className="min-w-0 truncate">{who} · {CAT[e.category].name} · {done ? 'selesai' : 'dilewati'}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
