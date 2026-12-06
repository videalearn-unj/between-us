import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Celestial } from '../components/Celestial'
import { Art, type ArtKind } from '../components/Art'
import { HeroScene } from '../components/HeroScene'
import { FeatureBanner, Steps, TopicCards, TrustBar } from '../components/LandingSections'
import { Wave } from '../components/Wave'
import { useFx, usePageVisible } from '../lib/fx'
import { lastRoom } from '../lib/session'

const CARDS: { rot: number; x: number; art: [ArtKind, string]; grad: string; delay: number }[] = [
  { rot: -12, x: -92, art: ['icons', 'heart'], grad: 'from-[#F3B6D2] to-[#B9A3F0]', delay: 0 },
  { rot: 0, x: 0, art: ['icons', 'moon'], grad: 'from-[#B9A3F0] to-[#9ED8D2]', delay: 0.6 },
  { rot: 12, x: 92, art: ['items', 'ring'], grad: 'from-[#9ED8D2] to-[#F3B6D2]', delay: 1.2 },
]

/** Tiga kartu terbuka seperti kipas, melayang lembut dan miring mengikuti pointer (desktop). Dekoratif. */
function FanCards() {
  const fx = useFx()
  const visible = usePageVisible()
  const rx = useMotionValue(0), ry = useMotionValue(0)
  const sx = useSpring(rx, { stiffness: 120, damping: 14 }), sy = useSpring(ry, { stiffness: 120, damping: 14 })
  const rotateX = useTransform(sx, (v) => -v * 10), rotateY = useTransform(sy, (v) => v * 14)
  const float = fx.ambient && visible
  return (
    <div className="flex justify-center mb-8 h-44" aria-hidden style={{ perspective: 800 }}
      onPointerMove={fx.parallax ? (e) => { const r = e.currentTarget.getBoundingClientRect(); rx.set(((e.clientY - r.top) / r.height - 0.5) * 2); ry.set(((e.clientX - r.left) / r.width - 0.5) * 2) } : undefined}
      onPointerLeave={() => { rx.set(0); ry.set(0) }}>
      <motion.div className="relative w-44" style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>
        {CARDS.map((c, i) => (
          <motion.div key={i} className="absolute left-1/2 top-0 -ml-12"
            initial={fx.rich ? { opacity: 0, y: 30, rotate: 0, x: 0 } : false}
            animate={{ opacity: 1, y: float ? [0, -8, 0] : 0, rotate: c.rot, x: c.x }}
            transition={{ opacity: { duration: 0.5, delay: 0.2 + i * 0.12 }, rotate: { type: 'spring', stiffness: 90, damping: 12, delay: 0.2 + i * 0.12 }, x: { type: 'spring', stiffness: 90, damping: 12, delay: 0.2 + i * 0.12 }, y: float ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: c.delay } : { duration: 0.4, delay: 0.2 + i * 0.12 } }}>
            <div className={`relative w-28 h-40 rounded-2xl bg-gradient-to-br ${c.grad} grid place-items-center shadow-2xl border border-white/40 overflow-hidden`} style={{ boxShadow: '0 18px 36px rgba(10,5,30,.55), inset 0 0 0 4px rgba(255,255,255,.25)' }}>
              <span aria-hidden className="absolute inset-0 opacity-40 mix-blend-overlay" style={{ background: 'linear-gradient(115deg, transparent 20%, rgba(255,255,255,.9) 45%, rgba(200,170,255,.6) 55%, transparent 80%)' }} />
              <Art kind={c.art[0]} name={c.art[1]} size={78} float={5} delay={c.delay} />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

function Reveal({ i, children }: { i: number; children: ReactNode }) {
  const { rich } = useFx()
  return <motion.div initial={rich ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.35 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="px-5 py-8"><h2 className="font-display text-2xl text-center mb-5">{title}</h2>{children}</section>
}

export default function Landing() {
  const last = lastRoom()
  return (
    <main className="relative overflow-hidden text-center">
      <Celestial />
      <section className="relative min-h-screen grid place-items-center p-6">
      <HeroScene />
      <div className="relative z-10 max-w-md">
        <FanCards />
        <Reveal i={0}><p className="tracking-[.4em] text-xs text-[var(--color-lav-soft)] mb-2">THE PSYCHOLOGY OF LOVE</p></Reveal>
        <Reveal i={1}><h1 className="font-display text-5xl md:text-6xl mb-3">BETWEEN US</h1></Reveal>
        <Reveal i={2}><p className="text-[var(--color-rose-soft)] mb-10">Two hearts. Endless discoveries.</p></Reveal>
        <Reveal i={3}>
          <div className="flex flex-col gap-3">
            <motion.div whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}><Link to="/menu" className="btn btn-primary w-full">Begin Our Journey ♡</Link></motion.div>
            {last && <Link to={`/room/${last}`} className="btn btn-ghost">Continue Journey</Link>}
            <div className="flex gap-3 justify-center text-sm"><Link to="/tutorial" className="btn btn-ghost flex-1">How to Play</Link><Link to="/about" className="btn btn-ghost flex-1">About the Game</Link></div>
          </div>
        </Reveal>
      </div>
      </section>
      <div className="relative z-10">
        <div className="px-5 -mt-6 mb-2"><TrustBar /></div>
        <Wave fill="var(--color-surface)" />
        <div className="bg-[var(--color-surface)]">
          <Section title="Jelajahi per kategori"><TopicCards /></Section>
          <Section title="Cara bermain"><Steps /></Section>
          <section className="px-5 pb-8"><FeatureBanner /></section>
        </div>
        <Wave fill="#120F19" flip />
        <footer className="bg-[#120F19] px-5 pb-10 text-sm text-[var(--color-muted)]">
          <nav aria-label="Tautan" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            <Link className="min-h-11 inline-flex items-center" to="/tutorial">Cara bermain</Link><Link className="min-h-11 inline-flex items-center" to="/privacy">Privasi</Link><Link className="min-h-11 inline-flex items-center" to="/about">Tentang</Link><Link className="min-h-11 inline-flex items-center" to="/settings">Pengaturan</Link>
          </nav>
          <p className="mt-2 text-xs">Dibuat untuk dua orang yang ingin lebih saling mengenal.</p>
        </footer>
      </div>
    </main>
  )
}
