import { motion } from 'motion/react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Globe, Users, RotateCcw, BookOpen, Settings, ShieldCheck, Heart, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { setAudio, sfx, useAudio } from '../lib/audio'
import { Aurora } from '../components/Aurora'
import { useFx } from '../lib/fx'
import { lastRoom } from '../lib/session'

/** Kilap foil mengikuti pointer lewat variabel CSS; tidak menggeser elemen. */
const track = (e: MouseEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }

/** Ilustrasi dua pemain yang terhubung. Dekoratif (SVG orisinal). */
function Connection() {
  return (
    <svg aria-hidden viewBox="0 0 260 90" className="w-full max-w-[260px]" fill="none">
      <path d="M52 45 C 100 5, 160 85, 208 45" stroke="#D7B77B" strokeWidth="1.5" strokeDasharray="4 5" />
      <circle cx="52" cy="45" r="26" fill="#A55278" opacity=".9" /><circle cx="52" cy="45" r="26" stroke="#EAB4CF" strokeWidth="1.5" />
      <circle cx="208" cy="45" r="26" fill="#6C579E" opacity=".95" /><circle cx="208" cy="45" r="26" stroke="#C3ADE6" strokeWidth="1.5" />
      <path d="M130 38 c-4-8-16-4-10 6 l10 10 l10-10 c6-10-6-14-10-6z" fill="#EAB4CF" />
    </svg>
  )
}

export default function Menu() {
  const last = lastRoom()
  const { rich } = useFx()
  const au = useAudio()
  const sec = [
    { to: '/local', icon: Users, t: 'Play Together', d: 'Satu perangkat, bergantian. Cocok untuk bertemu langsung.', tint: 'from-[#6C579E]/40' },
    ...(last ? [{ to: `/room/${last}`, icon: RotateCcw, t: 'Continue Journey', d: 'Lanjutkan ruangan terakhirmu.', tint: 'from-[#477D7D]/40' }] : []),
    { to: '/space', icon: Heart, t: 'Our Space', d: 'Ruang pribadi: toples kenangan, Storybook, jurnal.', tint: 'from-[#A55278]/40' },
    { to: '/album', icon: Sparkles, t: 'Album Konstelasi', d: 'Bintang untuk setiap kartu yang pernah kalian selesaikan.', tint: 'from-[#4F6FA8]/40' },
    { to: '/tutorial', icon: BookOpen, t: 'How to Play', d: 'Aturan singkat dan cara kerja jawaban rahasia.', tint: 'from-[#D7B77B]/30' },
  ]
  const util = [{ to: '/settings', icon: Settings, t: 'Settings' }, { to: '/privacy', icon: ShieldCheck, t: 'Privasi' }]
  return (
    <div className="min-h-screen p-4 md:p-8" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
      <Aurora />
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="text-sm text-[var(--color-muted)] inline-flex items-center min-h-11">← Kembali</Link>
          <nav aria-label="Pengaturan dan privasi" className="flex gap-1.5 min-w-0">
            <button type="button" className="btn btn-ghost text-sm px-2.5 gap-1.5" aria-pressed={au.ambientOn && !au.muted} onClick={() => { setAudio({ ambientOn: !au.ambientOn, muted: false }); sfx('click') }}>
              {au.ambientOn && !au.muted ? <Volume2 aria-hidden size={16} /> : <VolumeX aria-hidden size={16} />}Suara</button>
            {util.map(({ to, icon: I, t }) => <Link key={t} to={to} className="btn btn-ghost text-sm px-2.5 gap-1.5"><I aria-hidden size={16} />{t}</Link>)}
          </nav>
        </div>
        <h1 className="font-display text-3xl md:text-4xl my-4">Choose Your Journey</h1>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <motion.div className="col-span-2 md:row-span-2" initial={rich ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Link to="/online" onMouseMove={track} className="card foil h-full min-h-[220px] p-6 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#A55278]/35 to-[var(--color-surface)]">
              <div className="flex justify-center"><Connection /></div>
              <div>
                <span className="inline-flex items-center gap-2 text-xs tracking-widest text-[var(--color-rose-soft)]"><Globe aria-hidden size={16} />ONLINE · 2 PEMAIN</span>
                <span className="block font-display text-2xl mt-1">Play Online</span>
                <span className="block text-sm text-[var(--color-muted)] mt-1">Main berdua dari dua perangkat berbeda lewat ruangan pribadi.</span>
                <span className="btn btn-primary mt-4 w-full">Buat atau masuk ruangan</span>
              </div>
            </Link>
          </motion.div>
          {sec.map(({ to, icon: I, t, d, tint }, i) => (
            <motion.div key={t} className="col-span-1" initial={rich ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 * (i + 1) }}>
              <Link to={to} className={`card h-full min-h-[120px] p-4 flex flex-col gap-2 bg-gradient-to-br ${tint} to-[var(--color-surface)] hover:bg-[var(--color-elev)] transition active:scale-[.98]`}>
                <I aria-hidden className="text-[var(--color-lav-soft)]" size={26} />
                <span className="font-semibold">{t}</span>
                <span className="text-xs text-[var(--color-muted)]">{d}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
