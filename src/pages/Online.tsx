import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ONLINE_AVAILABLE } from '../lib/base'
import { ProfileForm } from '../components/ProfileForm'
import { Shell } from '../components/Shell'
import { createRoom, joinRoom } from '../lib/useRoom'
import { loadProfile, saveProfile, saveSeat } from '../lib/session'

export default function Online() {
  const { roomId: invited } = useParams()
  const nav = useNavigate()
  const [p, setP] = useState(loadProfile())
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string>()
  const ok = p.name.trim().length > 0

  async function run(fn: () => Promise<string>) {
    setBusy(true); setErr(undefined)
    try { saveProfile({ ...p, name: p.name.trim() }); nav(`/room/${await fn()}`) } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  const create = () => run(async () => { const r = await createRoom({ ...p, name: p.name.trim() }); saveSeat(r.roomId, r); return r.roomId })
  const join = (id: string) => run(async () => { const s = await joinRoom(id, { ...p, name: p.name.trim() }); saveSeat(id, s); return id })
  const parse = (v: string) => v.trim().toLowerCase().split('/').pop() ?? ''

  return (
    <Shell title={invited ? 'Kamu diundang' : 'Play Online'}>
      {!ONLINE_AVAILABLE && (
        <div role="status" className="card p-5 mb-4 text-sm">
          <p className="font-semibold">Mode Online belum tersedia di versi GitHub Pages ini.</p>
          <p className="text-[var(--color-muted)] mt-1">Main online butuh server (Cloudflare) yang belum tersambung ke situs ini. Gunakan Play Together untuk bermain berdua di satu perangkat; semua fitur lokal tetap berfungsi.</p>
          <Link to="/local" className="btn btn-primary mt-3">Buka Play Together</Link>
        </div>
      )}
      <div className="card p-6 space-y-6" style={ONLINE_AVAILABLE ? undefined : { opacity: 0.5 }} inert={!ONLINE_AVAILABLE}>
        <ProfileForm value={p} onChange={setP} />
        {err && <p role="alert" className="text-[var(--color-err)]">{err}</p>}
        {invited ? (
          <button className="btn btn-primary w-full" disabled={!ok || busy} onClick={() => join(invited)}>{busy ? 'Bergabung…' : 'Bergabung ke ruangan'}</button>
        ) : (
          <>
            <button className="btn btn-primary w-full" disabled={!ok || busy} onClick={create}>{busy ? 'Membuat…' : 'Buat ruangan pribadi'}</button>
            <div className="border-t border-white/10 pt-5">
              <label htmlFor="code" className="block text-sm mb-1">Atau gabung dengan kode / tautan undangan</label>
              <div className="flex gap-2"><input id="code" value={code} onChange={(e) => setCode(e.target.value)} className="flex-1 min-h-11 rounded-xl bg-[var(--color-bg)] border border-white/15 px-3" placeholder="Tempel kode atau tautan" />
                <button className="btn btn-ghost" disabled={!ok || busy || parse(code).length !== 16} onClick={() => join(parse(code))}>Gabung</button></div>
            </div>
          </>
        )}
      </div>
    </Shell>
  )
}
