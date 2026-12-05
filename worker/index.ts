import { Room } from './room'
import type { Env } from './env'
export { Room }



const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
function newRoomId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join('') // ~80 bits of entropy
}
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

/** CORS hanya untuk origin yang terdaftar di ALLOWED_ORIGINS (daftar dipisah koma, mis. situs GitHub Pages). Otentikasi memakai header x-token, bukan cookie. */
function corsHeaders(req: Request, env: Env): Record<string, string> | undefined {
  const origin = req.headers.get('origin')
  if (!origin || !(env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).includes(origin)) return undefined
  return { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'content-type, x-token', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '600', vary: 'Origin' }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (!url.pathname.startsWith('/api/')) return route(req, env, url)
    const cors = corsHeaders(req, env)
    if (req.method === 'OPTIONS') return new Response(null, { status: cors ? 204 : 403, headers: cors })
    const res = await route(req, env, url)
    if (!cors || res.status === 101) return res // WebSocket tidak memakai CORS
    const out = new Response(res.body, res)
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v)
    return out
  },
}

async function route(req: Request, env: Env, url: URL): Promise<Response> {
  {
    const m = url.pathname.match(/^\/api\/rooms(?:\/([a-z0-9]{16}))?(?:\/(join|ws|transcribe|ice))?$/)
    if (!m) return url.pathname.startsWith('/api/') ? json({ error: 'not_found' }, 404) : (env.ASSETS?.fetch(req) ?? new Response('Not found', { status: 404 }))
    const [, roomId, sub] = m
    if (!roomId && req.method === 'POST') {
      const id = newRoomId()
      const stub = env.ROOM.get(env.ROOM.idFromName(id))
      return stub.fetch(new Request(`https://room/create`, { method: 'POST', body: await req.text(), headers: { 'x-room-id': id } }))
    }
    if (!roomId) return json({ error: 'not_found' }, 404)
    const stub = env.ROOM.get(env.ROOM.idFromName(roomId))
    const forward = new Request(`https://room/${sub ?? 'info'}${url.search}`, req)
    return stub.fetch(forward)
  }
}
