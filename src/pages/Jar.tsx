import { motion } from 'motion/react'
import { useState } from 'react'
import { Shell } from '../components/Shell'
import { addMemory, deleteMemory, loadJar, MOODS, pickMemory, type Memory } from '../lib/couple'
import { sfx } from '../lib/audio'
import { useFx } from '../lib/fx'
import { Art } from '../components/Art'

/** Toples 3D: jumlah hati melayang mengikuti isi toples (maks. 10); amplop muncul tiap kali satu kenangan diambil. Dekoratif. */
function JarArt({ count, drawKey }: { count: number; drawKey: number }) {
  const hearts = Math.min(count, 10)
  return (
    <div aria-hidden className="relative mx-auto h-44 w-60 mb-3">
      {Array.from({ length: hearts }, (_, i) => (
        <Art key={i} kind="items" name="heart-pickup" size={26} float={5 + (i % 3) * 2} delay={i * 0.35} className="absolute" style={{ left: `${10 + ((i * 37) % 78)}%`, top: `${6 + ((i * 23) % 46)}%` }} />
      ))}
      <Art kind="items" name="potion-bottle" size={132} float={4} className="absolute left-1/2 -ml-[66px] bottom-0 z-10" />
      {drawKey > 0 && (
        <motion.div key={drawKey} className="absolute left-1/2 -ml-7 top-2 z-20" initial={{ opacity: 0, y: 36, scale: 0.4 }} animate={{ opacity: [0, 1, 1, 0], y: -24, scale: 1.1 }} transition={{ duration: 1.5 }}>
          <Art kind="items" name="letter" size={56} />
        </motion.div>
      )}
    </div>
  )
}

/** Memory Jar: kenangan kecil bertulisan teks, tersimpan di perangkat ini. "Ambil satu" memilih acak; tidak ada skor atau penilaian. */
export default function Jar() {
  const { rich } = useFx()
  const [items, setItems] = useState<Memory[]>(loadJar())
  const [text, setText] = useState('')
  const [mood, setMood] = useState<string>()
  const [drawn, setDrawn] = useState<Memory>()
  const [key, setKey] = useState(0)
  const fmt = (t: number) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'medium' })
  const draw = () => { const m = pickMemory(items, Math.random(), drawn?.id); if (m) { setDrawn(m); setKey((k) => k + 1); sfx('flip') } }
  return (
    <Shell title="Memory Jar" back="/space">
      <p className="text-xs text-[var(--color-muted)] mb-4">Kenangan ini pribadi dan hanya tersimpan di perangkat ini. Tulis hal kecil yang ingin kalian ingat.</p>
      <JarArt count={items.length} drawKey={key} />
      <section className="card p-5 mb-4" aria-label="Tambah kenangan">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { setItems(addMemory(text, mood)); setText(''); setMood(undefined) } }}>
          <label htmlFor="mem" className="sr-only">Kenangan baru</label>
          <textarea id="mem" rows={3} value={text} maxLength={600} onChange={(e) => setText(e.target.value)} placeholder="Hari ketika kita…" className="w-full rounded-2xl bg-[var(--color-bg)] border border-white/15 p-3" />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Suasana (opsional)">{MOODS.map((m) => <button key={m} type="button" className="chip text-sm" aria-pressed={mood === m} onClick={() => setMood(mood === m ? undefined : m)}>{m}</button>)}</div>
          <button className="btn btn-primary" disabled={!text.trim()}>Masukkan ke toples</button>
        </form>
      </section>
      <section className="card p-5 mb-4 text-center" aria-label="Ambil kenangan">
        <button className="btn btn-primary" disabled={items.length === 0} onClick={draw}>Ambil satu kenangan</button>
        {items.length === 0 && <p className="text-sm text-[var(--color-muted)] mt-3">Toples masih kosong.</p>}
        {drawn && (
          <motion.blockquote key={key} role="status" className="mt-4 rounded-2xl bg-[var(--color-bg)] p-4 text-left" initial={rich ? { opacity: 0, y: 18, rotate: -2 } : false} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }}>
            <p className="whitespace-pre-wrap break-words">{drawn.text}</p>
            <footer className="text-xs text-[var(--color-muted)] mt-2">{fmt(drawn.at)}{drawn.mood ? ` · ${drawn.mood}` : ''}</footer>
          </motion.blockquote>
        )}
      </section>
      <section className="card p-5" aria-label="Isi toples">
        <h2 className="font-display text-xl mb-3">Isi toples ({items.length})</h2>
        <ul className="space-y-3">{items.map((m) => (
          <li key={m.id} className="rounded-xl bg-[var(--color-bg)] p-3">
            <p className="text-xs text-[var(--color-muted)]">{fmt(m.at)}{m.mood ? ` · ${m.mood}` : ''}</p>
            <p className="whitespace-pre-wrap break-words">{m.text}</p>
            <button className="text-xs underline min-h-11" onClick={() => { setItems(deleteMemory(m.id)); if (drawn?.id === m.id) setDrawn(undefined) }}>Hapus</button>
          </li>))}</ul>
      </section>
    </Shell>
  )
}
