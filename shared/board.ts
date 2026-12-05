import { CATEGORIES, type Category, type Tile } from './types'
import { nextInt } from './rng'

/** Build a board: start, shuffled-but-balanced category tiles, finish. Returns the new rng state. */
export function buildBoard(length: number, rng: number): { tiles: Tile[]; rng: number } {
  const tiles: Tile[] = [{ index: 0, kind: 'start' }]
  let state = rng
  let bag: Category[] = []
  for (let i = 1; i < length; i++) {
    if (bag.length === 0) {
      bag = [...CATEGORIES]
      for (let j = bag.length - 1; j > 0; j--) {
        const r = nextInt(state, 0, j); state = r.state
        ;[bag[j], bag[r.value]] = [bag[r.value], bag[j]]
      }
    }
    tiles.push({ index: i, kind: 'category', category: bag.pop()! })
  }
  tiles.push({ index: length, kind: 'finish' })
  return { tiles, rng: state }
}
