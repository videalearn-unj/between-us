// Needs wrangler dev started with an unreachable provider (see README). Verifies graceful fallback.
const B = 'http://127.0.0.1:8787', W = 'ws://127.0.0.1:8787'
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1) } console.log('ok  -', m) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(B + u, { method: 'POST', body: JSON.stringify(b) })).json()
const mk = (id, s) => { const ws = new WebSocket(`${W}/api/rooms/${id}/ws?token=${s.token}`); const c = { ws, last: null, errors: [] }; ws.onmessage = (e) => { c.last = JSON.parse(e.data); if (c.last.error) c.errors.push(c.last.error) }
  c.send = (m) => ws.send(JSON.stringify(m)); c.act = (a) => c.send({ t: 'action', action: { ...a, actionId: crypto.randomUUID() } }); c.ready = new Promise((r) => (ws.onopen = r)); return c }
for (let n = 0; n < 40; n++) {
  const p = { avatar: 'bear', color: '#EAB4CF' }
  const h = await post('/api/rooms', { name: 'A', ...p }), q = await post(`/api/rooms/${h.roomId}/join`, { name: 'B', ...p })
  const A = mk(h.roomId, h), Q = mk(h.roomId, q); await Promise.all([A.ready, Q.ready]); await sleep(150)
  ok(A.last.luna.available === true && A.last.luna.demo === false, 'non-mock provider configured (not Demo)')
  A.send({ t: 'ai-mode', mode: 'companion' }); A.send({ t: 'ai-consent', consent: true }); Q.send({ t: 'ai-consent', consent: true }); await sleep(100)
  A.send({ t: 'ready', ready: true }); Q.send({ t: 'ready', ready: true }); await sleep(100); A.send({ t: 'start' }); await sleep(200)
  const T = A.last.game.players[A.last.game.turn].id === h.uid ? [A, Q] : [Q, A]
  T[0].act({ type: 'roll' }); await sleep(150); T[0].act({ type: 'submit', answer: { text: 'halo' } }); await sleep(150)
  if (T[0].errors.some((e) => /tidak valid|tidak memakai jawaban/.test(e))) { A.ws.close(); Q.ws.close(); continue }
  T[1].act({ type: 'submit', answer: { text: 'hai' } }); await sleep(150)
  T[0].send({ t: 'luna', kind: 'card' }); await sleep(14000)
  const r = Object.values(T[0].last.luna.byCard)[0]
  ok(r && r.fallback === true && r.safetyStatus === 'ok', 'provider down -> static fallback insight shown')
  T[0].act({ type: 'confirm' }); T[1].act({ type: 'confirm' }); await sleep(200)
  ok(T[0].last.game.points === 1 && T[0].last.game.phase === 'WAITING_ROLL', 'game continues normally after AI failure')
  console.log('ALL PASSED'); process.exit(0)
}
throw new Error('no text card')
