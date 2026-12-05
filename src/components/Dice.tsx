import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { sfx } from '../lib/audio'
import { chosen } from '../lib/cosmetics'
import { useFx } from '../lib/fx'

/** Sudut kubus agar sisi `n` menghadap pemain. */
const SHOW: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }
/** Penempatan tiap sisi pada kubus. */
const PLACE: Record<number, string> = { 1: 'rotateY(0deg)', 6: 'rotateY(180deg)', 2: 'rotateY(90deg)', 5: 'rotateY(-90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)' }
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }
const SIZE = 72

function Face({ n, numeral }: { n: number; numeral: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-3 grid-rows-3 p-2.5 rounded-xl border border-black/10"
      style={{ transform: `${PLACE[n]} translateZ(${SIZE / 2}px)`, background: numeral ? 'var(--color-gold)' : 'linear-gradient(145deg, #FFF4EF, #EAD9C2)', backfaceVisibility: 'hidden' }}>
      {numeral
        ? <span className="col-span-3 row-span-3 grid place-items-center text-4xl font-bold text-[var(--color-bg)]">{n}</span>
        : Array.from({ length: 9 }, (_, i) => <span key={i} className="grid place-items-center">{PIPS[n].includes(i) && <span className="w-3.5 h-3.5 rounded-full" style={{ background: n === 1 ? '#A55278' : '#17141F' }} />}</span>)}
    </div>
  )
}

/** Dadu kubus CSS 3D. Hanya memvisualkan `value` dari server; `rollKey` berubah tiap lemparan baru, termasuk angka yang sama. `skip` melewati animasi. */
export function Dice({ value, canRoll, onRoll, label, rollKey, skip }: { value?: number; canRoll: boolean; onRoll: () => void; label: string; rollKey?: string | number; skip?: number }) {
  const { rich } = useFx()
  const [busy, setBusy] = useState(false)
  const [spins, setSpins] = useState(0)
  const [rolling, setRolling] = useState(false)
  const first = useRef(true)
  useEffect(() => { if (!canRoll) setBusy(false) }, [canRoll])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (!value || !rich) return
    setSpins((s) => s + 1); setRolling(true); sfx('dice')
    const t = setTimeout(() => setRolling(false), 900)
    return () => clearTimeout(t)
  }, [value, rollKey, rich])
  useEffect(() => { if (skip) setRolling(false) }, [skip])
  const numeral = chosen().dice === 'numeral'
  const [rx, ry] = SHOW[value ?? 1]
  const instant = !rich || !rolling
  const turns = spins * 720
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative grid place-items-center" style={{ width: SIZE * 1.6, height: SIZE * 1.7 }} role="img" aria-live="polite" aria-label={value ? `Hasil dadu ${value}` : 'Dadu'}>
        <motion.div style={{ perspective: 600 }} animate={rolling && rich ? { y: [0, -46, 0, -14, 0] } : { y: 0 }} transition={{ duration: 0.85, ease: 'easeOut', times: [0, 0.35, 0.65, 0.82, 1] }}>
          <motion.div style={{ width: SIZE, height: SIZE, transformStyle: 'preserve-3d', opacity: value ? 1 : 0.9 }}
            animate={{ rotateX: rx + turns, rotateY: ry + turns }}
            transition={instant ? { duration: 0 } : { duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
            {[1, 2, 3, 4, 5, 6].map((n) => <Face key={n} n={n} numeral={numeral} />)}
          </motion.div>
        </motion.div>
        <motion.div aria-hidden className="absolute bottom-1 h-3 w-16 rounded-full bg-black/50" animate={rolling && rich ? { scaleX: [1, 0.6, 1, 0.85, 1], opacity: [0.5, 0.25, 0.5, 0.4, 0.5] } : { scaleX: 1, opacity: 0.5 }} transition={{ duration: 0.85, times: [0, 0.35, 0.65, 0.82, 1] }} />
      </div>
      <motion.button className="btn btn-primary" disabled={!canRoll || busy} whileTap={canRoll && !busy ? { scale: 0.93 } : undefined} whileHover={canRoll && !busy ? { scale: 1.04 } : undefined} transition={{ type: 'spring', stiffness: 500, damping: 20 }} onClick={() => { setBusy(true); onRoll() }}>{label}</motion.button>
    </div>
  )
}
