/** Purely decorative, unlocked by lifetime shared Connection Points (stored on this device). No streaks, no penalties. */
export interface Theme {
  id: string; name: string; unlock: number; bg: string; path: string; border: string
  /** Dunia: warna glow aurora (a, b), dasar bawah (c) dan langit body (sky). Hanya dekorasi. */
  a: string; b: string; c: string; sky: string; blurb: string
}
export const THEMES: Theme[] = [
  { id: 'classic', name: 'Klasik', unlock: 0, bg: 'transparent', path: '#ffffff22', border: '#ffffff30', a: 'rgba(108,87,158,.35)', b: 'rgba(165,82,120,.28)', c: 'rgba(71,125,125,.16)', sky: '#35283F', blurb: 'Malam ungu hangat.' },
  { id: 'aurora', name: 'Aurora', unlock: 10, bg: '#12262a', path: '#94D3A755', border: '#94D3A766', a: 'rgba(80,170,140,.34)', b: 'rgba(70,120,190,.28)', c: 'rgba(148,211,167,.14)', sky: '#1d3a3a', blurb: 'Cahaya hijau di langit utara.' },
  { id: 'rosewood', name: 'Rosewood', unlock: 25, bg: '#2a1520', path: '#EAB4CF55', border: '#EAB4CF66', a: 'rgba(190,90,130,.34)', b: 'rgba(215,140,150,.24)', c: 'rgba(165,82,120,.16)', sky: '#43202f', blurb: 'Taman mawar saat senja.' },
  { id: 'midnight', name: 'Tengah Malam', unlock: 40, bg: '#0f1530', path: '#8EA7FF55', border: '#8EA7FF66', a: 'rgba(70,90,200,.36)', b: 'rgba(110,70,190,.26)', c: 'rgba(60,90,160,.18)', sky: '#1a2145', blurb: 'Biru pekat dan bintang.' },
  { id: 'ember', name: 'Bara Senja', unlock: 60, bg: '#2b1a10', path: '#F2B97A55', border: '#F2B97A66', a: 'rgba(220,120,60,.30)', b: 'rgba(200,70,80,.26)', c: 'rgba(215,183,123,.16)', sky: '#442a1c', blurb: 'Hangat seperti api unggun.' },
  { id: 'ocean', name: 'Laut Tenang', unlock: 90, bg: '#0e2430', path: '#7CD6E655', border: '#7CD6E666', a: 'rgba(50,150,180,.34)', b: 'rgba(60,110,170,.28)', c: 'rgba(124,214,230,.14)', sky: '#163747', blurb: 'Ombak pelan di tepi malam.' },
]
/** Menerapkan dunia terpilih ke variabel CSS (dibaca body dan Aurora). Tidak mengubah state permainan. */
export function applyWorld(): void {
  const t = chosen().theme, s = document.documentElement.style
  s.setProperty('--world-a', t.a); s.setProperty('--world-b', t.b); s.setProperty('--world-c', t.c); s.setProperty('--world-sky', t.sky)
  document.documentElement.dataset.world = t.id
}
export const DICE = [{ id: 'classic', name: 'Klasik', unlock: 0 }, { id: 'numeral', name: 'Angka emas', unlock: 5 }]
const K = 'bu.cosmetics', P = 'bu.points', C = 'bu.counted'
const read = <T,>(k: string, d: T): T => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) ?? '{}') } } catch { return d } }
export const totalPoints = (): number => Number(localStorage.getItem(P) ?? 0) || 0
/** Adds a finished session's points once (keyed by session start time). */
export function countSession(startedAt: number, points: number): void {
  const seen: number[] = JSON.parse(localStorage.getItem(C) ?? '[]')
  if (seen.includes(startedAt)) return
  localStorage.setItem(C, JSON.stringify([...seen, startedAt].slice(-50)))
  localStorage.setItem(P, String(totalPoints() + points))
}
export function chosen(): { theme: Theme; dice: string } {
  const s = read(K, { theme: 'classic', dice: 'classic' }), pts = totalPoints()
  const theme = THEMES.find((t) => t.id === s.theme && t.unlock <= pts) ?? THEMES[0]
  const dice = DICE.find((d) => d.id === s.dice && d.unlock <= pts)?.id ?? 'classic'
  return { theme, dice }
}
export const choose = (patch: { theme?: string; dice?: string }) => { localStorage.setItem(K, JSON.stringify({ ...read(K, { theme: 'classic', dice: 'classic' }), ...patch })); applyWorld() }
