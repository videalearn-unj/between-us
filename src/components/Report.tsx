import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useFx } from '../lib/fx'
import { AnimatedNumber } from './AnimatedNumber'
import { HeartBurst } from './HeartBurst'
import { CATALOG } from '../../shared/cards'
import type { PlayerView } from '../../shared/engine'
import { buildReport } from '../../shared/report'
import type { Action, Domain } from '../../shared/types'
import { DOMAIN_LABEL } from '../lib/meta'
import { Avatar } from './Avatar'
import type { ClientMsg, LunaView } from '../../shared/protocol'
import { addMission, addNote } from '../lib/journal'
import { countSession } from '../lib/cosmetics'
import { recordSession } from '../lib/album'
import { LunaCard } from './LunaCard'

const CHECKINS = ['Aku merasa didengarkan', 'Aku nyaman menyampaikan perasaanku', 'Aku memahami hal baru tentang pasangan', 'Aku butuh waktu untuk memikirkan percakapan ini']
const MISSIONS = [
  { t: 'The 10-Minute Listening Ritual', d: 'Luangkan 10 menit untuk mendengarkan pasanganmu tanpa menyela atau memberi solusi yang tidak diminta.' },
  { t: 'Appreciation Day', d: 'Sampaikan tiga hal yang kamu apresiasi dari pasanganmu hari ini.' },
  { t: 'Memory Night', d: 'Mengenang satu pengalaman berkesan bersama, tanpa gawai.' },
]

export function Report({ view, act, onExit, luna, send }: { view: PlayerView; act: (a: Action) => void; onExit: () => void; luna?: LunaView; send?: (m: ClientMsg) => void }) {
  const r = useMemo(() => buildReport(view), [view])
  const { rich } = useFx()
  useEffect(() => countSession(view.startedAt, view.points), [view.startedAt, view.points])
  useEffect(() => recordSession(view.startedAt, [...new Set(view.log.filter((l) => l.status === 'completed').map((l) => l.cardId))]), [view.startedAt, view.log])
  const max = Math.max(1, ...Object.values(r.byDomain))
  const explored = (Object.entries(r.byDomain) as [Domain, number][]).filter(([, n]) => n > 0)
  const insights = useMemo(() => {
    const ids = new Set(view.log.filter((l) => l.status === 'completed').map((l) => l.domain))
    return [...ids].map((d) => CATALOG.find((c) => c.psychologicalDomain === d)!).filter(Boolean)
  }, [view.log])
  const [saved, setSaved] = useState<string[]>([])
  const names = [view.players[0].name, view.players[1].name] as [string, string]
  const mine = luna?.consent.includes(view.me), approved = luna?.reportApprovals.includes(view.me)
  const both = luna && view.players.every((p) => luna.consent.includes(p.id) && luna.reportApprovals.includes(p.id))
  const mission = MISSIONS[view.log.length % MISSIONS.length]
  return (
    <article className="max-w-2xl mx-auto space-y-6 pop">
      <header className="card p-8 text-center relative">
        <HeartBurst />
        <p className="text-sm tracking-[.3em] text-[var(--color-lav-soft)]">OUR CONNECTION REPORT</p>
        <div className="my-3 flex items-center justify-center gap-3 text-3xl">{view.players.map((p, i) => <span key={p.id} className="flex items-center gap-3">{i > 0 && <span aria-hidden>♡</span>}<Avatar id={p.avatar} size={56} /></span>)}</div>
        <h1 className="font-display text-3xl">{view.players.map((p) => p.name).join(' & ')}</h1>
        <p className="text-[var(--color-muted)] text-sm mt-1">{new Date(view.startedAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
      </header>
      <section className="card p-6" aria-label="Ringkasan sesi">
        <h2 className="font-display text-xl mb-4">Ringkasan sesi</h2>
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
          {[['Menit', r.minutes], ['Kartu selesai', r.completed], ['Dilewati', r.skipped], ['Connection Points', r.points], ['Mini game', r.miniGames]].map(([k, v]) => (
            <div key={k}><dd className="text-3xl font-display text-[var(--color-gold)]"><AnimatedNumber value={Number(v)} /></dd><dt className="text-xs text-[var(--color-muted)]">{k}</dt></div>
          ))}
        </dl>
      </section>
      <section className="card p-6">
        <h2 className="font-display text-xl">Area yang dieksplorasi</h2>
        <p className="text-xs text-[var(--color-muted)] mb-4">Menunjukkan seberapa sering topik dibahas, bukan skor kemampuan atau kualitas hubungan.</p>
        <ul className="space-y-2">
          {Object.entries(r.byDomain).map(([d, n], idx) => (
            <li key={d} className="grid grid-cols-[140px_1fr_24px] gap-2 items-center text-sm">
              <span>{DOMAIN_LABEL[d as Domain]}</span>
              <span className="h-2 rounded bg-white/10"><motion.span className="block h-2 rounded bg-[var(--color-rose-soft)] origin-left" style={{ width: `${(n / max) * 100}%` }} initial={rich ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.2 + idx * 0.07, ease: [0.22, 1, 0.36, 1] }} /></span>
              <span className="text-right">{n}</span>
            </li>
          ))}
        </ul>
      </section>
      {insights.length > 0 && (
        <section className="card p-6">
          <h2 className="font-display text-xl mb-3">Wawasan edukatif</h2>
          <ul className="space-y-3 text-sm">{insights.map((c) => <li key={c.id}><strong>{DOMAIN_LABEL[c.psychologicalDomain]}:</strong> {c.staticInsight}</li>)}</ul>
          <p className="text-xs text-[var(--color-muted)] mt-3">Ringkasan edukatif ini ditulis ulang dari teori kedekatan hubungan dan belum divalidasi secara empiris untuk BETWEEN US.</p>
        </section>
      )}
      <section className="card p-6">
        <h2 className="font-display text-xl mb-2">Misi berikutnya (opsional)</h2>
        <p className="font-semibold text-[var(--color-gold)]">{mission.t}</p><p className="text-sm">{mission.d}</p>
      </section>
      {luna?.mode === 'companion' && send && (
        <section className="card p-6 space-y-3 no-print" aria-label="Ringkasan LUNA">
          <h2 className="font-display text-xl">Ringkasan LUNA</h2>
          <p className="text-xs text-[var(--color-muted)]">Dibuat hanya dari jawaban yang sudah dibuka, dan hanya jika kalian berdua setuju.</p>
          {!mine ? <button className="btn btn-ghost" onClick={() => send({ t: 'ai-consent', consent: true })}>Izinkan LUNA memakai jawaban terbuka</button>
            : !approved ? <button className="btn btn-ghost" onClick={() => send({ t: 'luna-approve' })}>Aku setuju ringkasan ini dibuat</button>
            : !both ? <p role="status" className="text-sm text-[var(--color-ok)]">Menunggu persetujuan pasangan…</p>
            : !luna.report ? <button className="btn btn-primary" disabled={luna.status === 'processing' || luna.used >= luna.max} onClick={() => send({ t: 'luna', kind: 'report' })}>{luna.status === 'processing' ? 'LUNA sedang menulis…' : 'Buat ringkasan LUNA'}</button> : null}
          {luna.report && <LunaCard r={luna.report} names={names} />}
        </section>
      )}
      <section className="card p-6 no-print">
        <h2 className="font-display text-xl mb-3">Check-in pribadi</h2>
        <p className="text-xs text-[var(--color-muted)] mb-3">Pilihanmu hanya terlihat olehmu.</p>
        <div className="grid gap-2">{CHECKINS.map((c) => <button key={c} className="chip" aria-pressed={view.myCheckIn === c} onClick={() => act({ type: 'checkin', value: c })}>{c}</button>)}</div>
      </section>
      <section className="card p-6 text-sm text-[var(--color-muted)]">
        <h2 className="font-display text-xl text-[var(--color-cream)] mb-2">Batasan</h2>
        Laporan ini hanyalah ringkasan permainan dan percakapan, bukan diagnosis, asesmen klinis, atau ukuran kualitas hubungan. Jawaban pribadi tidak disimpan di laporan ini.
      </section>
      <div className="flex gap-3 justify-center no-print">
        <button className="btn btn-primary" onClick={() => window.print()}>Ekspor PDF / Cetak</button>
        <button className="btn btn-ghost" disabled={saved.includes('n')} onClick={() => { addNote('Sesi BETWEEN US: ' + r.completed + ' kartu selesai, ' + r.minutes + ' menit, ' + r.points + ' Connection Points.'); setSaved([...saved, 'n']) }}>{saved.includes('n') ? 'Tersimpan di jurnal ✓' : 'Simpan ke jurnal'}</button>
        <button className="btn btn-ghost" disabled={saved.includes('m')} onClick={() => { addMission({ title: mission.t, instruction: mission.d, minutes: 10 }); setSaved([...saved, 'm']) }}>{saved.includes('m') ? 'Misi tersimpan ✓' : 'Simpan misi'}</button>
        <button className="btn btn-ghost" onClick={onExit}>Selesai</button>
      </div>
    </article>
  )
}
