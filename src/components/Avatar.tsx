import { AVATARS, emoji } from '../lib/session'
import { asset } from '../lib/base'

/** Avatar Twemoji (CC BY 4.0, lihat halaman Kredit). Gambar dekoratif: nama pemain selalu ada sebagai teks di dekatnya. */
export function Avatar({ id, size = 40, className = '' }: { id: string; size?: number; className?: string }) {
  if (!AVATARS.some((a) => a[0] === id)) return <span aria-hidden className={className} style={{ fontSize: size * 0.8, lineHeight: 1 }}>{emoji(id)}</span>
  return <img src={asset(`assets/avatars/twemoji/${id}.png`)} alt="" aria-hidden width={size} height={size} className={`inline-block select-none ${className}`} draggable={false} />
}
