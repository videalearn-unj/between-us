// Build untuk GitHub Pages (subpath /between-us/). Hasil di dist-pages/. Tidak menyentuh dist/ (dipakai Cloudflare).
// Pakai: node scripts/build-pages.mjs   (opsional: VITE_API_BASE=https://<worker>.workers.dev untuk menyambungkan mode Online)
import { execSync } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const base = process.env.PAGES_BASE ?? '/between-us/'
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('PAGES_BASE harus diawali dan diakhiri "/"')
const out = 'dist-pages'
execSync(`npx vite build --outDir ${out} --emptyOutDir`, { stdio: 'inherit', env: { ...process.env, PAGES_BASE: base } })

// Manifest PWA: path absolut ke root domain akan menabrak situs lain di domain yang sama, jadi diarahkan ke subpath.
const mf = `${out}/manifest.webmanifest`
if (existsSync(mf)) {
  const m = JSON.parse(readFileSync(mf, 'utf8'))
  m.start_url = `${base}menu`; m.scope = base
  m.icons = (m.icons ?? []).map((i) => ({ ...i, src: base + String(i.src).replace(/^\//, '') }))
  writeFileSync(mf, JSON.stringify(m, null, 2))
}
rmSync(`${out}/sw.js`, { force: true }) // service worker tidak didaftarkan di subpath
copyFileSync(`${out}/index.html`, `${out}/404.html`) // fallback SPA: tautan langsung ke /between-us/menu dll.
writeFileSync(`${out}/.nojekyll`, '')
console.log(`OK: ${out}/ siap (base ${base}, API ${process.env.VITE_API_BASE ?? '(tidak ada: Online dinonaktifkan)'})`)
