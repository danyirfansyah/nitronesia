// Enam kendaraan nyeleneh. Panjang sekitar 3 satuan, menghadap +Z.
import * as THREE from 'three';
import { dk, C, clay, merge, part, sph, cone, cyl, tor, tube, box, rbox, lathe, warp, M, mesh, rng } from './geo.js';

export const RIDES = {
  kart: { name: 'Kart Kilat', note: 'Seimbang di semua medan', st: { speed: 4, accel: 4, grip: 4 }, seat: [0, .42, -.28], sc: .8, wheel: [0, .95, .5] },
  bak: { name: 'Bak Mandi', note: 'Berat, licin, dan penuh busa', st: { speed: 5, accel: 2, grip: 3 }, seat: [0, .42, -.3], sc: .8, wheel: [0, 1.0, .55] },
  donat: { name: 'Donat Melayang', note: 'Tanpa ban, tanpa gesekan', st: { speed: 4, accel: 5, grip: 2 }, seat: [0, .32, -.05], sc: .8, wheel: [0, .95, .7] },
  sepatu: { name: 'Sepatu Roket', note: 'Bau kaki, tapi kencang', st: { speed: 5, accel: 3, grip: 2 }, seat: [0, .72, -.5], sc: .78, wheel: [0, 1.25, .2] },
  cangkir: { name: 'Cangkir Ngebut', note: 'Belok tajam tanpa tumpah', st: { speed: 3, accel: 4, grip: 5 }, seat: [0, .62, -.05], sc: .8, wheel: [0, 1.25, .62] },
  perahu: { name: 'Perahu Kertas', note: 'Ringan, langsung melesat', st: { speed: 3, accel: 5, grip: 4 }, seat: [0, .5, -.25], sc: .8, wheel: [0, 1.05, .5] },
};
export const RIDE_IDS = Object.keys(RIDES);
const cache = {}, once = (k, f) => cache[k += '@' + dk()] || (cache[k] = f()), PI = Math.PI;

const tire = (r, w, hub) => once(`t${r}${w}${hub}`, () => {
  const p = [part(warp(tor(r - w * .42, w * .5, 12, 26), v => { v.z *= 1.25; }), '#2B2233'), part(cyl(r * .62, r * .62, w * .9, 20), '#fff', [0, 0, 0], [PI / 2, 0, 0]), part(cyl(r * .3, r * .22, w * 1.25, 14), hub, [0, 0, 0], [PI / 2, 0, 0])];
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; p.push(part(rbox(.09, .05, w * 1.05, .02, 1), '#1C1524', [Math.cos(a) * r * .985, Math.sin(a) * r * .985, 0], [0, 0, a + PI / 2])); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; p.push(part(cyl(.03, .03, w * 1.05, 8), hub, [Math.cos(a) * r * .46, Math.sin(a) * r * .46, 0], [PI / 2, 0, 0])); }
  const g = merge(p); g.rotateY(PI / 2); return g;
});
const steerG = c => once('sw' + c, () => merge([part(tor(.2, .035, 10, 26), '#2B2233'), part(cyl(.05, .07, .08, 12), c, [0, 0, 0], [PI / 2, 0, 0]), part(cyl(.028, .028, .5, 8), '#8a8398', [0, -.08, .24], [PI / 2 - .3, 0, 0]), part(rbox(.36, .05, .03, .012, 1), '#2B2233')]));

export function makeRide(id, col = { color: '#FF8A3D', dark: '#7A2E0B', soft: '#FFD9B5' }) {
  const { color: a, dark: d, soft: s } = col, root = new THREE.Group(), body = new THREE.Group(), wheels = [], front = []; root.add(body);
  const add = (k, f, m = M.shiny) => { const o = mesh(once(`${id}${k}${a}`, f), m); body.add(o); return o; };
  const W = (x, z, r, w, y = r) => { const g = new THREE.Group(), m = mesh(tire(r, w, a), M.toy); g.position.set(x, y, z); g.add(m); root.add(g); wheels.push({ m, r }); if (z > 0) front.push(g); };
  let flames = [], hover = 0;
  if (id === 'kart') {
    add('b', () => clay([
      { box: [0, .38, -.1], h: [.5, .06, 1.1], rd: .1, c: d }, { box: [0, .5, .95], h: [.42, .06, .42], rd: .12, c: a, rot: [.2, 0, 0], k: .1 }, { e: [0, .5, 1.35], r: [.5, .16, .28], c: a, k: .16 },
      { box: [.7, .46, -.12], h: [.1, .1, .42], rd: .12, c: a, k: .05 }, { box: [-.7, .46, -.12], h: [.1, .1, .42], rd: .12, c: a, k: .05 },
      { box: [0, .78, -.82], h: [.34, .3, .05], rd: .11, c: '#fff', rot: [-.22, 0, 0], k: .06 }, { box: [0, .52, -1.12], h: [.38, .16, .18], rd: .1, c: d, k: .06 },
    ], { cell: .05, paint: (x, y, z, n, c) => { if (Math.abs(x) < .13 && z > .45 && n.y > .1) c.set('#fff'); } }));
    add('t', () => merge([part(rbox(1.75, .1, .3, .05), '#fff', [0, .34, 1.52]), part(rbox(.5, .12, .34, .05), a, [0, .34, 1.53]), ...[-1, 1].map(q => part(cyl(.09, .11, .5, 14), '#cfc9dc', [q * .26, .72, -1.36], [PI / 2 - .35, 0, 0])),
      ...[-1, 1].map(q => part(sph(.1, 14, 10), '#FFF6C9', [q * .3, .6, 1.42], [0, 0, 0], [1, 1, .6])), part(rbox(1.5, .07, .36, .03), a, [0, 1.36, -1.3], [.15, 0, 0]), ...[-1, 1].map(q => part(rbox(.06, .55, .16, .025), d, [q * .5, 1.08, -1.26]))]));
    W(.78, .98, .36, .3); W(-.78, .98, .36, .3); W(.82, -.92, .44, .42); W(-.82, -.92, .44, .42); flames = [[.26, .8, -1.62], [-.26, .8, -1.62]];
  }
  if (id === 'bak') {
    add('b', () => clay([{ e: [0, .9, -.05], r: [.95, .72, 1.5], c: '#fff' }, { box: [0, 1.75, 0], h: [2, .72, 2], rd: .02, sub: true, k: .03 }, { e: [0, 1.02, -.05], r: [.8, .62, 1.34], sub: true, k: .04, c: '#E9F6FF', ck: 0 }],
      { cell: .055, paint: (x, y, z, n, c) => { const q = Math.hypot(x / .95, z / 1.5); if (y < .74 && q > .3 && n.y < .3) c.set(a); } }));
    add('t', () => { const R = rng(5), p = [part(warp(tor(1, .075, 10, 48), v => { const r = Math.hypot(v.x, v.y) ; }), '#fff', [0, .99, -.05], [PI / 2, 0, 0], [.93, 1.48, 1])];
      for (let i = 0; i < 40; i++) { const t = R() * 6.28, q = .35 + R() * .5; p.push(part(sph(.1 + R() * .12, 10, 8), ['#fff', '#F2FBFF', '#E3F4FF'][i % 3], [Math.cos(t) * q * .82, .9 + R() * .12, -.05 + Math.sin(t) * q * 1.4])); }
      p.push(part(tube([[0, .9, -1.4], [0, 1.6, -1.55], [0, 2.35, -1.45], [0, 2.5, -1.1]], .05, 20, 10), '#FFC93C'), part(lathe([[0, .12], [.07, .1], [.1, .03], [.24, -.06], [.24, -.1], [0, -.1]], 20), '#FFC93C', [0, 2.45, -1.02], [.5, 0, 0]));
      for (const x of [-.18, .18]) p.push(part(tor(.07, .025, 8, 14), '#FFC93C', [x, 1.12, 1.42], [PI / 2, 0, 0]), part(cyl(.03, .03, .12, 8), '#FFC93C', [x, 1.05, 1.42]));
      p.push(part(sph(.17, 14, 12), '#FFD21F', [.46, 1.08, .62]), part(sph(.115, 12, 10), '#FFD21F', [.46, 1.27, .68]), part(cone(.05, .12, 10), '#FF7A2F', [.46, 1.26, .82], [PI / 2, 0, 0]), part(sph(.02, 6, 6), '#222', [.51, 1.3, .77]), part(sph(.02, 6, 6), '#222', [.41, 1.3, .77]));
      return merge(p); });
    W(.72, .86, .3, .26); W(-.72, .86, .3, .26); W(.72, -.92, .3, .26); W(-.72, -.92, .3, .26); flames = [[0, .55, -1.55]];
  }
  if (id === 'donat') {
    hover = .28;
    add('b', () => { const g = tor(.98, .44, 22, 56); g.rotateX(PI / 2); return merge([part(g, '#F2B877', [0, .52, 0], [0, 0, 0], [1, 1, 1.12]), part(cyl(.68, .5, .16, 32), d, [0, .3, 0])]); }, M.toy);
    add('i', () => { const g = tor(.98, .47, 22, 72); g.rotateX(PI / 2); warp(g, v => { const an = Math.atan2(v.z, v.x), lim = .02 + Math.sin(an * 7) * .09 + Math.sin(an * 11 + 1) * .05; if (v.y < lim) { v.y = lim; const r = Math.hypot(v.x, v.z), k = (.98 + (r - .98) * .9) / r; v.x *= k; v.z *= k; } });
      const R = rng(7), p = [part(g, a, [0, .54, 0], [0, 0, 0], [1, 1, 1.12])], cs = ['#fff', '#FFD93D', '#38E0C8', '#FF5C8A', '#5B7CFF'];
      for (let i = 0; i < 80; i++) { const t = R() * 6.28, u = .5 + R() * 2.1, rr = .98 + Math.cos(u) * .475, y = Math.sin(u) * .475; p.push(part(new THREE.CapsuleGeometry(.028, .1, 4, 8), cs[i % 5], [Math.cos(t) * rr, .55 + y, Math.sin(t) * rr * 1.12], [R() * 3, R() * 3, PI / 2])); } return merge(p); });
    add('g', () => { const g = tor(.98, .13, 10, 40); g.rotateX(PI / 2); return merge([part(g, '#7DF9FF', [0, .1, 0], [0, 0, 0], [1, .5, 1.12])]); }, M.glow); flames = [[.35, .5, -1.6], [-.35, .5, -1.6]];
  }
  if (id === 'sepatu') {
    add('b', () => clay([{ box: [0, .42, .02], h: [.42, .06, 1.12], rd: .16, c: '#fff' }, { e: [0, .72, .78], r: [.56, .4, .72], c: a, k: .06 }, { box: [0, .86, -.42], h: [.34, .3, .6], rd: .2, c: a, k: .16 }, { e: [0, 1.26, -.9], r: [.42, .34, .24], c: a, k: .12 },
      { box: [0, 1.42, -.36], h: [.24, .42, .4], rd: .12, c: s, ck: 0, sub: true, k: .06 }, { e: [0, .62, 1.3], r: [.46, .26, .26], c: '#fff', k: .04 }],
      { cell: .05, paint: (x, y, z, n, c) => { if (y > .55 && Math.abs(x) > .35 && z > -.75 && z < .6) { const q = y - (.74 + .22 * (z + .1) + .12 * Math.sin(z * 5)); if (Math.abs(q) < .055) c.set('#fff'); } if (y < .36) c.set(d); } }));
    add('t', () => merge([part(clay([{ box: [0, 0, 0], h: [.16, .03, .42], rd: .06, c: s }], { cell: .05 }), null, [0, 1.12, .28], [.62, 0, 0]), ...[0, 1, 2].map(i => part(tube([[-.3, .02, 0], [-.1, .1, .02], [.1, .1, -.02], [.3, .02, 0]], .035, 14, 8), '#fff', [0, 1.13 - i * .1, .34 + i * .17])),
      ...[-1, 1].map(q => part(tor(.13, .03, 8, 20), '#fff', [q * .15, 1.3, .22], [.6, q * .5, 0], [1.2, .8, 1])),
      ...[-1, 1].flatMap(q => [part(lathe([[0, -.5], [.13, -.48], [.18, -.2], [.17, .2], [.09, .42], [0, .5]], 20), '#fff', [q * .56, .82, -.92], [PI / 2, 0, 0]), part(cone(.12, .22, 16), d, [q * .56, .82, -.38], [PI / 2, 0, 0]), part(cyl(.1, .16, .16, 16), '#8a8398', [q * .56, .82, -1.46], [PI / 2, 0, 0])])]));
    W(.56, .86, .28, .24); W(-.56, .86, .28, .24); W(.56, -.86, .28, .24); W(-.56, -.86, .28, .24); flames = [[.56, .82, -1.6], [-.56, .82, -1.6]];
  }
  if (id === 'cangkir') {
    add('b', () => merge([part(lathe([[0, .3], [.55, .3], [.6, .36], [.62, .42], [.86, .62], [.98, .92], [1.02, 1.28], [1.06, 1.33], [1.02, 1.37], [.96, 1.33], [.92, .98], [.8, .72], [0, .68]], 44), '#fff'), part(cyl(.93, .9, .02, 36), '#B5651D', [0, 1.02, 0]),
      part(tube([[0, 1.18, -.98], [0, 1.25, -1.35], [0, .95, -1.55], [0, .7, -1.35], [0, .68, -.88]], .1, 30, 12), '#fff'),
      part(lathe([[.5, .28], [1.15, .3], [1.42, .44], [1.44, .5], [1.38, .5], [1.1, .38], [.5, .36]], 44), a)]));
    add('t', () => { const p = []; for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283; for (let j = 0; j < 5; j++) { const q = j / 5 * 6.283; p.push(part(sph(.075, 10, 8), a, [Math.sin(t) * .985 + Math.cos(t) * Math.cos(q) * .1, .98 + Math.sin(q) * .1, Math.cos(t) * .985 - Math.sin(t) * Math.cos(q) * .1], [0, t, 0], [1, 1, .35])); } p.push(part(sph(.06, 10, 8), '#FFD93D', [Math.sin(t) * 1.0, .98, Math.cos(t) * 1.0], [0, t, 0], [1, 1, .5])); }
      p.push(part(tube([[.72, 1.05, .4], [.95, 1.42, .52], [1.1, 1.1, .6]], .015, 14, 6), '#fff'), part(rbox(.26, .3, .03, .012, 1), '#FFD93D', [1.12, .95, .61], [0, 1.1, 0])); return merge(p); });
    W(.72, .82, .3, .26); W(-.72, .82, .3, .26); W(.72, -.82, .3, .26); W(-.72, -.82, .3, .26); flames = [[.4, .45, -1.45], [-.4, .45, -1.45]];
  }
  if (id === 'perahu') {
    add('b', () => { // lipatan kertas: dua sisi, dua ujung lancip
      const v = [], tri = (...q) => { for (const x of q) v.push(...x); }, A = [0, .38, 1.15], B = [0, .38, -1.05], T = [0, 1.25, 1.95], U = [0, 1.25, -1.75];
      for (const q of [1, -1]) { const m1 = [q * .92, 1.02, .55], m2 = [q * .92, 1.02, -.55], i1 = [q * .74, 1.0, .5], i2 = [q * .74, 1.0, -.5], b1 = [q * .38, .32, .5], b2 = [q * .38, .32, -.5];
        const f = q > 0 ? tri : (x, y, z) => tri(x, z, y);
        f(b1, m2, m1); f(b1, b2, m2); f(A, m1, T); f(A, b1, m1); f(B, U, m2); f(B, m2, b2); f(i1, m1, m2); f(i1, m2, i2); f([0, .5, .9], T, i1); f(T, m1, i1); f([0, .5, -.8], i2, U); f(U, i2, m2); f([q * .3, .5, .5], i1, i2); f([q * .3, .5, .5], i2, [q * .3, .5, -.5]); f([0, .5, .9], i1, [q * .3, .5, .5]); f([0, .5, -.8], [q * .3, .5, -.5], i2); f(b1, A, B); f(b1, B, b2); f([0, .5, .9], [q * .3, .5, .5], [q * .3, .5, -.5]); f([0, .5, .9], [q * .3, .5, -.5], [0, .5, -.8]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const c = new Float32Array(v.length), P = g.attributes.position, w = new THREE.Color();
      for (let i = 0; i < P.count; i++) { w.set('#FFFFFF'); if (P.getY(i) < .5) w.set(a); w.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return merge([part(g)]); }, (M.paper ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: 2 })));
    add('t', () => merge([part(cyl(.035, .035, 1.9, 8), '#C98B4B', [0, 1.6, -1.15]), part(warp(rbox(.03, .6, .8, .012, 2), v => { v.y *= 1 - (v.z + .4) * .9; v.x += Math.sin(v.z * 6) * .06; }), a, [0, 2.2, -1.57], [0, PI, 0]), part(rbox(.7, .06, .7, .02, 1), d, [0, .52, -.2]), part(sph(.07, 10, 8), '#FFD93D', [0, 2.58, -1.15])]));
    W(.66, .72, .32, .22); W(-.66, .72, .32, .22); W(.66, -.72, .32, .22); W(-.66, -.72, .32, .22); flames = [[0, .8, -1.7]];
  }
  const R = RIDES[id], sw = mesh(steerG(a), M.toy); sw.position.set(...R.wheel); sw.rotation.x = -.35; body.add(sw);
  const fg = once('fl', () => merge([part(cone(.2, 1, 14), ['#FF6A1F', '#FFD93D'], [0, 0, -.5], [-PI / 2, 0, 0]), part(cone(.11, .6, 12), '#FFFBE0', [0, 0, -.32], [-PI / 2, 0, 0])]));
  const fl = flames.map(p => { const m = mesh(fg, M.glow, false); m.position.set(...p); m.visible = false; body.add(m); return m; });
  let spin = 0;
  return {
    id, root, body, flames, hover, seat: R.seat, sc: R.sc,
    update(dt, { v = 0, steer = 0, boost = 0, t = 0 }) {
      spin += v * dt; wheels.forEach(w => w.m.rotation.x = spin / w.r); front.forEach(g => g.rotation.y = steer * .42); sw.rotation.z = -steer * 1.1;
      body.position.y = hover ? hover + Math.sin(t * 3.2) * .07 : Math.sin(t * 38) * .008 * Math.min(1, Math.abs(v) / 8);
      fl.forEach((f, i) => { f.visible = boost > 0; f.scale.set(1, 1, .8 + boost * .9 + Math.sin(t * 60 + i) * .25); });
    },
  };
}
// gabungkan pet + kendaraan
export function mount(pet, ride) {
  pet.pose = 'ride'; pet.root.position.set(ride.seat[0], ride.seat[1] , ride.seat[2]); pet.root.scale.setScalar(ride.sc); ride.body.add(pet.root); pet.update(0); return ride.root;
}
