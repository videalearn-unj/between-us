import { describe, expect, it } from 'vitest'
import { layoutStars, mergeAlbum } from '../src/lib/album'
import { THEMES } from '../src/lib/cosmetics'

describe('album', () => {
  it('menambah kartu baru dan menghitung ulang tanpa menggeser tanggal pertama', () => {
    const a = mergeAlbum({}, ['x', 'y'], 100)
    const b = mergeAlbum(a, ['x'], 200)
    expect(b.x).toEqual({ n: 2, at: 100 })
    expect(b.y).toEqual({ n: 1, at: 100 })
    expect(a.x.n).toBe(1)
  })
  it('layout bintang deterministik, di dalam 0..1, tanpa tumpang tindih', () => {
    const p = layoutStars(32), q = layoutStars(32)
    expect(p).toEqual(q)
    for (const s of p) { expect(s.x).toBeGreaterThan(0); expect(s.x).toBeLessThan(1); expect(s.y).toBeGreaterThan(0); expect(s.y).toBeLessThan(1) }
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) expect(Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y)).toBeGreaterThan(0.03)
  })
})

describe('dunia', () => {
  it('ada 6 dunia dengan id unik, ambang naik, dan yang pertama gratis', () => {
    expect(THEMES).toHaveLength(6)
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(6)
    expect(THEMES[0].unlock).toBe(0)
    for (let i = 1; i < THEMES.length; i++) expect(THEMES[i].unlock).toBeGreaterThan(THEMES[i - 1].unlock)
  })
})
