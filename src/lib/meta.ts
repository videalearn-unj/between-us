import type { Category, Domain } from '../../shared/types'
export const CAT: Record<Category, { name: string; color: string; text: string; abbr: string }> = {
  deep_talk: { name: 'Deep Talk', color: '#A55278', text: '#fff', abbr: 'DT' },
  mind_reader: { name: 'Mind Reader', color: '#6C579E', text: '#fff', abbr: 'MR' },
  perspective: { name: 'Perspective', color: '#477D7D', text: '#fff', abbr: 'PV' },
  emotional_check: { name: 'Emotional Check', color: '#4F6FA8', text: '#fff', abbr: 'EC' },
  love_challenge: { name: 'Love Challenge', color: '#D7B77B', text: '#17141F', abbr: 'LC' },
  wild_card: { name: 'Wild Card', color: '#B98A93', text: '#17141F', abbr: 'WC' },
}
export const DOMAIN_LABEL: Record<Domain, string> = {
  emotional_intimacy: 'Kedekatan emosional', communication: 'Komunikasi', empathy: 'Empati', trust_security: 'Kepercayaan & rasa aman',
  conflict_understanding: 'Memahami konflik', romantic_connection: 'Kedekatan romantis', future_alignment: 'Arah ke depan', personal_boundaries: 'Batasan pribadi',
}
export const DEPTHS = [['light', 'Light & Fun'], ['deep', 'Deep Connection'], ['unspoken', 'Unspoken'], ['mixed', 'Mixed Journey']] as const
export const LENGTHS = [[12, 'Quick Date', '15–25 menit'], [24, 'Quality Time', '30–45 menit'], [36, 'Deep Journey', '60+ menit'], [60, 'Endless Journey', 'Tanpa batas, akhiri kapan saja']] as const
export const TAGS: [string, string][] = [['cemburu', 'Kecemburuan'], ['media sosial', 'Media sosial'], ['konflik', 'Konflik'], ['uang', 'Uang'], ['keluarga', 'Keluarga'], ['masa lalu', 'Masa lalu'], ['masa depan', 'Masa depan'], ['kerentanan', 'Hal yang sangat pribadi']]
