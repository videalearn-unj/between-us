# Design System

Sumber kebenaran: `src/styles.css` (token `@theme`) dan `src/lib/cosmetics.ts` (dunia). Dokumen ini mencatat apa yang **ada di kode**; kontras warna belum diukur dengan alat otomatis.

## Warna (token Tailwind v4 `@theme`)
| Token | Nilai | Fungsi |
|---|---|---|
| `--color-bg` | #17141F | latar dasar |
| `--color-surface` | #211929 | kartu/panel |
| `--color-elev` | #35283F | hover, elevasi |
| `--color-rose` / `rose-soft` | #A55278 / #EAB4CF | aksi utama, aksen hangat |
| `--color-lav` / `lav-soft` | #6C579E / #C3ADE6 | pilihan aktif, orb LUNA |
| `--color-gold` | #D7B77B | poin, sorotan petak aktif |
| `--color-cream` | #FFF4EF | teks utama |
| `--color-muted` | #BAADC2 | teks sekunder |
| `--color-teal` | #477D7D | aksen kategori Perspective |
| `--color-ok` / `--color-err` | #94D3A7 / #E391A1 | status berhasil / galat |

Warna kategori kartu (`src/lib/meta.ts`): Deep Talk #A55278, Mind Reader #6C579E, Perspective #477D7D, Emotional Check #4F6FA8, Love Challenge #D7B77B, Wild Card #B98A93. Kategori selalu disertai singkatan teks (DT, MR, …) sehingga makna tidak hanya bergantung warna.

## Dunia (tema dinamis)
Enam dunia di `THEMES`, dibuka lewat total Connection Points (0/10/25/40/60/90): Klasik, Aurora, Rosewood, Tengah Malam, Bara Senja, Laut Tenang. Dunia terpilih menulis variabel CSS `--world-a`, `--world-b`, `--world-c`, `--world-sky` dan `data-world` pada `<html>` (`applyWorld()`); `Aurora` dan `body` membacanya, papan memakai `bg/path/border`. Hanya dekorasi.

## Tipografi
Display: Playfair Display (500/700), cadangan Cormorant Garamond/serif. Isi: Plus Jakarta Sans (400-700), cadangan system-ui. Angka tabular (`tabular-nums`). Font dimuat dari Google Fonts (permintaan eksternal; lihat ASSET_MANIFEST).

## Komponen CSS
| Kelas | Fungsi |
|---|---|
| `.card` | panel (surface, border tipis, radius 20 px) |
| `.btn`, `.btn-primary`, `.btn-ghost` | tombol (tinggi sentuh ≥44 px) |
| `.chip` | pilihan; `aria-pressed="true"` = aktif; tinggi min 44 px |
| `.glass` | dialog kaca; menurun ke warna solid jika `backdrop-filter` tak didukung |
| `.foil` | border holografik conic + kilap pointer (kartu Play Online) |
| `.skeleton` | placeholder memuat (shimmer) |
| `.orb`, `.orb-ring` | orb LUNA (idle/processing/responding/unavailable) |
| `.hop`, `.tile-active`, `.twinkle` | pion melompat, petak aktif, bintang berkedip |
| `.no-print` | disembunyikan saat cetak |

Efek lapisan: film grain statis (`body::after`, opacity .05), aurora (`Aurora.tsx`), parallax landing (`Celestial.tsx`).

## Aturan interaksi
- Target sentuh: tombol dan chip ≥44 px; checkbox 24 px; slider min 24 px (WCAG 2.2 SC 2.5.8 minimum 24).
- Fokus: `:focus-visible` outline 3 px emas, offset 2 px.
- Semua elemen interaktif punya nama aksesibel; kartu/papan dekoratif `aria-hidden`.
- Gerak: lihat `MOTION_SYSTEM.md`. "Kurangi gerak" dan `prefers-reduced-motion` mematikan animasi CSS dan animasi Motion; preset Performance mematikan grain, partikel, parallax, dan kemiringan papan.
- Overlay dekoratif tidak memakai exit animation; dialog bisa ditutup dengan Escape.
- Teks netral: tanpa diagnosis, skor kecocokan, atau penilaian hubungan.

## Belum ada
Token spasi/durasi/easing sebagai modul kode, mode terang, komponen dokumentasi visual (Storybook UI), audit kontras otomatis.
