import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useMemo, type ReactNode } from 'react'
import { useFx, usePageVisible } from '../lib/fx'

/** Satu lapisan parallax: intensitas (px) berbeda per lapisan. Tidak pernah dipasang pada elemen interaktif. */
function Layer({ depth, mx, my, children }: { depth: number; mx: MotionValue<number>; my: MotionValue<number>; children: ReactNode }) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return <motion.div aria-hidden className="absolute inset-0" style={{ x, y }}>{children}</motion.div>
}

/**
 * Latar langit romantis berlapis (dekoratif):
 * 1 gradien animasi, 2 bintang, 3 bulan + cahaya, 4 ornamen rasi. Kartu melayang dan UI ada di Landing.
 * Parallax pointer hanya di desktop; di layar sentuh hanya gerak ambient ringan. Berhenti saat tab di background.
 */
export function Celestial() {
  const fx = useFx()
  const visible = usePageVisible()
  const px = useMotionValue(0), py = useMotionValue(0)
  const mx = useSpring(px, { stiffness: 50, damping: 18 }), my = useSpring(py, { stiffness: 50, damping: 18 })
  useEffect(() => {
    if (!fx.parallax) { px.set(0); py.set(0); return }
    const on = (e: PointerEvent) => { px.set((e.clientX / innerWidth - 0.5) * 2); py.set((e.clientY / innerHeight - 0.5) * 2) }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [fx.parallax, px, py])
  const stars = useMemo(() => Array.from({ length: fx.particles }, (_, i) => ({ id: i, l: Math.random() * 100, t: Math.random() * 100, s: 1 + Math.random() * 2, d: Math.random() * 6, c: ['#EAB4CF', '#C3ADE6', '#D7B77B', '#FFF4EF'][i % 4] })), [fx.particles])
  const run = fx.ambient && visible
  return (
    <div aria-hidden className={`fixed inset-0 pointer-events-none overflow-hidden ${run ? '' : 'fx-paused'}`}>
      {/* Lapisan 1: gradien */}
      <div className={`absolute inset-0 ${fx.ambient ? 'bg-drift' : ''}`} style={{ background: 'radial-gradient(900px 600px at 20% 10%, #35283F 0%, transparent 60%), radial-gradient(800px 500px at 85% 90%, #2a1d3a 0%, transparent 60%), #17141F', backgroundSize: '140% 140%' }} />
      {/* Lapisan 2: bintang (jauh, gerak kecil) */}
      <Layer depth={6} mx={mx} my={my}>
        <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(2px 2px at 20% 30%, #EAB4CF 50%, transparent), radial-gradient(1.5px 1.5px at 70% 20%, #C3ADE6 50%, transparent), radial-gradient(2px 2px at 80% 70%, #D7B77B 50%, transparent), radial-gradient(1.5px 1.5px at 30% 80%, #EAB4CF 50%, transparent)' }} />
        {stars.map((s) => <span key={s.id} className={`absolute rounded-full ${fx.ambient ? 'star' : ''}`} style={{ left: `${s.l}%`, top: `${s.t}%`, width: s.s, height: s.s, background: s.c, opacity: 0.7, animationDelay: `${s.d}s` }} />)}
      </Layer>
      {/* Lapisan 3: bulan dan cahaya (gradien radial, bukan blur berat) */}
      <Layer depth={14} mx={mx} my={my}>
        <div className="absolute right-[8%] top-[8%] w-40 h-40 md:w-56 md:h-56">
          <div className={`absolute -inset-10 rounded-full ${fx.ambient ? 'moon-glow' : ''}`} style={{ background: 'radial-gradient(circle, rgba(215,183,123,.28) 0%, rgba(195,173,230,.12) 40%, transparent 70%)' }} />
          <div className="absolute inset-6 rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #FFF4EF 0%, #EAD9C2 45%, #C3ADE6 100%)', boxShadow: 'inset -14px -10px 24px rgba(108,87,158,.35)' }} />
        </div>
      </Layer>
      {/* Lapisan 4: ornamen rasi (dekat, gerak paling besar) */}
      <Layer depth={24} mx={mx} my={my}>
        <svg className="absolute left-[4%] bottom-[10%] w-56 md:w-80 opacity-40" viewBox="0 0 200 120" fill="none" stroke="#D7B77B" strokeWidth="1">
          <polyline points="10,100 50,60 95,75 140,30 190,45" />
          {[[10, 100], [50, 60], [95, 75], [140, 30], [190, 45]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#D7B77B" />)}
        </svg>
      </Layer>
    </div>
  )
}
