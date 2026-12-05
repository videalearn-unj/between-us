import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useFx } from './lib/fx'
import Landing from './pages/Landing'
import Menu from './pages/Menu'

// Halaman selain pintu masuk dimuat saat dibutuhkan (memperkecil JS awal).
const Journal = lazy(() => import('./pages/Journal'))
const Album = lazy(() => import('./pages/Album'))
const Space = lazy(() => import('./pages/Space'))
const Jar = lazy(() => import('./pages/Jar'))
const Story = lazy(() => import('./pages/Story'))
const Local = lazy(() => import('./pages/Local'))
const Online = lazy(() => import('./pages/Online'))
const Room = lazy(() => import('./pages/Room'))
const About = lazy(() => import('./pages/Static').then((m) => ({ default: m.About })))
const Privacy = lazy(() => import('./pages/Static').then((m) => ({ default: m.Privacy })))
const SettingsPage = lazy(() => import('./pages/Static').then((m) => ({ default: m.SettingsPage })))
const Tutorial = lazy(() => import('./pages/Static').then((m) => ({ default: m.Tutorial })))
const Loading = () => <div role="status" aria-label="Memuat halaman" className="min-h-screen grid place-items-center"><div className="skeleton w-40 h-6" /></div>

export default function App() {
  const [online, setOnline] = useState(navigator.onLine)
  const { pathname } = useLocation()
  const { rich } = useFx()
  useEffect(() => { const on = () => setOnline(true), off = () => setOnline(false); addEventListener('online', on); addEventListener('offline', off); return () => { removeEventListener('online', on); removeEventListener('offline', off) } }, [])
  return (
    <>
    {!online && <div role="status" className="bg-[var(--color-elev)] text-center text-sm py-2">Kamu sedang offline. Play Together tetap bisa dipakai; permainan online butuh internet.</div>}
    <motion.div key={pathname} initial={rich ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/online" element={<Online />} />
      <Route path="/join/:roomId" element={<Online />} />
      <Route path="/room/:roomId" element={<Room />} />
      <Route path="/journal" element={<Journal />} />
      <Route path="/album" element={<Album />} />
      <Route path="/space" element={<Space />} />
      <Route path="/jar" element={<Jar />} />
      <Route path="/story" element={<Story />} />
      <Route path="/local" element={<Local />} />
      <Route path="/tutorial" element={<Tutorial />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/about" element={<About />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </motion.div>
    </>
  )
}
