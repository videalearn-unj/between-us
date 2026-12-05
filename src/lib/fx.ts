import { useEffect, useState } from 'react'
import { loadSettings, type Gfx } from './settings'

/** Ringkasan efek visual yang aktif. Semua efek hanya kosmetik: state permainan tidak bergantung padanya. */
export interface Fx {
  preset: Gfx
  reduced: boolean
  /** Parallax mengikuti pointer (hanya pointer halus, bukan layar sentuh). */
  parallax: boolean
  /** Jumlah partikel bintang ambient. */
  particles: number
  /** Gerak ambient (gradien, melayang, bernapas). */
  ambient: boolean
  /** Animasi masuk, flip, dan konfeti. */
  rich: boolean
  confetti: boolean
  /** Papan dimiringkan 2.5D (mati jika mode datar, Performance, layar sempit, atau reduced motion). */
  tilt: boolean
}

const COUNT: Record<Gfx, { desktop: number; mobile: number }> = { performance: { desktop: 0, mobile: 0 }, balanced: { desktop: 24, mobile: 10 }, cinematic: { desktop: 56, mobile: 20 } }

export function computeFx(): Fx {
  const s = loadSettings()
  const prefers = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const reduced = s.reduceMotion || prefers
  const fine = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches
  const wide = typeof innerWidth !== 'undefined' && innerWidth >= 768
  const n = COUNT[s.gfx]
  if (reduced) return { preset: s.gfx, reduced, parallax: false, particles: 0, ambient: false, rich: false, confetti: false, tilt: false }
  return {
    preset: s.gfx, reduced,
    parallax: s.gfx !== 'performance' && fine && wide,
    particles: wide ? n.desktop : n.mobile,
    ambient: s.gfx !== 'performance',
    rich: true,
    confetti: s.gfx === 'cinematic',
    tilt: !s.flat && s.gfx !== 'performance' && wide,
  }
}

/** Efek yang aktif; ikut berubah saat pengaturan atau preferensi sistem berubah. */
export function useFx(): Fx {
  const [fx, setFx] = useState(computeFx)
  useEffect(() => {
    const update = () => setFx(computeFx())
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    addEventListener('bu-settings', update); mq.addEventListener('change', update)
    return () => { removeEventListener('bu-settings', update); mq.removeEventListener('change', update) }
  }, [])
  return fx
}

/** false saat tab berada di background, supaya animasi ambient berhenti. */
export function usePageVisible(): boolean {
  const [v, setV] = useState(() => typeof document === 'undefined' || document.visibilityState === 'visible')
  useEffect(() => { const on = () => setV(document.visibilityState === 'visible'); document.addEventListener('visibilitychange', on); return () => document.removeEventListener('visibilitychange', on) }, [])
  return v
}
