# Motion System

Mesin: Motion for React (`motion/react`) + CSS untuk loop ambient. Alasan: sudah terpasang, mendukung spring, gesture, dan layout/shared element. GSAP, Three.js, Pixi, Rive tidak dipasang karena belum diperlukan.

## Prinsip
- Animasi hanya memvisualkan state server; tidak pernah menentukan hasil (dadu, posisi, reveal).
- Hanya `transform`/`opacity`; tanpa blur CSS berat.
- Semua fitur tetap jalan tanpa animasi.
- Overlay dekoratif tidak memakai exit animation (satu versi sempat macet menutupi layar).

## Kontrol
- `src/lib/settings.ts`: `reduceMotion`, `gfx` (performance | balanced | cinematic), disimpan di `localStorage` `bu.settings`. Kelas `<html>`: `reduce-motion`, `gfx-performance`.
- `src/lib/fx.ts` `useFx()`: `reduced`, `parallax`, `particles`, `ambient`, `rich`, `confetti`. `usePageVisible()` menjeda ambient saat tab tersembunyi (`.fx-paused`).
- Reduced motion (sistem atau pengaturan) mengalahkan preset.

## Preset
| | Performance | Balanced (default) | Cinematic |
|---|---|---|---|
| Partikel desktop/mobile | 0/0 | 24/10 | 56/20 |
| Parallax pointer | tidak | ya | ya |
| Ambient loop, grain, foil kilap | tidak | ya | ya |
| Entrance, flip, intro, kocok | tidak | ya | ya |
| Konfeti hati | tidak | tidak | ya |

## Durasi yang dipakai (acuan, belum dibakukan jadi token kode)
Transisi halaman 0,32 s; flip kartu spring (delay 0,12 s per kartu); intro ±2,8 s; kocok dek 0,6 s; langkah pion 170 ms; kilau poin 0,9 s; bar laporan 0,8 s.

## Komponen
`Celestial` (landing), `Aurora` (menu), `AnimatedNumber`, `HeartBurst`, `Sparkles`, `DeckFan`, `GameIntro`, orb LUNA di `LunaCard`.

## Batas yang diketahui
FPS belum diukur. Bundle JS ±528 KB (gzip 171 KB) karena build `motion` penuh; LazyMotion/`m` dapat memangkasnya. Token durasi/easing belum diekstrak ke satu modul.
