import { Reorder, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useFx } from '../lib/fx'
import { CATALOG } from '../../shared/cards'
import type { PlayerView } from '../../shared/engine'
import type { Action, Answer, Card } from '../../shared/types'
import { CAT, DOMAIN_LABEL } from '../lib/meta'
import { Avatar } from './Avatar'
import { Scratch } from './Scratch'
import { VoiceAnswer } from './VoiceAnswer'

export interface VoiceProps { demo: boolean; transcribe: (b: Blob, mime: string) => Promise<string> }
export function CardPanel({ view, act, voice }: { view: PlayerView; act: (a: Action) => void; voice?: VoiceProps }) {
  const active = view.active!
  const { rich } = useFx()
  const card = CATALOG.find((c) => c.id === active.cardId)!
  const me = view.me
  const turnPlayer = view.players[active.turnPlayer]
  const partner = view.players.find((p) => p.id !== me)!
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? ''
  const prompt = card.prompt.replaceAll('{name}', turnPlayer.name)
  const meta = CAT[card.category]
  const iAmGuesser = card.playerRoles === 'self_and_guess' && turnPlayer.id !== me
  const locked = active.locked.includes(me)
  const [text, setText] = useState('')
  const [pick, setPick] = useState<string[]>([])
  const [scratched, setScratched] = useState(false)
  useEffect(() => setScratched(false), [active.instanceId])
  const isPriority = card.interactionType === 'priority'
  useEffect(() => { setText(''); setPick(isPriority ? [...(card.answerOptions ?? [])] : []) }, [active.instanceId])
  const move = (i: number, d: -1 | 1) => setPick((p) => { const j = i + d; if (j < 0 || j >= p.length) return p; const n = [...p]; [n[i], n[j]] = [n[j], n[i]]; return n })

  const answer: Answer = card.interactionType === 'text' ? { text } : { choice: pick }
  const groups = card.answerGroups ?? []
  const isDream = card.interactionType === 'dream_date'
  const ready = card.interactionType === 'text' ? text.trim().length > 0 : isPriority ? pick.length === (card.answerOptions?.length ?? -1) : isDream ? groups.every((_, i) => !!pick[i]) : pick.length > 0
  const setGroup = (i: number, o: string) => setPick((p) => { const n = groups.map((_, k) => p[k] ?? ''); n[i] = o; return n })
  const toggle = (o: string) => setPick((p) => (card.interactionType === 'multi' ? (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]) : [o]))
  const reveal = active.revealed
  const confirmed = active.confirms.includes(me)

  return (
    <motion.section className="card p-5 md:p-6" aria-labelledby="card-title" style={{ transformPerspective: 900 }}
      initial={rich ? { opacity: 0, y: -48, rotate: -5, scale: 0.9 } : false} animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 16 }}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: meta.color, color: meta.text }}>{meta.name}</span>
        <span className="text-xs text-[var(--color-muted)]">≈ {card.estimatedDuration} menit · {DOMAIN_LABEL[card.psychologicalDomain]}</span>
      </div>
      <h2 id="card-title" className="font-display text-2xl mb-2">{card.title}</h2>
      {card.mystery && !scratched
        ? <div className="mb-2"><Scratch onReveal={() => setScratched(true)}><p className="text-lg leading-relaxed mb-2">{prompt}</p></Scratch></div>
        : <p className="text-lg leading-relaxed mb-2">{prompt}</p>}
      <p className="text-sm text-[var(--color-muted)] mb-4">
        {iAmGuesser ? `Tebak jawaban ${turnPlayer.name}. ` : card.playerRoles === 'self_and_guess' ? 'Jawab tentang dirimu sendiri. ' : ''}{card.instruction}
      </p>

      {!reveal && card.interactionType !== 'conversation' && (
        locked ? (
          <div className="space-y-3">
            <p className="text-[var(--color-ok)]" role="status">Jawabanmu terkunci. Menunggu {partner.name}…</p>
            <button className="btn btn-ghost" onClick={() => act({ type: 'unlock' })}>Ubah jawaban</button>
          </div>
        ) : (
          <div className="space-y-3">
            {card.interactionType === 'text' ? (
              <div>
                <label htmlFor="ans" className="sr-only">Jawabanmu</label>
                <textarea id="ans" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={5} placeholder="Tulis dengan jujur dan nyaman…"
                  className="w-full rounded-2xl bg-[var(--color-bg)] border border-white/15 p-4 text-base" />
                <div className="text-xs text-right text-[var(--color-muted)]">{text.length}/1000</div>
                {voice && <div className="mt-2"><VoiceAnswer demo={voice.demo} transcribe={voice.transcribe} onText={(t) => setText(t.slice(0, 1000))} /></div>}
              </div>
            ) : isPriority ? (
              <div>
                <p className="text-xs text-[var(--color-muted)] mb-2" id="prio-help">Seret untuk mengurutkan, atau pakai tombol naik dan turun. Paling atas = paling penting bagimu.</p>
                <Reorder.Group axis="y" values={pick} onReorder={setPick} className="space-y-2" aria-describedby="prio-help">
                  {pick.map((o, i) => (
                    <Reorder.Item key={o} value={o} whileDrag={{ scale: 1.03, boxShadow: '0 10px 24px rgba(0,0,0,.45)' }} className="chip flex items-center gap-3 cursor-grab active:cursor-grabbing touch-none select-none">
                      <span aria-hidden className="text-[var(--color-gold)] font-bold w-5">{i + 1}</span>
                      <span aria-hidden className="text-[var(--color-muted)]">⋮⋮</span>
                      <span className="flex-1">{o}</span>
                      <button type="button" className="btn btn-ghost px-2" aria-label={`Naikkan ${o}`} disabled={i === 0} onPointerDownCapture={(e) => e.stopPropagation()} onClick={() => move(i, -1)}>↑</button>
                      <button type="button" className="btn btn-ghost px-2" aria-label={`Turunkan ${o}`} disabled={i === pick.length - 1} onPointerDownCapture={(e) => e.stopPropagation()} onClick={() => move(i, 1)}>↓</button>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </div>
            ) : isDream ? (
              <div className="space-y-4">
                {groups.map((g, i) => (
                  <fieldset key={g.label}>
                    <legend className="text-sm font-semibold mb-2">{g.label}</legend>
                    <div className="flex flex-wrap gap-2" role="radiogroup">
                      {g.options.map((o) => <button key={o} type="button" className="chip" aria-pressed={pick[i] === o} onClick={() => setGroup(i, o)}>{o}</button>)}
                    </div>
                  </fieldset>
                ))}
              </div>
            ) : (
              <div className={card.interactionType === 'emotion' ? 'grid grid-cols-2 gap-2' : 'grid gap-2'} role={card.interactionType === 'multi' ? 'group' : 'radiogroup'}>
                {card.answerOptions!.map((o) => (
                  <button key={o} type="button" className="chip" aria-pressed={pick.includes(o)} onClick={() => toggle(o)}>{o}</button>
                ))}
              </div>
            )}
            <button className="btn btn-primary w-full" disabled={!ready} onClick={() => act({ type: 'submit', answer })}>Kunci jawaban</button>
            <p className="text-xs text-[var(--color-muted)]">{active.locked.length ? `${partner.name} sudah mengunci jawaban.` : 'Jawabanmu tidak terlihat pasangan sampai kalian berdua mengunci.'}</p>
          </div>
        )
      )}

      {reveal && <Reveal card={card} view={view} name={name} />}

      {(reveal || card.interactionType === 'conversation') && (
        <div className="mt-5 space-y-3">
          <div className="rounded-2xl bg-[var(--color-elev)] p-4 text-sm">
            <p className="text-[var(--color-lav-soft)] font-semibold mb-1">Insight LUNA (klasik)</p>
            <p>{card.staticInsight}</p>
            <p className="mt-2 text-[var(--color-gold)]">Diskusikan: {card.discussionPrompt}</p>
          </div>
          {confirmed
            ? <p role="status" className="text-[var(--color-ok)]">Menunggu {partner.name} mengonfirmasi…</p>
            : <button className="btn btn-primary w-full" onClick={() => act({ type: 'confirm' })}>{card.interactionType === 'conversation' ? 'Kami sudah selesai' : 'Kami sudah selesai berdiskusi'}</button>}
        </div>
      )}

      <div className="mt-4 flex justify-between items-center">
        <button className="btn btn-ghost text-sm" onClick={() => act({ type: 'skip' })}>Lewati kartu (tanpa penalti)</button>
      </div>
    </motion.section>
  )
}

function Reveal({ card, view, name }: { card: Card; view: PlayerView; name: (id: string) => string }) {
  const a = view.active!
  const { rich } = useFx()
  const ids = view.players.map((p) => p.id)
  const show = (id: string) => a.answers[id]?.text ?? (card.interactionType === 'priority' ? a.answers[id]?.choice?.map((c, i) => `${i + 1}. ${c}`).join(String.fromCharCode(10)) : undefined) ?? (card.answerGroups ? a.answers[id]?.choice?.map((c, i) => card.answerGroups![i].label + ': ' + c).join(String.fromCharCode(10)) : a.answers[id]?.choice?.join(', ')) ?? '—'
  let verdict: string | undefined
  if (card.playerRoles === 'self_and_guess') {
    const self = a.answers[view.players[a.turnPlayer].id]?.choice?.[0], guess = a.answers[ids.find((i) => i !== view.players[a.turnPlayer].id)!]?.choice?.[0]
    verdict = self && self === guess ? 'Tebakan sama ✨' : 'Penemuan baru 🌱 (tebakan berbeda bukan kegagalan)'
  } else if (card.interactionType === 'this_or_that') {
    const [x, y] = ids.map((i) => a.answers[i]?.choice?.[0])
    verdict = x === y ? 'Pilihan kalian sama' : 'Pilihan kalian berbeda, dan itu menarik untuk dibahas'
  }
  else if (card.interactionType === 'priority') {
    const [x, y] = ids.map((i) => a.answers[i]?.choice ?? [])
    const same = x.filter((v, k) => v === y[k]).length
    verdict = x[0] && x[0] === y[0] ? 'Prioritas teratas kalian sama ✨' : 'Prioritas teratas kalian berbeda. Ceritakan alasan masing-masing, tanpa menilai.'
    if (same > 0 && x[0] !== y[0]) verdict += ' ' + same + ' posisi urutan kalian sama.'
  } else if (card.answerGroups) {
    const [x, y] = ids.map((i) => a.answers[i]?.choice ?? [])
    const same = card.answerGroups.filter((_, k) => x[k] && x[k] === y[k]).length
    verdict = same === card.answerGroups.length ? 'Kencan impian kalian persis sama ✨' : same > 0 ? same + ' dari ' + card.answerGroups.length + ' pilihan sama. Gabungkan sisanya jadi satu rencana.' : 'Pilihan kalian berbeda semua. Ambil satu dari masing-masing kelompok untuk rencana bersama.'
  }
  return (
    <div className="space-y-3" aria-live="polite">
      {ids.map((id, i) => (
        <motion.div key={id} className="rounded-2xl bg-[var(--color-bg)] border border-white/10 p-4" style={{ transformPerspective: 800 }}
          initial={rich ? { rotateY: -90, opacity: 0 } : false} animate={{ rotateY: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 110, damping: 15, delay: i * 0.12 }}>
          <p className="text-xs text-[var(--color-muted)] mb-1 flex items-center gap-1.5"><Avatar id={view.players.find((p) => p.id === id)!.avatar} size={18} /> {name(id)}</p>
          <p className="whitespace-pre-wrap break-words">{show(id)}</p>
        </motion.div>
      ))}
      {verdict && <p className="text-[var(--color-gold)] font-semibold">{verdict}</p>}
    </div>
  )
}
