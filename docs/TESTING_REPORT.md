# Testing Report

Lingkungan: `wrangler dev` lokal, browser pane Claude desktop (bukan perangkat nyata). Pembaruan terakhir: Phase 7, 2026-12-05.

## Hasil otomatis (Phase 7)
- `tsc --noEmit`: bersih. `vitest`: 33/33 lulus (kartu, engine, album, dunia, couple). `vite build`: berhasil.
- e2e terhadap server lokal setelah Phase 1-7: `e2e-luna`, `e2e-voice`, `e2e-rtc` ALL PASSED. `e2e-two-players` lulus 5 dari 6 percobaan; satu kegagalan ("non-host cannot start") disebabkan jeda tetap 200 ms di tes yang telat saat mesin sibuk. Tes diubah menjadi polling sampai 3 detik (isi pemeriksaan tidak berubah) dan lulus 5/5 sesudahnya. Tidak ada perubahan server/protokol pada Phase 1-7.

## Audit rute (browser pane, 13 rute + /room/zzzz)
- 320 px dan 768 px: tanpa overflow horizontal di semua rute; tiap rute tepat satu `h1`.
- 320 px: tidak ada tombol/tautan tanpa nama aksesibel, tidak ada input tanpa label, tidak ada `img` tanpa `alt`, tidak ada id ganda.
- Target sentuh: halaman Settings punya slider setinggi 16 px (diperbaiki menjadi minimal 24 px, belum diukur ulang) dan checkbox 24 px (memenuhi minimum WCAG 2.2). Dua tautan inline di About setinggi 20 px (tautan di dalam teks).
- Rute yang dimuat lazy tampil benar saat navigasi di dalam aplikasi.

## Pengujian per fase (ringkas, rincian di FEATURE_MATRIX)
Menu Bento, intro, Coach, Focus Mode, bottom sheet, dadu 5/5 sisi, Priority Match, Mystery Card, mesin audio (level), Album Konstelasi, pemilih dunia, Our Space, Memory Jar, Storybook: lihat `FEATURE_MATRIX.md`.

## Belum diuji
- Perangkat seluler/sentuh nyata, FPS, pembaca layar, kontras tema dengan alat otomatis.
- Service worker dan perilaku offline: registrasi gagal di browser pane ("unknown error when fetching the script"), jadi PWA tidak bisa diverifikasi di sini. Sesudah code-splitting ditambahkan prefetch halaman Play Together saat idle agar tetap tersedia offline, tetapi belum dibuktikan.
- Animasi flip/kilau/kocok secara visual, mikrofon nyata, bunyi audio di speaker nyata, hasil cetak PDF Storybook.
- Dua browser context sungguhan (e2e memakai klien WebSocket), pencatatan album dari laporan sesi nyata, Lighthouse.
