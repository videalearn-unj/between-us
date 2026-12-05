export type Gfx = 'performance' | 'balanced' | 'cinematic'
export interface Settings { reduceMotion: boolean; gfx: Gfx; /** Papan datar tanpa kemiringan 2.5D. */ flat: boolean }
const KEY = 'bu.settings'
const DEFAULTS: Settings = { reduceMotion: false, gfx: 'balanced', flat: false }
const GFX: Gfx[] = ['performance', 'balanced', 'cinematic']
export const loadSettings = (): Settings => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>
    return { reduceMotion: raw.reduceMotion === true, flat: raw.flat === true, gfx: GFX.includes(raw.gfx as Gfx) ? (raw.gfx as Gfx) : DEFAULTS.gfx }
  } catch { return { ...DEFAULTS } }
}
export function applySettings(s: Settings): void { const c = document.documentElement.classList; c.toggle('reduce-motion', s.reduceMotion); c.toggle('gfx-performance', s.gfx === 'performance') }
export function saveSettings(s: Settings): void { localStorage.setItem(KEY, JSON.stringify(s)); applySettings(s); dispatchEvent(new Event('bu-settings')) }
