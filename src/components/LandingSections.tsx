import { motion } from 'motion/react'
import { Heart, Lock, Mic, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Category } from '../../shared/types'
import { useFx } from '../lib/fx'
import { CAT } from '../lib/meta'
import { Art, type ArtKind } from './Art'

const TRUST = [
  { icon: Lock, t: 'Jawaban dikunci dulu' },
  { icon: ShieldCheck, t: 'Tanpa iklan' },
  { icon: Heart, t: 'Privat berdua' },
  { icon: Mic, t: 'Bisa jawab dengan suara' },
]

/** Bilah kepercayaan di bawah hero. Hanya berisi hal yang memang berlaku di permainan ini. */
export function TrustBar() {
  return (
    <ul aria-label="Yang kamu dapatkan" className="mx-auto max-w-3xl grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-0 card p-3 md:rounded-full">
      {TRUST.map(({ icon: I, t }) => (
        <li key={t} className="flex items-center justify-center gap-2 text-xs md:text-sm min-h-11 text-[var(--color-lav-soft)]"><I aria-hidden size={16} />{t}</li>
      ))}
    </ul>
  )
}

const TOPIC_ART: Record<Category, [ArtKind, string]> = {
  deep_talk: ['icons', 'chat-heart'], mind_reader: ['items', 'crystal-ball'], perspective: ['items', 'compass'],
  emotional_check: ['items', 'heart-pickup'], love_challenge: ['items', 'ring'], wild_card: ['items', 'power-up-orb'],
}
const TOPIC_DESC: Record<Category, string> = {
  deep_talk: 'Obrolan yang pelan dan jujur.', mind_reader: 'Tebak isi kepala pasangan.', perspective: 'Lihat dari sudut pandangnya.',
  emotional_check: 'Tanya kabar hati.', love_challenge: 'Tantangan kecil yang manis.', wild_card: 'Kejutan acak.',
}

/** Kartu per kategori kartu, berwarna sesuai kategori yang sama dengan petak papan. */
export function TopicCards() {
  const { rich } = useFx()
  const keys = Object.keys(CAT) as Category[]
  return (
    <div className="mx-auto max-w-3xl grid grid-cols-2 md:grid-cols-3 gap-3">
      {keys.map((k, i) => (
        <motion.div key={k} initial={rich ? { opacity: 0, y: 16 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
          className="card p-4 flex flex-col items-center text-center gap-1" style={{ background: `linear-gradient(160deg, ${CAT[k].color}55, var(--color-surface) 70%)` }}>
          <Art kind={TOPIC_ART[k][0]} name={TOPIC_ART[k][1]} size={64} float={4} delay={0.3 * i} tilt={3} />
          <h3 className="font-semibold">{CAT[k].name}</h3>
          <p className="text-xs text-[var(--color-muted)]">{TOPIC_DESC[k]}</p>
        </motion.div>
      ))}
    </div>
  )
}

const STEPS: { art: [ArtKind, string]; t: string; d: string }[] = [
  { art: ['items', 'dice'], t: 'Lempar dadu', d: 'Pion melangkah, petaknya menentukan jenis kartu.' },
  { art: ['icons', 'padlock'], t: 'Jawab diam-diam', d: 'Jawaban dikunci dulu, dibuka bersamaan.' },
  { art: ['items', 'gift-box'], t: 'Bicarakan', d: 'Tidak ada menang atau kalah, hanya saling mengenal.' },
]

/** Langkah bermain, bisa digeser di layar sempit. */
export function Steps() {
  return (
    <ol aria-label="Cara bermain" className="mx-auto max-w-3xl flex md:grid md:grid-cols-3 gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-2 px-2">
      {STEPS.map((s, i) => (
        <li key={s.t} className="card snap-center shrink-0 w-64 md:w-auto p-4 flex flex-col items-center text-center gap-1">
          <Art kind={s.art[0]} name={s.art[1]} size={68} float={4} delay={0.4 * i} />
          <span className="text-xs tracking-widest text-[var(--color-rose-soft)]">LANGKAH {i + 1}</span>
          <h3 className="font-semibold">{s.t}</h3>
          <p className="text-xs text-[var(--color-muted)]">{s.d}</p>
        </li>
      ))}
    </ol>
  )
}

/** Banner lebar untuk mode utama. */
export function FeatureBanner() {
  return (
    <Link to="/online" className="mx-auto max-w-3xl card foil flex items-center gap-4 p-5 text-left bg-gradient-to-r from-[#A55278]/35 to-[var(--color-surface)] active:scale-[.99] transition">
      <Art kind="items" name="treasure-map" size={84} float={5} />
      <span className="min-w-0">
        <span className="block font-display text-xl">Main dari dua tempat berbeda</span>
        <span className="block text-sm text-[var(--color-muted)] mt-1">Buat ruangan pribadi, kirim tautan, dan mulai perjalanan kalian.</span>
        <span className="btn btn-primary mt-3">Buat ruangan</span>
      </span>
    </Link>
  )
}
