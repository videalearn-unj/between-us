/** Album kartu: hanya ID kartu yang pernah selesai dimainkan, tersimpan di perangkat ini. Jawaban tidak pernah disimpan. */
export type Album = Record<string, { n: number; at: number }>
const KEY = 'bu.album', SEEN = 'bu.albumSeen'

/** Murni: gabungkan kartu selesai ke album (n = berapa kali dimainkan, at = pertama ditemukan). */
export function mergeAlbum(a: Album, ids: string[], now: number): Album {
  const out: Album = { ...a }
  for (const id of ids) out[id] = { n: (out[id]?.n ?? 0) + 1, at: out[id]?.at ?? now }
  return out
}

export function loadAlbum(): Album { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Album } catch { return {} } }

/** Mencatat satu sesi sekali saja (dikunci dengan startedAt). */
export function recordSession(startedAt: number, ids: string[]): void {
  try {
    const seen: number[] = JSON.parse(localStorage.getItem(SEEN) ?? '[]')
    if (seen.includes(startedAt)) return
    localStorage.setItem(SEEN, JSON.stringify([...seen, startedAt].slice(-100)))
    localStorage.setItem(KEY, JSON.stringify(mergeAlbum(loadAlbum(), ids, Date.now())))
  } catch { /* album opsional */ }
}

/** Murni dan deterministik: posisi bintang (0..1) tanpa tumpang tindih, tampak acak. */
export function layoutStars(count: number, cols = 5): { x: number; y: number }[] {
  const rows = Math.ceil(count / cols), j = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5
  return Array.from({ length: count }, (_, i) => ({
    x: ((i % cols) + 0.5 + j(i, 1) * 0.55) / cols,
    y: (Math.floor(i / cols) + 0.5 + j(i, 2) * 0.55) / rows,
  }))
}
