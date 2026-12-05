import { motion } from 'motion/react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Aurora } from '../components/Aurora'
import { CATALOG } from '../../shared/cards'
import { CATEGORIES } from '../../shared/types'
import { loadAlbum } from '../lib/album'
import { buildChapters, loadCouple, loadJar } from '../lib/couple'
import { totalPoints } from '../lib/cosmetics'
import { loadJournal } from '../lib/journal'
import { useFx } from '../lib/fx'
import { CAT } from '../lib/meta'

/** Storybook: kisah yang disusun otomatis dari data lokal (kartu selesai, misi, kenangan). Bukan ringkasan AI dan bukan penilaian hubungan. */
export default function Story() {
  const { rich } = useFx()
  const chapters = useMemo(() => {
    const album = loadAlbum()
    return buildChapters({
      couple: loadCouple(), jar: loadJar(), points: totalPoints(), now: Date.now(),
      stars: CATEGORIES.map((k) => { const all = CATALOG.filter((c) => c.category === k); return { name: CAT[k].name, n: all.filter((c) => album[c.id]).length, total: all.length } }),
      missionsDone: loadJournal().missions.filter((m) => m.done).map((m) => m.title),
    })
  }, [])
  return (
    <div className="min-h-screen p-4 md:p-8" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
      <div className="no-print"><Aurora /></div>
      <div className="max-w-xl mx-auto space-y-4">
        <Link to="/space" className="text-sm text-[var(--color-muted)] inline-flex items-center min-h-11 no-print">← Kembali</Link>
        <h1 className="font-display text-3xl md:text-4xl">Storybook</h1>
        <p className="text-xs text-[var(--color-muted)]">Disusun dari data yang tersimpan di perangkat ini. Makin banyak kalian bermain dan menyimpan kenangan, makin panjang kisahnya. Catatan jurnal pribadi tidak ikut dimasukkan.</p>
        {chapters.map((c, i) => (
          <motion.section key={c.title} className="card p-5" initial={rich ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 * i }}>
            <p className="text-xs tracking-widest text-[var(--color-lav-soft)]">BAB {i + 1}</p>
            <h2 className="font-display text-xl mb-2">{c.title}</h2>
            <ul className="space-y-1.5 text-sm">{c.lines.map((l, j) => <li key={j} className="whitespace-pre-wrap break-words">{l}</li>)}</ul>
          </motion.section>
        ))}
        {chapters.length <= 1 && <p className="text-sm text-[var(--color-muted)]">Baru satu bab. Selesaikan beberapa kartu atau simpan kenangan di Memory Jar untuk menambah bab.</p>}
        <div className="no-print"><button className="btn btn-primary" onClick={() => window.print()}>Cetak / simpan PDF</button></div>
      </div>
    </div>
  )
}
