// Integration smoke: needs `wrangler dev --port 8787`. Run: node tests/e2e-two-players.mjs
const B = process.env.BASE ?? 'http://127.0.0.1:8787', W = B.replace(/^http/, 'ws')
const prof = (name) => ({ name, avatar: 'bear', color: '#EAB4CF' })
const post = (u, b) => fetch(B + u, { method: 'POST', body: JSON.stringify(b) })
const ok = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1) } console.log('ok  -', m) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function client(roomId, seat) {
  const ws = new WebSocket(`${W}/api/rooms/${roomId}/ws?token=${seat.token}`)
  const c = { ws, last: undefined, errors: [], raw: [] }
  ws.onmessage = (e) => { c.raw.push(e.data); const m = JSON.parse(e.data); c.last = m; if (m.error) c.errors.push(m.error) }
  c.send = (m) => ws.send(JSON.stringify(m))
  c.act = (a) => c.send({ t: 'action', action: { ...a, actionId: crypto.randomUUID() } })
  c.ready = new Promise((r) => (ws.onopen = r))
  return c
}

const host = await (await post('/api/rooms', prof('Aku'))).json()
ok(host.roomId?.length === 16 && host.token, 'room created with 16-char id')
const partner = await (await post(`/api/rooms/${host.roomId}/join`, prof('Kamu'))).json()
ok(partner.uid && partner.uid !== host.uid, 'partner joined')
ok((await post(`/api/rooms/${host.roomId}/join`, prof('Orang3'))).status === 409, 'third player rejected (room full)')
ok((await fetch(`${B}/api/rooms/aaaaaaaaaaaaaaaa/join`,{method:'POST',body:JSON.stringify(prof('x'))})).status === 404, 'unknown room 404')
const bad = new WebSocket(`${W}/api/rooms/${host.roomId}/ws?token=nope`); const badClosed = await new Promise((r) => { bad.onerror = () => r(true); bad.onopen = () => r(false) })
ok(badClosed, 'bad token cannot connect')

const A = client(host.roomId, host), P = client(host.roomId, partner)
await Promise.all([A.ready, P.ready]); await sleep(300)
ok(A.last.lobby.players.length === 2, 'both see two players')
A.send({ t: 'ready', ready: true }); P.send({ t: 'ready', ready: true }); await sleep(300)
P.send({ t: 'start' })
for (let i = 0; i < 30 && !P.errors.some((e) => /host/i.test(e)); i++) await sleep(100) // tunggu balasan server, bukan jeda tetap
ok(P.errors.some((e) => /host/i.test(e)), 'non-host cannot start')
A.send({ t: 'config', config: { length: 12, depth: 'light' } }); await sleep(200)
ok(!A.last.lobby.players.some((p) => p.ready), 'config change resets ready')
A.send({ t: 'ready', ready: true }); P.send({ t: 'ready', ready: true }); await sleep(200)
A.send({ t: 'start' }); await sleep(300)
ok(A.last.game && P.last.game, 'game started on both')

const turnUid = A.last.game.players[A.last.game.turn].id
const [T, O] = turnUid === host.uid ? [A, P] : [P, A]
O.act({ type: 'roll' }); await sleep(200)
ok(O.errors.length > 0, 'roll out of turn rejected')
const rollId = crypto.randomUUID()
for (let i = 0; i < 3; i++) T.send({ t: 'action', action: { type: 'roll', actionId: rollId } })
await sleep(300)
const g = T.last.game
ok(g.dice >= 1 && g.dice <= 6 && g.rev === 1, `server dice=${g.dice}, duplicate rolls applied once (rev ${g.rev})`)
ok(O.last.game.dice === g.dice, 'both devices see the same dice')

// Secret-answer check over the wire. Retry new rooms until the first card is a text card.
let verified = false
for (let attempt = 0; attempt < 25 && !verified; attempt++) {
  const h = await (await post('/api/rooms', prof('H' + attempt))).json()
  const p = await (await post(`/api/rooms/${h.roomId}/join`, prof('P' + attempt))).json()
  const hc = client(h.roomId, h), pc = client(h.roomId, p); await Promise.all([hc.ready, pc.ready]); await sleep(150)
  hc.send({ t: 'ready', ready: true }); pc.send({ t: 'ready', ready: true }); await sleep(150); hc.send({ t: 'start' }); await sleep(200)
  const uid = hc.last.game.players[hc.last.game.turn].id
  const [X, Y] = uid === h.uid ? [hc, pc] : [pc, hc]
  X.act({ type: 'roll' }); await sleep(150)
  X.act({ type: 'submit', answer: { text: 'RAHASIA-JAWABAN-X' } }); await sleep(200)
  if (X.errors.length) { hc.ws.close(); pc.ws.close(); continue }
  ok(!Y.raw.some((r) => r.includes('RAHASIA-JAWABAN-X')), 'partner never receives the secret answer before reveal (attempt ' + (attempt + 1) + ')')
  Y.act({ type: 'submit', answer: { text: 'balasan' } }); await sleep(250)
  ok(Y.last.game.phase === 'ANSWER_REVEAL' && Y.raw.at(-1).includes('RAHASIA-JAWABAN-X'), 'answers revealed together after both lock')
  X.act({ type: 'confirm' }); Y.act({ type: 'confirm' }); await sleep(250)
  ok(X.last.game.points === 1 && X.last.game.phase === 'WAITING_ROLL', 'point awarded and turn advanced')
  verified = true
}
ok(verified, 'secret-answer flow was actually exercised')
T.ws.close(); await sleep(300)
const T2 = client(host.roomId, turnUid === host.uid ? host : partner); await T2.ready; await sleep(300)
ok(T2.last.game && T2.last.game.rev >= 1, 'reconnect restores authoritative state')
console.log('ALL PASSED'); process.exit(0)
