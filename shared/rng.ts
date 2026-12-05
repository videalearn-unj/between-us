/** mulberry32: deterministic PRNG whose whole state is one uint32 (kept in GameState.rng). */
export function nextRandom(state: number): { value: number; state: number } {
  const s = (state + 0x6d2b79f5) >>> 0
  let t = s
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, state: s }
}
export function nextInt(state: number, min: number, max: number): { value: number; state: number } {
  const r = nextRandom(state)
  return { value: min + Math.floor(r.value * (max - min + 1)), state: r.state }
}
