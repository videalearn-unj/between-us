/** Alamat dasar aplikasi dan API. Default (Cloudflare Workers): base "/" dan API di origin yang sama. Build GitHub Pages: base "/between-us/" dan `VITE_API_BASE` menunjuk ke Worker. */
export const BASE: string = import.meta.env.BASE_URL
const API: string = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '').replace(/\/$/, '')
/** True jika aplikasi disajikan dari subpath atau memakai backend di origin lain (mis. GitHub Pages). */
export const HOSTED_ELSEWHERE = BASE !== '/' || API !== ''
/** Mode Online butuh backend. Di subpath (GitHub Pages) tanpa `VITE_API_BASE`, tidak ada backend: fitur lokal tetap jalan, Online dinonaktifkan dengan keterangan. */
export const ONLINE_AVAILABLE = !(BASE !== '/' && API === '')
export const asset = (p: string): string => BASE + p.replace(/^\//, '')
export const apiUrl = (p: string): string => API + p
export const wsUrl = (p: string): string => (API ? API.replace(/^http/, 'ws') : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`) + p
/** Tautan absolut ke halaman di aplikasi ini (untuk undangan). */
export const pageUrl = (p: string): string => `${location.origin}${BASE}${p.replace(/^\//, '')}`
