import type { Env } from './env'

export const MAX_AUDIO_BYTES = 1_500_000 // ~90 s of opus
export const sttConfigured = (env: Env) => (env.STT_PROVIDER ?? 'mock') === 'mock' || (env.STT_PROVIDER === 'workersai' && Boolean(env.AI && env.STT_MODEL))
export const sttDemo = (env: Env) => (env.STT_PROVIDER ?? 'mock') === 'mock'
export const maxVoice = (env: Env) => Math.max(1, Math.min(50, Number(env.AI_MAX_VOICE_PER_ROOM) || 10))

function b64(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

/** Returns transcript text, or undefined on provider failure. The audio is never stored. */
export async function transcribe(env: Env, audio: ArrayBuffer): Promise<string | undefined> {
  if ((env.STT_PROVIDER ?? 'mock') === 'mock') return '[Demo] Ini transkripsi contoh. Hubungkan penyedia suara untuk transkripsi sungguhan, lalu koreksi teks ini sebelum dikunci.'
  try {
    const bytes = new Uint8Array(audio)
    // Model families differ: *turbo* models take base64, classic whisper takes a byte array. Verify against your chosen model.
    const input = /turbo/i.test(env.STT_MODEL!) ? { audio: b64(bytes) } : { audio: Array.from(bytes) }
    const out = (await env.AI!.run(env.STT_MODEL!, input)) as { text?: string }
    const text = out?.text?.trim()
    return text ? text.slice(0, 1000) : undefined
  } catch { return undefined }
}
