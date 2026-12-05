import { motion } from 'motion/react'
import { useMemo } from 'react'
import { useFx } from '../lib/fx'

/** Konfeti hati opsional (hanya preset Cinematic). Dekoratif, sekali jalan, tidak menghalangi interaksi. */
export function HeartBurst({ count = 14 }: { count?: number }) {
  const { confetti } = useFx()
  const hearts = useMemo(() => Array.from({ length: count }, (_, i) => ({ id: i, x: (Math.random() - 0.5) * 260, y: -60 - Math.random() * 140, r: (Math.random() - 0.5) * 90, d: Math.random() * 0.25, s: 0.7 + Math.random() * 0.8 })), [count])
  if (!confetti) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center overflow-visible">
      {hearts.map((h) => (
        <motion.span key={h.id} className="absolute text-[var(--color-rose-soft)]" style={{ fontSize: 14 * h.s }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 0], x: h.x, y: h.y, rotate: h.r, scale: 1 }}
          transition={{ duration: 1.8, delay: h.d, ease: 'easeOut' }}>♥</motion.span>
      ))}
    </div>
  )
}
