/** Kebijakan sambung ulang WebSocket ruangan. Jaringan putus bukan berarti ruangan hilang: jangan menyerah kecuali server memastikannya. */
export const MAX_SILENT_TRIES = 20
export type RoomStatus = 'exists' | 'gone' | 'unknown'

/** Jeda antar percobaan: 1, 2, 4, 8 detik, lalu tetap 8 detik. */
export const retryDelay = (tries: number): number => Math.min(1000 * 2 ** Math.min(tries, 10), 8000)

/** Menyerah hanya jika server menjawab ruangan tidak ada, atau ruangan ada tetapi kursi terus ditolak terlalu lama. */
export const shouldGiveUp = (tries: number, status: RoomStatus): boolean => status === 'gone' || tries >= MAX_SILENT_TRIES
