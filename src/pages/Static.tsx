import { useState } from 'react'
import { Link } from 'react-router-dom'
import { resetCoach } from '../components/Coach'
import { setAudio, sfx, useAudio } from '../lib/audio'
import { Shell } from '../components/Shell'
import { loadSettings, saveSettings } from '../lib/settings'
import { asset } from '../lib/base'
import { DICE, THEMES, choose, chosen, totalPoints } from '../lib/cosmetics'

const P = ({ children }: { children: React.ReactNode }) => <p className="text-[var(--color-muted)] leading-relaxed mb-3">{children}</p>

export function Tutorial() {
  return (
    <Shell title="How to Play">
      <div className="card p-6"><ol className="list-decimal pl-5 space-y-3">
        <li>Bergantian melempar dadu. Pion bergerak dan membuka kartu sesuai warna petak.</li>
        <li>Kalian berdua menjawab secara pribadi. Jawaban tidak terlihat sampai keduanya mengunci.</li>
        <li>Jawaban dibuka bersamaan, lalu kalian berdiskusi dan sama-sama menekan selesai untuk mendapat 1 Connection Point.</li>
        <li>Boleh melewati kartu atau menjeda kapan saja, tanpa penalti. Mengakhiri sesi juga selalu boleh.</li>
        <li>Tidak ada pemenang. Tujuannya menyelesaikan perjalanan bersama.</li>
      </ol>
      <p className="mt-4 text-sm text-[var(--color-muted)]">Panduan interaktif muncul sekali di awal permainan pertama dan bisa diulang kapan saja.</p>
      <Link to="/local" onClick={resetCoach} className="btn btn-ghost mt-3">Ulangi panduan interaktif</Link></div>
    </Shell>
  )
}
export function Privacy() {
  return (
    <Shell title="Privasi">
      <div className="card p-6">
        <P>Kami hanya memakai nama panggilan. Tidak ada nama lengkap, nomor telepon, atau tanggal lahir.</P>
        <P>Jawaban kartu disimpan di server ruangan hanya selama sesi. Jawaban yang belum dibuka tidak pernah dikirim ke perangkat pasanganmu.</P>
        <P>Seluruh ruangan, termasuk jawaban dan obrolan, dihapus otomatis 24 jam setelah aktivitas terakhir.</P>
        <P>Versi ini tidak memakai AI, mikrofon, atau perekaman suara. Obrolan tidak dikirim ke layanan pihak ketiga.</P>
        <P>Topik yang kamu hindari tidak diperlihatkan kepada pasangan. Kartu hanya diambil dari topik yang diterima kalian berdua.</P>
        <P>Identitasmu berupa token anonim yang tersimpan di browser ini. Jika data browser dihapus, akses ke ruangan tidak bisa dipulihkan.</P>
      </div>
    </Shell>
  )
}
export function About() {
  return (
    <Shell title="About the Game">
      <div className="card p-6">
        <P>BETWEEN US adalah permainan papan untuk dua orang agar lebih saling mengenal lewat percakapan, bukan untuk menilai kecocokan.</P>
        <P>Kartu terinspirasi dari penelitian tentang keterbukaan diri, responsivitas pasangan, respons terhadap kabar baik, dan penilaian ulang konflik (Aron dkk., 1997; Laurenceau dkk., 1998; Gable dkk., 2004; Finkel dkk., 2013).</P>
        <P>Permainan ini bukan terapi, diagnosis, atau instrumen psikometri, dan belum divalidasi secara empiris. Jika kamu merasa tidak aman dalam hubungan, hubungi orang tepercaya atau layanan profesional.</P>
      </div>
      <div className="card p-6 mt-4" id="kredit">
        <h2 className="font-display text-xl mb-2">Kredit</h2>
        <P>Gambar avatar, emosi, dan ikon ilustratif memakai Twemoji, hak cipta Twitter, Inc. dan kontributor lain, berlisensi <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Sumber: <a className="underline" href="https://github.com/twitter/twemoji/tree/v14.0.2" target="_blank" rel="noreferrer">github.com/twitter/twemoji</a>. Nama berkas diubah, isi gambar tidak diubah.</P>
        <P>Teks lisensi lengkap ada di <a className="underline" href={asset('assets/licenses/TWEMOJI-LICENSE-GRAPHICS.txt')} target="_blank" rel="noreferrer">berkas lisensi</a>.</P>
        <P>Ilustrasi 3D (ikon, benda koleksi, perabot dan tanaman isometrik) berasal dari <a className="underline" href="https://grab3d.com/" target="_blank" rel="noreferrer">Grab3D</a>, dirilis di bawah CC0 1.0 (domain publik), sehingga atribusi tidak diwajibkan dan dicantumkan sebagai ucapan terima kasih. Gambar dipangkas dan diubah ke WebP. Teks lisensi: <a className="underline" href={asset('assets/licenses/GRAB3D-CC0-LICENSE.txt')} target="_blank" rel="noreferrer">berkas lisensi</a>.</P>
      </div>
    </Shell>
  )
}
export function SettingsPage() {
  const [s, setS] = useState(loadSettings())
  const [sel, setSel] = useState(chosen())
  const au = useAudio()
  const pts = totalPoints()
  return (
    <Shell title="Settings">
      <div className="card p-6">
        <label className="flex items-center justify-between min-h-11 gap-4"><span>Kurangi gerak animasi</span>
          <input type="checkbox" className="w-6 h-6" checked={s.reduceMotion} onChange={(e) => { const n = { ...s, reduceMotion: e.target.checked }; setS(n); saveSettings(n) }} /></label>
        <label className="flex items-center justify-between min-h-11 gap-4 mt-2"><span>Papan datar (tanpa kemiringan 2.5D)</span>
          <input type="checkbox" className="w-6 h-6" checked={s.flat} onChange={(e) => { const n = { ...s, flat: e.target.checked }; setS(n); saveSettings(n) }} /></label>
        <fieldset className="mt-4"><legend className="text-sm mb-2">Kualitas grafis</legend>
          <div className="grid grid-cols-3 gap-2" role="radiogroup">{([['performance', 'Performance', 'Tanpa partikel dan parallax'], ['balanced', 'Balanced', 'Gerak ambient ringan'], ['cinematic', 'Cinematic', 'Parallax, partikel, konfeti']] as const).map(([id, name, d]) => (
            <button key={id} type="button" role="radio" aria-checked={s.gfx === id} className="chip text-center" aria-pressed={s.gfx === id} onClick={() => { const n = { ...s, gfx: id }; setS(n); saveSettings(n) }}>{name}<span className="block text-[11px] text-[var(--color-muted)]">{d}</span></button>
          ))}</div>
          <p className="text-xs text-[var(--color-muted)] mt-2">Semua fitur tetap berfungsi di semua preset. "Kurangi gerak animasi" dan pengaturan sistem selalu mengalahkan preset.</p>
        </fieldset>
      </div>
      <div className="card p-6 mt-4 space-y-3" id="audio">
        <h2 className="font-display text-xl">Suara</h2>
        <p className="text-xs text-[var(--color-muted)]">Semua suara dibuat langsung di perangkatmu (tanpa berkas audio). Tidak ada yang berbunyi sebelum kamu menyalakannya, dan permainan tetap lengkap tanpa suara.</p>
        <label className="flex items-center justify-between min-h-11 gap-4"><span>Suara latar ambient</span>
          <input type="checkbox" className="w-6 h-6" checked={au.ambientOn} onChange={(e) => setAudio({ ambientOn: e.target.checked })} /></label>
        <label className="flex items-center justify-between min-h-11 gap-4"><span>Bisukan semua</span>
          <input type="checkbox" className="w-6 h-6" checked={au.muted} onChange={(e) => setAudio({ muted: e.target.checked })} /></label>
        <fieldset><legend className="text-sm mb-2">Suasana latar</legend><div className="grid grid-cols-2 gap-2">
          {([['celestial', 'Celestial'], ['warm', 'Hangat']] as const).map(([id, n]) => <button key={id} type="button" className="chip" aria-pressed={au.mood === id} onClick={() => setAudio({ mood: id })}>{n}</button>)}</div></fieldset>
        {([['master', 'Volume utama'], ['ambient', 'Volume ambient'], ['sfx', 'Volume efek']] as const).map(([k, n]) => (
          <label key={k} className="flex items-center justify-between gap-4 min-h-11"><span className="w-32 shrink-0">{n}</span>
            <input type="range" min={0} max={1} step={0.05} value={au[k]} className="flex-1" aria-label={n} onChange={(e) => setAudio({ [k]: Number(e.target.value) })} /></label>
        ))}
        <button type="button" className="btn btn-ghost" onClick={() => { sfx('dice'); setTimeout(() => sfx('reward'), 900) }}>Coba efek suara</button>
      </div>
      <div className="card p-6 mt-4 space-y-4">
        <h2 className="font-display text-xl">Kosmetik</h2>
        <p className="text-xs text-[var(--color-muted)]">Dibuka dari total Connection Points bersama ({pts} sejauh ini di perangkat ini). Hanya dekorasi, tanpa streak atau penalti.</p>
        <fieldset><legend className="text-sm mb-2">Dunia (tema papan dan latar)</legend><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{THEMES.map((t) => <button key={t.id} className="chip" disabled={t.unlock > pts} aria-pressed={sel.theme.id === t.id} onClick={() => { choose({ theme: t.id }); setSel(chosen()) }}><span className="flex items-center gap-2"><span aria-hidden className="inline-block w-3 h-3 rounded-full shrink-0" style={{ background: `linear-gradient(135deg, ${t.sky}, ${t.border})` }} />{t.name}</span><span className="block text-xs text-[var(--color-muted)]">{t.unlock > pts ? 'Terkunci · ' + t.unlock + ' poin' : t.blurb}</span></button>)}</div></fieldset>
        <fieldset><legend className="text-sm mb-2">Skin dadu</legend><div className="grid grid-cols-2 gap-2">{DICE.map((d) => <button key={d.id} className="chip" disabled={d.unlock > pts} aria-pressed={sel.dice === d.id} onClick={() => { choose({ dice: d.id }); setSel(chosen()) }}>{d.name}<span className="block text-xs text-[var(--color-muted)]">{d.unlock > pts ? 'Terkunci · ' + d.unlock + ' poin' : 'Terbuka'}</span></button>)}</div></fieldset>
      </div>
    </Shell>
  )
}
