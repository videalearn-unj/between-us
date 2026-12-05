import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useFx } from '../lib/fx'

/** Kilau singkat saat nilai `value` naik (mis. Connection Points dari server). Dekoratif; mati di Performance atau reduced motion. */
export function Sparkles({ value }: { value: number }) {
  const { rich } = useFx()
  const prev = useRef(value)
  const [burst, setBurst] = useState(0)
  useEffect(() => { if (value > prev.current) setBurst((b) => b + 1); prev.current = value }, [value])
  if (!rich) return null
  return (
    <AnimatePresence>
      {burst > 0 && (
        <span key={burst} aria-hidden className="pointer-events-none absolute inset-0">
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2
            return <motion.span key={i} className="absolute left-1/2 top-1/2 text-[var(--color-gold)] text-xs"
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }} animate={{ opacity: 0, x: Math.cos(a) * 34, y: Math.sin(a) * 26, scale: 1.1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}>✦</motion.span>
          })}
        </span>
      )}
    </AnimatePresence>
  )
}
