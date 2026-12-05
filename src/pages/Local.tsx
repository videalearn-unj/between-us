import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATALOG } from '../../shared/cards'
import { applyAction, createGame, viewFor } from '../../shared/engine'
import type { Action, GameConfig, GameState } from '../../shared/types'
import { GameScreen } from '../components/GameScreen'
import { ProfileForm } from '../components/ProfileForm'
import { Shell } from '../components/Shell'
import { DEPTHS, LENGTHS } from '../lib/meta'
import { COLORS, type Profile } from '../lib/session'
import { Avatar } from '../components/Avatar'

export default function Local() {
  const nav = useNavigate()
  const [a, setA] = useState<Profile>({ name: '', avatar: 'bear', color: COLORS[0] })
  const [b, setB] = useState<Profile>({ name: '', avatar: 'rabbit', color: COLORS[1] })
  const [config, setConfig] = useState<GameConfig>({ length: 12, depth: 'mixed' })
  const [game, setGame] = useState<GameState>()
  const [viewer, setViewer] = useState(0)
  const [handoff, setHandoff] = useState(false)

  if (!game) return (
    <Shell title="Play Together">
      <div className="space-y-4">
        <div className="card p-5"><ProfileForm label="Pemain 1" value={a} onChange={setA} /></div>
        <div className="card p-5"><ProfileForm label="Pemain 2" value={b} onChange={setB} /></div>
        <div className="card p-5 grid grid-cols-2 gap-2">
          {LENGTHS.map(([n, t]) => <button key={n} className="chip" aria-pressed={config.length === n} onClick={() => setConfig({ ...config, length: n })}>{t} · {n}</button>)}
          {DEPTHS.map(([k, t]) => <button key={k} className="chip" aria-pressed={config.depth === k} onClick={() => setConfig({ ...config, depth: k })}>{t}</button>)}
        </div>
        <button className="btn btn-primary w-full" disabled={!a.name.trim() || !b.name.trim()}
          onClick={() => setGame(createGame([a, b].map((p, i) => ({ id: `p${i + 1}`, ...p, name: p.name.trim(), pos: 0, finished: false, excludedTags: [] })), config, crypto.getRandomValues(new Uint32Array(1))[0], Date.now()))}>Mulai</button>
        <p className="text-xs text-[var(--color-muted)]">Satu perangkat dipakai bergantian. Jawaban rahasia disembunyikan dengan layar serah-terima.</p>
      </div>
    </Shell>
  )

  const act = (action: Action) => {
    const uid = game.players[viewer].id
    const r = applyAction(game, { ...action, actionId: crypto.randomUUID() } as never, uid, CATALOG, Date.now())
    if (r.error) return
    const s = r.state
    setGame(s)
    if (s.phase === 'WAITING_ROLL') setViewer(s.turn)
    else if (action.type === 'submit' && !s.active?.revealed) { setHandoff(true); setViewer((viewer + 1) % 2) }
    else if (action.type === 'confirm' && s.active) setViewer(s.players.findIndex((p) => !s.active!.confirms.includes(p.id)))
  }
  const next = game.players[viewer]
  if (handoff) return (
    <main className="min-h-screen grid place-items-center p-6 text-center">
      <div className="card p-8 max-w-sm">
        <div className="mb-3"><Avatar id={next.avatar} size={72} /></div>
        <h1 className="font-display text-2xl mb-2">Serahkan ke {next.name}</h1>
        <p className="text-[var(--color-muted)] mb-5">Jawaban sebelumnya sudah disembunyikan. Ketuk saat hanya {next.name} yang melihat layar.</p>
        <button className="btn btn-primary" onClick={() => setHandoff(false)}>Aku {next.name}, lanjut</button>
      </div>
    </main>
  )
  return <GameScreen view={viewFor(game, next.id)} act={act} onExit={() => nav('/menu')} />
}
