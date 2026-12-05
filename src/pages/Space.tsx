import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Aurora } from '../components/Aurora'
import { Art, type ArtKind } from '../components/Art'
import { CoupleRoom } from '../components/CoupleRoom'
import { CATALOG } from '../../shared/cards'
import { loadAlbum } from '../lib/album'
import { daysTogether, loadCouple, loadJar, saveCouple } from '../lib/couple'
import { totalPoints } from '../lib/cosmetics'
import { loadJournal } from '../lib/journal'

/** Couple Room: ruang pribadi di perangkat ini. Bukan ruang bersama lintas perangkat (belum ada sinkronisasi). */
export default function Space() {
  const [c, setC] = useState(loadCouple())
  const [saved, setSaved] = useState(false)
  const j = loadJournal(), jar = loadJar(), album = loadAlbum()
  const days = daysTogether(c.since, Date.now())
  const stats: [string, number][] = [['Kenangan di toples', jar.length], ['Bintang menyala', CATALOG.filter((x) => album[x.id]).length], ['Misi selesai', j.missions.filter((m) => m.done).length], ['Catatan jurnal', j.notes.length], ['Connection Points', totalPoints()]]
  const links: { to: string; art: [ArtKind, string]; t: string; d: string }[] = [
    { to: '/jar', art: ['items', 'potion-bottle'], t: 'Memory Jar', d: 'Simpan kenangan kecil, lalu ambil satu secara acak.' },
    { to: '/story', art: ['items', 'spell-book'], t: 'Storybook', d: 'Kisah kalian, disusun dari data di perangkat ini.' },
    { to: '/album', art: ['icons', 'star'], t: 'Album Konstelasi', d: 'Bintang untuk setiap kartu yang selesai.' },
    { to: '/journal', art: ['items', 'quill-and-inkpot'], t: 'Jurnal & misi', d: 'Refleksi pribadi dan misi opsional.' },
  ]
  const upd = (p: Partial<typeof c>) => { setC({ ...c, ...p }); setSaved(false) }
  return (
    <div className="min-h-screen p-4 md:p-8" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
      <Aurora />
      <div className="max-w-2xl mx-auto space-y-4">
        <Link to="/menu" className="text-sm text-[var(--color-muted)] inline-flex items-center min-h-11">← Kembali</Link>
        <h1 className="font-display text-3xl md:text-4xl">Our Space</h1>
        <p className="text-xs text-[var(--color-muted)]">Semua yang ada di sini pribadi dan hanya tersimpan di perangkat ini. Tidak dikirim ke server dan tidak otomatis muncul di perangkat pasanganmu.</p>
        <CoupleRoom s={{ memories: jar.length, notes: j.notes.length, stars: CATALOG.filter((x) => album[x.id]).length, missionsDone: j.missions.filter((m) => m.done).length, hasDate: days !== undefined }} />
        <section className="card p-5 space-y-3" aria-label="Profil pasangan">
          <h2 className="font-display text-xl">Kalian berdua</h2>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); saveCouple({ ...c, a: c.a.trim(), b: c.b.trim() }); setSaved(true) }}>
            <label className="text-sm">Nama kamu<input value={c.a} maxLength={30} onChange={(e) => upd({ a: e.target.value })} className="mt-1 w-full min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-3" /></label>
            <label className="text-sm">Nama pasangan<input value={c.b} maxLength={30} onChange={(e) => upd({ b: e.target.value })} className="mt-1 w-full min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-3" /></label>
            <label className="text-sm sm:col-span-2">Tanggal mulai bersama (opsional)<input type="date" value={c.since ?? ''} max={new Date().toISOString().slice(0, 10)} onChange={(e) => upd({ since: e.target.value || undefined })} className="mt-1 w-full min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-3" /></label>
            <div className="sm:col-span-2 flex items-center gap-3"><button className="btn btn-primary">Simpan</button>{saved && <span role="status" className="text-sm text-[var(--color-ok)]">Tersimpan di perangkat ini ✓</span>}</div>
          </form>
          {days !== undefined && <p className="text-center pt-2"><span className="font-display text-4xl text-[var(--color-gold)]">{days.toLocaleString('id-ID')}</span><span className="block text-sm text-[var(--color-muted)]">hari bersama{c.a && c.b ? `, ${c.a} & ${c.b}` : ''}</span></p>}
        </section>
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">{stats.map(([k, v]) => <div key={k} className="card p-3"><dd className="font-display text-2xl text-[var(--color-gold)]">{v}</dd><dt className="text-[11px] text-[var(--color-muted)]">{k}</dt></div>)}</dl>
        <div className="grid gap-3 sm:grid-cols-2">{links.map(({ to, art, t, d }) => (
          <Link key={to} to={to} className="card p-4 flex gap-3 items-center hover:bg-[var(--color-elev)] transition min-h-[88px]"><Art kind={art[0]} name={art[1]} size={56} float={3} className="shrink-0" /><span><span className="block font-semibold">{t}</span><span className="block text-xs text-[var(--color-muted)]">{d}</span></span></Link>
        ))}</div>
      </div>
    </div>
  )
}
