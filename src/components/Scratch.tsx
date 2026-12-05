import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Lapisan gosok untuk kartu kejutan. Murni kosmetik: isi tetap ada di DOM dan bisa dibuka lewat tombol, sehingga tidak ada yang bergantung pada gestur. Bukan mekanisme keamanan. */
export function Scratch({ children, onReveal, label = 'Gosok untuk membuka kartu kejutan' }: { children: ReactNode; onReveal: () => void; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const drawing = useRef(false)
  const moves = useRef(0)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = w * dpr; c.height = h * dpr
    const g = c.getContext('2d'); if (!g) return
    g.scale(dpr, dpr)
    const grad = g.createLinearGradient(0, 0, w, h)
    ;['#D7B77B', '#EAB4CF', '#C3ADE6', '#94D3A7', '#D7B77B'].forEach((col, i, a) => grad.addColorStop(i / (a.length - 1), col))
    g.fillStyle = grad; g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(23,20,31,.75)'; g.font = '600 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('✦ Gosok di sini ✦', w / 2, h / 2)
  }, [])
  const reveal = () => { setDone(true); onReveal() }
  const scratchAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = ref.current!, g = c.getContext('2d')!, r = c.getBoundingClientRect()
    g.globalCompositeOperation = 'destination-out'
    g.beginPath(); g.arc(e.clientX - r.left, e.clientY - r.top, 20, 0, Math.PI * 2); g.fill()
    if (++moves.current % 8 !== 0) return
    const d = g.getImageData(0, 0, c.width, c.height).data
    let clear = 0, total = 0
    for (let i = 3; i < d.length; i += 4 * 40) { total++; if (d[i] === 0) clear++ }
    if (clear / total > 0.45) reveal()
  }
  return (
    <div>
      <div className="relative">
        {children}
        {!done && <canvas ref={ref} aria-hidden className="absolute inset-0 w-full h-full rounded-2xl touch-none cursor-crosshair"
          onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); scratchAt(e) }}
          onPointerMove={(e) => drawing.current && scratchAt(e)} onPointerUp={() => { drawing.current = false }} onPointerCancel={() => { drawing.current = false }} />}
      </div>
      {!done && <><button type="button" className="btn btn-ghost text-xs mt-2" onClick={reveal}>Buka tanpa menggosok</button><span className="sr-only">{label}</span></>}
    </div>
  )
}
