# Implementation Roadmap

Urutan mengikuti brief Master Advanced UI/UX. Satu tahap diselesaikan dan diuji sebelum tahap berikutnya.

| Fase | Isi | Status |
|---|---|---|
| 1 Visual Foundation | tokens, landing, Bento menu, aurora, grain, parallax, partikel, foil, preset grafis | Sebagian besar selesai. Sisa: token motion sebagai modul, top nav landing (menunggu audio/i18n), foil pada kartu permainan |
| 2 Core Game Experience | papan isometrik/berlapis, dadu 3D, dealing kartu, sinkronisasi, interaksi mobile | Sebagian besar selesai: dadu CSS 3D, papan berlapis + mode datar, hop pion, dealing, lewati animasi, reconnect aman. Sisa: trail pion, jenis petak baru (butuh perubahan engine), audio dadu, pemeriksaan visual layar lebar |
| 3 Advanced Interaction | drag/drop, swipe, scratch, hold, Focus Mode, bottom sheet, onboarding, mini game | Sebagian: Focus Mode, bottom sheet, onboarding 5 langkah. Priority Match (drag-drop) selesai. Sisa: swipe, scratch, hold, mini game lain (Mystery Card, Memory Match, Secret Letter, dst.) |
| 4 AI & Multimedia | state LUNA, waveform, soundscape, ducking, report redesign | Sebagian besar: orb 4 state, waveform, audio sintesis (ambient, 7 efek, ducking rekaman, pengaturan). Sisa: ducking panggilan, volume narasi, state LUNA listening/celebrating, redesain report, musik berlisensi |
| 5 Immersive Worlds | tema dinamis, dunia, peta konstelasi, album kartu | Sebagian besar: 6 dunia berbasis variabel CSS, Album Konstelasi. Sisa: bukti pencatatan lewat sesi nyata, aset ilustrasi per dunia, tile baru (butuh engine) |
| 6 Couple Ecosystem | Couple Room, Memory Jar, Storybook | Versi lokal selesai (satu perangkat). Sisa: sinkronisasi antar perangkat (butuh backend dan keputusan privasi), media di kenangan |
| 7 Optimization & Testing | audit performa, responsif, a11y, regresi multiplayer | Belum; e2e 4 suite ada, perlu dijalankan ulang setelah deploy |

## Rekomendasi berikutnya
Fase 2 dulu (papan berlapis + dadu CSS 3D + skip animasi + reconnect), karena paling terlihat pemain. Audio menunggu aset berlisensi.
