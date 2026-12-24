// Simpanan teman: kunci sendiri, jadi rekor dan pengaturan lama (jumpalitan1) tidak pernah disentuh.
import { PETS_ALL, TRACK_IDS } from './known.js';
import { V, clean, fresh, mile, trim } from './memory.js';
export const KEY = 'nitronesia-teman', LIMIT = 9e4;
export const ram = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }; // penyimpanan sementara untuk lab dan tes
export class Vault {
  constructor(storage, old = null) { this.s = storage; this.timer = null; this.dirty = false; this.status = 'baru'; this.pets = this.load(old); }
  load(old) {
    let d = null, raw = null; try { raw = this.s.getItem(KEY); d = raw && JSON.parse(raw); } catch { this.status = 'rusak'; }
    if (raw && (!d || typeof d !== 'object' || !d.pets)) { this.status = 'rusak'; try { this.s.setItem(KEY + '-rusak', raw.slice(0, LIMIT)); } catch { } d = null; } // yang tak terbaca disimpan terpisah, tidak dibuang
    if (d && d.v > V) { this.status = 'lebih-baru'; this.locked = true; } // data dari versi lebih baru: dibaca, tidak ditimpa
    if (d && !this.locked) this.status = 'dimuat';
    const P = Object.fromEntries(PETS_ALL.map(id => [id, clean(d?.pets?.[id])])); if (!raw && old) this.adopt(P, old); return P;
  }
  // Dari simpanan lama hanya diambil yang bisa dibuktikan: rekaman bayangan menyebut pet DAN kendaraannya. Rekor biasa tidak menyebut siapa pembalapnya, jadi tidak diklaim.
  adopt(P, old) { const g = old.ghost; if (!g || typeof g !== 'object') return; for (const t of TRACK_IDS) { const r = g[t]; if (r && P[r.p] && Array.isArray(r.d) && r.d.length) { const S = P[r.p]; S.tracks[t] = { n: 1, w: 0, p: 0, best: +old.best?.[t] || 0 }; S.races++; if (typeof r.r === 'string') S.rides[r.r] = (S.rides[r.r] || 0) + 1; mile(S, 'old_record', t, 0, { track: t, ride: r.r }); this.status = 'pindahan'; } } }
  touch() { this.dirty = true; if (!this.timer) this.timer = setTimeout(() => this.flush(), 500); }
  flush() {
    clearTimeout(this.timer); this.timer = null; if (!this.dirty || this.locked) return; this.dirty = false;
    let j = JSON.stringify({ v: V, pets: this.pets }); if (j.length > LIMIT) { for (const id in this.pets) trim(this.pets[id], 16, Date.now()); j = JSON.stringify({ v: V, pets: this.pets }); }
    try { this.s.setItem(KEY, j); } catch { /* penyimpanan penuh atau diblokir: game tetap jalan */ }
  }
  wipe() { for (const id of PETS_ALL) this.pets[id] = fresh(); this.dirty = true; this.flush(); }
}
