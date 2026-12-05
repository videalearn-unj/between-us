import { describe, expect, it } from 'vitest'
import { buildChapters, daysTogether, pickMemory, type Memory } from '../src/lib/couple'

const mem = (id: string, at: number): Memory => ({ id, at, text: 'k' + id })
const NOW = Date.parse('2026-12-05T12:00:00')

describe('daysTogether', () => {
  it('menghitung hari penuh dan menolak input tidak valid atau masa depan', () => {
    expect(daysTogether('2026-12-04', NOW)).toBe(1)
    expect(daysTogether('2026-12-05', NOW)).toBe(0)
    expect(daysTogether('2027-01-01', NOW)).toBeUndefined()
    expect(daysTogether('bukan-tanggal', NOW)).toBeUndefined()
    expect(daysTogether(undefined, NOW)).toBeUndefined()
  })
})

describe('pickMemory', () => {
  it('menghindari kenangan terakhir bila ada lebih dari satu, aman untuk toples kosong/tunggal', () => {
    const a = [mem('1', 1), mem('2', 2), mem('3', 3)]
    for (const r of [0, 0.34, 0.67, 0.999]) expect(pickMemory(a, r, '2')?.id).not.toBe('2')
    expect(pickMemory([], 0.5)).toBeUndefined()
    expect(pickMemory([mem('1', 1)], 0.9, '1')?.id).toBe('1')
  })
})

describe('buildChapters', () => {
  const base = { couple: { a: 'A', b: 'B', since: '2026-12-01' }, jar: [mem('2', 20), mem('1', 10)], stars: [{ name: 'Deep Talk', n: 2, total: 25 }, { name: 'Wild Card', n: 0, total: 32 }], missionsDone: ['Appreciation Day'], points: 12, now: NOW }
  it('menyusun bab berurutan, kenangan kronologis, kategori kosong tidak muncul', () => {
    const c = buildChapters(base)
    expect(c.map((x) => x.title)).toEqual(['Awal cerita', 'Bintang yang kalian nyalakan', 'Terhubung', 'Misi yang dijalani', 'Kenangan kecil'])
    expect(c[0].lines[0]).toContain('4 hari')
    expect(c[1].lines).toEqual(['2 kartu sudah kalian selesaikan bersama.', 'Deep Talk: 2 dari 25 bintang'])
    expect(c[4].lines).toEqual(['k1', 'k2'])
  })
  it('tanpa data hanya satu bab awal', () => {
    const c = buildChapters({ couple: { a: '', b: '' }, jar: [], stars: [], missionsDone: [], points: 0, now: NOW })
    expect(c).toHaveLength(1)
  })
})
