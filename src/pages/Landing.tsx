import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Celestial } from '../components/Celestial'
import { useFx, usePageVisible } from '../lib/fx'
import { lastRoom } from '../lib/session'

const CARDS = [
  { rot: -16, x: -46, glyph: '♡', grad: 'from-[var(--color-rose)] to-[var(--color-lav)]', delay: 0 },
  { rot: 0, x: 0, glyph: '✦', grad: 'from-[var(--color-lav)] to-[var(--color-teal)]', delay: 0.6 },
  { rot: 16, x: 46, glyph: '☾', grad: 'from-[var(--color-teal)] to-[var(--color-rose)]', delay: 1.2 },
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
    <div className="flex justify-center mb-8 h-36" aria-hidden style={{ perspective: 800 }}
      onPointerMove={fx.parallax ? (e) => { const r = e.currentTarget.getBoundingClientRect(); rx.set(((e.clientY - r.top) / r.height - 0.5) * 2); ry.set(((e.clientX - r.left) / r.width - 0.5) * 2) } : undefined}
      onPointerLeave={() => { rx.set(0); ry.set(0) }}>
      <motion.div className="relative w-44" style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>
        {CARDS.map((c, i) => (
          <motion.div key={i} className="absolute left-1/2 top-0 -ml-12"
            initial={fx.rich ? { opacity: 0, y: 30, rotate: 0, x: 0 } : false}
            animate={{ opacity: 1, y: float ? [0, -8, 0] : 0, rotate: c.rot, x: c.x }}
            transition={{ opacity: { duration: 0.5, delay: 0.2 + i * 0.12 }, rotate: { type: 'spring', stiffness: 90, damping: 12, delay: 0.2 + i * 0.12 }, x: { type: 'spring', stiffness: 90, damping: 12, delay: 0.2 + i * 0.12 }, y: float ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: c.delay } : { duration: 0.4, delay: 0.2 + i * 0.12 } }}>
            <div className={`w-24 h-32 rounded-2xl bg-gradient-to-br ${c.grad} grid place-items-center text-4xl shadow-2xl border border-white/15`}>{c.glyph}</div>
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

export default function Landing() {
  const last = lastRoom()
  return (
    <main className="min-h-screen grid place-items-center p-6 text-center relative overflow-hidden">
      <Celestial />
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
    </main>
  )
}
