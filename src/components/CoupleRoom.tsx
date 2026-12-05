import { motion } from 'motion/react'
import { useFx } from '../lib/fx'
import { Art, type ArtKind } from './Art'

export interface RoomState { memories: number; notes: number; stars: number; missionsDone: number; hasDate: boolean }

interface Piece { id: string; kind: ArtKind; name: string; x: number; y: number; size: number; when: (s: RoomState) => boolean; hint: string }

/** Perabot isometrik CC0. Tiap benda muncul karena data nyata di perangkat ini, bukan sekadar hiasan. Koordinat dalam kotak 340×240. */
const PIECES: Piece[] = [
  { id: 'bed', kind: 'room', name: 'bed-sw', x: 34, y: 34, size: 132, when: () => true, hint: '' },
  { id: 'sofa', kind: 'room', name: 'sofa-se', x: 64, y: 112, size: 118, when: () => true, hint: '' },
  { id: 'lamp', kind: 'room', name: 'floor-lamp-sw', x: 262, y: 66, size: 72, when: (s) => s.hasDate, hint: 'Isi tanggal mulai bersama untuk menyalakan lampu.' },
  { id: 'plant', kind: 'room', name: 'houseplant-set-se', x: 238, y: 140, size: 76, when: (s) => s.memories > 0, hint: 'Simpan satu kenangan di toples untuk menumbuhkan tanaman.' },
  { id: 'shelf', kind: 'room', name: 'bookshelf-se', x: 196, y: 14, size: 100, when: (s) => s.notes > 0, hint: 'Tulis satu catatan jurnal untuk mengisi rak buku.' },
  { id: 'fire', kind: 'room', name: 'fireplace-sw', x: 124, y: 0, size: 92, when: (s) => s.missionsDone > 0, hint: 'Selesaikan satu misi untuk menyalakan perapian.' },
  { id: 'stand', kind: 'room', name: 'nightstand-sw', x: 6, y: 126, size: 62, when: (s) => s.stars > 0, hint: 'Nyalakan satu bintang di Album untuk menaruh lentera.' },
]

export function CoupleRoom({ s }: { s: RoomState }) {
  const { rich } = useFx()
  const shown = PIECES.filter((p) => p.when(s))
  const locked = PIECES.filter((p) => !p.when(s))
  return (
    <section className="card p-4" aria-label="Couple Room">
      <div role="img" aria-label={`Ruangan kalian berisi: ${shown.map((p) => p.id).join(', ')}`} className="relative mx-auto" style={{ width: 340, height: 240, maxWidth: '100%' }}>
        <div aria-hidden className="absolute left-1/2 top-[88px] -ml-[105px]" style={{ width: 210, height: 210, transform: 'rotateX(60deg) rotateZ(45deg)', background: 'linear-gradient(135deg, rgba(243,182,210,.35), rgba(185,163,240,.3))', border: '1px solid rgba(255,255,255,.25)', borderRadius: 18, boxShadow: '0 24px 40px rgba(8,4,20,.5)' }} />
        {s.hasDate && <div aria-hidden className="absolute rounded-full" style={{ left: 252, top: 60, width: 90, height: 90, background: 'radial-gradient(circle, rgba(255,226,170,.5), transparent 70%)' }} />}
        {shown.map((p, i) => (
          <motion.div key={p.id} className="absolute" style={{ left: p.x, top: p.y, zIndex: Math.round(p.y + p.size * 0.8) }}
            initial={rich ? { opacity: 0, y: -18, scale: 0.7 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 16, delay: 0.1 * i }}>
            <Art kind={p.kind} name={p.name} size={p.size} />
          </motion.div>
        ))}
        {s.stars > 0 && <div className="absolute" style={{ left: 18, top: 112, zIndex: 400 }}><Art kind="items" name="lantern" size={30} float={3} /></div>}
      </div>
      {locked.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted)]" aria-label="Benda yang belum terbuka">
          {locked.slice(0, 3).map((p) => <li key={p.id}>· {p.hint}</li>)}
        </ul>
      )}
    </section>
  )
}
