import { motion } from 'motion/react'
import { useFx } from '../lib/fx'

const COLORS = ['var(--color-rose-soft)', 'var(--color-lav)', 'var(--color-gold)', 'var(--color-lav-soft)', 'var(--color-rose-soft)']

/** Kipas dek dekoratif. `shuffleKey` berubah (mis. hasil dadu baru dari server) memicu animasi kocok; tidak menentukan kartu apa pun. */
export function DeckFan({ shuffleKey }: { shuffleKey: number | string }) {
  const { rich } = useFx()
  return (
    <div aria-hidden className="relative w-28 h-24 shrink-0">
      {COLORS.map((c, i) => {
        const rot = (i - 2) * 11, dir = i % 2 ? 1 : -1
        return (
          <motion.div key={`${i}-${rich ? shuffleKey : 'x'}`} className="absolute left-1/2 bottom-0 w-14 h-20 rounded-xl border border-white/20 shadow-lg" style={{ background: c, originX: 0.5, originY: 1.2, marginLeft: -28 }}
            initial={{ rotate: rot, x: 0 }} animate={rich ? { rotate: [rot, rot + dir * 14, rot], x: [0, dir * 22, 0] } : { rotate: rot, x: 0 }}
            transition={{ duration: 0.6, delay: i * 0.05, ease: 'easeInOut' }} />
        )
      })}
    </div>
  )
}
