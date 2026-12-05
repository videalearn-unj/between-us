import { AVATARS, COLORS, type Profile } from '../lib/session'
import { Avatar } from './Avatar'

const COLOR_NAMES: Record<string, string> = { '#EAB4CF': 'merah muda', '#C3ADE6': 'ungu muda', '#D7B77B': 'emas', '#94D3A7': 'hijau', '#7FB3D5': 'biru', '#F0A58C': 'jingga' }

export function ProfileForm({ value, onChange, label = 'Nama panggilan' }: { value: Profile; onChange: (p: Profile) => void; label?: string }) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={`n-${label}`} className="block text-sm mb-1">{label}</label>
        <input id={`n-${label}`} value={value.name} maxLength={24} onChange={(e) => onChange({ ...value, name: e.target.value })} placeholder="Cukup nama panggilan"
          className="w-full min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-4" />
      </div>
      <fieldset><legend className="text-sm mb-2">Avatar</legend>
        <div className="grid grid-cols-6 gap-2">{AVATARS.map(([id, e, n]) => (
          <button key={id} type="button" className="chip text-center !px-0 grid place-items-center" aria-pressed={value.avatar === id} aria-label={n} title={e} onClick={() => onChange({ ...value, avatar: id })}><Avatar id={id} size={32} /></button>
        ))}</div></fieldset>
      <fieldset><legend className="text-sm mb-2">Warna pion</legend>
        <div className="flex gap-2">{COLORS.map((c) => (
          <button key={c} type="button" aria-label={`Warna ${COLOR_NAMES[c] ?? c}`} aria-pressed={value.color === c} onClick={() => onChange({ ...value, color: c })}
            className="w-11 h-11 rounded-full border-4" style={{ background: c, borderColor: value.color === c ? '#fff' : 'transparent' }} />
        ))}</div></fieldset>
    </div>
  )
}
