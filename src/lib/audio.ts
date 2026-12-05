import { useEffect, useState } from 'react'

/**
 * Mesin audio orisinal berbasis Web Audio API: semua suara disintesis di perangkat (tanpa berkas audio, tanpa lisensi pihak ketiga).
 * Tidak ada autoplay: AudioContext baru dibuat setelah gestur pengguna (nyalakan suara latar atau efek pertama setelah interaksi).
 */
export type Mood = 'celestial' | 'warm'
export interface AudioSettings { master: number; sfx: number; ambient: number; muted: boolean; ambientOn: boolean; mood: Mood }
export type Sfx = 'click' | 'dice' | 'step' | 'deal' | 'flip' | 'reward' | 'notify'

const KEY = 'bu.audio'
const DEFAULTS: AudioSettings = { master: 0.7, sfx: 0.8, ambient: 0.5, muted: false, ambientOn: false, mood: 'celestial' }
const clamp = (n: unknown, d: number) => (typeof n === 'number' && n >= 0 && n <= 1 ? n : d)
const CHORDS: Record<Mood, number[][]> = {
  celestial: [[110, 164.81, 220, 277.18], [98, 146.83, 196, 246.94], [87.31, 130.81, 174.61, 220]],
  warm: [[130.81, 164.81, 196, 246.94], [116.54, 146.83, 174.61, 220], [98, 123.47, 146.83, 196]],
}

export function loadAudio(): AudioSettings {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<AudioSettings>
    return { master: clamp(r.master, DEFAULTS.master), sfx: clamp(r.sfx, DEFAULTS.sfx), ambient: clamp(r.ambient, DEFAULTS.ambient), muted: r.muted === true, ambientOn: r.ambientOn === true, mood: r.mood === 'warm' ? 'warm' : 'celestial' }
  } catch { return { ...DEFAULTS } }
}

let ctx: AudioContext | undefined
let master: GainNode, sfxG: GainNode, ambG: GainNode, duckG: GainNode, analyser: AnalyserNode
let noise: AudioBuffer | undefined
let pad: { stop: () => void } | undefined
let ducked = 0
let cfg = loadAudio()

const emit = () => dispatchEvent(new Event('bu-audio'))
function apply() {
  if (!ctx) return
  const t = ctx.currentTime
  master.gain.setTargetAtTime(cfg.muted ? 0 : cfg.master, t, 0.05)
  sfxG.gain.setTargetAtTime(cfg.sfx, t, 0.05)
  ambG.gain.setTargetAtTime(cfg.ambient * 0.5, t, 0.2)
  duckG.gain.setTargetAtTime(ducked > 0 ? 0.15 : 1, t, 0.3)
}

function ensure(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain(); sfxG = ctx.createGain(); ambG = ctx.createGain(); duckG = ctx.createGain(); analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    sfxG.connect(master); ambG.connect(duckG); duckG.connect(master); master.connect(analyser); analyser.connect(ctx.destination)
    apply()
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) void ctx.suspend(); else void ctx.resume() })
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume().catch(() => undefined)
  return ctx
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', slideTo?: number, delay = 0) {
  const c = ensure(); if (!c) return
  const t = c.currentTime + delay
  const o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(sfxG); o.start(t); o.stop(t + dur + 0.05)
}
function burst(dur: number, vol: number, f0: number, f1: number, delay = 0) {
  const c = ensure(); if (!c) return
  if (!noise) { noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const t = c.currentTime + delay
  const s = c.createBufferSource(); s.buffer = noise
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur)
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f); f.connect(g); g.connect(sfxG); s.start(t); s.stop(t + dur + 0.05)
}

export function sfx(name: Sfx): void {
  if (cfg.muted) return
  try {
    switch (name) {
      case 'click': tone(720, 0.07, 0.25, 'triangle', 520); break
      case 'step': tone(330, 0.09, 0.2, 'sine', 440); break
      case 'deal': burst(0.22, 0.5, 600, 2400); break
      case 'flip': burst(0.16, 0.45, 2800, 700); tone(520, 0.1, 0.12, 'triangle', 780, 0.12); break
      case 'notify': tone(660, 0.12, 0.25); tone(880, 0.18, 0.25, 'sine', undefined, 0.1); break
      case 'reward': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.35, 0.22, 'sine', undefined, i * 0.09)); break
      case 'dice': for (let i = 0; i < 6; i++) { burst(0.05, 0.5 - i * 0.05, 1800 - i * 150, 900, i * 0.1); tone(140 - i * 8, 0.06, 0.25 - i * 0.03, 'sine', 80, i * 0.1) } tone(90, 0.22, 0.4, 'sine', 50, 0.62); break
    }
  } catch { /* audio opsional */ }
}

function startPad(mood: Mood) {
  const c = ensure(); if (!c) return
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(1, c.currentTime + 2.5)
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900
  g.connect(lp); lp.connect(ambG)
  const nodes: OscillatorNode[] = []
  let step = 0
  const voices = [0, 1, 2, 3].map((i) => {
    const o = c.createOscillator(), vg = c.createGain(), lfo = c.createOscillator(), lg = c.createGain()
    o.type = i % 2 ? 'sine' : 'triangle'; o.detune.value = (i - 1.5) * 5
    vg.gain.value = 0.13; lfo.frequency.value = 0.07 + i * 0.03; lg.gain.value = 0.06
    lfo.connect(lg); lg.connect(vg.gain)
    o.connect(vg); vg.connect(g)
    o.start(); lfo.start(); nodes.push(o, lfo)
    return o
  })
  const setChord = () => { const ch = CHORDS[mood][step % CHORDS[mood].length]; voices.forEach((o, i) => o.frequency.setTargetAtTime(ch[i], c.currentTime, 2.5)); step++ }
  setChord()
  const timer = window.setInterval(setChord, 12000)
  pad = {
    stop: () => {
      clearInterval(timer)
      const t = c.currentTime
      g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.5)
      window.setTimeout(() => { nodes.forEach((n) => { try { n.stop() } catch { /* sudah berhenti */ } n.disconnect() }); g.disconnect(); lp.disconnect() }, 2500)
    },
  }
}

export function setAudio(patch: Partial<AudioSettings>): void {
  const prevMood = cfg.mood, prevOn = cfg.ambientOn
  cfg = { ...cfg, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch { /* opsional */ }
  if (cfg.ambientOn) {
    ensure()
    if (!pad) startPad(cfg.mood)
    else if (prevMood !== cfg.mood) { pad.stop(); startPad(cfg.mood) }
  } else if (prevOn && pad) { pad.stop(); pad = undefined }
  apply(); emit()
}

/** Turunkan musik/ambient saat suara penting aktif (rekaman, panggilan). Dipanggil berpasangan: duck(true) lalu duck(false). */
export function duck(on: boolean): void { ducked = Math.max(0, ducked + (on ? 1 : -1)); apply() }

/** Level keluaran 0..1 (RMS) untuk pengujian. Bukan untuk menilai emosi. */
export function outputLevel(): number {
  if (!ctx) return 0
  const d = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(d)
  return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length)
}
export const audioState = () => ({ ctx: ctx?.state, ambient: !!pad, ducked, cfg })

export function useAudio(): AudioSettings {
  const [a, setA] = useState(cfg)
  useEffect(() => { const u = () => setA({ ...cfg }); addEventListener('bu-audio', u); return () => removeEventListener('bu-audio', u) }, [])
  return a
}

/** Hook uji dari konsol (hanya membaca status dan memicu efek). */
;(globalThis as unknown as { __bu_audio?: unknown }).__bu_audio = { outputLevel, audioState, sfx, setAudio, duck }
