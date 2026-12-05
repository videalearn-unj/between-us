export interface Env {
  ROOM: DurableObjectNamespace
  ASSETS?: Fetcher
  ALLOWED_ORIGINS?: string // origin frontend lain yang boleh memanggil /api (CORS), dipisah koma
  AI_PROVIDER?: string // mock | gemini | openai
  AI_MODEL?: string
  AI_API_KEY?: string // secret: `wrangler secret put AI_API_KEY`
  AI_BASE_URL?: string
  AI_MAX_PER_ROOM?: string
  TURN_URL?: string // optional TURN (e.g. turn:host:3478); credentials are sent only to authenticated room members
  TURN_KEY_ID?: string // Cloudflare Realtime TURN key id (var biasa)
  TURN_KEY_API_TOKEN?: string // secret: `wrangler secret put TURN_KEY_API_TOKEN`
  TURN_USERNAME?: string
  TURN_CREDENTIAL?: string
  STT_PROVIDER?: string // mock | workersai
  STT_MODEL?: string
  AI_MAX_VOICE_PER_ROOM?: string
  AI?: { run(model: string, input: unknown): Promise<unknown> } // Workers AI binding (optional, see wrangler.toml)
}
