# Asset Manifest (ringkasan)

Daftar berkas rinci beserta URL sumber ada di `public/assets/ASSET_MANIFEST.md` (dan `.csv`); atribusi di `public/assets/LICENSES.md` dan halaman About. Dokumen ini merangkum **apa yang dipakai** dan, penting, apa yang **bukan berkas**.

## Berkas bergambar (41 PNG, Twemoji v14.0.2, CC BY 4.0)
| Folder | Jumlah | Dirujuk kode? |
|---|---|---|
| `avatars/twemoji` | 12 | ya: `Avatar.tsx`, `Board.tsx` (avatar pemain) |
| `emotions/twemoji` | 12 | tidak ada rujukan path di `src/` (tersedia, belum dipakai) |
| `illustrations/twemoji` | 8 | tidak ada rujukan di `src/` |
| `minigames/twemoji` | 6 | tidak ada rujukan di `src/` |
| `board/twemoji` | 3 | tidak ada rujukan di `src/` |

Berkas yang tidak dirujuk ikut tersalin ke build tetapi tidak diunduh pemain kecuali diminta (pemeriksaan: pencarian `/assets/` di `src/`; belum diperiksa untuk path yang dirakit dinamis di luar `src/`).

Lisensi grafis: `public/assets/licenses/TWEMOJI-LICENSE-GRAPHICS.txt`. Nama berkas diubah, isi grafis tidak diubah.

## Dibuat di kode (tanpa berkas)
- **Audio**: seluruhnya disintesis dengan Web Audio (`src/lib/audio.ts`): ambient 2 suasana + 7 efek. Tidak ada berkas audio, tidak ada lisensi pihak ketiga.
- **Dadu 3D, papan, pion, orb LUNA, konstelasi, bintang, foil, grain, aurora**: CSS/SVG orisinal di komponen.
- **Ikon UI**: `lucide-react` (paket npm, lisensi ISC).
- **Animasi**: `motion` (paket npm).

## Dari jaringan saat dijalankan
- **Google Fonts** (Playfair Display, Plus Jakarta Sans) dimuat dari `fonts.googleapis.com`. Ini permintaan eksternal dari browser pemain; belum di-host sendiri. Jika ingin nol permintaan pihak ketiga, unduh font dan sajikan dari `public/`.

## Tidak ada / gagal
- Paket Kenney (CC0) gagal diunduh (bukan zip), jadi tidak ada aset isometrik/furnitur.
- Folder kosong di `public/assets` yang belum dipakai: `achievements`, `audio`, `backgrounds`, `branding`, `cards`, `dice`, `luna`, `ornaments`, `particles`, `pawns`, `ui`.
- Belum ada: ilustrasi karakter orisinal, musik/rekaman berlisensi, aset per dunia (dunia hanya warna), font self-hosted.
