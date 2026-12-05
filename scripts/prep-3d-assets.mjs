// Ubah aset 3D CC0 (Grab3D) menjadi WebP kecil di public/assets/3d/.
// Pakai: node scripts/prep-3d-assets.mjs <folder-hasil-ekstrak>   (butuh paket `sharp`, dipakai sekali saja)
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const src = process.argv[2]
if (!src || !existsSync(src)) throw new Error('Beri folder hasil ekstrak sebagai argumen')
const out = 'public/assets/3d'

const ICON = (pack, n) => join(src, `3d-icons-${pack}-lite`, `3d-icons-${pack}`, 'png', '512', `${n}-pastel-angle.png`)
const ITEM = (n) => join(src, 'cozy-item-icons', 'cozy-item-icons', 'png', '512', `${n}.png`)
const ROOM = (n, d) => join(src, 'cozy-isometric-furniture-sprites', 'cozy-isometric-furniture-sprites', 'png', '2x', 'iso', `${n}_iso_${d}.png`)
const NAT = (n, d) => join(src, 'cozy-isometric-nature-sprites', 'cozy-isometric-nature-sprites', 'png', '2x', 'iso', `${n}_iso_${d}.png`)

// [folder, nama keluaran, sumber, lebar maksimum]
const JOBS = [
  ...['heart', 'star', 'gift', 'calendar', 'bell', 'padlock', 'clock', 'rocket'].map((n) => ['icons', n, ICON('ui-basics-1', n), 384]),
  ...['moon', 'planet', 'flower', 'rainbow', 'cloud-sun'].map((n) => ['icons', n, ICON('weather-nature', n), 384]),
  ...['chat-heart', 'envelope', 'paper-plane', 'microphone', 'headphones'].map((n) => ['icons', n, ICON('communication', n), 384]),
  ...['lantern', 'rose', 'ring', 'music-box', 'letter', 'quill-and-inkpot', 'book', 'crown', 'trophy', 'gift-box', 'treasure-chest', 'crystal-ball',
    'power-up-orb', 'heart-pickup', 'star-pickup', 'dice', 'jewelry-box', 'spell-book', 'candle', 'potion-bottle', 'scroll', 'treasure-map', 'compass', 'key',
    'hourglass', 'ringed-planet', 'cupcake', 'tulip', 'vinyl-record', 'teapot'].map((n) => ['items', n, ITEM(n), 384]),
  ...['bed', 'sofa', 'floor-lamp', 'houseplant-set', 'bookshelf', 'fireplace', 'nightstand', 'wingback-chair'].flatMap((n) => ['SE', 'SW'].map((d) => ['room', `${n}-${d.toLowerCase()}`, ROOM(n, d), 420])),
  ...['cherry-blossom-tree', 'lavender-bush', 'rose', 'daisy-patch', 'willow-tree'].map((n) => ['nature', n, NAT(n, 'SE'), 360]),
]

let total = 0, count = 0
for (const [dir, name, file, w] of JOBS) {
  if (!existsSync(file)) { console.warn('LEWAT (tidak ada):', file); continue }
  mkdirSync(join(out, dir), { recursive: true })
  const to = join(out, dir, `${name}.webp`)
  await sharp(file).trim().resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(to)
  total += statSync(to).size; count++
}
console.log(`OK: ${count} berkas, ${(total / 1024).toFixed(0)} KiB di ${out}`)
