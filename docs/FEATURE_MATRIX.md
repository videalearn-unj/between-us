# Feature Matrix

Status: **Tested** = diperiksa di browser lokal atau tes otomatis. **Implemented** = kode ada, belum dilihat/diuji secara visual. **Partial**, **Planned**. Tidak ada fitur Mock di daftar ini.

## Phase 1 — Visual Foundation
| Fitur | Status | Catatan |
|---|---|---|
| Design tokens warna + font | Implemented | `src/styles.css` `@theme` |
| Preset grafis (Performance/Balanced/Cinematic) | Tested | probe jumlah partikel dan kelas ambient |
| Reduced motion + jeda saat tab tersembunyi | Tested | probe DOM |
| Landing: parallax 4 lapis, bintang, bulan, rasi, kartu melayang | Tested | parallax 5,6/13,2/22,6 px; tanpa overflow di 375 px |
| Aurora (halaman non-landing) | Implemented | `Aurora.tsx`, dipakai di Menu |
| Film grain statis | Tested | opacity 0.05 terbaca; mati di Performance |
| Foil holografik (border + kilap pointer) | Tested | terlihat di kartu Play Online; hover belum diuji |
| Menu Bento Grid | Tested | desktop dan 320 px, tanpa overflow, target ≥44 px |
| Nav utilitas Settings + Privasi | Tested | Audio/Bahasa tidak ada (fiturnya belum ada) |
| Top nav landing: sound toggle, language, settings | Planned | audio dan i18n belum ada |

## Fitur permainan yang sudah ada
| Fitur | Status | Catatan |
|---|---|---|
| Pion melangkah petak demi petak, petak aktif | Tested | probe transform |
| Dadu spring, hasil dari server | Tested | e2e |
| Flip kartu 3D saat reveal | Implemented | belum dilihat visual |
| Poin menghitung naik, kilau poin | Implemented | |
| Kipas dek + kocok | Tested | 5 kartu muncul; animasi belum dilihat |
| Intro sinematik + shared avatar | Tested | tampil/lewati/otomatis hilang; perpindahan avatar belum dilihat |
| Orb LUNA 4 state | Implemented | |
| Waveform mikrofon asli | Implemented | belum dengan mikrofon nyata |
| Skeleton loading Room | Implemented | |
| Dream Date Builder | Tested | unit test engine |
| 151 kartu | Tested | unit test |

## Phase 2 — Core Game Experience
| Fitur | Status | Catatan |
|---|---|---|
| Dadu kubus CSS 3D (goyang, putar, pantul, bayangan) | Tested | sisi yang menghadap cocok dengan hasil server pada 5 dari 5 lemparan; kartu dadu tetap tampil saat kartu aktif |
| Papan berlapis: elevasi petak, tanda arah, kemiringan 2.5D | Partial | elemen ada dan kemiringan terukur (matrix3d); tampilan miring penuh belum dilihat pada layar lebar |
| Mode papan datar (Settings) | Implemented | otomatis datar di layar <768 px, Performance, reduced motion |
| Pion hop, bayangan, dua pion di petak sama terpisah | Partial | hop dan bayangan ada; offset dua pion sudah ada sebelumnya |
| Lewati animasi (dadu + pion) | Implemented | tombol di bawah papan |
| Dealing kartu (masuk dari atas dengan spring) | Implemented | belum dilihat visual |
| Reconnect tanpa mengulang animasi | Implemented | posisi awal diambil dari state server |
| Trail pion, petak mystery/challenge/memory/rest | Planned | engine hanya punya start/finish/category |

## Phase 3 — Advanced Interaction
| Fitur | Status | Catatan |
|---|---|---|
| Focus Mode (tombol Fokus + tombol F) | Tested | papan dan dadu tersembunyi saat kartu aktif, avatar kedua pemain + panduan mendengarkan tampil, Jeda/Lewati/Akhiri tetap ada, bisa dimatikan |
| Onboarding interaktif 5 langkah (sorotan elemen, bisa dilewati, Escape) | Tested | langkah berurutan terbukti; bisa diulang dari How to Play; hanya mencakup 5 dari 10 tahap di brief |
| Bottom sheet "Akhiri sesi" (Escape menutup, klik latar menutup) | Tested | |
| Priority Match (3 kartu, drag-and-drop + tombol naik/turun) | Tested | tipe `priority` di engine (validasi urutan penuh, tanpa duplikat), unit test, UI diuji di browser lokal; jawaban rahasia sampai keduanya kunci; reveal menampilkan urutan dan verdict netral. Seret hanya diuji dengan satu drag simulasi, belum di layar sentuh |
| Mystery Card + scratch-to-reveal (3 kartu, canvas) | Tested | lapisan foil tampil, 45% tergosok membukanya (diuji dengan event pointer berurutan), tombol "Buka tanpa menggosok" sebagai alternatif; kosmetik saja, isi bukan rahasia. Gosokan mouse dari alat uji tidak cukup rapat untuk membuktikan, layar sentuh belum diuji |
| Swipe, hold to reveal | Planned | belum ada use case (album kartu, hadiah) |
| Radial menu, command palette, long press | Planned | |

## Phase 4 — Audio
| Fitur | Status | Catatan |
|---|---|---|
| Mesin audio sintesis Web Audio (tanpa berkas, tanpa lisensi pihak ketiga) | Tested | konteks "running" setelah klik nyata; level keluaran terukur |
| Suara latar ambient generatif (2 suasana: Celestial, Hangat), crossfade antar chord | Tested | level terukur >0 saat nyala, 0 setelah dimatikan; Hangat belum didengar |
| 7 efek: klik, dadu, langkah pion, dealing, flip, reward, notifikasi | Tested | dadu dan reward menghasilkan sinyal terukur; terhubung ke state server (dadu, poin, kartu muncul, reveal) |
| Volume utama/ambient/efek + bisukan semua + tombol Suara di menu | Tested | tersimpan di `bu.audio`; mute → level 0 |
| Audio ducking saat merekam jawaban suara | Tested | duck(true) menurunkan level ±70%; hubungan ke rekaman nyata belum diuji dengan mikrofon |
| Tanpa autoplay (default mati; konteks dibuat setelah gestur) | Tested | |
| Jeda audio saat tab tersembunyi | Implemented | belum diuji |
| Kualitas suara (apakah enak didengar) | Not verified | hanya diukur level, belum didengar manusia |
| Ducking saat panggilan WebRTC, volume suara AI/narasi terpisah, musik berlisensi, audio-reactive visual, spatial audio | Planned | |

## Phase 5 — Immersive Worlds
| Fitur | Status | Catatan |
|---|---|---|
| 6 dunia (Klasik, Aurora, Rosewood, Tengah Malam, Bara Senja, Laut Tenang): warna papan, aurora, dan langit body lewat variabel CSS | Tested | pilihan di Settings mengubah `--world-*` dan `data-world`, tersimpan; unit test jumlah/ambang. Tampilan Laut Tenang terlihat di Album; dunia lain tidak dilihat satu per satu |
| Dunia terbuka dari total Connection Points (0/10/25/40/60/90) | Implemented | ambang diuji unit; pembukaan lewat sesi nyata belum dicoba |
| Album Konstelasi `/album`: satu bintang per kartu (157), per kategori, garis antar bintang yang menyala, detail kartu | Tested | diuji di browser lokal dengan data uji (3 bintang menyala, detail, bintang gelap, ganti kategori); tanpa overflow di 320 px |
| Pencatatan kartu selesai ke album saat laporan sesi tampil (hanya ID kartu, bukan jawaban) | Partial | logika `mergeAlbum` diuji unit; pemanggilan dari `Report` belum dibuktikan dengan menamatkan sesi di browser |
| Bintang berkedip | Implemented | hanya saat ambient aktif dan tab terlihat; mati di reduced motion |
| Tile mystery/memory, dunia dengan aset ilustrasi, peta dunia bercabang, transisi antar dunia | Planned | |

## Phase 6 — Couple Ecosystem
Semua data **lokal di perangkat ini** (localStorage). Tidak ada ruang bersama lintas perangkat.

| Fitur | Status | Catatan |
|---|---|---|
| Couple Room `/space`: nama, tanggal mulai, hitung hari bersama, statistik, tautan | Tested | diuji di browser lokal (34 hari dihitung benar, tersimpan); `daysTogether` diuji unit |
| Memory Jar `/jar`: tambah kenangan + suasana, ambil acak (tanpa mengulang yang terakhir), hapus | Tested | diuji di browser lokal; `pickMemory` diuji unit |
| Storybook `/story`: bab otomatis dari kartu selesai, Connection Points, misi selesai, kenangan; cetak/PDF | Partial | bab Awal + Kenangan terlihat di browser; bab Bintang/Terhubung/Misi hanya diuji lewat unit test `buildChapters`. Catatan jurnal pribadi sengaja tidak dimasukkan. Bukan ringkasan AI |
| Cetak Storybook ke PDF | Implemented | memakai dialog cetak browser; hasil cetak belum dilihat |
| Foto/suara/emoji di kenangan, ilustrasi Storybook, ekspor berkas | Planned | |
| Ruang bersama lintas perangkat (kenangan yang tersinkron ke pasangan) | Blocked | butuh backend, persetujuan kedua pihak, dan keputusan privasi; belum dirancang |

## Belum dibuat (Planned)
Papan isometrik penuh, audio system, Focus Mode, onboarding interaktif, drag and drop, swipe, scratch/hold reveal, tema dunia (6), peta konstelasi, album kartu, Couple Room, Memory Jar, Storybook, mini game tambahan, tema dinamis, lobby romantis.

## Blocked / perlu keputusan
- Aset audio berlisensi jelas belum ada; sistem audio menunggu aset.
- Kenney packs gagal diunduh (bukan zip); aset isometrik/furnitur belum ada.
