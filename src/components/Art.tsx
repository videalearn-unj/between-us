import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { asset } from '../lib/base'
import { useFx, usePageVisible } from '../lib/fx'

export type ArtKind = 'icons' | 'items' | 'room' | 'nature'

/** Satu aset 3D (WebP CC0) sebagai layer mandiri: bayangan lembut, melayang pelan, dan mati otomatis saat efek dikurangi atau tab tersembunyi. */
export function Art({ kind, name, size = 64, float = 0, delay = 0, tilt = 0, className = '', style }: {
  kind: ArtKind; name: string; size?: number; float?: number; delay?: number; tilt?: number; className?: string; style?: CSSProperties
}) {
  const { ambient } = useFx()
  const visible = usePageVisible()
  const on = float > 0 && ambient && visible
  return (
    <motion.img src={asset(`assets/3d/${kind}/${name}.webp`)} alt="" aria-hidden draggable={false} width={size} height={size} decoding="async" loading="lazy"
      className={`select-none pointer-events-none object-contain ${className}`}
      style={{ width: size, height: size, filter: 'drop-shadow(0 10px 14px rgba(8,4,20,.55)) drop-shadow(0 0 18px var(--world-glow, rgba(215,160,210,.25)))', ...style }}
      animate={on ? { y: [0, -float, 0], rotate: tilt ? [-tilt, tilt, -tilt] : 0 } : { y: 0, rotate: 0 }}
      transition={on ? { duration: 4.2 + (delay % 2), repeat: Infinity, ease: 'easeInOut', delay } : { duration: 0.2 }} />
  )
}

/** Pembungkus miring 3D mengikuti pointer (perspektif). Tidak aktif saat `parallax` dimatikan. Anak tetap bisa diklik. */
export function Tilt({ children, max = 10, className = '' }: { children: ReactNode; max?: number; className?: string }) {
  const { parallax } = useFx()
  const px = useMotionValue(0), py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 140, damping: 16 }), sy = useSpring(py, { stiffness: 140, damping: 16 })
  const rotateX = useTransform(sy, (v) => -v * max), rotateY = useTransform(sx, (v) => v * max)
  return (
    <div className={className} style={{ perspective: 700 }}
      onPointerMove={parallax ? (e) => { const r = e.currentTarget.getBoundingClientRect(); px.set(((e.clientX - r.left) / r.width - 0.5) * 2); py.set(((e.clientY - r.top) / r.height - 0.5) * 2) } : undefined}
      onPointerLeave={() => { px.set(0); py.set(0) }}>
      <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>{children}</motion.div>
    </div>
  )
}
