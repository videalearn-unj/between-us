// Signaling relay + ICE route. BASE=<url> to target a deployment.
const B = process.env.BASE ?? 'http://127.0.0.1:8787', W = B.replace(/^http/, 'ws')
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1) } console.log('ok  -', m) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(B + u, { method: 'POST', body: JSON.stringify(b) })).json()
const p = { avatar: 'bear', color: '#EAB4CF' }
const h = await post('/api/rooms', { name: 'A', ...p }), q = await post(`/api/rooms/${h.roomId}/join`, { name: 'B', ...p })
const mk = (s) => { const ws = new WebSocket(`${W}/api/rooms/${h.roomId}/ws?token=${s.token}`); const c = { ws, rtc: [], n: 0 }; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.t === 'rtc') c.rtc.push(m.data); else c.n++ }; c.ready = new Promise((r) => (ws.onopen = r)); return c }
const A = mk(h), Q = mk(q); await Promise.all([A.ready, Q.ready]); await sleep(200)

A.ws.send(JSON.stringify({ t: 'rtc', data: { kind: 'offer', sdp: 'v=0 fake' } })); await sleep(250)
ok(Q.rtc.length === 1 && Q.rtc[0].kind === 'offer' && Q.rtc[0].sdp === 'v=0 fake', 'offer relayed to partner')
ok(A.rtc.length === 0, 'sender does not receive its own signal')
A.ws.send(JSON.stringify({ t: 'rtc', data: { kind: 'bogus' } })); await sleep(200)
ok(Q.rtc.length === 1, 'invalid signal kind dropped')
A.ws.send(JSON.stringify({ t: 'rtc', data: { kind: 'offer', sdp: 'x'.repeat(13000) } })); await sleep(200)
ok(Q.rtc.length === 1, 'oversized SDP dropped')
Q.ws.send(JSON.stringify({ t: 'rtc', data: { kind: 'hangup' } })); await sleep(250)
ok(A.rtc.at(-1)?.kind === 'hangup', 'hangup relayed back')

const ice = (token, id = h.roomId) => fetch(`${B}/api/rooms/${id}/ice`, { headers: { 'x-token': token } })
ok((await ice('nope')).status === 403, 'ICE route rejects non-members')
const j = await (await ice(h.token)).json()
ok(j.iceServers[0].urls.startsWith('stun:') && j.turn === false, 'members get public STUN (TURN not configured)')
console.log('ALL PASSED'); process.exit(0)
