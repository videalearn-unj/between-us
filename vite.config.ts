import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages: PAGES_BASE=/between-us/ ; Cloudflare dan lokal: "/" (default).
  base: process.env.PAGES_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8787', ws: true } } },
  test: { include: ['tests/**/*.test.ts'] },
})
