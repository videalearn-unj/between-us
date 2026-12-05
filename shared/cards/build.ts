import type { Card, Category, Depth, Domain, Interaction } from '../types'

export const EMOTIONS = ['Bahagia', 'Tenang', 'Disayangi', 'Bersyukur', 'Cemas', 'Sedih', 'Bingung', 'Frustrasi', 'Cemburu', 'Kewalahan', 'Lainnya', 'Lebih baik tidak menjawab']

export interface Row {
  t: string; d: Depth; p: string; k: Interaction; dom: Domain; ins: string; disc: string
  o?: string[]; g?: { label: string; options: string[] }[]; tags?: string[]; m?: number; ref?: string; my?: boolean
}

const INSTRUCTION: Record<Interaction, string> = {
  text: 'Tulis jawabanmu secara pribadi. Jawaban baru dibuka setelah kalian berdua mengunci.',
  choice: 'Pilih satu. Pilihan dibuka bersamaan setelah kalian berdua memilih.',
  this_or_that: 'Pilih salah satu tanpa melihat pilihan pasangan. Dibuka bersamaan.',
  multi: 'Pilih satu atau lebih. Pilihan dibuka bersamaan setelah kalian berdua mengunci.',
  emotion: 'Pilih emosi yang paling dekat dengan yang kamu rasakan. Boleh memilih untuk tidak menjawab.',
  guess: 'Pemain yang sedang giliran memilih jawaban tentang dirinya. Pasangannya menebak. Dibuka bersamaan.',
  dream_date: 'Susun kencan impianmu: pilih satu dari tiap kelompok. Rencana dibuka bersamaan, lalu gabungkan.',
  priority: 'Urutkan dari yang paling penting bagimu ke yang paling tidak. Seret atau pakai tombol naik/turun. Urutan dibuka bersamaan.',
  conversation: 'Bicarakan langsung, lewat telepon, atau panggilan suara. Tekan Selesai ketika kalian sudah selesai.',
}

export function build(category: Category, prefix: string, rows: Row[]): Card[] {
  return rows.map((r, i) => ({
    id: `${prefix}-${String(i + 1).padStart(2, '0')}`,
    category, title: r.t, depth: r.d, prompt: r.p, instruction: INSTRUCTION[r.k], interactionType: r.k,
    answerOptions: r.k === 'emotion' ? EMOTIONS : r.o, answerGroups: r.g,
    playerRoles: r.k === 'guess' ? 'self_and_guess' : 'both',
    estimatedDuration: r.m ?? (r.d === 'light' ? 3 : 5), psychologicalDomain: r.dom,
    theoryReferenceId: r.ref, staticInsight: r.ins, discussionPrompt: r.disc,
    mystery: r.my || undefined, sensitivityTags: r.tags ?? [], skipAllowed: true, aiEligible: r.k !== 'conversation', contentVersion: 1,
  }))
}
