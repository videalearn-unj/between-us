import { useEffect, useRef, useState } from 'react'
import { sfx } from '../lib/audio'
import { asset } from '../lib/base'
import type { Player, Tile } from '../../shared/types'
import { useFx } from '../lib/fx'
import { CAT } from '../lib/meta'
import { AVATARS, emoji } from '../lib/session'
import { chosen } from '../lib/cosmetics'
import { Art } from './Art'

/** Permata 3D di atas tiap pion; urutan mengikuti kursi pemain sehingga stabil selama permainan. */
const GEMS = ['heart-pickup', 'power-up-orb', 'star-pickup', 'crystal-ball']
const COLS = 6, CELL = 92
const pos = (i: number) => { const r = Math.floor(i / COLS), c = i % COLS; return { x: (r % 2 ? COLS - 1 - c : c) * CELL + CELL / 2, y: r * CELL + CELL / 2 } }

/** Posisi yang ditampilkan melangkah satu petak per tick menuju `target` (dari state server). Hanya visual. */
function useStepped(target: number, animate: boolean, skip?: number): number {
  const [shown, setShown] = useState(target)
  useEffect(() => { if (skip) setShown(target) }, [skip, target])
  useEffect(() => {
    if (!animate || target < shown) { if (shown !== target) setShown(target); return }
    if (shown === target) return
    const t = setTimeout(() => setShown((s) => Math.min(s + 1, target)), 170)
    return () => clearTimeout(t)
  }, [target, shown, animate])
  return shown
}

function Token({ p, i, players, animate, skip }: { p: Player; i: number; players: Player[]; animate: boolean; skip?: number }) {
  const shown = useStepped(p.pos, animate, skip)
  const moving = animate && shown !== p.pos
  const lastShown = useRef(shown)
  useEffect(() => { if (animate && shown > lastShown.current) sfx('step'); lastShown.current = shown }, [shown, animate])
  const { x, y } = pos(shown)
  const dx = players.length > 1 && players.every((q) => q.pos === p.pos) ? (i ? 14 : -14) : 0
  const img = AVATARS.some((a) => a[0] === p.avatar)
  return (
    <g className="token" style={{ transform: `translate(${x + dx}px, ${y + 12}px)`, transition: 'transform .16s ease-out' }}>
      <ellipse cy="18" rx="14" ry="5" fill="#000" opacity=".35" />
      <g key={shown} className={moving ? 'hop' : undefined}>
        <circle r="17" fill="#17141F" stroke={p.color} strokeWidth="4" />
        <image href={asset(`assets/avatars/twemoji/${p.avatar}.png`)} x="-11" y="-11" width="22" height="22" aria-hidden="true" style={{ display: img ? undefined : 'none' }} />
        <text textAnchor="middle" y="6" fontSize="18" style={{ display: img ? 'none' : undefined }}>{emoji(p.avatar)}</text>
        <image href={asset(`assets/3d/items/${GEMS[i % GEMS.length]}.webp`)} x="-15" y="-47" width="30" height="30" aria-hidden="true" style={{ filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.5))' }} />
      </g>
    </g>
  )
}

export function Board({ tiles, players, activeIndex, skip }: { tiles: Tile[]; players: Player[]; activeIndex?: number; skip?: number }) {
  const rows = Math.ceil(tiles.length / COLS)
  const th = chosen().theme
  const { rich, tilt } = useFx()
  return (
    <div className="relative sm:px-6 sm:pt-7 sm:pb-6" style={tilt ? { perspective: 1200 } : undefined}>
    <div aria-hidden className="hidden sm:block">
      <Art kind="nature" name="cherry-blossom-tree" size={84} className="absolute -left-1 -top-3" />
      <Art kind="nature" name="lavender-bush" size={64} className="absolute -right-1 -top-1" />
      <Art kind="nature" name="daisy-patch" size={60} className="absolute -left-1 bottom-0" />
      <Art kind="nature" name="rose" size={60} className="absolute -right-1 bottom-0" />
    </div>
    <svg style={tilt ? { transform: 'rotateX(22deg) scale(.97)', transformOrigin: '50% 80%' } : undefined} viewBox={`0 0 ${COLS * CELL} ${rows * CELL}`} className="w-full max-h-[60vh]" role="img" aria-label={`Papan permainan dengan ${tiles.length} petak. ${players.map((p) => `${p.name} di petak ${p.pos}`).join(', ')}`}>
      <rect width={COLS * CELL} height={rows * CELL} rx="24" fill={th.bg} />
      <polyline fill="none" stroke={th.path} strokeWidth="6" strokeLinecap="round" points={tiles.map((t) => { const p = pos(t.index); return `${p.x},${p.y}` }).join(' ')} />
      {tiles.slice(1).map((t) => {
        const a = pos(t.index - 1), b = pos(t.index), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
        return <polygon key={`ar${t.index}`} aria-hidden points="-6,-5 6,0 -6,5" fill={th.border} opacity=".55" transform={`translate(${mx} ${my}) rotate(${ang})`} />
      })}
      {tiles.map((t) => {
        const { x, y } = pos(t.index)
        const meta = t.category ? CAT[t.category] : undefined
        const fill = t.kind === 'category' ? meta!.color : t.kind === 'finish' ? '#D7B77B' : '#35283F'
        return (
          <g key={t.index}>
            <rect x={x - 33} y={y - 28} width="66" height="66" rx="18" fill="#0b0912" opacity=".55" />
            <rect x={x - 33} y={y - 33} width="66" height="66" rx="18" fill={fill} stroke={t.index === activeIndex ? '#D7B77B' : th.border} className={t.index === activeIndex && rich ? 'tile-active' : undefined} strokeWidth={t.index === activeIndex ? 4 : 1} />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={meta?.text ?? (t.kind === 'finish' ? '#17141F' : '#FFF4EF')}>
              {t.kind === 'start' ? 'Mulai' : t.kind === 'finish' ? '★' : meta!.abbr}
            </text>
            <text x={x - 28} y={y - 21} fontSize="10" fill={meta?.text ?? '#BAADC2'} opacity=".8">{t.index}</text>
          </g>
        )
      })}
      {players.map((p, i) => <Token key={p.id} p={p} i={i} players={players} animate={rich} skip={skip} />)}
    </svg>
    </div>
  )
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-2 text-xs text-[var(--color-muted)]" aria-label="Legenda kategori">
      {Object.entries(CAT).map(([k, v]) => (
        <li key={k} className="flex items-center gap-1.5"><span className="inline-block w-4 h-4 rounded" style={{ background: v.color }} />{v.abbr} {v.name}</li>
      ))}
    </ul>
  )
}
