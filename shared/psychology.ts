/** Curated knowledge base. Summaries are original paraphrases; they do not claim BETWEEN US is validated. */
export interface Reference { id: string; cite: string; doi: string; topic: string; summary: string }
export const REFERENCES: Reference[] = [
  { id: 'aron1997', cite: 'Aron et al. (1997)', doi: '10.1177/0146167297234003', topic: 'Self-disclosure dan kedekatan', summary: 'Berbagi hal pribadi secara bertahap dan saling merespons dapat meningkatkan rasa dekat antara dua orang.' },
  { id: 'laurenceau1998', cite: 'Laurenceau et al. (1998)', doi: '10.1037/0022-3514.74.5.1238', topic: 'Keintiman sebagai proses interpersonal', summary: 'Keintiman tumbuh ketika satu pihak berbagi dan pihak lain merespons dengan pemahaman dan penghargaan.' },
  { id: 'gable2004', cite: 'Gable et al. (2004)', doi: '10.1037/0022-3514.87.2.228', topic: 'Respons terhadap kabar baik', summary: 'Respons yang antusias dan penuh minat terhadap kabar baik pasangan dikaitkan dengan kepuasan hubungan yang lebih tinggi.' },
  { id: 'finkel2013', cite: 'Finkel et al. (2013)', doi: '10.1177/0956797612474938', topic: 'Penilaian ulang konflik', summary: 'Melihat konflik dari sudut pandang pengamat netral dapat membantu menjaga kualitas hubungan dari waktu ke waktu.' },
]
export const REF_IDS = REFERENCES.map((r) => r.id)
