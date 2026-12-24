// Penonton balapan: hanya MEMBACA keadaan mobil setelah simulasi, lalu menyuruh pet bereaksi.
// Tidak pernah menulis ke posisi, laju, item, atau input, jadi hasil balapan tidak berubah.
import { LAPS } from '../game.js';
const keep = c => ({ rank: c.rank, boost: c.boost, stun: c.stun, ice: c.ice, item: c.item, bump: c.bump, lap: c.lap, done: c.done, inv: c.inv });
export function raceStart(G) { for (const c of G.cars) { c.pet.race = true; c.em = null; c.pet.emo.auto = false; c.pet.emo.focus = 0; } G.emB = 9; G.emT = 0; for (const c of G.humans) c.sum = { overtakes: 0, hits: 0, bumps: 0, items: 0, worst: 0 }; }
export function raceStep(G, dt) {
  G.emT += dt; const go = G.state === 'race', n = Math.ceil(G.cd - .9), beat = G.state === 'count' && G.intro <= 0 && n !== G.emB && n <= 3 && n > 0; if (beat) G.emB = n;
  const lod = G.emT > .15; if (lod) G.emT = 0;
  for (const c of G.cars) {
    const p = c.pet, o = c.em; if (lod) { let d = 1e9; for (let i = 0; i < G.split; i++) d = Math.min(d, G.rig[i].p.distanceToSquared(c.p)); p.far = d > 34 * 34; }
    if (!go && c.sum) p.emo.nerve = (1 - p.emo.tr.track) * p.emo.p.grow.nerve; // gugup di sirkuit asing, hilang setelah berangkat
    if (beat) p.react('race.count', { k: .7 + (3 - n) * .35 });
    if (!o) { c.em = keep(c); continue; }
    p.dizzy = c.stun > 0; if (c.ice > 0) p.emo.focus = 0; else if (!c.done) p.emo.focus = !go ? .75 : c.boost > 0 ? .8 : c.lap >= LAPS ? .7 : c.drift ? .5 : .28; else p.emo.focus = 0;
    if (go && G.was !== go) p.react('race.go');
    if (go && !c.done) {
      if (c.stun > 0 && !(o.stun > 0)) p.react('race.hit'); else if (c.ice > 0 && !(o.ice > 0)) p.react('race.ice');
      else if (c.bump > o.bump + .1) p.react('race.bump');
      if (c.boost > o.boost + .3 && c.boost > .5) p.react('race.boost');
      if (o.item && !c.item) p.react('race.use'); else if (!o.item && c.item) p.react('race.item');
      if (c.lap === LAPS && o.lap === LAPS - 1) p.react('race.lap3');
      if (G.time > 2.5 && c.rank !== o.rank) p.react(c.rank < o.rank ? 'race.overtake' : 'race.passed');
      const s = c.sum; if (s) { if (c.stun > 0 && !(o.stun > 0) || c.ice > 0 && !(o.ice > 0)) s.hits++; if (c.bump > o.bump + .1) s.bumps++; if (o.item && !c.item) s.items++; if (G.time > 2.5 && c.rank < o.rank) s.overtakes++; if (c.lap >= 2) s.worst = Math.max(s.worst, c.rank); }
    }
    if (c.done && !o.done) { p.dizzy = false; p.emo.auto = true; const n = G.cars.filter(x => x.done && x.done <= c.done).length; p.react(G.mode === 'waktu' ? 'podium' : n === 1 ? 'win' : n <= 3 ? 'podium' : 'lose', { force: true, k: n === 2 || n === 3 ? .8 : 1 }); G.last = typeof c.ctrl === 'number' ? { pid: c.pid, good: n <= 3 } : G.last; }
    const e = c.em; e.rank = c.rank; e.boost = c.boost; e.stun = c.stun; e.ice = c.ice; e.item = c.item; e.bump = c.bump; e.lap = c.lap; e.done = c.done;
  }
  G.was = go;
}
// Fakta satu balapan yang benar-benar selesai, untuk ingatan pet. `gap`: jarak ke lawan di depan (kalau menang: di belakang), hanya kalau dia juga sungguh menyentuh finis.
export function raceFacts(G, c) {
  if (!c.done) return null; const L = G.cars.filter(x => x.done).sort((a, b) => a.done - b.done), i = L.indexOf(c), of = G.cars.length, rival = i ? L[i - 1] : L[1], gap = rival ? +Math.abs(rival.done - c.done).toFixed(3) : null, s = c.sum;
  return { rank: i + 1, of, time: +c.done.toFixed(2), gap, close: G.mode !== 'waktu' && gap !== null && gap < .35, worst: s.worst, comeback: G.mode !== 'waktu' && of >= 4 && s.worst >= of - 1 && i + 1 <= 2, overtakes: s.overtakes, hits: s.hits, bumps: s.bumps, items: s.items };
}
