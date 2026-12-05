import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Shell({ title, children, back = '/menu' }: { title?: string; children: ReactNode; back?: string }) {
  return (
    <div className="min-h-screen p-4 md:p-8" style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}>
      <div className="max-w-xl mx-auto">
        <Link to={back} className="text-sm text-[var(--color-muted)] inline-flex items-center min-h-11">← Kembali</Link>
        {title && <h1 className="font-display text-3xl mb-4">{title}</h1>}
        {children}
      </div>
    </div>
  )
}
