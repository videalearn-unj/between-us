import { LUNA_SYSTEM_PROMPT, buildUserPayload, validateLuna, type LunaInput, type LunaResponse } from '../shared/ai'
import type { Env } from './env'

export const isMock = (env: Env) => (env.AI_PROVIDER ?? 'mock') === 'mock'
export const aiConfigured = (env: Env) => isMock(env) || Boolean(env.AI_API_KEY && env.AI_MODEL && ['gemini', 'openai'].includes(env.AI_PROVIDER ?? ''))
export const maxPerRoom = (env: Env) => Math.max(1, Math.min(50, Number(env.AI_MAX_PER_ROOM) || 8))

/** Deterministic demo provider: no network, no key. Only echoes what players wrote. */
function mock(i: LunaInput): string {
  const quote = (s: string) => (s.length > 120 ? s.slice(0, 117) + '…' : s)
  const by = (p: string) => i.answers.filter((a) => a.player === p).map((a) => `Menyampaikan: “${quote(a.answer)}”`).slice(0, 5)
  return JSON.stringify({
    summary: i.kind === 'card' ? 'Demo Mode: ini ringkasan contoh dari jawaban yang sudah dibuka.' : 'Demo Mode: ini ringkasan contoh untuk sesi kalian. Hubungkan penyedia AI untuk refleksi yang dipersonalisasi.',
    player1ExpressedNeeds: by('player1'), player2ExpressedNeeds: by('player2'), sharedThemes: [], differentPreferences: [],
    educationalInsight: 'Perbedaan cara menyampaikan dan menerima dukungan itu wajar, dan bisa menjadi kesempatan untuk saling memahami.',
    discussionPrompts: ['Bagian mana dari jawaban pasangan yang paling ingin kamu pahami lebih jauh?'],
    suggestedMission: { title: 'The 10-Minute Listening Ritual', instruction: 'Luangkan 10 menit untuk mendengarkan pasanganmu tanpa menyela atau memberi solusi yang tidak diminta.', minutes: 10 },
    limitations: 'Demo Mode: isi tidak dibuat oleh model AI dan tidak menafsirkan jawaban.',
    sourceAnswerIds: i.answers.map((a) => a.id), referenceIds: i.referenceHints.slice(0, 2), safetyStatus: 'ok',
  })
}

async function post(url: string, init: RequestInit): Promise<unknown> {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 12000)
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal })
    if (!r.ok) throw new Error(`provider ${r.status}`)
    return await r.json()
  } finally { clearTimeout(t) }
}

async function call(env: Env, i: LunaInput): Promise<string> {
  const provider = env.AI_PROVIDER ?? 'mock'
  if (provider === 'mock') return mock(i)
  const user = buildUserPayload(i)
  if (provider === 'gemini') {
    const base = env.AI_BASE_URL ?? 'https://generativelanguage.googleapis.com'
    const j = (await post(`${base}/v1beta/models/${encodeURIComponent(env.AI_MODEL!)}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.AI_API_KEY! },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: LUNA_SYSTEM_PROMPT }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } }),
    })) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    return j.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  }
  if (provider === 'openai') {
    const base = env.AI_BASE_URL ?? 'https://api.openai.com'
    const j = (await post(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${env.AI_API_KEY}` },
      body: JSON.stringify({ model: env.AI_MODEL, temperature: 0.4, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: LUNA_SYSTEM_PROMPT }, { role: 'user', content: user }] }),
    })) as { choices?: { message?: { content?: string } }[] }
    return j.choices?.[0]?.message?.content ?? ''
  }
  throw new Error('provider tidak dikenal')
}

/** One validated attempt, plus one retry only when the output is invalid. Returns undefined on failure so the caller can use the static fallback. */
export async function askLuna(env: Env, input: LunaInput): Promise<LunaResponse | undefined> {
  const ids = input.answers.map((a) => a.id)
  for (let attempt = 0; attempt < 2; attempt++) {
    let raw: string
    try { raw = await call(env, input) } catch { return undefined } // network/HTTP/timeout: no retry, caller uses static fallback
    const v = validateLuna(raw, ids)
    if (v.ok) return { ...v.data, demo: isMock(env) } // invalid output: loop retries once
  }
  return undefined
}
