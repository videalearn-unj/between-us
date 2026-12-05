import { describe, expect, it } from 'vitest'
import { MAX_SILENT_TRIES, retryDelay, shouldGiveUp } from '../src/lib/reconnect'

describe('kebijakan sambung ulang', () => {
  it('tidak menyerah hanya karena jaringan putus beberapa kali (bug lama: menyerah setelah 7 kali)', () => {
    for (const tries of [0, 3, 7, 12, 19]) expect(shouldGiveUp(tries, 'unknown')).toBe(false)
    expect(shouldGiveUp(7, 'exists')).toBe(false)
  })
  it('menyerah segera jika server memastikan ruangan sudah tidak ada', () => {
    expect(shouldGiveUp(0, 'gone')).toBe(true)
  })
  it('menyerah jika ruangan ada tetapi kursi terus ditolak terlalu lama', () => {
    expect(shouldGiveUp(MAX_SILENT_TRIES, 'exists')).toBe(true)
  })
  it('jeda naik bertahap dan dibatasi 8 detik, tanpa meluap pada percobaan besar', () => {
    expect([0, 1, 2, 3].map(retryDelay)).toEqual([1000, 2000, 4000, 8000])
    expect(retryDelay(50)).toBe(8000)
    expect(retryDelay(10_000)).toBe(8000)
  })
})
