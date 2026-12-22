// Lima anggota Geng Nitronesia. Semua bentuk dibuat dari kode, menghadap +Z, telapak di y = 0.
import * as THREE from 'three';
import { dk, seg, C, clay, merge, part, sph, cone, cyl, tor, tube, leaf, warp, M, mesh, rng } from './geo.js';

export const PETS = {
  siu: {
    name: 'Siu', animal: 'Tarsius', role: 'Melek terus', color: '#FF8A3D', dark: '#7A2E0B', soft: '#FFD9B5',
    one: 'Tidur tiga menit sehari, tapi selalu lupa taruh kunci di mana.', bio: 'Matanya sebesar piring, tidurnya tiga menit sehari. Hafal semua kejadian jam dua pagi, tapi selalu lupa taruh kunci di mana.',
    move: 'Lompat jauh', st: { speed: 3, accel: 5, grip: 4 }, say: 'Aku nggak ngantuk. Cuma berkedip lama.',
  },
  dodo: {
    name: 'Dodo', animal: 'Komodo', role: 'Sangar tapi cengeng', color: '#17B890', dark: '#064B3C', soft: '#B9F2DC',
    one: 'Taringnya seram, padahal dia cuma mau dipeluk.', bio: 'Taringnya bikin orang minggir, padahal dia cuma mau dipeluk. Nangis kalau lihat balon pecah. Paling kencang di lintasan lurus.',
    move: 'Goyang ekor', st: { speed: 5, accel: 2, grip: 3 }, say: 'GRAAA! ...eh maaf, kekencengan ya?',
  },
  tapi: {
    name: 'Tapi', animal: 'Tapir', role: 'Tukang membantah', color: '#6B3FA0', dark: '#2C1450', soft: '#E3D2F7',
    one: 'Susah digeser, baik di tikungan maupun waktu debat.', bio: 'Setiap kalimatnya mulai dengan "tapi". Kalem, berat, dan susah digeser, baik di tikungan maupun waktu debat.',
    move: 'Duduk protes', st: { speed: 4, accel: 3, grip: 4 }, say: 'Tapi... kan belum tentu.',
  },
  rara: {
    name: 'Rara', animal: 'Cendrawasih', role: 'Ratu drama', color: '#FFC714', dark: '#7A4A00', soft: '#FFF0B3',
    one: 'Ekornya disisir dua jam. Kalau kalah, itu salah angin.', bio: 'Masuk ruangan harus ada musiknya. Ekornya disisir dua jam sebelum balapan, dan kalah itu selalu salah angin.',
    move: 'Kibas ekor', st: { speed: 4, accel: 4, grip: 3 }, say: 'Foto dulu. Dari kiri. Sudut bagusku.',
  },
  gili: {
    name: 'Gili', animal: 'Trenggiling', role: 'Pemalu profesional', color: '#2F7BFF', dark: '#0B2C78', soft: '#CFE2FF',
    one: 'Kaget sedikit jadi bola. Nempel di tikungan seperti lem.', bio: 'Kaget sedikit langsung jadi bola. Ngomongnya pelan, tapi nempel di tikungan seperti lem dan diam-diam paling jago ngemil.',
    move: 'Jadi bola', st: { speed: 3, accel: 3, grip: 5 }, say: '...hai. Eh, jangan lihat ke sini.',
  },
};
export const PET_IDS = Object.keys(PETS);

const cache = {};
const once = (k, f) => cache[k += '@' + dk()] || (cache[k] = f());
const S = Math.sin, K = Math.cos, PI = Math.PI;
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// mata: bola + iris + pupil + kilau, kelopak yang bisa berkedip
function eye(r, { white = '#fff', iris, pupil = '#17101f', ia = .8, pa = .55, slit = 1, lid, open = 0, tilt = 0, lash }) {
  const g = new THREE.Group(), cap = (rr, a) => { const s = new THREE.SphereGeometry(rr, seg(28), seg(12), 0, PI * 2, 0, a); s.rotateX(PI / 2); return s; };
  const ball = mesh(once(`eb${r}${white}`, () => merge([part(sph(r, 28, 20), white)])), M.eye); g.add(ball);
  const look = new THREE.Group(); g.add(look);
  look.add(mesh(once(`ei${r}${iris}${ia}${pa}${slit}`, () => merge([
    ...(iris ? [part(cap(r * 1.012, ia), iris), part(cap(r * 1.02, ia * .82), C(iris).offsetHSL(.02, 0, .1).getStyle())] : []),
    part(cap(r * 1.03, pa), pupil, [0, 0, 0], [0, 0, 0], [slit, 1, 1]),
  ])), M.eye, false));
  g.add(mesh(once(`eh${r}`, () => merge([
    part(sph(r * .19, 12, 10), '#fff', [r * .34, r * .42, r * .86]), part(sph(r * .09, 10, 8), '#fff', [-r * .3, -r * .28, r * .95]),
  ])), M.glow, false));
  const lg = new THREE.Group(); lg.rotation.z = tilt; g.add(lg);
  const up = mesh(once(`el${r}${lid}${lash || ''}`, () => {
    const h = new THREE.SphereGeometry(r * 1.07, seg(28), seg(14), 0, PI * 2, 0, PI / 2), p = [part(h, lid)];
    if (lash) for (let i = -1; i <= 1; i++) p.push(part(cone(r * .1, r * .62, 8), lash, [i * r * .55 + r * .25, r * .06, r * 1.2 - Math.abs(i) * r * .2], [PI / 2 - .5, 0, -i * .5 - .25]));
    return merge(p);
  })); lg.add(up);
  const O = -1.15; // sudut kelopak terbuka penuh
  g.userData = { look, set: v => { up.rotation.x = O + (1 - v) * 1.75; }, rest: 1 - open }; g.userData.set(1 - open);
  return g;
}
const pair = (mk, x, y, z, ry = 0) => [1, -1].map(s => { const e = mk(s); e.position.set(x * s, y, z); e.rotation.y = ry * s; return e; });

// deretan sisik / bulu yang ditempel mengikuti arah
const petalG = () => once('petal', () => warp(new THREE.SphereGeometry(1, seg(10, 6), seg(8, 4)), v => { v.y = v.y * .24; v.x *= 1 - Math.max(0, v.z) * .35; }));

const build = {
  siu() {
    const o = '#FF8A3D', cr = '#FFE7C9', pk = '#FF9E9E', br = '#7A2E0B';
    const body = once('siu', () => clay([
      { e: [0, .6, -.02], r: [.43, .5, .38], c: o }, { e: [0, 1.36, 0], r: [.66, .52, .5], c: o, k: .16 },
      { e: [0, .56, .2], r: [.3, .4, .24], c: cr, k: .06, ck: .04 },
      { e: [.29, 1.4, .27], r: [.33, .34, .28], c: cr, k: .05, ck: .02 }, { e: [-.29, 1.4, .27], r: [.33, .34, .28], c: cr, k: .05, ck: .02 },
      { e: [0, 1.17, .42], r: [.17, .12, .16], c: cr, k: .09, ck: .05 }, { e: [0, 1.86, .02], r: [.13, .14, .1], c: o, k: .16 },
    ], { paint: (x, y, z, n, c) => { if (y > 1.55 && z < .5) c.lerp(C(br), .55 * smooth(.16, .02, Math.abs(x) - (y - 1.6) * .1)); } }));
    const ear = once('siuE', () => clay([{ e: [0, .3, 0], r: [.3, .38, .1], c: o }, { e: [0, .32, .1], r: [.21, .28, .09], sub: true, c: pk, k: .04, ck: .0 }], { cell: .035 }));
    const arm = once('siuA', () => clay([{ a: [0, 0, 0], b: [.12, -.34, .1], r: .1, r2: .075, c: o }, ...[-1, 0, 1].map(i => ({ a: [.12, -.36, .12], b: [.12 + i * .09, -.5, .17], r: .045, r2: .055, c: cr, k: .04 }))], { cell: .032 }));
    const leg = once('siuL', () => clay([{ e: [0, .2, 0], r: [.2, .22, .22], c: o }, { e: [0, .07, .14], r: [.15, .08, .24], c: cr, k: .06 }]));
    const tail = once('siuT', () => merge([part(tube([[0, 0, 0], [.1, -.2, -.35], [.35, .05, -.7], [.5, .7, -.72], [.42, 1.3, -.62], [.62, 1.62, -.6]], .05, 40, 10), o),
      part(warp(sph(1, 14, 12), v => { v.x *= .15; v.z *= .15; v.y *= .34; }), [br, '#B04B16'], [.68, 1.78, -.6], [0, 0, -.35])]));
    const face = once('siuF', () => merge([part(sph(.06, 14, 10), '#C2414B', [0, 1.235, .575], [0, 0, 0], [1.25, .8, .8]),
      part(tube([[-.09, 1.13, .565], [-.05, 1.1, .585], [0, 1.125, .592], [.05, 1.1, .585], [.09, 1.13, .565]], .013, 16, 6), '#5A1E0B')]));
    return {
      body, arm, leg, tail, face, armP: [.36, .86, .1], legP: [.2, 0, .06], tailP: [0, .32, -.3],
      ear, earP: [.5, 1.6, -.04], earR: [.05, .25, -.75],
      eyes: pair(() => eye(.275, { white: '#FFB51F', iris: '#FF9A00', ia: .95, pa: .5, lid: '#F07A2C' }), .275, 1.41, .38, .1), headY: 1.2,
    };
  },
  dodo() {
    const g = '#17B890', dk = '#0C8A6B', be = '#FFE27A', co = '#FF6B4A';
    const body = once('dodo', () => clay([
      { e: [0, .62, -.02], r: [.5, .56, .44], c: g }, { e: [0, 1.42, -.05], r: [.5, .42, .44], c: g, k: .2 },
      { e: [0, 1.28, .36], r: [.42, .24, .42], c: g, k: .14 }, { e: [0, 1.12, .32], r: [.37, .14, .38], c: be, k: .05, ck: .03 },
      { e: [0, .58, .22], r: [.36, .44, .28], c: be, k: .06, ck: .02 },
      { e: [.33, 1.63, .13], r: [.19, .17, .18], c: g, k: .1 }, { e: [-.33, 1.63, .13], r: [.19, .17, .18], c: g, k: .1 },
      { e: [.13, 1.42, .7], r: [.08, .06, .07], c: g, k: .08 }, { e: [-.13, 1.42, .7], r: [.08, .06, .07], c: g, k: .08 },
    ], { paint: (x, y, z, n, c) => {
      if (y < 1 && z > .3 && Math.abs(x) < .33) c.lerp(C('#F2B544'), .75 * smooth(.45, .75, S(y * 32)));
      if (z < .3 && (y > 1.2 || z < .1)) { const q = S(x * 11 + 1) * S(y * 10) * S(z * 11 + 2); if (q > .32) c.lerp(C(dk), smooth(.32, .42, q)); }
    } }));
    const arm = once('dodoA', () => clay([{ a: [0, 0, 0], b: [.2, -.3, .12], r: .14, r2: .11, c: g }, ...[-1, 0, 1].map(i => ({ e: [.22 + i * .08, -.42, .2], r: [.05, .055, .08], c: g, k: .05 }))], { cell: .035 }));
    const claws = once('dodoAc', () => merge([-1, 0, 1].map(i => part(cone(.032, .1, 8), '#FFF6DF', [.22 + i * .08, -.45, .3], [PI / 2 + .3, 0, 0]))));
    const leg = once('dodoL', () => clay([{ e: [0, .22, 0], r: [.23, .24, .25], c: g }, { e: [0, .08, .16], r: [.2, .09, .26], c: g, k: .08 }]));
    const tail = once('dodoT', () => { const b = clay([{ a: [0, 0, 0], b: [0, -.18, -.5], r: .3, r2: .2, c: g }, { a: [0, -.18, -.5], b: [.12, -.2, -.95], r: .2, r2: .12, c: g }, { a: [.12, -.2, -.95], b: [.4, -.08, -1.3], r: .12, r2: .04, c: g }],
      { paint: (x, y, z, n, c) => { if (Math.abs((z * 4.2) % 1 + .5) < .16) c.lerp(C(dk), .8); } });
      return merge([part(b), ...[[0, .26, -.12, .11], [.01, .12, -.38, .1], [.03, .02, -.62, .085], [.1, -.05, -.88, .065]].map(([x, y, z, s]) => part(cone(s, s * 2.1, 10), co, [x, y, z], [-.5, 0, 0], [.5, 1, 1]))]); });
    const face = once('dodoF', () => merge([
      ...[[1.86, -.02, .13], [1.82, -.22, .15], [1.66, -.4, .16], [1.42, -.5, .15], [1.17, -.44, .13], [.92, -.44, .13]].map(([y, z, s], i) => part(cone(s, s * 2, 12), co, [0, y, z], [-.35 - i * .27, 0, 0], [.45, 1, 1])),
      part(tube([[-.37, 1.27, .42], [-.32, 1.2, .62], [-.16, 1.17, .755], [0, 1.175, .79], [.16, 1.17, .755], [.32, 1.2, .62], [.37, 1.27, .42]], .016, 30, 6), '#0A4F40'),
      ...[-1, 1].map(s => part(cone(.045, .13, 10), '#FFFDF3', [s * .2, 1.12, .73], [PI + .1, 0, 0])),
      ...[-1, 1].map(s => part(sph(.022, 8, 8), '#0A4F40', [s * .12, 1.44, .765])),
    ]));
    return {
      body, arm, leg, tail, face, claws, armP: [.4, .86, .12], legP: [.27, 0, .05], tailP: [0, .4, -.32],
      eyes: pair(() => eye(.165, { white: '#FFF3B8', iris: '#FFD21F', ia: 1.05, pa: .72, slit: .62, lid: '#12A37F', open: .12 }), .34, 1.66, .2, .28), headY: 1.25,
    };
  },
  tapi() {
    const p = '#6B3FA0', dk = '#4C2880', cr = '#FFF1DC';
    const body = once('tapi', () => clay([
      { e: [0, .64, -.03], r: [.55, .56, .48], c: cr }, { e: [0, 1.38, -.01], r: [.56, .5, .48], c: p, k: .14, ck: .02 },
      { a: [0, 1.32, .34], b: [0, 1.2, .62], r: .25, r2: .19, c: p, k: .12 }, { a: [0, 1.2, .62], b: [0, 1.0, .8], r: .185, r2: .14, c: p, k: .08 }, { e: [0, .97, .83], r: [.15, .12, .11], c: '#8E63C4', k: .05 },
      { e: [0, 1.84, -.05], r: [.16, .12, .2], c: dk, k: .1 },
    ], { paint: (x, y, z, n, c) => { const q = Math.hypot(Math.abs(x) - .4, y - 1.24, z - .33); c.lerp(C('#E86AA6'), .65 * smooth(.14, .06, q)); if (y < .28) c.lerp(C(p), smooth(.3, .24, y)); } }));
    const ear = once('tapiE', () => clay([{ e: [0, .16, 0], r: [.17, .22, .09], c: p }, { e: [0, .34, 0], r: [.1, .07, .07], c: cr, k: .05, ck: .01 }, { e: [0, .17, .1], r: [.1, .14, .07], sub: true, c: '#C79BEA', k: .03, ck: 0 }], { cell: .032 }));
    const arm = once('tapiA', () => clay([{ a: [0, 0, 0], b: [.16, -.34, .12], r: .16, r2: .14, c: p }, { e: [.17, -.42, .15], r: [.14, .08, .14], c: dk, k: .04 }], { cell: .036 }));
    const leg = once('tapiL', () => clay([{ e: [0, .22, 0], r: [.24, .24, .25], c: p }, { e: [0, .08, .1], r: [.22, .09, .24], c: p, k: .08 }]));
    const claws = once('tapiN', () => merge([-1, 0, 1].map(i => part(sph(.06, 10, 8), cr, [i * .12, .06, .31 - Math.abs(i) * .04], [0, 0, 0], [1, .9, .6]))));
    const tail = once('tapiT', () => clay([{ a: [0, 0, 0], b: [0, .05, -.16], r: .11, r2: .08, c: cr }], { cell: .035 }));
    const face = once('tapiF', () => merge([
      ...[-1, 1].map(s => part(sph(.03, 8, 8), '#2C1450', [s * .055, .97, .935], [0, 0, 0], [.8, 1, .5])),
      ...[-1, 1].map(s => part(tube([[s * .15, 1.64, .42], [s * .27, 1.68, .4], [s * .38, 1.61, .35]], .026, 10, 8), '#2C1450')),
      part(tube([[-.13, 1.03, .5], [-.07, .995, .52], [0, .985, .53], [.07, .995, .52], [.13, 1.03, .5]], .016, 12, 6), '#2C1450'),
    ]));
    return {
      body, arm, leg, tail, face, legClaws: claws, armP: [.44, .88, .1], legP: [.27, 0, .06], tailP: [0, .5, -.48],
      ear, earP: [.4, 1.72, -.08], earR: [0, .2, -.5],
      eyes: pair(s => eye(.15, { white: '#fff', iris: null, pa: .85, lid: '#5A3390', open: .42, tilt: s * -.12 }), .29, 1.45, .38, .25), headY: 1.2,
    };
  },
  rara() {
    const y = '#FFC714', co = '#FF4F5E', em = '#0FA36B', sk = '#29B6F6';
    const body = once('rara', () => clay([
      { e: [0, .74, -.02], r: [.5, .54, .46], c: y }, { e: [0, 1.4, .02], r: [.47, .44, .44], c: y, k: .2 },
      { e: [0, 1.0, .27], r: [.36, .2, .22], c: em, k: .04, ck: .012 }, { e: [0, 1.06, .33], r: [.24, .11, .17], c: '#3FD6A0', k: .03, ck: .02 },
      { e: [0, .6, .2], r: [.34, .36, .3], c: '#FFE9A8', k: .05, ck: .05 },
    ], { paint: (x, yy, z, n, c) => { if (yy > 1.62) c.lerp(C('#FF8A1F'), smooth(1.62, 1.85, yy) * .8); const q = Math.hypot(Math.abs(x) - .34, yy - 1.27, z - .33); c.lerp(C('#FF7A6B'), .6 * smooth(.12, .05, q)); } }));
    const wing = once('raraA', () => clay([{ e: [.1, -.24, 0], r: [.12, .34, .22], c: co, rot: [.1, 0, .35] }, { e: [.2, -.5, -.05], r: [.07, .17, .14], c: '#C2185B', rot: [.1, 0, .5], k: .06 }, { e: [.05, -.12, .06], r: [.13, .17, .2], c: '#FF7A6B', k: .05 }], { cell: .036 }));
    const leg = once('raraL', () => merge([part(cyl(.045, .045, .26, 10), '#FF8A1F', [0, .17, 0]), ...[-1, 0, 1].map(i => part(sph(.05, 10, 8), '#FF8A1F', [i * .075, .05, .1 - Math.abs(i) * .02], [0, i * .5, 0], [.9, .8, 2.1])), part(sph(.05, 10, 8), '#FF8A1F', [0, .05, -.06], [0, 0, 0], [.8, .8, 1.4])]));
    const tail = once('raraT', () => {
      const p = [], n = 13;
      for (let l = 0; l < 2; l++) for (let i = 0; i < n - l; i++) {
        const a = (i - (n - l - 1) / 2) * .2, len = 1.95 - Math.abs(a) * .3 - l * .4;
        const f = leaf(len, .17, -.55 - l * .1, .03), P = f.attributes.position, c = new Float32Array(P.count * 3), q = new THREE.Color();
        const cs = l ? ['#FF8A1F', '#FFC714', '#FFF3C4'] : ['#FFB300', '#FFE27A', '#FFFFFF'];
        for (let j = 0; j < P.count; j++) { const t = P.getZ(j) / len; q.copy(C(cs[0])).lerp(C(cs[1]), smooth(.1, .55, t)).lerp(C(cs[2]), smooth(.6, .85, t)); if (t > .86) q.lerp(C('#FF4F5E'), smooth(.86, .95, t)); q.toArray(c, j * 3); }
        f.setAttribute('color', new THREE.BufferAttribute(c, 3));
        p.push(part(f, null, [0, 0, -.02 * l], [-1.98 - Math.abs(a) * .1 - l * .14, 0, 0]));
        const m = p[p.length - 1]; m.m.premultiply(new THREE.Matrix4().makeRotationZ(-a * 1.05));
      }
      for (const s of [-1, 1]) {
        const pts = [[0, 0, 0], [s * .5, .5, -.5], [s * 1.0, 1.15, -.55]]; for (let i = 0; i <= 14; i++) { const t = i / 14 * PI * 2.6, r = .2 * (1 - i / 20); pts.push([s * (1.2 - r * K(t)), 1.38 + r * S(t) * 1, -.5]); }
        p.push(part(tube(pts, .02, 70, 6), '#0B6B47'));
      }
      return merge(p);
    });
    const face = once('raraF', () => merge([
      part(warp(cone(.12, .34, 14), v => { v.x *= .9; v.z += (v.y + .17) ** 2 * -.35; }), [sk, '#BDEBFF'], [0, 1.31, .57], [PI / 2 + .1, 0, 0]),
      part(cone(.085, .2, 12), '#0288D1', [0, 1.24, .5], [PI / 2 + .3, 0, 0]),
      ...[-.38, 0, .38].map((a, i) => part(leaf(.5 - Math.abs(a) * .3, .075, -.16, .05), [co, '#FF9A8F'], [a * .2, 1.79, -.02], [-1.15, a * .5, 0])),
    ]));
    return {
      body, arm: wing, leg, tail, face, armP: [.42, 1.0, 0], legP: [.18, 0, .04], tailP: [0, .52, -.34], wing: true,
      eyes: pair(() => eye(.17, { white: '#fff', iris: '#19B9A5', ia: .92, pa: .6, lid: '#FF7A9C', open: .24, lash: '#3A1230' }), .235, 1.45, .31, .3), headY: 1.3,
    };
  },
  gili() {
    const b = '#2F7BFF', dk = '#1B4FC4', cr = '#FFEBD6', lt = '#7DB4FF';
    const scales = (list, seed) => { const R = rng(seed), col = [b, '#4A8DFF', dk, '#3B84FF']; return list.map(([p, n, d, s]) => {
      const z = new THREE.Vector3(...d).normalize(), y = new THREE.Vector3(...n).normalize(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z);
      const m = new THREE.Matrix4().makeBasis(x, y, z); m.multiply(new THREE.Matrix4().makeRotationX(-.28)); m.scale(new THREE.Vector3(s, s, s * 1.2)); m.setPosition(...p);
      const g = petalG().clone(), P = g.attributes.position, c = new Float32Array(P.count * 3), q = new THREE.Color(), base = col[R() * 4 | 0];
      for (let i = 0; i < P.count; i++) q.set(base).lerp(C(lt), smooth(.35, .95, P.getZ(i))).toArray(c, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return { g, m };
    }); };
    const shell = (c, r, rows, th0, th1, ph, s) => { const o = []; for (let i = 0; i < rows; i++) { // baris sisik di atas elipsoid, dari puncak ke bawah
      const th = th0 + (th1 - th0) * i / (rows - 1), rad = S(th), n = Math.max(1, Math.round(ph * 2 * Math.max(r[0], r[2]) * rad / (s * 1.45)));
      for (let j = 0; j <= n; j++) { const a = PI + (n ? (j + (i % 2 ? .5 : 0)) / n * 2 - 1 : 0) * ph; if (Math.abs(a - PI) > ph + .02) continue;
        const N = [rad * S(a), K(th), rad * K(a)]; o.push([[c[0] + r[0] * N[0], c[1] + r[1] * N[1], c[2] + r[2] * N[2]], [N[0] / r[0], N[1] / r[1], N[2] / r[2]], [K(th) * S(a), -S(th), K(th) * K(a)], s]); } } return o; };
    const body = once('gili', () => merge([part(clay([
      { e: [0, .62, -.02], r: [.48, .55, .43], c: cr }, { e: [0, 1.34, -.02], r: [.5, .46, .46], c: cr, k: .16 },
      { a: [0, 1.24, .3], b: [0, 1.12, .7], r: .24, r2: .1, c: cr, k: .14 }, { e: [0, .66, -.16], r: [.48, .54, .38], c: dk, k: .03, ck: .01 }, { e: [0, 1.43, -.11], r: [.49, .44, .42], c: dk, k: .03, ck: .01 },
    ], { paint: (x, y, z, n, c) => { const q = Math.hypot(Math.abs(x) - .35, y - 1.17, z - .33); if (z > .1) c.lerp(C('#FF9BA0'), .75 * smooth(.14, .06, q)); } })),
      ...scales(shell([0, 1.42, -.08], [.51, .47, .45], 6, .1, 1.95, 1.72, .17), 3), ...scales(shell([0, .66, -.12], [.5, .56, .42], 7, .35, 2.5, 1.55, .175), 8)]));
    const arm = once('giliA', () => merge([part(clay([{ a: [0, 0, 0], b: [.16, -.32, .12], r: .13, r2: .11, c: cr }], { cell: .036 })), ...scales([[[.07, .02, .02], [.9, .5, 0], [.3, -.9, .2], .15], [[.15, -.13, .05], [.9, .4, 0], [.3, -.9, .2], .14], [[.21, -.26, .1], [.9, .4, 0], [.3, -.9, .2], .12]], 4),
      ...[-1, 0, 1].map(i => part(cone(.03, .13, 8), '#5A4634', [.17 + i * .06, -.44, .19], [PI - .4, 0, 0]))]));
    const leg = once('giliL', () => merge([part(clay([{ e: [0, .2, 0], r: [.21, .22, .23], c: cr }, { e: [0, .08, .14], r: [.18, .085, .22], c: cr, k: .08 }])), ...[-1, 0, 1].map(i => part(sph(.045, 8, 8), '#5A4634', [i * .1, .055, .35 - Math.abs(i) * .03], [0, 0, 0], [.8, .8, 1.3]))]));
    const tail = once('giliT', () => { const core = clay([{ a: [0, 0, 0], b: [-.05, -.22, -.5], r: .28, r2: .22, c: dk }, { a: [-.05, -.22, -.5], b: [-.3, -.22, -1.0], r: .22, r2: .09, c: dk }]); const l = [];
      const path = new THREE.CatmullRomCurve3([[0, 0, 0], [-.05, -.2, -.5], [-.16, -.24, -.8], [-.32, -.2, -1.08]].map(v => new THREE.Vector3(...v)));
      for (let i = 0; i < 8; i++) { const t = i / 7, c = path.getPoint(t), d = path.getTangent(t), r = .29 - t * .18, n = 6 - (i / 2 | 0); for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / (n - .5) * PI * 1.25 - PI * .625, N = [S(a), K(a), 0]; l.push([[c.x + N[0] * r, c.y + N[1] * r, c.z], N, d.toArray(), .19 - t * .07]); } }
      return merge([part(core), ...scales(l, 9)]); });
    const face = once('giliF', () => merge([part(sph(.075, 14, 10), '#FF5C7A', [0, 1.13, .8], [0, 0, 0], [1.1, .85, .8]),
      part(tube([[-.08, 1.0, .62], [-.03, .985, .66], [.03, .985, .66], [.08, 1.0, .62]], .013, 10, 6), '#5A2B1E'),
      ...[-1, 1].map(s => part(sph(.11, 12, 10), cr, [s * .5, 1.42, .06], [0, 0, 0], [.55, 1, .9]))]));
    return {
      body, arm, leg, tail, face, armP: [.38, .86, .12], legP: [.24, 0, .06], tailP: [0, .42, -.32],
      eyes: pair(() => eye(.15, { white: '#1b1530', iris: null, pa: .01, lid: '#F5D3B8', open: .06 }), .26, 1.36, .37, .3), headY: 1.2,
    };
  },
};

export function makePet(id) {
  const d = build[id](), root = new THREE.Group(), all = new THREE.Group(); root.add(all);
  const trunk = new THREE.Group(); all.add(trunk);
  trunk.add(mesh(d.body), mesh(d.face, M.shiny));
  const arms = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.armP[0] * s, d.armP[1], d.armP[2]); const w = new THREE.Group(); w.scale.x = s; w.add(mesh(d.arm)); if (d.claws) w.add(mesh(d.claws, M.shiny)); g.add(w); trunk.add(g); return g; });
  const legs = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.legP[0] * s, d.legP[1], d.legP[2]); g.add(mesh(d.leg)); if (d.legClaws) g.add(mesh(d.legClaws, M.shiny)); g.rotation.y = s * .18; all.add(g); return g; });
  const tail = new THREE.Group(); tail.position.set(...d.tailP); tail.add(mesh(d.tail)); trunk.add(tail);
  const ears = d.ear ? [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.earP[0] * s, d.earP[1], d.earP[2]); g.rotation.set(d.earR[0], d.earR[1] * s, d.earR[2] * s); g.add(mesh(d.ear)); g.userData.z = d.earR[2] * s; trunk.add(g); return g; }) : [];
  d.eyes.forEach(e => trunk.add(e));
  let ball = null;
  if (id === 'gili') { // jurus bola
    ball = new THREE.Group(); const g = once('giliBall', () => { const l = [], c = clay([{ e: [0, 0, 0], r: [.68, .68, .68], c: '#1B4FC4' }], { cell: .08 }), pr = [part(c)], q = petalG();
      for (let i = 0; i < 11; i++) { const th = .12 + i / 10 * 2.9, n = Math.max(3, Math.round(S(th) * 14)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / n * 2 * PI, N = new THREE.Vector3(S(th) * K(a), K(th), S(th) * S(a)), z = new THREE.Vector3(K(th) * K(a), -S(th), K(th) * S(a)), x = new THREE.Vector3().crossVectors(N, z); const m = new THREE.Matrix4().makeBasis(x, N, z).multiply(new THREE.Matrix4().makeRotationX(-.28)); m.scale(new THREE.Vector3(.2, .2, .25)); m.setPosition(N.x * .68, N.y * .68, N.z * .68); pr.push({ g: q, m, col: (i + j) % 2 ? '#2F7BFF' : '#5C9BFF' }); } } return merge(pr); });
    const m = mesh(g); ball.add(m); ball.position.y = .72; ball.visible = false; root.add(ball);
  }
  const st = { t: Math.random() * 20, blink: 1 + Math.random() * 3, act: null, at: 0, lx: 0, ly: 0, sx: 0, sy: 0 };
  const lids = v => d.eyes.forEach(e => e.userData.set(Math.min(e.userData.rest, v)));
  const pet = {
    id, root, trunk, arms, legs, tail, ears, all, ball, state: st, pose: 'stand', steer: 0, mood: 1,
    act(name) { st.act = name; st.at = 0; },
    look(x, y) { st.lx = x; st.ly = y; },
    lids,
    update(dt) {
      st.t += dt; st.blink -= dt; const t = st.t;
      const bl = st.blink < .16 ? Math.abs(st.blink - .08) / .08 : 1; if (st.blink < 0) st.blink = 1.5 + Math.random() * 4; lids(bl);
      { const k = 1 - Math.exp(-7 * dt); st.sx += (st.lx - st.sx) * k; st.sy += (st.ly - st.sy) * k; } // lirikan mata mengejar pelan, tidak loncat
      d.eyes.forEach(e => { e.userData.look.rotation.set(-st.sy * .3, st.sx * .35, 0); });
      const sit = pet.pose === 'ride';
      all.position.set(0, 0, 0); all.rotation.set(0, 0, 0); all.scale.set(1, 1, 1); trunk.rotation.set(0, 0, 0); trunk.position.y = 0;
      const br = S(t * 2.6); trunk.scale.set(1 - br * .008, 1 + br * .014, 1 - br * .008);
      if (sit) {
        legs.forEach((l, i) => { l.visible = false; });
        arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(-1.25 + pet.steer * s * .35, 0, s * -.12); });
        trunk.rotation.z = -pet.steer * .16; trunk.rotation.y = pet.steer * .22; tail.rotation.set(.35, S(t * 3) * .12 - pet.steer * .3, 0);
      } else {
        legs.forEach(l => { l.visible = true; l.rotation.x = 0; l.position.y = 0; });
        arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(S(t * 1.7 + i) * .08, 0, s * (.06 + S(t * 2.6) * .04)); });
        tail.rotation.set(S(t * 1.3) * .06, S(t * 1.9) * .14, 0);
      }
      ears.forEach((e, i) => { const s = i ? -1 : 1, tw = Math.max(0, S(t * 1.1 + i * 2.2) - .93) * 5; e.rotation.z = e.userData.z + s * (S(t * 2.3) * .03 - tw * S(t * 30) * .3); });
      if (ball) { ball.visible = false; all.visible = true; }
      const A = st.act; if (!A) return; st.at += dt; const u = st.at;
      const hop = (n, h) => { const p = (u * n) % 1, y = Math.max(0, S(p * PI)) * h; all.position.y = y; const q = y < .06 * h ? .12 : -.06; all.scale.set(1 + q * .6, 1 - q, 1 + q * .6); return y; };
      let len = 1.4;
      if (A === 'hop') { len = .55; hop(1 / .55, .7); arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * 2.1); }
      if (A === 'pet') { len = 1.8; lids(.05); trunk.rotation.z = S(u * 7) * .1; ears.forEach((e, i) => e.rotation.z = e.userData.z + (i ? 1 : -1) * .5); }
      if (A === 'eat') { len = 2; const m = Math.max(0, S(u * 16)); trunk.scale.y = 1 - m * .05; trunk.scale.x = 1 + m * .04; arms.forEach((a, i) => { a.rotation.x = -1.9 + m * .2; a.rotation.z = (i ? 1 : -1) * .5; }); }
      if (A === 'dance') { len = 4.2; const b = u * 7.4; all.position.y = Math.abs(S(b)) * .18; trunk.rotation.z = S(b) * .2; all.rotation.y = S(b / 2) * .6; arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.z = s * (1.5 + S(b + i * PI) * .9); }); legs.forEach((l, i) => l.position.y = Math.max(0, S(b + i * PI)) * .15); tail.rotation.y = S(b) * .5; }
      if (A === 'cheer') { len = 1e9; hop(1.6, .45); arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (2.3 + S(u * 14) * .2)); }
      if (A === 'sad') { len = 1e9; trunk.rotation.x = .22 + S(u * 2) * .03; lids(.45); arms.forEach(a => a.rotation.x = .2); }
      if (A === 'wave') { len = 2; arms[0].rotation.z = 2.3 + S(u * 13) * .45; }
      if (A === 'jurus') {
        if (id === 'siu') { len = 1.5; const p = Math.min(1, u / 1.2), y = S(p * PI) * 1.9; all.position.y = y; all.rotation.x = -smooth(.1, .9, p) * PI * 2; all.position.y += (1 - K(all.rotation.x)) * .7; }
        if (id === 'dodo') { len = 2.2; const q = S(u * 12); trunk.rotation.y = q * .22; tail.rotation.y = -q * .9; arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * 1.7; a.rotation.x = -.5; }); }
        if (id === 'tapi') { len = 2.4; const q = smooth(0, .25, u) * (1 - smooth(2, 2.4, u)); all.position.y = -.24 * q; legs.forEach(l => { l.rotation.x = -1.4 * q; l.position.y = .3 * q; }); trunk.rotation.y = S(u * 9) * .16 * q; arms.forEach((a, i) => { a.rotation.x = -1.2 * q; a.rotation.z = (i ? 1 : -1) * .75 * q; }); lids(1 - .5 * q); }
        if (id === 'rara') { len = 2.4; const q = S(Math.min(1, u / 2.3) * PI); tail.scale.setScalar(1 + q * .28); tail.rotation.x = .1 * q + S(u * 20) * .05 * q; tail.rotation.z = S(u * 6) * .22 * q; all.rotation.y = smooth(.3, 1.7, u) * PI * 2; arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * 1.4 * q); }
        if (id === 'gili') { len = 2.6; const q = u > .15 && u < 2.3; all.visible = !q; ball.visible = q; ball.children[0].rotation.x = u * 9; ball.position.y = .72 + Math.abs(S(u * 6)) * .5; ball.position.z = S(u / 2.45 * PI * 2) * .5; }
      }
      if (u > len) { st.act = null; tail.scale.setScalar(1); }
    },
  };
  root.userData.pet = pet; pet.update(0);
  return pet;
}
