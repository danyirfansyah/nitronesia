// Aksi besar (makan, joget, jurus...). Menulis ke kanal pose yang sama dengan emosi, jadi keduanya bisa jalan bersamaan.
// Aksi memegang tubuh (own = seberapa besar badan "milik" aksi); wajah tetap milik emosi.
import { X, smooth, env, cl } from './channels.js';
const { open, low, by, bt, sm, mo, pup, bl, hx, hy, hz, tx, ty, tz, up, fz, rx, ry, sq, ax, az, a0x, a0z, a1x, a1z, l0y, l1y, lx, er, tw, tl, ty2, tz2, ts, cr, nz, sh } = X;
const S = Math.sin, K = Math.cos, PI = Math.PI, bump = (u, a, b) => u <= a || u >= b ? 0 : S((u - a) / (b - a) * PI), arms = (P, r) => { P[a0z] = P[a1z] = r; };
const crouch = (P, k) => { P[sq] += k * .16; P[tx] += k * .1; P[hx] -= k * .06; P[az] += k * .25; P[ax] += k * .35; };

const JURUS = {
  siu: { len: 1.85, own: .9, f(P, u, B, C) { crouch(P, bump(u, 0, .24)); const p = cl((u - .2) / 1.2); if (p > 0 && p < 1) { P[up] = S(p * PI) * 1.9; P[rx] = -smooth(.1, .9, p) * PI * 2; P[up] += (1 - K(P[rx])) * .7; P[sq] -= bump(p, 0, .3) * .1; P[az] += S(p * PI) * .9; P[er] -= bump(p, 0, .5) * .8; } crouch(P, bump(u, 1.38, 1.7) * .9); } },
  dodo: { len: 2.5, own: .8, f(P, u) { crouch(P, bump(u, 0, .4) * .7); const q = S(u * 12), e = env(cl((u - .25) / 2.1), .12, .85); P[ty] += q * .22 * e; P[ty2] -= q * .9 * e; P[a0z] = P[a1z] = 1.7 * e; P[ax] -= .5 * e; P[mo] += .4 * e; P[bt] += .5 * bump(u, 0, .7); P[tl] += .3 * e; } },
  tapi: { len: 2.5, own: .9, f(P, u) { const q = smooth(0, .28, u) * (1 - smooth(2.1, 2.5, u)); P[sq] += bump(u, .2, .42) * .1; P[up] = -.24 * q; P[lx] = -1.4 * q; P[l0y] = P[l1y] = .3 * q; P[ty] += S(u * 9) * .16 * q; P[hy] += S(u * 9 - .5) * .12 * q; P[ax] -= 1.2 * q; P[az] -= .75 * q; P[open] -= .25 * q; } },
  rara: { len: 2.7, own: .85, f(P, u) { crouch(P, bump(u, 0, .34) * .6); const v = Math.max(0, u - .2), q = S(Math.min(1, v / 2.4) * PI); P[ts] += q * .28; P[tl] += q * .2 + S(v * 20) * .06 * q; P[tz2] += S(v * 6) * .22 * q; P[ry] = smooth(.3, 1.7, v) * PI * 2; P[az] += 1.4 * q; P[cr] += q; P[hx] -= q * .12; } },
  gili: { len: 2.9, own: .9, f(P, u, B) { crouch(P, bump(u, 0, .34) * .8); const v = u - .2, q = v > .1 && v < 2.35; B.on = q; if (q) { B.rx = v * 9; B.y = .72 + Math.abs(S(v * 6)) * .5; B.z = S(v / 2.45 * PI * 2) * .5; } else if (v >= 2.35) crouch(P, bump(v, 2.35, 2.7)); } },
};
const CHEER = { // selebrasi: tiap pet punya caranya sendiri. Satu putaran 3,2 detik, lalu istirahat sebelum mengulang.
  siu(P, u, e) { const p = u * 1.9 % 1, y = S(p * PI); P[up] += y * .55 * e; P[sq] += (y < .25 ? .13 : -.05) * e; P[az] += (2.2 + S(u * 16) * .25) * e; P[hz] += S(u * 6) * .14 * e; P[er] -= (.5 - p) * .9 * e; P[ry] += S(u * 3) * .25 * e; },
  dodo(P, u, e) { P[tx] -= .12 * e; P[az] += (1.9 + S(u * 7) * .12) * e; P[tz] += S(u * 7) * .1 * e; P[ty2] += S(u * 22) * .5 * e; P[l0y] += Math.max(0, S(u * 7)) * .1 * e; P[l1y] += Math.max(0, -S(u * 7)) * .1 * e; P[up] += Math.abs(S(u * 7)) * .06 * e; },
  tapi(P, u, e) { P[a0z] += bump(u, .5, 2.2) * 1.6 * e; P[a0x] -= bump(u, .5, 2.2) * .5; P[hx] += S(u * 5) * .05 * e; P[tz] += S(u * 2.5) * .04 * e; P[nz] -= bump(u, .4, 1.4) * .5; },
  rara(P, u, e) { P[az] += (1.7 + S(u * 13) * .4) * e; P[ts] += .24 * e; P[tz2] += S(u * 5) * .16 * e; P[ry] += smooth(.9, 2.1, u) * PI * 2; P[up] += Math.abs(S(u * 6.5)) * .16 * e; P[cr] += e; P[hx] -= .1 * e; },
  gili(P, u, e) { P[up] += Math.abs(S(u * 9)) * .09 * e; P[a0x] -= 1.5 * e; P[a1x] -= 1.5 * e; P[a0z] -= .2 * e; P[a1z] -= .2 * e; P[tz] += S(u * 9) * .06 * e; P[bl] += .5 * e; },
};
export const ACTIONS = {
  hop: { len: .62, own: .5, f(P, u) { const y = bump(u, .1, .56); P[up] += y * .7; P[sq] += bump(u, 0, .16) * .14 - y * .06 + bump(u, .52, .62) * .12; arms(P, 2.1 * smooth(.04, .16, u) * (1 - smooth(.46, .62, u))); P[tl] -= y * .3; } },
  pet: { len: 1.9, own: .3, f(P, u) { const e = env(u / 1.9, .12, .82); P[open] -= e * .72; P[low] += e * .15; P[tz] += S(u * 7) * .1 * e; P[hz] += S(u * 7 - .5) * .1 * e; P[hx] += e * .06; P[er] -= e * 1.1; P[sq] += Math.max(0, S(u * 7)) * .035 * e; } },
  eat: { len: 2.1, own: .7, f(P, u) { const e = env(u / 2.1, .07, .84), m = Math.max(0, S(u * 16)), late = smooth(1.2, 1.8, u); P[sq] += m * .05 * e; P[mo] += (.25 + m * .7) * e * (1 - late * .7); P[ax] -= (1.9 - m * .2) * e * (1 - late * .4); P[az] -= .5 * e; P[hx] += (.1 + m * .06) * e; P[nz] -= m * .3 * e; } },
  dance: { len: 4.2, own: .75, f(P, u) { const b = u * 7.4, e = env(u / 4.2, .05, .93); P[up] += Math.abs(S(b)) * .18 * e; P[tz] += S(b) * .2 * e; P[hz] -= S(b - .4) * .16 * e; P[ry] += S(b / 2) * .6 * e; P[a0z] = (1.5 + S(b) * .9) * e; P[a1z] = (1.5 + S(b + PI) * .9) * e; P[l0y] = Math.max(0, S(b)) * .15 * e; P[l1y] = Math.max(0, -S(b)) * .15 * e; P[ty2] += S(b) * .5 * e; P[sq] += (.5 - Math.abs(S(b))) * .07 * e; P[er] += S(b * 2) * .2 * e; } },
  dance_tapi: { len: 4.2, own: .75, f(P, u) { const go = smooth(1.1, 1.6, u) * (1 - smooth(3.9, 4.2, u)), b = u * 7.4; P[l0y] += Math.max(0, S(b * .5)) * .07 * (1 - go); P[tz] += S(b) * .15 * go; P[hz] -= S(b - .4) * .12 * go; P[up] += Math.abs(S(b)) * .1 * go; P[ry] += S(b / 2) * .4 * go; P[a0z] = (.7 + S(b) * .5) * go; P[a1z] = (.7 - S(b) * .5) * go; P[ty2] += S(b) * .5 * go; } }, // menolak dulu, baru ikut
  cheer: { len: Infinity, own: .45, big: 1, f(P, u, B, C) { const v = u % 5.4; CHEER[C.id](P, v, env(cl(v / 3.2), .08, .86)); } },
  sad: { len: 7.5, own: .2, f(P, u) { const e = smooth(0, .5, u) * (1 - smooth(5.5, 7.5, u)); P[tx] += .1 * e; P[ax] += .12 * e; P[hx] += S(u * 2) * .02 * e; } },
  wave: { len: 2, own: .4, big: 1, f(P, u) { const e = env(u / 2, .12, .85); P[a0z] += (2.3 + S(u * 13) * .45) * e; P[hz] -= .08 * e; } },
  curl: { len: 3.1, own: .6, f(P, u, B, C) { // kaget -> jadi bola -> mengintip
    if (C.ride) { const e = env(u / 3.1, .05, .5); P[hx] += e * .4; P[sq] += e * .12; return; }
    crouch(P, bump(u, 0, .2)); B.on = u > .13 && u < 1.55; if (B.on) { B.rx = -.5 * smooth(.13, .3, u); B.y = .66 + bump(u, .13, .36) * .3; B.z = -.1; B.sh = (1 - smooth(.8, 1.4, u)) * .03 + bump(u, 1.25, 1.55) * .04; }
    else if (u >= 1.55) { const c = 1 - smooth(2.2, 3.1, u); P[sq] += c * .24; P[hx] += c * .35; P[ax] -= c * 1.6; P[az] -= c * .4; P[gx0] += S((u - 1.7) * 5) * .9 * c; P[open] -= (1 - smooth(1.6, 2, u)) * .6; } } },
};
const gx0 = X.gx;
export const actionFor = (n, id) => n === 'jurus' ? JURUS[id] : n === 'dance' && id === 'tapi' ? ACTIONS.dance_tapi : ACTIONS[n];
