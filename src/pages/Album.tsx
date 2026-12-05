import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Aurora } from '../components/Aurora'
import { CATALOG } from '../../shared/cards'
import { CATEGORIES, type Category } from '../../shared/types'
import { CAT } from '../lib/meta'
import { layoutStars, loadAlbum } from '../lib/album'
import { useFx, usePageVisible } from '../lib/fx'

const W = 400, H = 300, PAD = 28

/** Peta konstelasi: tiap kartu = satu bintang. Menyala setelah kartunya selesai dimainkan di perangkat ini. Hanya tampilan; tidak mengubah permainan. */
export default function Album() {
  const album = useMemo(loadAlbum, [])
  const fx = useFx(), visible = usePageVisible()
  const [cat, setCat] = useState<Category>('deep_talk')
  const [sel, setSel] = useState<string>()
  const cards = useMemo(() => CATALOG.filter((c) => c.category === cat), [cat])
  const pts = useMemo(() => layoutStars(cards.length).map((p) => ({ x: PAD + p.x * (W - PAD * 2), y: PAD + p.y * (H - PAD * 2) })), [cards.length])
  const found = cards.filter((c) => album[c.id])
  const total = CATALOG.filter((c) => album[c.id]).length
  const line = cards.map((c, i) => (album[c.id] ? pts[i] : undefined)).filter((p): p is { x: number; y: number } => !!p)
  const chosen = cards.find((c) => c.id === sel)
  const meta = CAT[cat], twinkle = fx.ambient && visible
  return (
    <div className="min-h-screen p-4 md:p-8" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
      <Aurora />
      <div className="max-w-3xl mx-auto space-y-4">
        <Link to="/menu" className="text-sm text-[var(--color-muted)] inline-flex items-center min-h-11">← Kembali</Link>
        <header>
          <h1 className="font-display text-3xl md:text-4xl">Album Konstelasi</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">{total} dari {CATALOG.length} kartu pernah kalian selesaikan. Setiap kartu yang selesai menyalakan satu bintang. Tersimpan hanya di perangkat ini; jawaban tidak disimpan.</p>
        </header>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori">
          {CATEGORIES.map((k) => {
            const all = CATALOG.filter((c) => c.category === k), n = all.filter((c) => album[c.id]).length
            return <button key={k} type="button" className="chip text-sm" aria-pressed={cat === k} onClick={() => { setCat(k); setSel(undefined) }}>{CAT[k].name}<span className="block text-xs text-[var(--color-muted)]">{n}/{all.length}</span></button>
          })}
        </div>
        <div className="card p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="group" aria-label={`Konstelasi ${meta.name}: ${found.length} dari ${cards.length} bintang menyala`}>
            <rect width={W} height={H} rx="16" fill="#0d0b14" />
            {line.length > 1 && <polyline points={line.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={meta.color} strokeOpacity=".5" strokeWidth="1.2" strokeLinejoin="round" />}
            {cards.map((c, i) => {
              const on = !!album[c.id], p = pts[i], active = c.id === sel
              return (
                <g key={c.id} role="button" tabIndex={0} aria-pressed={active} aria-label={on ? `Bintang menyala: ${c.title}` : `Bintang ${i + 1}, belum ditemukan`}
                  onClick={() => setSel(c.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(c.id) } }} style={{ cursor: 'pointer' }}>
                  <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
                  {on && <circle cx={p.x} cy={p.y} r="9" fill={meta.color} opacity=".25" className={twinkle ? 'twinkle' : undefined} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />}
                  <circle cx={p.x} cy={p.y} r={on ? 3.6 : 2} fill={on ? '#FFF4EF' : '#ffffff'} opacity={on ? 1 : 0.25} />
                  {active && <circle cx={p.x} cy={p.y} r="12" fill="none" stroke="#D7B77B" strokeWidth="2" />}
                </g>
              )
            })}
          </svg>
        </div>
        <section className="card p-5" aria-live="polite" aria-label="Detail bintang">
          {!chosen ? <p className="text-sm text-[var(--color-muted)]">Pilih sebuah bintang untuk melihat kartunya. Bintang yang redup belum pernah kalian selesaikan, jadi isinya belum dibuka.</p>
            : album[chosen.id] ? (
              <div className="space-y-1">
                <p className="text-xs tracking-widest" style={{ color: meta.color }}>{meta.name.toUpperCase()}</p>
                <h2 className="font-display text-xl">{chosen.title}</h2>
                <p className="text-sm">{chosen.prompt}</p>
                <p className="text-xs text-[var(--color-muted)] pt-1">Dimainkan {album[chosen.id].n}× · pertama kali {new Date(album[chosen.id].at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</p>
              </div>
            ) : <p className="text-sm text-[var(--color-muted)]">Bintang ini belum menyala. Mainkan lebih banyak kartu untuk menemukannya.</p>}
        </section>
      </div>
    </div>
  )
}
