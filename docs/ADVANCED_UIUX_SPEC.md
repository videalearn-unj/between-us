# Advanced UI/UX Spec

Spesifikasi hasil implementasi (bukan rencana) untuk brief "Master Advanced UI/UX, Motion Design & Immersive Game Experience". Status per fitur yang jujur ada di `FEATURE_MATRIX.md`; urutan fase di `IMPLEMENTATION_ROADMAP.md`.

## Prinsip yang dipegang
1. **Server berwenang.** Dadu, posisi, kartu, jawaban rahasia, dan reveal ditentukan server (Durable Object + engine di `shared/`). Animasi dan audio hanya memvisualkan state; tidak pernah menentukan hasil.
2. **Fitur tetap lengkap tanpa efek.** Preset Performance, "Kurangi gerak", dan `prefers-reduced-motion` mematikan gerak dekoratif tanpa menghilangkan fungsi. Tombol "Lewati animasi" ada di papan.
3. **Tanpa autoplay.** Audio mati secara default dan baru berbunyi setelah pemain menyalakannya.
4. **Tanpa klaim klinis.** Tidak ada diagnosis, skor kecocokan, atau deteksi kebohongan. Laporan menyatakan batasannya.
5. **Privasi.** Jawaban rahasia tidak dikirim ke lawan sebelum keduanya mengunci. Jurnal, album, toples kenangan, dan Storybook hanya di perangkat (localStorage); tidak ada sinkronisasi pasangan. Rekaman suara dibuang setelah transkripsi.
6. **Tanpa fitur palsu.** Fitur yang belum ada dicatat Planned/Blocked, bukan dibuat sebagai tombol mati.
7. **Biaya Rp0.** Cloudflare Workers + Durable Objects; audio disintesis di perangkat; tanpa layanan berbayar wajib.

## Peta layar (rute)
| Rute | Layar | Fase |
|---|---|---|
| `/` | Landing (parallax 4 lapis, kartu melayang) | 1 |
| `/menu` | Bento Grid: Play Online, Play Together, Our Space, Album, How to Play; Suara, Settings, Privasi | 1, 4 |
| `/online`, `/join/:id`, `/room/:id` | Lobi dan permainan online (+ LUNA, suara, panggilan) | ada sebelumnya, 2-4 |
| `/local` | Play Together (satu perangkat) | ada sebelumnya, 2-3 |
| `/tutorial`, `/privacy`, `/about`, `/settings` | statis dan pengaturan (grafis, suara, dunia, dadu) | 1, 4, 5 |
| `/journal` | jurnal dan misi pribadi | ada sebelumnya |
| `/album` | Album Konstelasi | 5 |
| `/space`, `/jar`, `/story` | Our Space, Memory Jar, Storybook | 6 |

## Pengalaman permainan
- **Papan**: petak berlapis dengan tanda arah, kemiringan 2.5D (otomatis datar di layar sempit), pion melangkah per petak dan melompat, bayangan; mode datar bisa dipilih.
- **Dadu**: kubus CSS 3D; sisi yang menghadap cocok dengan hasil server (diuji 5/5).
- **Kartu**: dealing dari atas, flip 3D saat reveal. Tipe: teks, pilihan, multi, emosi, this-or-that, tebak, percakapan, Dream Date, **Priority Match** (urutkan lewat seret atau tombol naik/turun), dan **Mystery Card** (lapisan gosok kosmetik dengan tombol alternatif).
- **Focus Mode**: menyembunyikan papan dan dadu saat kartu aktif (tombol Fokus atau F).
- **Onboarding**: panduan interaktif 5 langkah, bisa dilewati dan diulang.
- **Audio**: ambient generatif (Celestial/Hangat), 7 efek, ducking saat merekam; volume dan bisu di Settings dan menu.
- **LUNA**: orb 4 state sesuai status asli; ringkasan hanya dengan persetujuan kedua pemain.

## Ekosistem pasangan (lokal)
Dunia (6 tema), Album Konstelasi (157 bintang), Our Space (nama, hitungan hari), Memory Jar (kenangan teks, ambil acak), Storybook (bab otomatis, cetak PDF lewat dialog browser).

## Aksesibilitas
Target sentuh ≥44 px (checkbox/slider ≥24 px), fokus terlihat, nama aksesibel pada semua kontrol di rute yang diaudit (320 px), dialog dapat ditutup dengan Escape, kategori tidak hanya mengandalkan warna. Belum diuji dengan pembaca layar dan alat kontras.

## Di luar cakupan / belum ada
Papan isometrik penuh dan tile baru (mystery/memory; butuh perubahan engine), swipe dan hold-to-reveal, mini game tambahan, animasi karakter 3D, ilustrasi per dunia, musik/narasi berlisensi, ducking panggilan WebRTC, sinkronisasi Memory Jar ke pasangan, switcher bahasa, video call. Pengukuran FPS/Lighthouse dan uji perangkat nyata belum dilakukan.
