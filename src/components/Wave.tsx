/** Pemisah bagian berbentuk gelombang lembut. `fill` adalah warna bagian di bawahnya; `flip` membaliknya ke atas. Dekoratif. */
export function Wave({ fill = 'var(--color-surface)', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="block w-full h-10 md:h-16" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
      <path d="M0 44 C220 4 440 84 720 44 S1220 4 1440 44 V80 H0 Z" fill={fill} />
    </svg>
  )
}
