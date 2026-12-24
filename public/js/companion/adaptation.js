// Pengalaman -> cara pet mengekspresikan dirinya. Semua nilai 0..1, naik pelan, tidak pernah turun karena ditinggal.
// Tidak satu pun dibaca oleh fisika, item, atau lawan.
import { ACTS } from './known.js';
const sat = (n, k) => 1 - Math.exp(-n / k), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const STAGES = [0, 12, 38, 80, 150]; // total kedekatan mentah untuk tiap tahap
const CARE_MAX = 30, REST = 20 * 6e4;     // perawatan saja tidak cukup untuk jadi akrab; jeda ~20 menit memulihkan nilainya

// Kejenuhan: aksi yang diulang cepat nilainya cepat habis, lalu pulih kalau ada jeda.
export function worth(S, act, now) { const t = S.tired[act] || { k: 0, t: now }, k = t.k * Math.exp(-Math.max(0, now - t.t) / REST), v = Math.exp(-k); S.tired[act] = { k: +Math.min(20, k + .7).toFixed(3), t: now }; return v; }
export function care(S, act, now) { const v = worth(S, act, now); if (v > .2) S.acts[act] = +((S.acts[act] || 0) + v).toFixed(2); S.bond.care = +Math.min(CARE_MAX, S.bond.care + .5 * v * (1 - S.bond.care / CARE_MAX)).toFixed(3); return v; }
export const raw = S => S.bond.race + S.bond.care + S.bond.mile;
export const stageOf = S => { const r = raw(S); let s = 1; for (let i = 1; i < 5; i++) if (r >= STAGES[i]) s = i + 1; if (S.races < 3) s = Math.min(s, 2); else if (S.races < 10) s = Math.min(s, 3); return Math.max(S.stage, s); };

export function favourite(tab, min, share, lead) { const L = Object.entries(tab).sort((a, b) => b[1] - a[1]), sum = L.reduce((a, b) => a + b[1], 0); return L.length && L[0][1] >= min && L[0][1] / sum >= share && L[0][1] - (L[1]?.[1] || 0) >= lead ? L[0][0] : null; }
export const favAct = S => favourite(Object.fromEntries(ACTS.filter(a => a !== 'poke').map(a => [a, S.acts[a] || 0])), 6, .4, 2);
export const favRide = S => favourite(S.rides, 4, .5, 2);
export const favTrack = S => favourite(Object.fromEntries(Object.entries(S.tracks).map(([k, t]) => [k, t.n])), 4, .3, 2);

export function traits(S, trackId) {
  const t = S.tracks[trackId], fam = t ? .95 * sat(t.n, 3.2) : 0;
  return { comfort: cl(sat(raw(S), 48)), track: fam, conf: t ? cl(fam * (.65 + .35 * (t.p / t.n))) : 0, grit: S.grit, explore: cl(Object.keys(S.tracks).length / 10) };
}
