import { animate } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useFx } from '../lib/fx'

/** Menghitung naik ke nilai baru. Nilai akhir selalu persis sama dengan `value` (dari state server). */
export function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const from = useRef(value)
  const { rich } = useFx()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!rich || from.current === value) { el.textContent = String(value); from.current = value; return }
    const c = animate(from.current, value, { duration: 0.6, ease: 'easeOut', onUpdate: (v) => { el.textContent = String(Math.round(v)) } })
    from.current = value
    return () => { c.stop(); el.textContent = String(value) }
  }, [value, rich])
  return <span ref={ref}>{value}</span>
}
