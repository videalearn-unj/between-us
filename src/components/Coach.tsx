import { motion } from 'motion/react'
import { useEffect, useLayoutEffect, useState } from 'react'
import { useFx } from '../lib/fx'

export interface CoachStep { sel?: string; title: string; text: string }
export const COACH_KEY = 'bu.coach'
export const coachSeen = () => { try { return localStorage.getItem(COACH_KEY) === '1' } catch { return true } }
export const resetCoach = () => { try { localStorage.removeItem(COACH_KEY) } catch { /* opsional */ } }

/** Panduan interaktif: sorotan elemen asli + keterangan. Tidak memblokir permainan (hanya kartu keterangan yang bisa diklik), bisa dilewati kapan saja (tombol atau Escape), dan bisa dibuka lagi dari halaman How to Play. */
export function Coach({ steps, open, onClose }: { steps: CoachStep[]; open: boolean; onClose: () => void }) {
  const { rich } = useFx()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const step = steps[i]
  const finish = () => { try { localStorage.setItem(COACH_KEY, '1') } catch { /* opsional */ } setI(0); onClose() }
  useLayoutEffect(() => {
    if (!open) return
    const measure = () => { const el = step.sel ? document.querySelector(step.sel) : null; setRect(el ? el.getBoundingClientRect() : null) }
    const el = step.sel ? document.querySelector(step.sel) : null
    el?.scrollIntoView({ block: 'center', behavior: 'auto' })
    measure()
    addEventListener('resize', measure); addEventListener('scroll', measure, true)
    return () => { removeEventListener('resize', measure); removeEventListener('scroll', measure, true) }
  }, [open, step])
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') finish() }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  if (!open) return null
  const last = i === steps.length - 1
  const below = !rect || rect.bottom < innerHeight * 0.6
  const pad = 6
  return (
    <div className="fixed inset-0 z-[55] pointer-events-none" role="dialog" aria-modal="false" aria-label="Panduan interaktif">
      {rect
        ? <div aria-hidden className="absolute rounded-2xl border-2 border-[var(--color-gold)]" style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: '0 0 0 9999px rgba(10,8,16,.62)' }} />
        : <div aria-hidden className="absolute inset-0 bg-[rgba(10,8,16,.62)]" />}
      <motion.div key={i} className="card glass pointer-events-auto absolute left-1/2 w-[min(92vw,360px)] p-4 text-left shadow-2xl"
        style={{ x: '-50%', ...(rect ? (below ? { top: Math.min(rect.bottom + 16, innerHeight - 190) } : { top: Math.max(rect.top - 176, 12) }) : { top: '30%' }) }}
        initial={rich ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <p className="text-xs tracking-widest text-[var(--color-lav-soft)]">LANGKAH {i + 1} DARI {steps.length}</p>
        <h2 className="font-display text-xl mt-1">{step.title}</h2>
        <p className="text-sm text-[var(--color-muted)] mt-1">{step.text}</p>
        <div className="flex items-center justify-between gap-2 mt-3">
          <button type="button" className="btn btn-ghost text-sm" onClick={finish}>Lewati panduan</button>
          <div className="flex gap-2">
            {i > 0 && <button type="button" className="btn btn-ghost text-sm" onClick={() => setI(i - 1)}>Kembali</button>}
            <button type="button" className="btn btn-primary text-sm" onClick={() => (last ? finish() : setI(i + 1))} autoFocus>{last ? 'Selesai' : 'Lanjut'}</button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
