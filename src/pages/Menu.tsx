import { motion } from 'motion/react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Globe, Settings, ShieldCheck, Volume2, VolumeX } from 'lucide-react'
import { setAudio, sfx, useAudio } from '../lib/audio'
import { Aurora } from '../components/Aurora'
import { Art, Tilt, type ArtKind } from '../components/Art'
import { useFx } from '../lib/fx'
import { lastRoom } from '../lib/session'

/** Kilap foil mengikuti pointer lewat variabel CSS; tidak menggeser elemen. */
const track = (e: MouseEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }

/** Ilustrasi hero Play Online: tiap objek 3D adalah layer sendiri (melayang, miring mengikuti pointer). Dekoratif. */
function Connection() {
  return (
    <Tilt max={8} className="flex justify-center">
      <div aria-hidden className="relative h-36 w-72 max-w-full">
        <Art kind="items" name="ring" size={76} float={6} delay={1.2} tilt={5} className="absolute right-3 top-10" />
        <Art kind="icons" name="chat-heart" size={92} float={8} delay={0.3} className="absolute left-3 top-8" />
        <Art kind="icons" name="heart" size={124} float={10} delay={0.7} className="absolute left-1/2 -ml-16 top-0 z-10" />
        <Art kind="icons" name="star" size={38} float={5} delay={0.2} className="absolute left-[30%] -top-1" />
        <Art kind="items" name="star-pickup" size={34} float={6} delay={1.6} className="absolute right-[26%] top-0" />
      </div>
    </Tilt>
  )
}

export default function Menu() {
  const last = lastRoom()
  const { rich } = useFx()
  const au = useAudio()
  const sec: { to: string; art: [ArtKind, string]; t: string; d: string; tint: string }[] = [
    { to: '/local', art: ['items', 'dice'], t: 'Play Together', d: 'Satu perangkat, bergantian. Cocok untuk bertemu langsung.', tint: 'from-[#6C579E]/40' },
    ...(last ? [{ to: `/room/${last}`, art: ['items', 'compass'] as [ArtKind, string], t: 'Continue Journey', d: 'Lanjutkan ruangan terakhirmu.', tint: 'from-[#477D7D]/40' }] : []),
    { to: '/space', art: ['items', 'jewelry-box'], t: 'Our Space', d: 'Ruang pribadi: toples kenangan, Storybook, jurnal.', tint: 'from-[#A55278]/40' },
    { to: '/album', art: ['icons', 'star'], t: 'Album Konstelasi', d: 'Bintang untuk setiap kartu yang pernah kalian selesaikan.', tint: 'from-[#4F6FA8]/40' },
    { to: '/tutorial', art: ['items', 'spell-book'], t: 'How to Play', d: 'Aturan singkat dan cara kerja jawaban rahasia.', tint: 'from-[#D7B77B]/30' },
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
        <div className="flex items-center gap-3 my-4">
          <Art kind="items" name="crystal-ball" size={52} float={5} />
          <h1 className="font-display text-3xl md:text-4xl">Choose Your Journey</h1>
        </div>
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
          {sec.map(({ to, art, t, d, tint }, i) => (
            <motion.div key={t} className="col-span-1" initial={rich ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 * (i + 1) }}>
              <Link to={to} className={`card h-full min-h-[120px] p-4 flex flex-col gap-2 bg-gradient-to-br ${tint} to-[var(--color-surface)] hover:bg-[var(--color-elev)] transition active:scale-[.98]`}>
                <Art kind={art[0]} name={art[1]} size={60} float={4} delay={0.35 * i} tilt={3} className="-mt-1 -mb-1" />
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
