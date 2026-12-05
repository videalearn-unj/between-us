// Needs wrangler dev (STT_PROVIDER=mock). BASE=<url> to target a deployment.
const B = process.env.BASE ?? 'http://127.0.0.1:8787'
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1) } console.log('ok  -', m) }
const post = async (u, b) => (await fetch(B + u, { method: 'POST', body: JSON.stringify(b) })).json()
const p = { avatar: 'bear', color: '#EAB4CF' }
const h = await post('/api/rooms', { name: 'A', ...p })
const q = await post(`/api/rooms/${h.roomId}/join`, { name: 'B', ...p })
const tx = (token, body, id = h.roomId) => fetch(`${B}/api/rooms/${id}/transcribe`, { method: 'POST', headers: { 'x-token': token, 'content-type': 'audio/webm' }, body })
const audio = new Uint8Array(2000).fill(7)

ok((await tx('wrong', audio)).status === 403, 'bad token rejected')
ok((await tx('', audio)).status === 403, 'missing token rejected')
ok((await tx(h.token, audio, 'aaaaaaaaaaaaaaaa')).status === 404, 'unknown room 404')
ok((await tx(h.token, new Uint8Array(0))).status === 400, 'empty audio rejected')
ok((await tx(h.token, new Uint8Array(1_600_000))).status === 413, 'oversized audio rejected')
const r = await tx(h.token, audio), j = await r.json()
ok(r.status === 200 && /Demo/.test(j.text), 'valid member gets (mock) transcript')
ok((await tx(q.token, audio)).status === 200, 'partner can transcribe too')
let last = 200
for (let i = 0; i < 12 && last === 200; i++) last = (await tx(h.token, audio)).status
ok(last === 429, 'per-room voice quota enforced (429)')
console.log('ALL PASSED')
