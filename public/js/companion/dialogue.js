// Memilih kalimat: hanya yang syaratnya benar-benar terpenuhi, lalu yang paling cocok dengan keadaan, tidak mengulang yang baru dipakai.
import { TALK } from './lines.js';
import { LINES } from '../emotions/dialogue.js';
const news = k => f => f.after?.news?.type === k, fav = k => f => f.fav === k;
// syarat -> [bobot, uji(fakta)]. Bobot besar = lebih khusus.
export const NEED = {
  new: [5, f => f.track && f.n === 0], some: [4, f => f.n > 0 && f.n < 3], known: [4, f => f.n >= 3], won: [5, f => f.w > 0], nowin: [4, f => f.n >= 4 && f.w === 0],
  back: [2, f => f.returning && f.stage >= 2], near: [3, f => f.stage >= 3], close: [3.5, f => f.stage >= 4],
  hasWin: [2.5, f => !!f.S.miles.first_win?.track], favTrack: [3, f => !!f.favTrack], favPet: [2.5, fav('pet')], favEat: [2.5, fav('eat')], favDance: [2.5, fav('dance')], favSpecial: [2.5, fav('special')],
  win: [3, f => f.after && !f.after.solo && f.after.rank === 1 && f.wins > 1], podium: [3, f => f.after && !f.after.solo && (f.after.rank === 2 || f.after.rank === 3)], down: [3, f => f.after?.hard], solo: [3, f => f.after?.solo],
  ...Object.fromEntries(['first_race', 'first_win', 'first_podium', 'conquer', 'visit', 'comeback', 'close_win', 'close_loss', 'rebound', 'personal_best'].map(k => [k, [9, news(k)]])),
};
export class Speaker {
  constructor(C, { rnd }) { this.C = C; this.rnd = rnd; this.used = {}; this.next = {}; this.last = null; }
  // ctx: hello | track | after | idle | pet | poke | eat ... ; mengembalikan { id, en, why } atau null
  pick(pid, ctx, where = {}) {
    const f = this.C.facts(pid, where), pool = [...(TALK[pid][ctx] || []), ...(ctx === 'hello' ? LINES[pid].select : LINES[pid][ctx] || [])], used = this.used[pid] ||= [], L = [];
    for (const [id, en, need] of pool) { const n = need && NEED[need]; if (need && !n[1](f)) continue; L.push({ id, en, need, w: (n ? n[0] : 1) * (() => { const i = used.lastIndexOf(id), age = used.length - 1 - i; return i < 0 ? 1 : age === 0 ? 1e-6 : .02 + .03 * age; })() }); }
    if (!L.length) return null; const top = Math.max(...L.map(l => l.w)), E = L.filter(l => l.w >= top * .45); let r = this.rnd() * E.reduce((a, l) => a + l.w, 0), c = E[E.length - 1]; for (const l of E) if ((r -= l.w) <= 0) { c = l; break; }
    used.push(c.id); if (used.length > 14) used.shift(); const v = this.fill(c.need, f); this.last = { ctx, need: c.need || 'umum', of: L.length, memory: f.memory?.id || null }; return { id: this.put(c.id, v, 0), en: this.put(c.en, v, 1), why: this.last };
  }
  fill(need, f) { const m = f.S.miles; return { track: need === 'hasWin' ? m.first_win.track : need === 'favTrack' ? f.favTrack : f.after && need in NEED && !f.track ? f.after.trackId : f.track, ride: f.ride, n: f.n }; }
  put(s, v, en) { return s.replace(/\{(\w+)\}/g, (_, k) => k === 'track' ? this.C.names.track(v.track, en) : k === 'ride' ? this.C.names.ride(v.ride, en) : v[k]); }
  // kalimat spontan dibatasi: jarang, dan tidak pernah menyela
  idle(pid, now, where) { if ((this.next[pid] ??= now + 14e3) > now) return null; this.next[pid] = now + 38e3 + this.rnd() * 5e4; return this.pick(pid, 'idle', where); }
}
