import { motion } from 'motion/react'
import { useEffect } from 'react'
import { Avatar } from './Avatar'

export const TURN_AVATAR = 'turn-avatar'

interface P { id: string; name: string; avatar: string }

/** Intro singkat di awal sesi. Dekoratif dan bisa dilewati; avatar pemain giliran berpindah ke header lewat layoutId. */
export function GameIntro({ open, players, turnId, onDone }: { open: boolean; players: P[]; turnId: string; onDone: () => void }) {
  useEffect(() => { if (!open) return; const t = window.setTimeout(onDone, 2800); return () => clearTimeout(t) }, [open, onDone])
  return (
    <>
      {open && (
        <motion.div key="intro" className="fixed inset-0 z-40 grid place-items-center bg-[var(--color-bg)]/90 p-6 text-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} role="status" aria-label="Perjalanan dimulai">
          <div>
            <motion.p className="text-sm tracking-[.3em] text-[var(--color-lav-soft)]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>PERJALANAN KALIAN DIMULAI</motion.p>
            <div className="my-6 flex items-center justify-center gap-5">
              {players.map((p, i) => (
                <motion.div key={p.id} className="flex flex-col items-center gap-2" initial={{ opacity: 0, y: 18, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.4 + i * 0.25 }}>
                  <motion.div layoutId={p.id === turnId ? TURN_AVATAR : undefined}><Avatar id={p.avatar} size={72} /></motion.div>
                  <span className="font-display text-xl">{p.name}</span>
                </motion.div>
              ))}
            </div>
            <button type="button" className="btn btn-ghost text-sm" onClick={onDone}>Lewati</button>
          </div>
        </motion.div>
      )}
    </>
  )
}
