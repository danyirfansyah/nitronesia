// Gestur pendek + penjadwal perilaku spontan. Gestur hanya menambah angka ke kanal pose.
import { X, env, smooth, cl } from './channels.js';
import { PERSONA } from './personalities.js';
const { ar, open, wink, tilt, low, by, bt, ba, pup, hi, sm, sk, mo, bl, gx, gy, hx, hy, hz, tx, ty, tz, up, fz, ry, sq, ax, az, a0x, a0z, a1x, a1z, l0y, l1y, er, e0, e1, tw, tl, ty2, tz2, ts, cr, nz, sh } = X;
const S = Math.sin, PI = Math.PI, bump = (u, a, b) => u <= a || u >= b ? 0 : S((u - a) / (b - a) * PI);

// f(P pose, u 0..1, a kekuatan, d arah acak ±1). free = tidak boleh saat aksi besar. stand = hanya saat berdiri.
export const GESTURES = {
  // --- umum ---
  glance: { len: 1.5, f(P, u, a, d) { const e = env(u, .12, .8); P[gx] += e * d * .8 * a; P[hy] += env(u, .3, .75) * d * .22 * a; } },
  lookPlayer: { len: 2, f(P, u, a) { const e = env(u, .2, .8); P[gy] += e * .1; P[by] += e * .3; P[sm] += e * .25; P[hx] -= e * .05; } },
  tilt: { len: 1.8, f(P, u, a, d) { const e = env(u, .25, .7); P[hz] += e * d * .24 * a; P[er] += e * .25; } },
  doubleBlink: { len: .5, f(P, u) { P[open] -= 1.2 * (bump(u, 0, .36) + bump(u, .5, .92)); } },
  yawn: { len: 2.8, f(P, u) { const e = env(u, .35, .7), s = env(u, .2, .85); P[mo] += e * 1.1; P[open] -= s * .75; P[by] += e * .5; P[bt] -= e * .3; P[hx] -= e * .24 - smooth(.75, .95, u) * (1 - smooth(.95, 1, u)) * .1; P[tx] -= e * .08; P[az] += e * .3; P[ax] -= e * .3; P[sq] -= e * .05; P[er] -= e * .4; } },
  stretch: { len: 2.4, stand: 1, f(P, u) { const c = bump(u, 0, .28), e = env(cl((u - .2) / .8), .3, .65); P[sq] += c * .1 - e * .1; P[az] += e * 1.9; P[hx] -= e * .2; P[open] -= e * .6; P[tx] -= e * .08; P[tl] += e * .4; P[sh] += e * .15; } },
  sigh: { len: 2.2, f(P, u) { const i = bump(u, 0, .4), o = env(cl((u - .3) / .7), .3, .6); P[sq] -= i * .05; P[sq] += o * .05; P[tx] += o * .07; P[hx] += o * .13 - i * .06; P[open] -= o * .3; P[mo] += o * .12; } },
  headShake: { len: 1.1, f(P, u) { const e = env(u, .15, .7); P[hy] += S(u * PI * 5) * .3 * e; P[open] -= e * .4; P[ty] += S(u * PI * 5 - .5) * .05 * e; } },
  waveBig: { len: 1.9, wave: 1, f(P, u) { const e = env(u, .18, .8); P[a0z] += e * (2.2 + S(u * 24) * .4); P[tz] -= e * .06; P[hz] -= e * .1; } },
  waveSmall: { len: 1.7, wave: 1, f(P, u) { const e = env(u, .25, .75); P[a0x] -= e * 1.7; P[a0z] += e * (.15 + S(u * 22) * .22); P[hz] += e * .1; } },
  inspect: { len: 1.8, f(P, u, a, d) { const e = env(u, .2, .8), q = smooth(.4, .6, u) * 2 - 1; P[gy] -= e * .8; P[hx] += e * .2; P[gx] += e * q * .7 * d; P[hy] += e * q * .3 * d; } },
  nod: { len: 1.3, f(P, u) { const e = env(u, .15, .8); P[hx] += S(u * PI * 3) * .13 * e; P[low] += e * .15; P[sk] += e * .3; } },
  beg: { len: 2.6, f(P, u, a, d) { const e = env(u, .16, .82), b = Math.abs(S(u * 16)); P[tx] += e * .08; P[hx] -= e * .07; P[by] += e * .5; P[hi] += e * .4; P[sm] += e * .5; P[up] += b * .035 * e * a; P[hz] += e * d * .14; P[tl] += e * .3; P[ty2] += S(u * 34) * .25 * e; P[er] += e * .5; P[cr] += e * .4; } }, // mengajak main
  recall: { len: 3.2, f(P, u, a, d) { const up_ = env(cl(u / .6), .2, .75), e = env(cl((u - .45) / .55), .25, .7); P[gy] += up_ * .9; P[gx] += up_ * d * .5; P[hx] -= up_ * .12; P[hz] += up_ * d * .1; P[by] += up_ * .3; P[open] -= e * .35; P[low] += e * .45; P[sm] += e * .7; P[bl] += e * .3; } }, // teringat sesuatu, lalu tersenyum
  // --- Siu ---
  hopTwice: { len: .95, stand: 1, f(P, u) { const p = u * 2 % 1, y = S(p * PI), e = env(u, .1, .9); P[up] += y * .34; P[sq] += (y < .3 ? .11 * (1 - y / .3) : -.05) * e; P[az] += .9 * y; P[er] -= (.5 - p) * .8 * e; } },
  hopSmall: { len: .5, stand: 1, f(P, u) { const y = bump(u, .22, .85); P[up] += y * .24; P[sq] += bump(u, 0, .3) * .12 - y * .04 + bump(u, .8, 1) * .1; P[az] += y * .6; } },
  earTwitch: { len: .7, f(P, u, a, d) { const e = S(u * 40) * env(u, .1, .6) * .6; P[d > 0 ? e0 : e1] += e; } },
  distracted: { len: 2.4, f(P, u, a, d) { const k = u < .22 ? 1 : u < .4 ? -1 : u < .62 ? .55 : u < .8 ? -.4 : 0, e = smooth(0, .07, u) * (1 - smooth(.85, 1, u)); P[gx] += k * d * e; P[hy] += k * d * .3 * e; P[hz] += (u > .4 && u < .8 ? .2 : 0) * d * e; P[er] += .5 * e; P[by] += .4 * e; P[open] += .3 * e; } },
  fightSleep: { len: 3, f(P, u) { const d = smooth(0, .55, u) * (1 - smooth(.58, .62, u)), w = env(cl((u - .58) / .42), .1, .6); P[open] -= d * .95; P[hx] += d * .32; P[er] -= d * .5; P[open] += w * .8; P[by] += w * .8; P[er] += w * .9; P[hy] += S(w * 20) * .12 * w; P[up] += bump(u, .58, .7) * .1; } },
  // --- Dodo ---
  scan: { len: 3.4, f(P, u, a) { const q = S(u * PI * 2), e = env(u, .1, .82); P[hy] += q * .42 * e; P[gx] += q * .7 * e; P[bt] += e * .3; P[open] -= e * .15; P[tx] -= bump(u, .8, 1) * -.05; P[sm] += smooth(.8, .9, u) * (1 - smooth(.95, 1, u)) * .5; } },
  tailWag: { len: 2, f(P, u) { const e = env(u, .15, .8); P[ty2] += S(u * 42) * .5 * e; P[tz] += S(u * 42 + .6) * .05 * e; P[tl] += e * .3; P[sm] += e * .3; } },
  toughPose: { len: 1.8, f(P, u) { const e = env(u, .2, .55); P[bt] += e * .7; P[tilt] += e * .4; P[mo] += e * .35; P[az] += e * .8; P[tx] += e * .04; P[sq] -= e * .05; P[hx] += e * .06; const o = env(cl((u - .6) / .4), .3, .6); P[bt] -= o * .5; P[bl] += o * .7; P[sm] += o * .5; } },
  chestPuff: { len: 2, f(P, u) { const e = env(u, .25, .8); P[tx] -= e * .13; P[az] += e * .5; P[sq] -= e * .06; P[hx] -= e * .06; P[tl] += e * .3; } },
  bashful: { len: 2.2, f(P, u, a, d) { const e = env(u, .22, .75); P[hx] += e * .18; P[hy] += e * d * .24; P[gx] += e * d * .5 - bump(u, .5, .75) * d * 1.1; P[gy] -= e * .25; P[bl] += e * .8; P[a0x] -= e * .7; P[a1x] -= e * .7; P[a0z] -= e * .3; P[a1z] -= e * .3; P[tz] += e * d * .05; } },
  // --- Tapi ---
  sideEye: { len: 2.6, f(P, u, a, d) { const e = env(u, .22, .8); P[gx] += e * d * 1.15; P[hy] -= e * d * .1; P[wink] += e * .3 * d; P[ba] += e * .7 * d; P[open] -= e * .16; } },
  unimpressed: { len: 2.8, f(P, u) { const e = env(u, .25, .8); P[open] -= e * .4; P[by] -= e * .3; P[sm] -= e * .35; P[gy] += bump(u, .35, .62) * .9; P[hx] += e * .04; } },
  slowTilt: { len: 2.8, f(P, u, a, d) { const e = env(u, .4, .7); P[hz] += e * .3 * d; P[ba] += e * .7 * d; P[nz] -= e * .2; } },
  turnAway: { len: 3, f(P, u, a, d) { const e = env(u, .2, .8), back = bump(u, .45, .7); P[ty] += e * .5 * d; P[hy] += e * .4 * d; P[gx] += e * .5 * d - back * 1.7 * d; P[open] -= e * .3; P[sm] -= e * .3; } },
  noseWiggle: { len: 1.4, f(P, u, a, d) { const e = env(u, .15, .7); P[nz] -= e * (.35 + S(u * 30) * .22); P[sk] += e * .2; } },
  smug: { len: 2.6, f(P, u) { const e = env(u, .3, .8); P[hx] -= e * .1 - bump(u, .4, .6) * .16; P[sk] += e * .4; P[open] -= e * .2; P[ba] += e * .4; P[nz] -= e * .3; } },
  // --- Rara ---
  preen: { len: 2.8, f(P, u) { const e = env(u, .2, .8); P[hy] += e * .72; P[hx] += e * (.3 + S(u * 40) * .05); P[hz] -= e * .15; P[open] -= e * .55; P[a0z] += e * .8; P[a0x] -= e * .3; P[cr] += e * .2; } },
  pose: { len: 2.6, f(P, u, a, d) { const an = bump(u, 0, .16), e = env(cl((u - .12) / .88), .16, .82); P[sq] += an * .08 - e * .04; P[a0z] += e * (d > 0 ? 2.1 : .7); P[a1z] += e * (d > 0 ? .7 : 2.1); P[hz] += e * .18 * d; P[hx] -= e * .14; P[tz] -= e * .1 * d; P[ts] += e * .22; P[cr] += e * .5; P[open] -= bump(u, .35, .6) * .5; P[ty] += e * .14 * d; } },
  wingAdjust: { len: 1.5, f(P, u) { const e = env(u, .15, .75); P[az] += e * (.5 + S(u * 28) * .16); P[tz] += S(u * 14) * .04 * e; P[cr] += e * .4; } },
  tailFlourish: { len: 2.2, f(P, u) { const e = env(u, .2, .75); P[ts] += e * .22; P[tz2] += S(u * 9) * .16 * e; P[hx] -= e * .08; P[cr] += e * .4; } },
  headFlick: { len: 1.3, f(P, u, a, d) { const w = bump(u, 0, .3), e = env(cl((u - .22) / .78), .14, .6); P[hx] += w * .16 - e * .2; P[hy] += (e * .3 - w * .2) * d; P[hz] -= e * .12 * d; P[cr] += e * .7; P[open] -= w * .7; } },
  wingBurst: { len: 1.8, f(P, u) { const w = bump(u, 0, .22), e = env(cl((u - .16) / .84), .14, .7); P[sq] += w * .12 - e * .06; P[az] += e * (2 + S(u * 40) * .25); P[up] += bump(u, .16, .6) * .34; P[ts] += e * .28; P[cr] += e; } },
  faint: { len: 3, f(P, u) { const e = env(u, .22, .8); P[a0x] -= e * .5; P[tz] += e * .12; P[tx] -= e * .1; P[hz] += e * .14; P[open] -= e * .4; P[a1z] += e * .8; P[ts] -= e * .06; } },
  // --- Gili ---
  hideFace: { len: 2.6, f(P, u) { const e = env(u, .16, .72), peek = bump(u, .45, .66); P[ar] += e * .5; P[a0x] -= e * (2.02 - peek * .5); P[a1x] -= e * 2.02; P[a0z] -= e * .34; P[a1z] -= e * .34; P[hx] += e * (.34 - peek * .1); P[bl] += e; P[sq] += e * .06; P[open] -= e * .5 - peek * .5; } },
  duck: { len: 1.4, f(P, u) { const e = env(u, .12, .5); P[sq] += e * .2; P[hx] += e * .28; P[ax] -= e * .9; P[az] -= e * .2; } },
  peekAround: { len: 3.2, f(P, u, a, d) { const e = env(u, .14, .82), q = u < .5 ? 1 : -1; P[sq] += e * .06; P[hx] += e * .1; P[hy] += e * q * d * .28 * smooth(0, .12, Math.abs(u - .5)); P[gx] += e * q * d * .8; P[ax] -= e * .5; P[az] -= e * .15; } },
  fidget: { len: 2.4, f(P, u) { const e = env(u, .2, .8), q = S(u * 26) * .12; P[a0x] -= e * (.95 + q); P[a1x] -= e * (.95 - q); P[a0z] -= e * .5; P[a1z] -= e * .5; P[gy] -= e * .4; P[hx] += e * .12; P[bl] += e * .3; P[l0y] += bump(u, .3, .5) * .05; } },
  sniff: { len: 1.8, f(P, u, a, d) { const e = env(u, .15, .8); P[nz] -= e * (.3 + Math.max(0, S(u * 34)) * .35); P[hx] -= e * .12; P[hy] += e * d * .12; P[tx] += e * .05; } },
  shiverSmall: { len: .9, f(P, u) { P[sh] += env(u, .1, .6) * .6; P[sq] += env(u, .1, .6) * .05; } },
  tippy: { len: 1.7, stand: 1, f(P, u) { const e = env(u, .15, .8); P[up] += e * (.05 + Math.abs(S(u * 18)) * .05); P[sq] -= e * .05; P[ax] -= e * .5; P[nz] -= e * .4; P[hx] -= e * .14; P[ty2] += S(u * 30) * .3 * e; } },
  tinyJoy: { len: 1.3, f(P, u) { const e = env(u, .15, .75); P[up] += Math.abs(S(u * 14)) * .07 * e; P[a0x] -= e * 1.2; P[a1x] -= e * 1.2; P[a0z] -= e * .3; P[a1z] -= e * .3; P[bl] += e * .4; P[ty2] += S(u * 26) * .3 * e; } },
};
// gerak berulang selama emosi masih kuat. w = kekuatan emosi
export const LOOPS = {
  bounce(P, t, w) { const y = Math.abs(S(t * 8.5)); P[up] += y * .13 * w; P[sq] += (.35 - y) * .09 * w; P[er] += S(t * 17) * .15 * w; },
  sway(P, t, w) { P[tz] += S(t * 4.6) * .06 * w; P[hz] -= S(t * 4.6 - .5) * .07 * w; },
  fightNod(P, t, w) { const u = t % 3.4 / 3.4, d = smooth(.1, .7, u) * (1 - smooth(.72, .76, u)); P[hx] += d * .2 * w; P[open] += (.16 - d * .5) * w; P[er] += (1 - smooth(.76, .95, u)) * smooth(.72, .76, u) * .9 * w; },
  dart(P, t, w) { P[gx] += (S(t * 5.1) > .2 ? .5 : -.4) * w; P[hy] += S(t * 2.5) * .1 * w; },
  wag(P, t, w) { P[tz] += S(t * 9) * .03 * w; P[ty] += S(t * 9 + .4) * .04 * w; },
  stomp(P, t, w) { P[l0y] += Math.max(0, S(t * 6)) * .09 * w; P[l1y] += Math.max(0, -S(t * 6)) * .09 * w; P[tz] += S(t * 6) * .07 * w; },
  sniffle(P, t, w) { const u = t % 2.6; P[hx] -= bump(u, 0, .3) * .09 * w; P[sq] -= bump(u, 0, .3) * .03 * w; P[sm] += S(t * 7) * .08 * w; },
  huff(P, t, w) { P[sq] -= Math.max(0, S(t * 5)) * .035 * w; P[tx] -= S(t * 5) * .02 * w; },
  tapFoot(P, t, w) { P[l0y] += Math.max(0, S(t * 10)) * .05 * w; P[ty2] += S(t * 5) * .08 * w; },
  smallNod(P, t, w) { P[hx] += S(t * 6) * .06 * w; },
  elegant(P, t, w) { P[az] += S(t * 2.4) * .1 * w; P[hz] += S(t * 1.7) * .05 * w; P[tz2] += S(t * 1.9) * .06 * w; },
  flutter(P, t, w) { P[az] += S(t * 20) * .24 * w; P[up] += Math.abs(S(t * 5)) * .05 * w; },
  swoon(P, t, w) { P[tz] += S(t * 1.6) * .07 * w; P[hz] += S(t * 1.6 - .4) * .06 * w; },
  tinySway(P, t, w) { P[tz] += S(t * 3.4) * .035 * w; },
  tinyBounce(P, t, w) { P[up] += Math.abs(S(t * 7)) * .045 * w; P[ty2] += S(t * 14) * .2 * w; },
  peekLoop(P, t, w) { const u = t % 2.2 / 2.2, e = bump(u, .4, .8); P[hx] -= e * .16 * w; P[gx] += (u > .6 ? .7 : -.7) * e * w; },
  sniffLoop(P, t, w) { P[nz] -= Math.max(0, S(t * 13)) * .3 * w; },
};

// Memilih perilaku berikutnya: berbobot, tidak pernah sama dua kali berturut-turut, dengan jeda per perilaku.
export class Idle {
  constructor(id, rnd) { this.w = PERSONA[id].idle; this.every = PERSONA[id].every; this.rnd = rnd; this.last = null; this.cool = {}; this.greet = PERSONA[id].hello; this.ctx = { comfort: 0, glow: 0, fav: null, past: false }; this.reset(); }
  reset() { this.t = this.every[0] * (.5 + this.rnd() * .5); this.micro = 1.5 + this.rnd() * 2; this.last = null; this.cool = {}; }
  // mood ikut menentukan: yang mengantuk lebih sering menguap, dst.
  weight(k, mood, c = this.ctx) { let w = this.w[k]; if (mood === 'tired') w *= k === 'yawn' || k === 'fightSleep' ? 6 : /hop|pose|Flourish|distracted/.test(k) ? .25 : .8; if (mood === 'hungry' && /sniff|lookPlayer|nose/.test(k)) w *= 3; if (mood === 'gloomy') w *= k === 'sigh' ? 3 : k === 'hopSmall' ? .2 : 1; if (mood === 'joyful' && /hop|wag|pose|Flourish|smug/i.test(k)) w *= 2;
    if (/^(hello|lookPlayer|bashful|tailWag)$/.test(k)) w *= .5 + 1.3 * c.comfort; if (/^(scan|peekAround|shiverSmall|sideEye|turnAway|hideFace|toughPose)$/.test(k)) w *= 1.25 - .6 * c.comfort; // makin akrab: makin sering menyapa, makin jarang waspada
    if (k === 'recall') w *= 1 + 2 * c.glow; if (k === 'beg' && mood === 'tired') w *= .2; return w; }
  // syarat: perilaku yang mengandung klaim (mengajak kebiasaan, mengenang) hanya boleh kalau memang ada dasarnya
  why(k, now, ride) { const g = GESTURES[this.name(k)], c = this.ctx; return ride && g.stand ? 'pose' : this.name(k) === this.last ? 'baru saja' : this.cool[k] > now ? 'jeda' : k === 'beg' && !c.fav ? 'belum ada kebiasaan' : k === 'recall' && !c.past ? 'belum ada kenangan' : k === 'hello' && c.comfort < .12 ? 'belum kenal' : ''; }
  name(k) { return k === 'hello' ? this.greet : k; }
  table(now, mood, ride) { return Object.keys(this.w).map(k => ({ k, no: this.why(k, now, ride), u: +this.weight(k, mood).toFixed(2), cool: Math.max(0, (this.cool[k] || 0) - now) })).sort((a, b) => !!a.no - !!b.no || b.u - a.u); }
  pick(now, mood, ride) {
    const A = this.table(now, mood, ride).filter(q => !q.no); if (!A.length) return null; const L = A.filter(q => q.u >= A[0].u * .22); let r = this.rnd() * L.reduce((a, q) => a + q.u, 0), c = L[L.length - 1];
    for (const q of L) if ((r -= q.u) <= 0) { c = q; break; } this.last = this.name(c.k); this.chose = c.k; this.cool[c.k] = now + (/^(hello|beg|recall)$/.test(c.k) ? 45 : 14); return this.last;
  }
  tick(dt, now, mood, ride) { this.t -= dt; if (this.t > 0) return null; this.t = this.every[0] + this.rnd() * (this.every[1] - this.every[0]); return this.pick(now, mood, ride); }
}
