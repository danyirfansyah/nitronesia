// Mesin emosi. Tidak tahu apa-apa soal Three.js: masukannya kejadian + kebutuhan, keluarannya angka di kanal pose.
//   needs  -> mood     (pelan, berhisteresis)
//   event  -> emotion  (antrean langkah, prioritas, pulih alami)
//   memory -> hangat/kesal yang tersisa setelah interaksi
//   action -> dijalankan rig; di sini hanya diminta lewat `request`
import { EMO, EI, NF, N, X, cl, mulberry } from './channels.js';
import { PERSONA } from './personalities.js';
import { expressionsFor } from './expressions.js';
import { planFor, MOODS } from './reactions.js';
import { GESTURES, LOOPS, Idle } from './behaviors.js';

const TICK = .2, NE = EMO.length;
const FAST = { surprised: .5, scared: .65, excited: .85, sad: 1.5, sleepy: 1.9, affectionate: 1.25, proud: 1.15 }; // kali tempo
let seedN = 1;
// pegas teredam: berangkat halus, sampai halus, dan boleh lewat sedikit kalau damp < 1
const spring = (x, v, i, to, om, z, dt) => { v[i] += (om * om * (to - x[i]) - 2 * z * om * v[i]) * dt; x[i] += v[i] * dt; };

export class Emotions {
  constructor(id, { seed } = {}) {
    this.id = id; this.p = PERSONA[id]; this.ex = expressionsFor(id); this.rnd = mulberry(seed ?? seedN++ * 7919);
    this.idle = new Idle(id, this.rnd); this.auto = true; this.calm = false;
    this.wf = new Float32Array(NE); this.vf = new Float32Array(NE); this.wb = new Float32Array(NE); this.vb = new Float32Array(NE); this.wm = new Float32Array(NE);
    this.F = new Float32Array(N); this.needs = { full: 60, happy: 60, energy: 80 }; this.fw = 0; this.onAct = null; this.onFx = null; this.reset();
  }
  reset() { // dipakai saat ganti pet, mulai balapan, kembali ke garasi: tidak ada sisa emosi yang ikut
    for (const a of [this.wf, this.vf, this.wb, this.vb, this.wm]) a.fill(0);
    this.t = 0; this.acc = 0; this.queue = []; this.cur = { name: 'neutral', i: 0, left: 0, prio: 0, ev: '', hold: 0 }; this.mood = 'content'; this.moodAge = 99; this.flags = {};
    this.mem = { warm: 0, upset: 0 }; this.cool = {}; this.count = {}; this.ges = null; this.mic = null; this.focus = 0; this.fw = 0; this.release = 1; this.line = {};
    this.tr = { comfort: 0, track: 0, conf: 0, grit: 0 }; this.glow = { e: 0, v: 0 }; this.nerve = 0; this.known = false; Object.assign(this.idle.ctx, { comfort: 0, glow: 0, fav: null, past: false });
    this.px = this.py = 0; this.attn = 0; this.as = 0; this.still = 9; this.stare = 0; this.brk = 0; this.gx = this.gy = 0; this.sx = this.sy = 0; this.sac = 1; this.idle.reset();
  }
  setNeeds(full, happy, energy) { const n = this.needs; n.full = full; n.happy = happy; n.energy = energy; }
  // sifat hasil pengalaman (companion/adaptation.js). Lawan komputer tidak pernah menerimanya, jadi nilainya nol.
  setTraits(t, about = {}) { this.known = true; Object.assign(this.tr, t); Object.assign(this.idle.ctx, { comfort: this.tr.comfort }, about); }
  carry() { return { warm: this.mem.warm, upset: this.mem.upset }; }
  resume(k, g) { if (k) { this.mem.warm = Math.max(this.mem.warm, k.warm); this.mem.upset = k.upset * .5; } this.glow = g && g.mood !== 'fine' ? { e: EI[g.mood === 'proud' ? 'proud' : 'sad'], v: g.k * (g.mood === 'proud' ? .34 : .2) } : { e: 0, v: 0 }; this.idle.ctx.glow = g?.mood === 'proud' ? g.k : 0; }
  gainOf(e) { const g = this.p.grow; return cl((this.p.gain[e] ?? 1) * (1 + this.tr.comfort * (g.gain[e] || 0) + this.tr.track * (g.track[e] || 0)), .25, 1.6); }
  // kursor / hal menarik, -1..1. Yang tidak bergerak lama-lama tidak menarik lagi.
  attend(x, y) { if (Math.abs(x - this.px) + Math.abs(y - this.py) > .012) { this.still = 0; this.attn = Math.min(1, this.attn + .35); } this.px = x; this.py = y; }

  // ---------- kejadian ----------
  react(ev, { k = 1, force = false } = {}) {
    const R = planFor(this.id, ev); if (!R) return null;
    if (!force && this.cool[ev] > this.t) return null;
    if (!force && R.prio < this.cur.prio && this.cur.left > .15) return null; // yang lebih penting tidak dipotong
    this.cool[ev] = this.t + R.cool;
    let steps = R.steps, prio = R.prio, name = ev, act = R.act;
    if (R.spam) { const c = this.count[ev] ||= { n: 0, t: -99 }; c.n = this.t - c.t < 3.2 ? c.n + 1 : 1; c.t = this.t; if (c.n >= R.spam && !(this.cool.spam > this.t)) { c.n = 0; const s = planFor(this.id, 'spam'); steps = s.steps; prio = s.prio; name = 'spam'; act = null; this.cool.spam = this.t + s.cool; this.mem.upset = Math.min(1, this.mem.upset + .3); } }
    if (R.warm && name !== 'spam') { this.mem.warm = Math.min(1, this.mem.warm + R.warm); this.mem.upset *= .5; }
    if (R.need) k *= .8 + .5 * (1 - this.needs[R.need] / 100); // makin lapar, makin heboh melihat makanan
    this.queue = steps.map(([emo, i, hold, g, a]) => ({ emo, i: cl(i * this.gainOf(emo) * k), hold: hold * (this.calm ? .8 : 1), g, a, prio, ev: name })); this.cur.left = 0; this.next();
    if (R.g) this.gesture(R.g); if (act && !(steps[0][4])) this.onAct?.(act); if (R.fx && name !== 'spam') this.onFx?.(R.fx);
    return { event: name, emotion: this.cur.name, act };
  }
  next() {
    const s = this.queue.shift(), c = this.cur;
    if (!s) { this.release = (this.p.recover[c.name] ?? 1) * (/sad|annoyed|scared/.test(c.name) ? 1 - .3 * this.tr.grit : 1); this.cur = { name: 'neutral', i: 0, left: 0, prio: 0, ev: '', hold: 0 }; return; }
    this.release = 1; this.cur = { name: s.emo, i: s.i, left: s.hold, hold: s.hold, prio: s.prio, ev: s.ev }; if (s.g) this.gesture(s.g); if (s.a) this.onAct?.(s.a);
  }
  // pasang satu emosi langsung (dipakai playground dan alat uji)
  set(emo, i = 1, hold = 2, prio = 3) { this.queue = []; this.release = 1; this.cur = { name: emo, i: cl(i), left: hold, hold, prio, ev: 'manual' }; }
  gesture(name, a = 1) { const g = GESTURES[name]; if (!g) return false; this.ges = { name, g, t: 0, a, d: this.rnd() < .5 ? -1 : 1, len: g.len * (.75 + .25 * this.p.tempo) * (.92 + this.rnd() * .16) }; return true; }

  // ---------- keputusan, 5x per detik ----------
  decide(dt, ctx) {
    const n = this.needs; for (const k in MOODS) { const m = MOODS[k], v = n[m.need]; this.flags[k] = m.high ? v > (this.flags[k] ? m.off : m.on) : v < (this.flags[k] ? m.off : m.on); }
    this.moodAge += dt; let best = 'content', bd = -1; for (const k in MOODS) if (this.flags[k]) { const d = this.depth(k) + (MOODS[k].high ? -1 : 0); if (d > bd || best === 'content') { best = k; bd = d; } }
    if (best !== this.mood && this.moodAge > 3) { this.mood = best; this.moodAge = 0; }
    this.mem.warm *= Math.exp(-dt / 24); this.mem.upset *= Math.exp(-dt / 9);
    if (this.auto && !ctx.act && !ctx.race && this.cur.prio < 2 && !this.ges) { const g = this.idle.tick(dt, this.t, this.mood, ctx.ride); if (g) this.gesture(g, this.calm ? .5 : 1); }
  }
  depth(k) { const m = MOODS[k], v = this.needs[m.need]; return m.high ? cl((v - m.off) / (100 - m.off)) : cl((m.off - v) / m.off); }

  update(dt, ctx) {
    this.t += dt; this.acc += dt; if (this.acc >= TICK) { this.decide(this.acc, ctx); this.acc = 0; }
    const c = this.cur; if (c.prio || c.left > 0) { c.left -= dt; if (c.left <= 0) this.next(); }
    if (this.ges) { this.ges.t += dt; if (this.ges.t >= this.ges.len) this.ges = null; }
    this.gaze(dt, ctx);
    // sasaran: emosi sekarang; suasana hati + kehangatan tetap ada di bawahnya
    const T = this.p.tempo, m = MOODS[this.mood], steps = Math.max(1, Math.ceil(dt / .0167)), h = dt / steps, me = m ? EI[m.emo] : -1, mi = m ? m.base + m.more * this.depth(this.mood) : 0, em = 1 - Math.exp(-dt / 1.3), wi = EI.affectionate, dark = c.name === 'sad' || c.name === 'annoyed' || c.name === 'scared' ? 0 : 1;
    for (let e = 1; e < NE; e++) {
      const to = e === EI[c.name] ? c.i : 0, base = Math.max(e === me ? mi * (c.prio > 1 ? .55 : 1) : 0, e === wi ? this.mem.warm * .42 * dark : 0, e === this.glow.e ? this.glow.v : 0, e === EI.scared ? this.nerve * .42 : 0); this.wm[e] += (base - this.wm[e]) * em;
      const goal = Math.max(to, this.wm[e]), sp = (FAST[EMO[e]] ?? 1) * T * (goal < this.wf[e] ? 2.1 * this.release : 1);
      if (goal < .002 && this.wf[e] < .002 && this.wb[e] < .002 && Math.abs(this.vb[e]) < .01) { this.wf[e] = this.wb[e] = this.vf[e] = this.vb[e] = 0; continue; }
      for (let i = 0; i < steps; i++) { spring(this.wf, this.vf, e, goal, Math.min(38, 17 / sp), .92, h); spring(this.wb, this.vb, e, goal, Math.min(30, 9.5 / sp), this.p.damp, h); } // wajah dulu, badan menyusul
    }
    this.glow.v *= Math.exp(-dt / 90); this.nerve *= Math.exp(-dt / 2.5); this.fw += (this.focus - this.fw) * (1 - Math.exp(-dt / .25));
  }
  gaze(dt, ctx) {
    const p = this.p; this.still += dt; if (this.still > 2) this.attn *= Math.exp(-dt / .7);
    if (this.attn > .3) { this.stare += dt; if (this.stare > p.focus) { this.stare = 0; this.brk = .7 + this.rnd() * 1.1; this.bx = (this.rnd() - .5) * 1.6; } } else this.stare = Math.max(0, this.stare - dt);
    this.brk = Math.max(0, this.brk - dt); const a = this.brk > 0 ? .1 : this.attn; this.as += (a - this.as) * (1 - Math.exp(-dt / .16));
    this.sac -= dt; if (this.sac < 0) { this.sac = p.sac[0] + this.rnd() * (p.sac[1] - p.sac[0]); this.sx = (this.rnd() - .5) * 2 * p.sac[2]; this.sy = (this.rnd() - .5) * p.sac[2]; }
    const tx = this.px * this.as + this.sx * (1 - this.as * .7) + (this.brk > 0 ? this.bx : 0), ty = this.py * this.as + this.sy * (1 - this.as * .7), k = 1 - Math.exp(-dt * (6 + 5 / p.tempo)); this.gx += (tx - this.gx) * k; this.gy += (ty - this.gy) * k;
  }

  // ---------- keluaran ----------
  // fm/bm: seberapa besar wajah/badan boleh dipengaruhi (aksi besar menurunkan bm)
  write(P, fm, bm, ride) {
    const F = this.F, { soft, strong, focus } = this.ex; F.fill(0);
    for (let e = 1; e < NE; e++) {
      const f = this.wf[e], b = this.wb[e]; if (f < .002 && Math.abs(b) < .002) continue;
      const s = soft[e], g = strong[e], f2 = cl((f - .6) / .4), b2 = cl((b - .6) / .4);
      for (let i = 0; i < NF; i++) F[i] += s[i] * f + g[i] * f2; for (let i = NF; i < N; i++) F[i] += s[i] * b + g[i] * b2;
      const l = this.p.loop[EMO[e]]; if (l && b > .25 && e === EI[this.cur.name] && !this.calm) LOOPS[l](F, this.t, cl(b) * (ride ? .4 : 1));
    }
    { const c = this.tr.comfort, { near, far } = this.p.grow, a = this.known ? 1 : 0; if (a) { for (const k in near) F[X[k]] += near[k] * c; for (const k in far) F[X[k]] += far[k] * (1 - c); } } // sikap tubuh: asing -> akrab
    if (this.fw > .01) for (let i = 0; i < N; i++) F[i] += focus[i] * this.fw;
    const g = this.ges; if (g && !(ride && g.g.stand)) g.g.f(F, cl(g.t / g.len), g.a, g.d);
    F[X.gx] += this.gx; F[X.gy] += this.gy; F[X.hy] += this.gx * this.p.head; F[X.hx] -= this.gy * this.p.head * .6;
    if (this.p.shy) { const s = this.as * cl(this.attn) * (1 - this.mem.warm) * (1 - .6 * this.tr.comfort); F[X.hx] += s * .1; F[X.bl] += s * .35; } // Gili tersipu kalau diperhatikan, berkurang kalau sudah akrab
    if (ride) { const arm = this.ride3 ? 1 : .12; for (const k of ARMS) F[k] *= arm; for (const k of LEGS) F[k] = 0; F[X.up] *= .35; F[X.fz] *= .3; F[X.tx] *= .55; F[X.ty] *= .5; F[X.sq] *= .6; }
    for (let i = 0; i < NF; i++) P[i] += F[i] * fm; for (let i = NF; i < N; i++) P[i] += F[i] * bm;
  }
  dominant() { let b = 0, w = .12; for (let e = 1; e < NE; e++) if (this.wf[e] > w) { w = this.wf[e]; b = e; } return EMO[b]; }
  snapshot() { const c = this.cur; return { mood: this.mood, emotion: c.name, intensity: +c.i.toFixed(2), priority: c.prio, remaining: +Math.max(0, c.left).toFixed(2), event: c.ev, queued: this.queue.map(q => q.emo), gesture: this.ges?.name || null, warm: +this.mem.warm.toFixed(2), shown: this.dominant(), nextIdle: +this.idle.t.toFixed(1), comfort: +this.tr.comfort.toFixed(2), nerve: +this.nerve.toFixed(2) }; }
}
const ARMS = ['ax', 'az', 'a0x', 'a0z', 'a1x', 'a1z', 'ar'].map(k => X[k]), LEGS = ['l0y', 'l1y', 'lx'].map(k => X[k]);
