/** Couple Room, Memory Jar, Storybook: semuanya pribadi dan hanya tersimpan di perangkat ini (localStorage). Tidak ada sinkronisasi antar perangkat. */
export interface Couple { a: string; b: string; since?: string }
export interface Memory { id: string; at: number; text: string; mood?: string }
export const MOODS = ['Hangat', 'Lucu', 'Haru', 'Tenang', 'Petualangan'] as const
const KC = 'bu.couple', KJ = 'bu.jar'

export function loadCouple(): Couple { try { return { a: '', b: '', ...JSON.parse(localStorage.getItem(KC) ?? '{}') } } catch { return { a: '', b: '' } } }
export const saveCouple = (c: Couple): void => { try { localStorage.setItem(KC, JSON.stringify(c)) } catch { /* opsional */ } }

export function loadJar(): Memory[] { try { const v = JSON.parse(localStorage.getItem(KJ) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] } }
const saveJar = (m: Memory[]) => { try { localStorage.setItem(KJ, JSON.stringify(m)) } catch { /* opsional */ } }
export function addMemory(text: string, mood?: string): Memory[] {
  const t = text.trim().slice(0, 600); if (!t) return loadJar()
  const next = [{ id: crypto.randomUUID(), at: Date.now(), text: t, mood }, ...loadJar()]; saveJar(next); return next
}
export function deleteMemory(id: string): Memory[] { const next = loadJar().filter((m) => m.id !== id); saveJar(next); return next }

/** Murni: jumlah hari penuh dari tanggal `since` (YYYY-MM-DD) sampai `now`; undefined jika tanggal tidak valid atau di masa depan. */
export function daysTogether(since: string | undefined, now: number): number | undefined {
  if (!since || !/^\d{4}-\d{2}-\d{2}$/.test(since)) return undefined
  const t = Date.parse(since + 'T00:00:00'); if (Number.isNaN(t) || t > now) return undefined
  return Math.floor((now - t) / 86_400_000)
}

export interface Chapter { title: string; lines: string[] }
export interface StoryInput { couple: Couple; jar: Memory[]; stars: { name: string; n: number; total: number }[]; missionsDone: string[]; points: number; now: number }
/** Murni: susun bab Storybook dari data lokal. Hanya fakta yang tercatat; catatan jurnal pribadi tidak dimasukkan. */
export function buildChapters(i: StoryInput): Chapter[] {
  const who = i.couple.a && i.couple.b ? `${i.couple.a} & ${i.couple.b}` : 'Kalian berdua'
  const d = daysTogether(i.couple.since, i.now), out: Chapter[] = []
  out.push({ title: 'Awal cerita', lines: [d === undefined ? `${who} sedang menulis kisahnya di BETWEEN US.` : `${who} sudah bersama selama ${d.toLocaleString('id-ID')} hari.`] })
  const lit = i.stars.filter((s) => s.n > 0), sum = lit.reduce((a, s) => a + s.n, 0)
  if (sum > 0) out.push({ title: 'Bintang yang kalian nyalakan', lines: [`${sum} kartu sudah kalian selesaikan bersama.`, ...lit.map((s) => `${s.name}: ${s.n} dari ${s.total} bintang`)] })
  if (i.points > 0) out.push({ title: 'Terhubung', lines: [`${i.points} Connection Points terkumpul dari percakapan kalian.`] })
  if (i.missionsDone.length) out.push({ title: 'Misi yang dijalani', lines: i.missionsDone })
  if (i.jar.length) out.push({ title: 'Kenangan kecil', lines: [...i.jar].sort((a, b) => a.at - b.at).map((m) => m.text) })
  return out
}

/** Murni: pilih satu kenangan; `avoid` dihindari bila ada lebih dari satu. `r` ∈ [0,1). */
export function pickMemory(items: Memory[], r: number, avoid?: string): Memory | undefined {
  const pool = items.length > 1 ? items.filter((m) => m.id !== avoid) : items
  return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))]
}
