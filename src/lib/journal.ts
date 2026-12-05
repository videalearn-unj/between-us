/** Private to this device (localStorage). Nothing here is sent to the server. */
export interface Note { id: string; at: number; text: string }
export interface Mission { id: string; at: number; title: string; instruction: string; minutes: number; done: boolean }
interface Data { notes: Note[]; missions: Mission[] }
const KEY = 'bu.journal'
export function loadJournal(): Data { try { return { notes: [], missions: [], ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { notes: [], missions: [] } } }
const save = (d: Data) => localStorage.setItem(KEY, JSON.stringify(d))
export function addNote(text: string): void { const d = loadJournal(); d.notes.unshift({ id: crypto.randomUUID(), at: Date.now(), text }); save(d) }
export function updateNote(id: string, text: string): void { const d = loadJournal(); d.notes = d.notes.map((n) => (n.id === id ? { ...n, text } : n)); save(d) }
export function deleteNote(id: string): void { const d = loadJournal(); d.notes = d.notes.filter((n) => n.id !== id); save(d) }
export function addMission(m: { title: string; instruction: string; minutes: number }): void {
  const d = loadJournal(); if (d.missions.some((x) => x.title === m.title && !x.done)) return
  d.missions.unshift({ id: crypto.randomUUID(), at: Date.now(), done: false, ...m }); save(d)
}
export function toggleMission(id: string): void { const d = loadJournal(); d.missions = d.missions.map((m) => (m.id === id ? { ...m, done: !m.done } : m)); save(d) }
export function deleteMission(id: string): void { const d = loadJournal(); d.missions = d.missions.filter((m) => m.id !== id); save(d) }
