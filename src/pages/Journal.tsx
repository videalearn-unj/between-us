import { useState } from 'react'
import { Shell } from '../components/Shell'
import { addNote, deleteMission, deleteNote, loadJournal, toggleMission, updateNote } from '../lib/journal'
import { Art } from '../components/Art'

export default function Journal() {
  const [d, setD] = useState(loadJournal())
  const [text, setText] = useState('')
  const [edit, setEdit] = useState<{ id: string; text: string }>()
  const refresh = () => setD(loadJournal())
  const fmt = (t: number) => new Date(t).toLocaleDateString('id-ID', { dateStyle: 'medium' })
  return (
    <Shell title="Jurnal & misi" back="/space">
      <p className="text-xs text-[var(--color-muted)] mb-4">Jurnal dan misi ini pribadi dan hanya tersimpan di perangkat ini. Tidak dikirim ke server atau pasanganmu.</p>
      <div aria-hidden className="flex justify-center items-end gap-6 mb-4 h-20">
        <Art kind="items" name="quill-and-inkpot" size={76} float={4} />
        {d.notes.length > 0 && <Art kind="items" name="book" size={76} float={4} delay={0.6} />}
        {d.missions.some((m) => m.done) && <Art kind="items" name="trophy" size={76} float={5} delay={1.1} />}
      </div>
      <section className="card p-5 mb-4" aria-label="Misi">
        <h2 className="font-display text-xl mb-3">Misi aktif</h2>
        {d.missions.length === 0 && <p className="text-sm text-[var(--color-muted)]">Belum ada misi. Simpan misi dari ringkasan sesi.</p>}
        <ul className="space-y-3">{d.missions.map((m) => (
          <li key={m.id} className="rounded-xl bg-[var(--color-bg)] p-3">
            <label className="flex gap-3 items-start min-h-11"><input type="checkbox" className="w-6 h-6 mt-0.5" checked={m.done} onChange={() => { toggleMission(m.id); refresh() }} />
              <span><span className={`font-semibold ${m.done ? 'line-through opacity-60' : ''}`}>{m.title} · {m.minutes} menit</span><br /><span className="text-sm text-[var(--color-muted)]">{m.instruction}</span></span></label>
            <button className="text-xs underline text-[var(--color-muted)] min-h-11" onClick={() => { deleteMission(m.id); refresh() }}>Hapus</button>
          </li>))}</ul>
        <p className="text-xs text-[var(--color-muted)] mt-2">Misi bersifat opsional, tanpa penalti jika dilewatkan.</p>
      </section>
      <section className="card p-5" aria-label="Jurnal">
        <h2 className="font-display text-xl mb-3">Jurnal pribadi</h2>
        <form className="space-y-2 mb-4" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addNote(text.trim()); setText(''); refresh() } }}>
          <label htmlFor="note" className="sr-only">Catatan baru</label>
          <textarea id="note" rows={3} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder="Tulis refleksimu…" className="w-full rounded-2xl bg-[var(--color-bg)] border border-white/15 p-3" />
          <button className="btn btn-primary" disabled={!text.trim()}>Simpan catatan</button>
        </form>
        <ul className="space-y-3">{d.notes.map((n) => (
          <li key={n.id} className="rounded-xl bg-[var(--color-bg)] p-3">
            <p className="text-xs text-[var(--color-muted)]">{fmt(n.at)}</p>
            {edit?.id === n.id ? (
              <div className="space-y-2"><textarea rows={3} value={edit.text} onChange={(e) => setEdit({ id: n.id, text: e.target.value })} className="w-full rounded-xl bg-[var(--color-surface)] border border-white/15 p-2" aria-label="Edit catatan" />
                <button className="btn btn-primary" onClick={() => { updateNote(n.id, edit.text.trim() || n.text); setEdit(undefined); refresh() }}>Simpan</button></div>
            ) : <p className="whitespace-pre-wrap break-words">{n.text}</p>}
            <div className="flex gap-4"><button className="text-xs underline min-h-11" onClick={() => setEdit({ id: n.id, text: n.text })}>Edit</button><button className="text-xs underline min-h-11" onClick={() => { deleteNote(n.id); refresh() }}>Hapus</button></div>
          </li>))}</ul>
      </section>
    </Shell>
  )
}
