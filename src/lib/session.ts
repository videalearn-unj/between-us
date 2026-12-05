export interface Profile { name: string; avatar: string; color: string }
export const AVATARS = [
  ['bear', '🐻', 'Beruang'], ['rabbit', '🐰', 'Kelinci'], ['fox', '🦊', 'Rubah'], ['cat', '🐱', 'Kucing'], ['panda', '🐼', 'Panda'], ['dog', '🐶', 'Anjing'],
  ['hamster', '🐹', 'Hamster'], ['penguin', '🐧', 'Pinguin'], ['koala', '🐨', 'Koala'], ['otter', '🦦', 'Berang-berang'], ['frog', '🐸', 'Katak'], ['lion', '🦁', 'Singa'],
] as const
// Avatar lama yang pernah disimpan di perangkat/ruangan; tetap tampil sebagai emoji teks.
const LEGACY: Record<string, string> = { owl: '🦉', deer: '🦌', swan: '🦢', butterfly: '🦋' }
export const COLORS = ['#EAB4CF', '#C3ADE6', '#D7B77B', '#94D3A7', '#7FB3D5', '#F0A58C']
export const emoji = (id: string) => AVATARS.find((a) => a[0] === id)?.[1] ?? LEGACY[id] ?? '🐻'

const get = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return d } }
export const loadProfile = (): Profile => get('bu.profile', { name: '', avatar: 'bear', color: COLORS[0] })
export const saveProfile = (p: Profile) => localStorage.setItem('bu.profile', JSON.stringify(p))
export interface Seat { uid: string; token: string }
export const loadSeat = (roomId: string): Seat | undefined => get<Record<string, Seat>>('bu.seats', {})[roomId]
export function saveSeat(roomId: string, s: Seat): void {
  localStorage.setItem('bu.seats', JSON.stringify({ ...get<Record<string, Seat>>('bu.seats', {}), [roomId]: s }))
  localStorage.setItem('bu.last', roomId)
}
export const lastRoom = (): string | undefined => { const r = localStorage.getItem('bu.last'); return r && loadSeat(r) ? r : undefined }
export function forgetRoom(roomId: string): void {
  const all = get<Record<string, Seat>>('bu.seats', {}); delete all[roomId]
  localStorage.setItem('bu.seats', JSON.stringify(all))
  if (localStorage.getItem('bu.last') === roomId) localStorage.removeItem('bu.last')
}
