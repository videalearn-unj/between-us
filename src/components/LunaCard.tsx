import { useState } from 'react'
import type { LunaResponse } from '../../shared/ai'
import { REFERENCES } from '../../shared/psychology'
import { addMission } from '../lib/journal'
import { Art } from './Art'

/** Bola kristal LUNA (3D) berdasarkan kondisi nyata: idle bernapas, processing cincin berputar, responding berdenyut, unavailable redup. */
export function Orb({ state }: { state: 'idle' | 'processing' | 'responding' | 'unavailable' }) {
  return (
    <div aria-hidden className="relative w-12 h-12 shrink-0">
      {state === 'processing' && <><span className="orb-ring" /><span className="orb-ring orb-ring-2" /></>}
      <div className={state === 'responding' ? 'orb-pulse' : undefined} style={state === 'unavailable' ? { filter: 'grayscale(1) opacity(.5)' } : state === 'responding' ? undefined : { animation: 'breathe 3.5s ease-in-out infinite' }}>
        <Art kind="items" name="crystal-ball" size={48} />
      </div>
    </div>
  )
}

export function LunaCard({ r, names }: { r: LunaResponse; names: [string, string] }) {
  const [saved, setSaved] = useState(false)
  const canSpeak = typeof speechSynthesis !== 'undefined'
  const speak = () => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance([r.summary, r.educationalInsight, ...r.discussionPrompts].join(' ')); u.lang = 'id-ID'; speechSynthesis.speak(u) }
  const safety = r.safetyStatus === 'safety_concern'
  const list = (title: string, xs: string[]) => xs.length > 0 && <div><p className="text-xs text-[var(--color-lav-soft)]">{title}</p><ul className="list-disc pl-5">{xs.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  return (
    <div className={`rounded-2xl p-4 text-sm space-y-3 pop ${safety ? 'bg-[#3b2230] border border-[var(--color-err)]' : 'bg-[var(--color-elev)]'}`} role={safety ? 'alert' : 'region'} aria-label="Respons LUNA">
      <div className="flex gap-2 flex-wrap text-xs">
        {r.demo && <span className="px-2 py-0.5 rounded-full bg-[var(--color-gold)] text-[var(--color-bg)] font-bold">Demo Mode</span>}
        {r.fallback && <span className="px-2 py-0.5 rounded-full bg-white/15">Insight bawaan (LUNA tidak tersedia)</span>}
      </div>
      <p>{r.summary}</p>
      {canSpeak && <button className="btn btn-ghost text-sm" onClick={speak} aria-label="Bacakan respons LUNA dengan suara">🔊 Bacakan</button>}
      {list(`Kebutuhan yang disampaikan ${names[0]}`, r.player1ExpressedNeeds)}
      {list(`Kebutuhan yang disampaikan ${names[1]}`, r.player2ExpressedNeeds)}
      {list('Kesamaan', r.sharedThemes)}
      {list('Perbedaan yang indah', r.differentPreferences)}
      <p>{r.educationalInsight}</p>
      {list('Untuk didiskusikan', r.discussionPrompts)}
      {r.suggestedMission && (
        <div className="rounded-xl bg-[var(--color-bg)] p-3">
          <p className="font-semibold text-[var(--color-gold)]">{r.suggestedMission.title} · {r.suggestedMission.minutes} menit (opsional)</p>
          <p>{r.suggestedMission.instruction}</p>
          <button className="btn btn-ghost mt-2 text-sm" disabled={saved} onClick={() => { addMission(r.suggestedMission!); setSaved(true) }}>{saved ? 'Tersimpan di Our Space ✓' : 'Simpan misi'}</button>
        </div>
      )}
      {r.referenceIds.length > 0 && <p className="text-xs text-[var(--color-muted)]">Rujukan: {r.referenceIds.map((id) => REFERENCES.find((x) => x.id === id)?.cite).filter(Boolean).join('; ')}</p>}
      <p className="text-xs text-[var(--color-muted)]">{r.limitations} LUNA bukan psikolog dan tidak menilai hubungan kalian.</p>
    </div>
  )
}
