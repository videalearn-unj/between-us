import { useState } from 'react'
import { asset } from '../lib/base'
import { Art } from './Art'

/** Posisi tiap objek 3D di latar hero (persen dari lebar/tinggi). Makin besar `float`, makin terasa dekat. */
const LAYERS: { kind: 'icons' | 'items'; name: string; size: number; float: number; delay: number; cls: string }[] = [
  { kind: 'icons', name: 'moon', size: 110, float: 8, delay: 0, cls: 'left-[2%] top-[6%]' },
  { kind: 'items', name: 'ringed-planet', size: 92, float: 10, delay: 0.8, cls: 'right-[3%] top-[10%]' },
  { kind: 'icons', name: 'cloud-sun', size: 84, float: 6, delay: 1.4, cls: 'left-[9%] top-[46%] hidden sm:block' },
  { kind: 'icons', name: 'rocket', size: 72, float: 9, delay: 0.4, cls: 'right-[10%] top-[50%] hidden sm:block' },
  { kind: 'icons', name: 'star', size: 40, float: 5, delay: 0.2, cls: 'left-[26%] top-[2%]' },
  { kind: 'items', name: 'star-pickup', size: 34, float: 6, delay: 1.1, cls: 'right-[28%] top-[4%]' },
  { kind: 'icons', name: 'flower', size: 64, float: 5, delay: 1.7, cls: 'left-[1%] bottom-[8%] hidden md:block' },
  { kind: 'icons', name: 'rainbow', size: 76, float: 5, delay: 0.9, cls: 'right-[1%] bottom-[10%] hidden md:block' },
]

/**
 * Adegan hero: lapisan objek 3D CC0 yang melayang di belakang judul.
 * Jika ada `public/assets/hero/hero.webp` (gambar buatan sendiri), gambar itu dipakai sebagai latar di bawah lapisan;
 * jika tidak ada, adegan tetap utuh dari objek 3D saja. Dekoratif.
 */
export function HeroScene() {
  const [img, setImg] = useState(true)
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none">
      {img && <img src={asset('assets/hero/hero.webp')} alt="" className="absolute inset-0 w-full h-full object-cover opacity-55" onError={() => setImg(false)} />}
      {LAYERS.map((l) => <Art key={l.name} kind={l.kind} name={l.name} size={l.size} float={l.float} delay={l.delay} className={`absolute ${l.cls}`} />)}
    </div>
  )
}
