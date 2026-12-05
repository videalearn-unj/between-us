# BETWEEN US — The Psychology of Love

Web game papan untuk dua pemain (pasangan). **Phase 1 (MVP tanpa AI)**, biaya **Rp0**.

## Arsitektur
- `shared/` — engine murni TypeScript (state machine, dadu, dek, laporan), 90 kartu, skema zod. Dipakai server **dan** Local Play.
- `worker/` — Cloudflare Worker + Durable Object `Room` (1 objek = 1 ruangan). Server berwenang atas dadu, giliran, poin, dan pembukaan jawaban. Jawaban rahasia tidak dikirim ke pasangan sebelum reveal.
- `src/` — React + Vite + Tailwind. Worker juga menyajikan hasil build (`dist/`) sehingga cukup satu deploy.
- Ruangan dihapus otomatis 24 jam setelah aktivitas terakhir (Durable Object alarm).

## Menjalankan lokal
```powershell
npm install
npm run build
npx wrangler dev --port 8787     # buka http://127.0.0.1:8787
```
Uji dua pemain: buka dua jendela (satu biasa, satu incognito), buat ruangan di satu, tempel tautan undangan di yang lain.

## Tes
```powershell
npm test                                          # unit: engine, kartu, laporan
node --experimental-strip-types tests/e2e-two-players.mjs   # integrasi WebSocket (wrangler dev harus jalan)
```

## Deploy gratis
1. Buat akun Cloudflare gratis (tanpa kartu), `npx wrangler login`.
2. `npm run build && npx wrangler deploy`.
Durable Objects memakai backend SQLite (tersedia di paket Free). **Periksa batas paket Free Cloudflare terbaru** sebelum dipakai rutin.

## Status Phase 1
Sudah diuji: engine (17 tes), alur dua pemain lewat WebSocket sungguhan di `wrangler dev`, tampilan 375 px dan desktop.
Belum diuji: deploy ke Cloudflare asli, iOS Safari/Android, tes E2E Playwright, pembacaan layar.

## Phase 2: LUNA (Smart Companion)
- **Mode**: host memilih Classic (tanpa AI) atau Smart Companion di lobi. Keduanya wajib mencentang persetujuan AI; bisa dicabut kapan saja.
- **Data ke AI**: hanya jawaban yang sudah dibuka untuk kedua pemain, hanya saat diminta (tombol), dengan label anonim player1/player2. Obrolan tidak pernah dikirim. Jawaban dibungkus sebagai data tidak tepercaya.
- **Validasi**: respons wajib JSON sesuai skema, tanpa HTML, setiap klaim punya sumber jawaban, referensi hanya dari `shared/psychology.ts`. JSON tidak valid diulang sekali, lalu fallback.
- **Fallback**: penyedia gagal/timeout (12 dtk) memunculkan insight statis kartu; permainan tetap jalan.
- **Keselamatan**: kata kunci kekerasan/bahaya memicu pesan dukungan tanpa memanggil AI.
- **Kuota**: `AI_MAX_PER_ROOM` (default 8) permintaan per ruangan, jeda 3 dtk antar permintaan.
- **Ringkasan akhir**: dibuat hanya setelah kedua pemain menyetujui.
- **Our Space** (`/journal`): jurnal dan misi pribadi di localStorage perangkat, tidak dikirim ke server.

### Mengaktifkan AI sungguhan
Default `AI_PROVIDER=mock` (Demo Mode, tanpa jaringan). Untuk Gemini (ada tier gratis, periksa batas terbarunya) atau OpenAI, isi `AI_PROVIDER` dan `AI_MODEL` (nama model tidak ditanam di kode) di `wrangler.toml` [vars]. Kunci disimpan sebagai secret, bukan di repo:

```powershell
# lokal: buat .dev.vars berisi AI_API_KEY=<kunci>
npx wrangler secret put AI_API_KEY   # produksi
```

Tes tambahan: `tests/e2e-luna.mjs` (mock) dan `tests/e2e-luna-fallback.mjs` (jalankan wrangler dengan `--var AI_PROVIDER:openai --var AI_MODEL:x --var AI_API_KEY:k --var AI_BASE_URL:http://127.0.0.1:9`).

## Phase 3: Suara
- **Jawab dengan suara** di kartu bertipe teks: centang persetujuan (mikrofon + kirim rekaman untuk ditranskripsi), tekan Mulai rekam, indikator merekam tampil, Berhenti, putar ulang, Ubah jadi teks, lalu koreksi transkrip di kolom jawaban sebelum dikunci.
- **Privasi**: tidak merekam otomatis, maksimal 90 detik, mikrofon dimatikan saat berhenti, rekaman dibuang dari browser setelah transkripsi, dan server tidak menyimpan audio.
- **Endpoint** `POST /api/rooms/:id/transcribe`: wajib token anggota ruangan, maks ~1,5 MB, kuota `AI_MAX_VOICE_PER_ROOM` (default 10) per ruangan.
- **Penyedia**: `STT_PROVIDER=mock` (default, transkrip contoh berlabel Demo) atau `workersai` (Whisper di Workers AI, ada jatah gratis harian; periksa batas terbaru). Untuk `workersai`, isi `STT_MODEL` dan aktifkan binding `[ai]` di `wrangler.toml`. Binding itu membuat `wrangler dev` butuh login Cloudflare.
- **Fallback**: izin ditolak, browser tidak didukung, kuota habis, atau transkripsi gagal memunculkan pesan jelas dan pemain tetap bisa mengetik atau bicara langsung.
- **Narasi LUNA** (opsional): tombol Bacakan memakai speech synthesis bawaan browser, tanpa server.
- Tes: `tests/e2e-voice.mjs` (autentikasi, ukuran, kuota, mock).

## Phase 4: Panggilan, PWA, kosmetik
- **Panggilan suara WebRTC 1:1**: tombol di ruangan, tetap tersambung saat lobi pindah ke permainan. Signaling lewat WebSocket ruangan (`{t:'rtc'}`), audio langsung antar perangkat. Ada mute dan akhiri; penolakan dan akhir panggilan diteruskan ke pasangan.
- **STUN/TURN**: default `stun:stun.l.google.com:19302`. TURN opsional lewat env `TURN_URL`, `TURN_USERNAME`, `TURN_CREDENTIAL` (secret Worker); kredensial hanya dikirim ke anggota ruangan lewat `GET /api/rooms/:id/ice`. Tanpa TURN, panggilan bisa gagal di jaringan ketat (NAT simetris).
- **PWA**: manifest, ikon, `sw.js` (hanya cache app shell, tidak pernah `/api`), banner offline.
- **Kosmetik**: tema papan (Classic, Aurora 10 poin, Rosewood 25 poin) dan skin dadu (Numeral 5 poin) dibuka dari total Connection Points seumur hidup di perangkat ini. Tanpa streak atau hukuman.
- **Dream Date Builder** (tipe kartu `dream_date`): tiap pemain memilih satu opsi per kelompok (tempat, makanan, aktivitas, suasana) secara rahasia, dibuka bersamaan dengan ringkasan kecocokan. Validasi di engine (server).
- Tes: `tests/e2e-rtc.mjs` (relay signaling dan ICE).

## Motion dan grafis (Motion for React)
- **Preset grafis** (Settings): Performance (tanpa partikel/parallax), Balanced (default, ambient ringan, 24 partikel desktop / 10 mobile), Cinematic (parallax pointer, 56/20 partikel, konfeti). Disimpan di `localStorage` kunci `bu.settings`.
- **Selalu menang atas preset**: "Kurangi gerak animasi" dan `prefers-reduced-motion`. Animasi ambient dijeda saat tab tersembunyi. Parallax hanya di perangkat pointer halus dan lebar 768 px ke atas; tidak memakai sensor gerak.
- **Landing**: 4 lapisan (gradien, bintang berkelip, bulan, rasi) dengan kedalaman berbeda, kartu melayang dengan tilt 3D. Tombol tidak pernah ikut bergerak.
- **Permainan**: pion melangkah satu petak demi satu menuju posisi dari server, petak aktif disorot, poin menghitung naik ke nilai persis dari server, kartu terbuka berputar 3D, bar laporan tumbuh, hati muncul saat laporan (Cinematic). Hasil dadu tetap ditentukan server; animasi hanya mengikuti state.
- **LUNA**: orb punya state idle, processing, responding, unavailable sesuai status asli. Waveform jawaban suara memakai level mikrofon sungguhan dan hanya tampil saat benar-benar merekam.
- Kode: `src/lib/fx.ts`, `src/lib/settings.ts`, `src/components/Celestial.tsx`, `AnimatedNumber.tsx`, `HeartBurst.tsx`.
- **Tambahan**: kipas dek dengan animasi kocok tiap awal giliran (dekoratif, tidak menentukan kartu), kilau saat Connection Points naik, skeleton loading saat menyambung ke ruangan, glass pada dialog jeda.
- **Intro sinematik** di awal sesi (Balanced dan Cinematic saja): kedua avatar muncul, otomatis hilang dalam ±3 detik atau lewati lewat tombol. Avatar pemain giliran memakai `layoutId` (shared element) menuju header. Tanpa exit animation supaya overlay tidak bisa macet; sebelumnya versi dengan exit animation sempat menutupi layar saat diuji, lalu diperbaiki.
- **Belum dibuat** dari brief 30 efek: animasi karakter, dadu 3D penuh, glassmorphism luas. Transisi halaman hanya opacity. Perpindahan avatar shared element belum saya lihat secara visual, hanya intro dan lewati/auto-hilang yang dites.
- **Performa**: FPS belum diukur, jadi tidak ada klaim 60 FPS. Halaman dimuat lazy; JS utama 388 KB (gzip 129 KB). Detail di `docs/PERFORMANCE_REPORT.md`.

## Brief UI/UX lanjutan (Phase 1-7)
Rincian jujur per fitur (Tested / Implemented / Partial / Planned / Blocked) ada di `docs/`:
- `FEATURE_MATRIX.md`: status tiap fitur. `IMPLEMENTATION_ROADMAP.md`: urutan fase. `MOTION_SYSTEM.md`, `PERFORMANCE_REPORT.md`, `TESTING_REPORT.md`.
- **Phase 2-3**: papan berlapis + dadu 3D CSS, Focus Mode, onboarding, Priority Match (drag-drop), Mystery Card (scratch).
- **Phase 4**: audio sintesis Web Audio (ambient, 7 efek, ducking saat merekam), diatur di Settings. Tidak ada autoplay.
- **Phase 5**: 6 dunia (tema papan dan latar) dan Album Konstelasi `/album`.
- **Phase 6**: Our Space `/space`, Memory Jar `/jar`, Storybook `/story`. Semua lokal di perangkat; tidak ada sinkronisasi pasangan.
- **Tes**: 33 unit; empat suite e2e.
- Spesifikasi dan sistem desain: `ADVANCED_UIUX_SPEC.md`, `DESIGN_SYSTEM.md`, `ASSET_MANIFEST.md` (ringkasan; daftar berkas rinci di `public/assets/ASSET_MANIFEST.md`).

## Kredit
Avatar, emosi, dan ikon memakai Twemoji (CC BY 4.0), lihat `public/assets/licenses/` dan halaman About.

## Batasan yang diketahui
- Efek motion belum diuji di perangkat seluler nyata; flip kartu, laporan, dan orb LUNA diperiksa lewat kode dan probe DOM, bukan perekaman visual. Layout landing di 375 px diperiksa: tanpa overflow horizontal.
- Panggilan suara hanya diuji dua tab di satu mesin (kandidat host) dengan mikrofon palsu; TURN, jaringan berbeda, dan perangkat seluler nyata belum diuji. Panggilan video belum ada.
- Service worker/PWA belum terverifikasi di browser: panel browser pengujian menolak pendaftaran SW. Uji di Chrome sungguhan sebelum mengandalkan mode offline atau pemasangan.
- Dream Date baru 1 kartu; kosmetik hanya warna dan gaya dadu, tanpa ilustrasi khusus.
- Belum ada: jurnal bersama, riwayat sesi lintas perangkat, tautan akun (butuh penyimpanan permanen), PDF asli (hanya cetak browser).
- AI sungguhan (Gemini/OpenAI) belum diuji dengan kunci nyata; yang teruji: mock, jalur gagal/fallback, validasi.
- Deteksi keselamatan hanya kata kunci sederhana (bisa meleset atau salah picu).
- Jurnal/misi hilang jika data browser dihapus.
- Avatar memakai emoji hewan, bukan ilustrasi SVG orisinal.
- Identitas = token anonim di localStorage; jika dihapus, kursi tidak bisa dipulihkan.
- "Tinggalkan ruangan" hanya melupakan kursi di perangkat ini; kursi di server tetap sampai ruangan kedaluwarsa.
- Kode undangan pendek belum ada; hanya tautan berentropi tinggi (16 karakter).
- Tidak ada rate limit tingkat IP untuk pembuatan ruangan.
- Bank kartu baru 151 dari target 300 (target tidak tercapai); belum ditinjau editorial oleh psikolog.
- Transkripsi Whisper asli (Workers AI) belum diuji; nama model dan format input harus diverifikasi. UI suara diuji dengan stub MediaRecorder, belum dengan mikrofon nyata atau iOS Safari.
- Tidak ada pelatihan khusus aksen/bahasa daerah; transkrip bisa salah, makanya wajib dikoreksi pemain.
