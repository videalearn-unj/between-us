# Performance Report

Hanya angka yang benar-benar diukur. FPS, Lighthouse, dan perangkat nyata **belum diukur**.

## Ukuran bundle (`vite build`, 2026-12-05)
| | Sebelum Phase 7 | Sesudah code-splitting |
|---|---|---|
| JS utama (`index-*.js`) | 575 KB (gzip 186 KB) | 388 KB (gzip 129 KB) |
| CSS | 35 KB (gzip 8 KB) | 35 KB (gzip 8 KB) |

Penyebab penurunan: semua halaman selain Landing dan Menu dimuat lazy (`React.lazy`). Chunk terbesar yang tertunda: `GameScreen` 78 KB (gzip 27 KB), katalog kartu 55 KB (gzip 16 KB). Halaman kecil (Album, Space, Jar, Story, Journal) masing-masing 2-5 KB.

Biaya: halaman lazy menampilkan skeleton singkat saat pertama dibuka. Chunk Play Together diunduh saat idle setelah halaman termuat supaya tersedia offline lewat service worker (offline belum terbukti, lihat TESTING_REPORT).

## Kebijakan gerak dan grafis
- Tiga preset (Performance/Balanced/Cinematic) + "Kurangi gerak"; semua animasi dekoratif berhenti saat tab tersembunyi dan saat reduced motion.
- Papan 2.5D dimatikan otomatis di layar sempit, preset Performance, dan reduced motion.
- Film grain statis (tanpa animasi), dimatikan di Performance.
- Audio dibuat dengan Web Audio (tanpa berkas); konteks ditangguhkan saat tab tersembunyi.

## Belum diukur
FPS di perangkat nyata, Lighthouse, penggunaan memori/baterai, waktu muat di jaringan lambat, dampak partikel di perangkat low-end. Peluang berikutnya: LazyMotion untuk memangkas `motion` dari chunk utama.
