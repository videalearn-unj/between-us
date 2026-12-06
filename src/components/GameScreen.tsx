import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { sfx } from '../lib/audio'
import { Coach, coachSeen, type CoachStep } from './Coach'
import { useFx } from '../lib/fx'
import { GameIntro, TURN_AVATAR } from './GameIntro'
import type { PlayerView } from '../../shared/engine'
import type { Action } from '../../shared/types'
import type { ClientMsg, LunaView } from '../../shared/protocol'
import { LunaPanel } from './LunaPanel'
import { Avatar } from './Avatar'
import { AnimatedNumber } from './AnimatedNumber'
import { Board, Legend } from './Board'
import { CardPanel, type VoiceProps } from './CardPanel'
import { DeckFan } from './DeckFan'
import { Sparkles } from './Sparkles'
import { Dice } from './Dice'
import { Report } from './Report'
import { Art } from './Art'
import { GameLog } from './GameLog'

const COACH: CoachStep[] = [
  { sel: '[data-coach=board]', title: 'Papan perjalanan', text: 'Pion kalian melangkah di sini. Warna dan singkatan petak menunjukkan jenis kartu yang akan dibuka. Tidak ada pemenang.' },
  { sel: '[data-coach=dice]', title: 'Lempar dadu', text: 'Giliran yang aktif melempar dadu. Hasilnya ditentukan server, jadi sama di kedua perangkat.' },
  { title: 'Jawaban rahasia', text: 'Setelah kartu terbuka, kalian menjawab secara pribadi. Jawaban baru terlihat saat keduanya mengunci. Boleh mengubah jawaban sebelum itu.' },
  { sel: '[data-coach=controls]', title: 'Jeda, lewati, akhiri', text: 'Kamu boleh menjeda, melewati kartu, atau mengakhiri sesi kapan saja tanpa alasan dan tanpa penalti. Tombol F menyalakan Mode fokus.' },
  { title: 'Privasi', text: 'Hanya nama panggilan yang dipakai. Jawaban tidak dikirim ke pasangan sebelum waktunya. Rinciannya ada di halaman Privasi di menu utama.' },
]

export function GameScreen({ view, act, onExit, side, luna, send, voice }: { voice?: VoiceProps; view: PlayerView; act: (a: Action) => void; onExit: () => void; side?: ReactNode; luna?: LunaView; send?: (m: ClientMsg) => void }) {
  const [confirmEnd, setConfirmEnd] = useState(false)
  const { rich } = useFx()
  const [skip, setSkip] = useState(0)
  const introKey = 'bu.intro.' + view.startedAt
  const [intro, setIntro] = useState(() => { try { return !sessionStorage.getItem(introKey) } catch { return false } })
  const closeIntro = useCallback(() => { setIntro(false); try { sessionStorage.setItem(introKey, '1') } catch { /* opsional */ } }, [introKey])
  const showIntro = intro && rich && view.log.length === 0 && view.phase === 'WAITING_ROLL'
  const [coachOn, setCoachOn] = useState(() => !coachSeen())
  const showCoach = coachOn && !showIntro && view.log.length === 0 && view.phase === 'WAITING_ROLL'
  const [focus, setFocus] = useState(false)
  // Efek suara hanya mengikuti perubahan state dari server; tidak memengaruhi permainan.
  const prevPts = useRef(view.points), prevCard = useRef(view.active?.instanceId), prevRev = useRef(!!view.active?.revealed)
  const [gain, setGain] = useState(0)
  useEffect(() => { if (view.points > prevPts.current) { sfx('reward'); setGain((n) => n + 1) } prevPts.current = view.points }, [view.points])
  useEffect(() => { const id = view.active?.instanceId; if (id && id !== prevCard.current) sfx('deal'); prevCard.current = id }, [view.active?.instanceId])
  useEffect(() => { const r = !!view.active?.revealed; if (r && !prevRev.current) sfx('flip'); prevRev.current = r }, [view.active?.revealed])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'f' || e.key === 'F') setFocus((v) => !v)
      if (e.key === 'Escape') setConfirmEnd(false)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [])
  if (view.phase === 'GAME_FINISHED') return <Report view={view} act={act} onExit={onExit} luna={luna} send={send} />
  const turn = view.players[view.turn]
  const myTurn = turn.id === view.me
  const canRoll = view.phase === 'WAITING_ROLL' && myTurn
  const paused = view.phase === 'PAUSED'
  return (
    <div className="max-w-6xl mx-auto grid gap-4 lg:grid-cols-[1fr_380px] p-3 pb-24">
      <GameIntro open={showIntro} players={view.players} turnId={turn.id} onDone={closeIntro} />
      <header className="lg:col-span-2 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3" aria-live="polite">
          <motion.div layoutId={showIntro || intro ? TURN_AVATAR : undefined}><Avatar id={turn.avatar} size={40} /></motion.div>
          <div><p className="font-semibold">{myTurn ? 'Giliranmu' : `Giliran ${turn.name}`}</p><p className="text-xs text-[var(--color-muted)]">Petak {turn.pos}/{view.config.length}</p></div>
        </div>
        <div className="flex items-center gap-2"><span className="relative px-3 py-1 rounded-full bg-[var(--color-elev)] text-[var(--color-gold)] font-bold" aria-label={`${view.points} Connection Points`}>♡ <AnimatedNumber value={view.points} /><Sparkles value={view.points} />
          {gain > 0 && rich && <motion.span key={gain} aria-hidden className="absolute -top-11 left-1/2 -ml-6 pointer-events-none z-20" initial={{ opacity: 0, y: 22, scale: 0.5 }} animate={{ opacity: [0, 1, 1, 0], y: -10, scale: 1 }} transition={{ duration: 1.7 }}><Art kind="items" name="gift-box" size={48} /></motion.span>}</span>
<span data-coach="controls" className="flex items-center gap-2">
          <button className="btn btn-ghost" aria-pressed={focus} title="Mode fokus (F)" onClick={() => setFocus((v) => !v)}>Fokus</button>
          <button className="btn btn-ghost" onClick={() => act({ type: 'pause' })}>Jeda</button>
          <button className="btn btn-ghost" onClick={() => setConfirmEnd(true)}>Akhiri</button></span></div>
      </header>
      <main className="space-y-4">
        {!(focus && view.active) && <div data-coach="board" className="card p-3"><Board tiles={view.tiles} players={view.players} activeIndex={turn.pos} skip={skip} /><div className="mt-2 flex items-center justify-between gap-3 flex-wrap"><Legend />{rich && <button type="button" className="btn btn-ghost text-xs" onClick={() => setSkip((n) => n + 1)}>Lewati animasi</button>}</div></div>}
        {focus && view.active && (
          <div className="card p-4 flex items-center justify-center gap-5" aria-label="Pemain">
            {view.players.map((p) => <div key={p.id} className="flex flex-col items-center gap-1"><Avatar id={p.avatar} size={56} /><span className="text-sm">{p.name}</span></div>)}
          </div>
        )}
        <div data-coach="dice" className={`card p-6 flex justify-center items-center gap-6 flex-wrap ${focus && view.active ? 'hidden' : ''}`}>
          <DeckFan shuffleKey={`${view.dice ?? 0}-${turn.pos}`} />
          <Dice value={view.dice} rollKey={`${turn.id}:${turn.pos}`} skip={skip} canRoll={canRoll} onRoll={() => act({ type: 'roll' })} label={canRoll ? 'Lempar dadu' : view.active ? 'Kartu sedang dimainkan' : `Menunggu ${turn.name}…`} />
        </div>
      </main>
      <aside className="space-y-4">
        {focus && view.active && (
          <div className="card p-4 text-sm" role="note"><p className="font-semibold text-[var(--color-lav-soft)]">Mode fokus · panduan mendengarkan</p>
            <p className="text-[var(--color-muted)] mt-1">Dengarkan sampai selesai tanpa menyela. Tanyakan, jangan menilai. Jeda, lewati, dan akhiri tetap tersedia. Tekan F atau tombol Fokus untuk keluar.</p></div>
        )}
        {view.active && <CardPanel view={view} act={act} voice={voice} />}
        {!focus && <GameLog view={view} />}
        {luna && send && <LunaPanel luna={luna} view={view} send={send} />}
        {side}
      </aside>
      {paused && (
        <div role="dialog" aria-modal="true" aria-label="Permainan dijeda" className="fixed inset-0 z-50 bg-black/70 grid place-items-center p-4">
          <div className="card glass p-8 text-center max-w-sm"><h2 className="font-display text-2xl mb-2">Permainan dijeda</h2><p className="text-[var(--color-muted)] mb-5">Ambil waktu yang kamu butuhkan. Lanjutkan ketika kalian siap.</p>
            <button className="btn btn-primary" onClick={() => act({ type: 'resume' })}>Lanjutkan</button></div>
        </div>
      )}
      <Coach steps={COACH} open={showCoach} onClose={() => setCoachOn(false)} />
      {confirmEnd && (
        <div role="alertdialog" aria-modal="true" aria-label="Akhiri sesi" className="fixed inset-0 z-50 bg-black/70 flex items-end md:items-center justify-center p-0 md:p-4" onClick={(e) => { if (e.target === e.currentTarget) setConfirmEnd(false) }}>
          <motion.div className="card glass p-8 text-center w-full md:max-w-sm rounded-b-none md:rounded-b-[20px]" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }} initial={rich ? { y: 80, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}><h2 className="font-display text-2xl mb-2">Akhiri sesi?</h2><p className="text-[var(--color-muted)] mb-5">Kamu boleh mengakhiri kapan saja, tanpa alasan. Sesi akan berpindah ke ringkasan.</p>
            <div className="flex gap-3 justify-center"><button className="btn btn-ghost" onClick={() => setConfirmEnd(false)}>Batal</button><button className="btn btn-primary" onClick={() => { setConfirmEnd(false); act({ type: 'finish' }) }}>Akhiri</button></div></motion.div>
        </div>
      )}
    </div>
  )
}
