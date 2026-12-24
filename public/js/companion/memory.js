// Ingatan satu teman: tonggak (tidak pernah hilang), episode (dibatasi), dan hitungan (pengganti ribuan catatan kecil).
import { TRACK_IDS, RIDES_ALL, ACTS } from './known.js';
export const MAX_EPS = 40, V = 1;
const num = (v, a = 0, b = 1e9, d = 0) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, str = v => typeof v === 'string' && v.length < 60 ? v : undefined;
export const fresh = () => ({ met: 0, bond: { race: 0, care: 0, mile: 0 }, stage: 1, races: 0, wins: 0, podiums: 0, tough: 0, grit: 0, acts: {}, tired: {}, tracks: {}, rides: {}, miles: {}, eps: [], done: [] });

// Tonggak: jenis -> seberapa berkesan (0..1). Kunci unik mencegah dobel.
export const MILES = { first_race: .9, first_podium: .85, first_win: 1, first_cup: .95, visit: .55, conquer: .75, ride: .4, races: .6, stage: .7, old_record: .5 };
// Episode: boleh berkali-kali, bisa tergusur yang lebih berkesan.
export const EPS = { comeback: .85, personal_best: .7, close_win: .8, close_loss: .6, rebound: .75, win: .4 };

export const mile = (S, kind, sub, at, meta = {}) => { const k = sub ? kind + ':' + sub : kind; if (S.miles[k]) return null; return S.miles[k] = { id: k, type: kind, at, sal: MILES[kind], ...meta }; };
export function episode(S, kind, at, meta) {
  const same = S.eps.filter(e => e.type === kind && e.track === meta.track).length; // yang sudah sering makin tidak istimewa
  const m = { id: `${kind}:${meta.race}`, type: kind, at, sal: +(EPS[kind] * Math.pow(.8, same)).toFixed(3), ...meta };
  if (S.eps.some(e => e.id === m.id)) return null; S.eps.push(m); trim(S, MAX_EPS, at); return S.eps.includes(m) ? m : null;
}
const keep = (e, now) => e.sal + .25 * Math.exp(-Math.max(0, now - e.at) / 12096e5); // baru = sedikit lebih kuat, setengahnya hilang dalam ~10 hari
export function trim(S, max, now) { while (S.eps.length > max) { let i = 0; for (let j = 1; j < S.eps.length; j++) if (keep(S.eps[j], now) < keep(S.eps[i], now)) i = j; S.eps.splice(i, 1); } }

// Mengambil ingatan menurut konteks: sirkuit/kendaraan yang sama jauh lebih berbobot daripada yang sekadar baru.
export const relevance = (m, c, now) => m.sal * .5 + (c.track && m.track === c.track ? 1 : 0) + (c.ride && m.ride === c.ride ? .3 : 0) + (c.type && m.type === c.type ? .4 : 0) + .2 * Math.exp(-Math.max(0, now - m.at) / 864e5);
export const recall = (S, c = {}, n = 3, now = Date.now()) => [...Object.values(S.miles), ...S.eps].filter(m => m.type !== 'stage').map(m => ({ m, score: +relevance(m, c, now).toFixed(3) })).sort((a, b) => b.score - a.score).slice(0, n);

// Membaca data simpanan dengan curiga: yang hilang diisi, yang rusak dibuang, angka dijepit.
export function clean(raw) {
  const S = fresh(), r = obj(raw), b = obj(r.bond); S.met = num(r.met, 0, 1e14); S.bond = { race: num(b.race, 0, 500), care: num(b.care, 0, 30), mile: num(b.mile, 0, 200) }; S.stage = Math.round(num(r.stage, 1, 5, 1)); S.races = Math.floor(num(r.races)); S.wins = Math.floor(num(r.wins, 0, S.races)); S.podiums = Math.floor(num(r.podiums, S.wins, S.races, S.wins)); S.tough = Math.floor(num(r.tough, 0, 99)); S.grit = num(r.grit, 0, 1);
  for (const k of ACTS) { const v = num(obj(r.acts)[k], 0, 1e6); if (v) S.acts[k] = v; const t = obj(obj(r.tired)[k]); if (t.k) S.tired[k] = { k: num(t.k, 0, 20), t: num(t.t, 0, 1e14) }; }
  for (const id of TRACK_IDS) { const t = obj(obj(r.tracks)[id]), n = Math.floor(num(t.n)); if (n) S.tracks[id] = { n, w: Math.floor(num(t.w, 0, n)), p: Math.floor(num(t.p, 0, n)), best: num(t.best, 0, 3600) }; }
  for (const id of RIDES_ALL) { const n = Math.floor(num(obj(r.rides)[id])); if (n) S.rides[id] = n; }
  const rec = (m, T) => { m = obj(m); if (!(m.type in T)) return null; const o = { id: str(m.id), type: m.type, at: num(m.at, 0, 1e14), sal: num(m.sal, 0, 1, T[m.type]) }; if (!o.id) return null; for (const k of ['track', 'ride', 'race', 'cup']) if (str(m[k])) o[k] = m[k]; if (o.track && !TRACK_IDS.includes(o.track) || o.ride && !RIDES_ALL.includes(o.ride)) return null; for (const k of ['rank', 'from', 'time', 'gap', 'n']) if (Number.isFinite(m[k])) o[k] = m[k]; return o; };
  for (const [k, m] of Object.entries(obj(r.miles)).slice(0, 80)) { const o = rec(m, MILES); if (o && o.id === k) S.miles[k] = o; }
  const seen = new Set(); for (const m of Array.isArray(r.eps) ? r.eps.slice(-200) : []) { const o = rec(m, EPS); if (o && !seen.has(o.id)) { seen.add(o.id); S.eps.push(o); } } trim(S, MAX_EPS, S.eps.reduce((a, e) => Math.max(a, e.at), 0));
  S.done = (Array.isArray(r.done) ? r.done : []).filter(str).slice(-8); return S;
}
