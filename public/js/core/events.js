// Jalur kejadian permainan. Pengirim: app.js (perawatan, hasil balapan) dan emotions/race.js (ringkasan balapan).
// Bentuk setiap kejadian: { id, type, companionId, sessionId, at, ...data }. Dikirim saat sesuatu TERJADI, bukan tiap gambar.
//
//   pet.selected  { scene }                 pet.petted | pet.danced | pet.special_move | pet.poked
//   pet.fed       { item }                  race.started   { trackId, rideId, mode }
//   race.finished { trackId, rideId, mode, rank, of, time, record, gap, worst, overtakes, hits, comeback, close }
//   race.abandoned{ trackId }               cup.finished   { cupId, rank }
//   memory.created{ memory }                bond.changed   { stage }        <- dikirim oleh sistem teman, untuk Nitro Chronicles nanti
export const TYPES = ['pet.selected', 'pet.petted', 'pet.fed', 'pet.danced', 'pet.special_move', 'pet.poked', 'race.started', 'race.finished', 'race.abandoned', 'cup.finished', 'memory.created', 'bond.changed'];
export class Events {
  constructor(clock = () => Date.now()) { this.clock = clock; this.subs = new Map(); this.n = 0; this.once = []; }
  on(type, fn) { if (type !== '*' && !TYPES.includes(type)) throw Error('kejadian tidak dikenal: ' + type); const S = this.subs.get(type) || new Set(); this.subs.set(type, S.add(fn)); return () => S.delete(fn); }
  // key: kejadian dengan kunci sama hanya diteruskan sekali (misalnya hasil balapan yang terpanggil dua kali)
  emit(type, data = {}, key) {
    if (!TYPES.includes(type)) throw Error('kejadian tidak dikenal: ' + type);
    if (key) { const k = type + '|' + key; if (this.once.includes(k)) return null; this.once.push(k); if (this.once.length > 64) this.once.shift(); }
    const e = Object.freeze({ ...data, type, id: 'e' + ++this.n, at: this.clock() });
    for (const t of [type, '*']) for (const f of [...this.subs.get(t) || []]) f(e);
    return e;
  }
}
