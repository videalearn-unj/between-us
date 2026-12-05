// Needs `wrangler dev --port 8787` (AI_PROVIDER=mock). Run: node --experimental-strip-types tests/e2e-luna.mjs
const B = process.env.BASE ?? 'http://127.0.0.1:8787', W = B.replace(/^http/, 'ws')
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1) } console.log('ok  -', m) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(B + u, { method: 'POST', body: JSON.stringify(b) })).json()
function client(roomId, seat) {
  const ws = new WebSocket(`${W}/api/rooms/${roomId}/ws?token=${seat.token}`)
  const c = { ws, last: undefined, errors: [], raw: [] }
  ws.onmessage = (e) => { c.raw.push(e.data); c.last = JSON.parse(e.data); if (c.last.error) c.errors.push(c.last.error) }
  c.send = (m) => ws.send(JSON.stringify(m)); c.act = (a) => c.send({ t: 'action', action: { ...a, actionId: crypto.randomUUID() } })
  c.lastError = () => c.errors.at(-1); c.ready = new Promise((r) => (ws.onopen = r)); return c
}
// Start a companion-mode game; returns clients ordered [turnPlayer, other]
async function start(secretText) {
  for (let n = 0; n < 40; n++) {
    const p = { avatar: 'bear', color: '#EAB4CF' }
    const h = await post('/api/rooms', { name: 'Aku', ...p }), q = await post(`/api/rooms/${h.roomId}/join`, { name: 'Kamu', ...p })
    const A = client(h.roomId, h), Q = client(h.roomId, q); await Promise.all([A.ready, Q.ready]); await sleep(150)
    Q.send({ t: 'ai-mode', mode: 'companion' }); await sleep(100)
    ok(Q.lastError() && /host/i.test(Q.lastError()), 'non-host cannot change AI mode');
    A.send({ t: 'ai-mode', mode: 'companion' }); await sleep(100)
    A.send({ t: 'ready', ready: true }); Q.send({ t: 'ready', ready: true }); await sleep(100)
    A.send({ t: 'ai-consent', consent: true }); await sleep(100)
    ok(A.last.lobby.players.find((x) => x.id === h.uid).ready === false, 'consent change un-readies that player')
    A.send({ t: 'ready', ready: true }); Q.send({ t: 'ready', ready: true }); await sleep(100); A.send({ t: 'start' }); await sleep(200)
    const T = A.last.game.players[A.last.game.turn].id === h.uid ? [A, Q] : [Q, A]
    T[0].act({ type: 'roll' }); await sleep(150)
    T[0].act({ type: 'submit', answer: { text: secretText } }); await sleep(150)
    if (T[0].errors.some((e) => /tidak valid|tidak memakai jawaban/.test(e))) { A.ws.close(); Q.ws.close(); continue }
    return { A, Q, T, h, q }
  }
  throw new Error('no text card after 40 rooms')
}

// 1) consent gating + reveal gating + mock response + caching
const s = await start('Aku ingin lebih sering dipeluk')
const [X, Y] = s.T
X.send({ t: 'luna', kind: 'card' }); await sleep(150)
ok(/Kedua pemain harus menyetujui/.test(X.lastError()), 'LUNA refused until both players consent')
Y.send({ t: 'ai-consent', consent: true }); await sleep(100)
Y.act({ type: 'submit', answer: { text: 'balasan netral' } }); await sleep(150)
ok(X.last.game.phase === 'ANSWER_REVEAL', 'both locked, revealed')
const before = X.last.luna.used
X.send({ t: 'luna', kind: 'card' }); await sleep(600)
const iid = X.last.game.active.instanceId, r1 = X.last.luna.byCard[iid]
ok(r1 && r1.demo === true && r1.safetyStatus === 'ok', 'mock LUNA responded, labeled Demo Mode')
ok(r1.sourceAnswerIds.length === 2 && JSON.stringify(r1).includes('dipeluk'), 'response traceable to approved answers')
ok(JSON.stringify(Y.last.luna.byCard[iid]) === JSON.stringify(r1), 'both devices see the same LUNA response')
ok(X.last.luna.used === before + 1, 'quota counted once')
X.send({ t: 'luna', kind: 'card' }); await sleep(200)
ok(X.last.luna.used === before + 1, 'repeat request served from cache, no extra quota')

// 2) no LUNA before reveal
const s2 = await start('rahasia belum dibuka'); await sleep(50)
s2.A.send({ t: 'ai-consent', consent: true }); s2.Q.send({ t: 'ai-consent', consent: true }); await sleep(100)
s2.T[0].send({ t: 'luna', kind: 'card' }); await sleep(150)
ok(/setelah jawaban dibuka/.test(s2.T[0].lastError()), 'LUNA refuses before answers are revealed')
ok(!s2.T[1].raw.some((m) => m.includes('rahasia belum dibuka')), 'secret never leaked to partner while LUNA enabled')

// 3) safety path: no provider call, no quota use
const s3 = await start('dia sering memukul aku'); await sleep(50)
s3.A.send({ t: 'ai-consent', consent: true }); s3.Q.send({ t: 'ai-consent', consent: true }); await sleep(100)
s3.T[1].act({ type: 'submit', answer: { text: 'oke' } }); await sleep(150)
s3.T[0].send({ t: 'luna', kind: 'card' }); await sleep(300)
const r3 = Object.values(s3.T[0].last.luna.byCard)[0]
ok(r3?.safetyStatus === 'safety_concern' && s3.T[0].last.luna.used === 0, 'safety-concern text gets support message, no AI call, no quota')

// 4) report requires both approvals, then is produced
s3.T[0].act({ type: 'finish' }); await sleep(150)
s3.T[0].send({ t: 'luna', kind: 'report' }); await sleep(150)
ok(/menyetujui ringkasan/.test(s3.T[0].lastError()), 'report refused before both approve')
s3.T[0].send({ t: 'luna-approve' }); s3.T[1].send({ t: 'luna-approve' }); await sleep(150)
s3.T[0].send({ t: 'luna', kind: 'report' }); await sleep(500)
ok(s3.T[0].last.luna.report && s3.T[1].last.luna.report, 'approved report generated for both players')
s3.T[1].send({ t: 'ai-consent', consent: false }); await sleep(100)
ok(!s3.T[1].last.luna.consent.includes(s3.T[1] === s3.Q ? s3.q.uid : s3.h.uid), 'consent can be revoked')
console.log('ALL PASSED'); process.exit(0)
