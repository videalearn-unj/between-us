import { motion } from 'motion/react'
import { useFx, usePageVisible } from '../lib/fx'

/** Aurora ringan untuk halaman non-landing: dua gradien radial yang melayang (hanya transform/opacity, tanpa blur CSS). Dekoratif, di belakang konten. */
export function Aurora() {
  const fx = useFx(), visible = usePageVisible()
  const run = fx.ambient && visible
  const drift = (a: number[], dur: number) => (run ? { animate: { x: a, y: a.map((v) => -v) }, transition: { duration: dur, repeat: Infinity, repeatType: 'mirror' as const, ease: 'easeInOut' as const } } : {})
  return (
    <div aria-hidden className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      <motion.div className="absolute -left-1/4 -top-1/4 w-[80vmax] h-[80vmax]" style={{ background: 'radial-gradient(closest-side, var(--world-a, rgba(108,87,158,.35)), transparent)' }} {...drift([0, 60, 0], 18)} />
      <motion.div className="absolute -right-1/4 top-1/3 w-[70vmax] h-[70vmax]" style={{ background: 'radial-gradient(closest-side, var(--world-b, rgba(165,82,120,.28)), transparent)' }} {...drift([0, -50, 0], 22)} />
      <div className="absolute bottom-0 inset-x-0 h-1/3" style={{ background: 'linear-gradient(to top, var(--world-c, rgba(71,125,125,.16)), transparent)' }} />
    </div>
  )
}
