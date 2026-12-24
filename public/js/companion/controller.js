// Pemilik keadaan teman. Mendengar kejadian -> ingatan, kedekatan, kebiasaan; menjawab "bagaimana pet ini bersikap sekarang?"
// Emosi dan wajah tetap milik emotions/controller.js; di sini hanya memberi sifat (traits) dan sisa perasaan (carry).
import { PETS_ALL } from './known.js';
import { mile, episode, recall } from './memory.js';
import { care, raw, stageOf, traits, favAct, favRide, favTrack } from './adaptation.js';
import { Speaker } from './dialogue.js';
const DO = { 'pet.petted': 'pet', 'pet.fed': 'eat', 'pet.danced': 'dance', 'pet.special_move': 'special', 'pet.poked': 'poke' }, GLOW = 6 * 6e4;
export class Companions {
  constructor(vault, bus, { rnd = Math.random, names = { track: id => id, ride: id => id } } = {}) {
    this.v = vault; this.bus = bus; this.names = names; this.log = []; this.after = {}; this.kept = {}; this.recent = {}; this.speaker = new Speaker(this, { rnd });
    this.off = [bus.on('pet.selected', e => this.met(e)), ...Object.keys(DO).map(t => bus.on(t, e => this.cared(e, DO[t]))), bus.on('race.finished', e => this.raced(e)), bus.on('cup.finished', e => this.cup(e))];
  }
  dispose() { this.off.forEach(f => f()); this.v.flush(); }
  of(id) { return this.v.pets[id]; }
  now() { return this.bus.clock(); }
  note(id, k) { const L = this.recent[id] ||= []; L.push({ k, at: this.now() }); if (L.length > 6) L.shift(); }
  just(id, k, ms = 9e4) { return (this.recent[id] || []).some(r => r.k === k && this.now() - r.at < ms); }
  put(id, m) { if (!m) return null; this.log.push({ id, m }); if (this.log.length > 30) this.log.shift(); this.bus.emit('memory.created', { companionId: id, sessionId: m.race, memory: m }); return m; }
  grow(id) { const S = this.of(id), s = stageOf(S); if (s > S.stage) { S.stage = s; this.put(id, mile(S, 'stage', String(s), this.now(), { n: s })); this.bus.emit('bond.changed', { companionId: id, stage: s }); } this.v.touch(); }

  met(e) { const S = this.of(e.companionId); if (!S) return; if (!S.met) { S.met = e.at; this.v.touch(); } }
  cared(e, act) { const S = this.of(e.companionId); if (!S) return; care(S, act, e.at); this.note(e.companionId, act); this.grow(e.companionId); }
  raced(e) {
    const id = e.companionId, S = this.of(id); if (!S || !(e.time > 0) || S.done.includes(e.sessionId)) return []; S.done.push(e.sessionId); if (S.done.length > 8) S.done.shift();
    const at = e.at, solo = e.mode === 'waktu', win = !solo && e.rank === 1, pod = !solo && e.rank <= 3, T = S.tracks[e.trackId] ||= { n: 0, w: 0, p: 0, best: 0 }, m = { track: e.trackId, ride: e.rideId, race: e.sessionId, ...(solo ? {} : { rank: e.rank }) }, N = [], add = x => { if (x) { this.put(id, x); N.push(x); } }, known = T.n;
    S.races++; T.n++; if (win) { S.wins++; T.w++; } if (pod) { S.podiums++; T.p++; } S.rides[e.rideId] = (S.rides[e.rideId] || 0) + 1;
    if (S.races === 1) add(mile(S, 'first_race', '', at, m)); if (win) add(mile(S, 'first_win', '', at, m)); else if (pod) add(mile(S, 'first_podium', '', at, m));
    if (!known && S.races > 1) add(mile(S, 'visit', e.trackId, at, m)); else if (!known) mile(S, 'visit', e.trackId, at, m);
    if (win && known) add(mile(S, 'conquer', e.trackId, at, m)); if (S.rides[e.rideId] === 1 && S.races > 1) add(mile(S, 'ride', e.rideId, at, m)); if ([10, 25, 50, 100].includes(S.races)) add(mile(S, 'races', String(S.races), at, { ...m, n: S.races }));
    // paling banyak satu episode per balapan: yang paling berkesan
    const hard = !solo && e.rank >= e.of - 1 && e.of > 2, C = []; if (e.comeback) C.push(['comeback', { from: e.worst }]); if (win && e.close) C.push(['close_win', { gap: e.gap }]); if (!win && !solo && e.close && e.rank <= 3) C.push(['close_loss', { gap: e.gap }]); if (S.tough >= 2 && pod) C.push(['rebound', { n: S.tough }]); if (T.best && e.time < T.best - .005) C.push(['personal_best', { time: e.time }]); if (win) C.push(['win', {}]); if (C.length) { const [k, x] = C[0]; add(episode(S, k, at, { ...m, ...x })); }
    if (!T.best || e.time < T.best) T.best = +e.time.toFixed(2); if (S.tough && !hard) S.grit = +Math.min(1, S.grit + .12 * (1 - S.grit)).toFixed(3); S.tough = hard ? S.tough + 1 : 0;
    S.bond.race = +(S.bond.race + 1.6 + (known ? 0 : 1.4) + (pod ? .4 : 0)).toFixed(3); S.bond.mile = +Math.min(200, S.bond.mile + N.filter(x => x.id in S.miles).reduce((a, x) => a + x.sal * 2, 0)).toFixed(3); this.grow(id);
    this.after[id] = { at, mood: win || N.some(x => /first_(win|podium)|comeback|conquer|close_win/.test(x.type)) ? 'proud' : hard ? 'down' : 'fine', news: N.filter(x => x.type !== 'stage').sort((a, b) => b.sal - a.sal)[0] || null, trackId: e.trackId, rank: e.rank, hard, solo, record: !!e.record }; this.note(id, 'race'); return N;
  }
  cup(e) { const S = this.of(e.companionId); if (S && e.rank === 1) { const m = mile(S, 'first_cup', '', e.at, { cup: e.cupId }); if (this.put(e.companionId, m)) { S.bond.mile += 2; this.v.touch(); } } }

  // ----- keluaran untuk mesin emosi -----
  traits(id, track) { return traits(this.of(id), track); }
  facts(id, { track, ride } = {}) { // fakta yang boleh dipakai dialog dan perilaku; semuanya dari catatan nyata
    const S = this.of(id), T = S.tracks[track], a = this.after[id], glow = a && this.now() - a.at < GLOW ? a : null, best = track || ride ? recall(S, { track, ride }, 1, this.now())[0] : recall(S, {}, 1, this.now())[0];
    return { S, id, track, ride, n: T?.n || 0, w: T?.w || 0, p: T?.p || 0, stage: S.stage, races: S.races, wins: S.wins, fav: favAct(S), favRide: favRide(S), favTrack: favTrack(S), rideN: S.rides[ride] || 0, after: glow, memory: best?.m || null, returning: S.met > 0 && this.now() - S.met > 6e4, comfort: traits(S, track).comfort };
  }
  // sisa perasaan saat pindah layar: disimpan di sini, bukan di rig
  leave(id, emo) { this.kept[id] = { ...emo.carry(), at: this.now() }; }
  enter(id, emo, where = {}) { const S = this.of(id); emo.setTraits(this.traits(id, where.track), { fav: favAct(S), past: !!(S.miles.first_win || S.miles.first_podium) }); const k = this.kept[id], a = this.after[id], t = this.now(); emo.resume(k && t - k.at < 12e4 ? { ...k, warm: k.warm * Math.exp(-(t - k.at) / 24e3) } : null, a && t - a.at < GLOW ? { mood: a.mood, k: 1 - (t - a.at) / GLOW } : null); }
  // reaksi pembuka: baru kenal, sudah akrab, atau masih terbawa balapan barusan
  greeting(id) { const a = this.after[id]; if (a && !a.told && this.now() - a.at < GLOW) { a.told = true; return a.mood === 'proud' ? 'home.good' : a.mood === 'down' ? 'home.bad' : 'home.fine'; } return this.of(id).stage >= 3 ? 'select.near' : 'select'; }
  trackMood(id, track) { const n = this.of(id).tracks[track]?.n || 0; return n === 0 ? 'track.new' : n >= 3 ? 'track.known' : null; }
  summary(id) { const S = this.of(id); return { stage: S.stage, raw: +raw(S).toFixed(1), races: S.races, wins: S.wins, fav: favAct(S), favRide: favRide(S), favTrack: favTrack(S), miles: Object.keys(S.miles).length, eps: S.eps.length }; }
}
export { PETS_ALL };
