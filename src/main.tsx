import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles.css'
import { loadSettings, applySettings } from './lib/settings'
import { applyWorld } from './lib/cosmetics'
import { BASE, HOSTED_ELSEWHERE } from './lib/base'

// Setelah deploy baru, tab lama bisa meminta file ber-hash yang sudah diganti. Muat ulang sekali (maks. 1x/menit); /local dikecualikan agar permainan satu perangkat tidak hilang.
window.addEventListener('vite:preloadError', (e) => {
  if (location.pathname.endsWith('/local')) return
  const KEY = 'bu.reloadedAt', last = Number(sessionStorage.getItem(KEY) ?? 0)
  if (Date.now() - last < 60_000) return
  e.preventDefault(); sessionStorage.setItem(KEY, String(Date.now())); location.reload()
})
applySettings(loadSettings())
try { applyWorld() } catch { /* dunia opsional */ }
// Service worker hanya untuk build di root domain (Cloudflare); di subpath/GitHub Pages dilewati karena path cache-nya absolut.
if ('serviceWorker' in navigator && import.meta.env.PROD && !HOSTED_ELSEWHERE) window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => undefined))
// Play Together harus tetap bisa dibuka offline: unduh chunk-nya saat idle agar masuk cache service worker.
if (import.meta.env.PROD) window.addEventListener('load', () => (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 3000)))(() => { void import('./pages/Local').catch(() => undefined) }))
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter basename={BASE}><App /></BrowserRouter></StrictMode>)
