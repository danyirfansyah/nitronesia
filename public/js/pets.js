// Lima anggota Geng Nitronesia. Semua bentuk dibuat dari kode, menghadap +Z, telapak di y = 0.
import * as THREE from 'three';
import { dk, seg, C, clay, merge, part, sph, cone, cyl, tor, tube, leaf, warp, M, mesh, rng } from './geo.js';
import { X, N, NF, cl, mulberry } from './emotions/channels.js';
import { Emotions } from './emotions/controller.js';
import { actionFor } from './emotions/actions.js';
import { FM, surfaceOf, mouthGeo, mawGeo, blushGeo, blushMat, browGeo, tearGeo } from './emotions/face.js';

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

// mata: bola, iris, pupil, kilau, dua kelopak, dan alis yang menempel di bola mata. Setiap bagian bisa digerakkan sendiri.
function eye(r, { white = '#fff', iris, pupil = '#17101f', ia = .8, pa = .55, slit = 1, lid, open = 0, tilt = 0, lash, brow, side = 1 }) {
  const g = new THREE.Group(), cap = (rr, a) => { const s = new THREE.SphereGeometry(rr, seg(28, 20), seg(12, 8), 0, PI * 2, 0, a); s.rotateX(PI / 2); return s; };
  const ball = mesh(once(`eb${r}${white}`, () => merge([part(new THREE.SphereGeometry(r, seg(28, 20), seg(20, 14)), white)])), M.eye); g.add(ball);
  const look = new THREE.Group(); g.add(look);
  if (iris) look.add(mesh(once(`ei${r}${iris}${ia}`, () => merge([part(cap(r * 1.012, ia), iris), part(cap(r * 1.02, ia * .82), C(iris).offsetHSL(.02, 0, .1).getStyle())])), M.eye, false));
  const pupilM = mesh(once(`ep${r}${pa}${slit}`, () => merge([part(slit < 1 ? warp(cap(r * 1.035, pa), v => { v.x *= slit; v.setLength(r * 1.035); }) : cap(r * 1.03, pa), pupil)])), M.eye, false); look.add(pupilM);
  const hi = mesh(once(`eh${r}`, () => merge([
    part(sph(r * .19, 12, 10), '#fff', [r * .34, r * .42, r * .86]), part(sph(r * .09, 10, 8), '#fff', [-r * .3, -r * .28, r * .95]),
  ])), M.glow, false), hg = new THREE.Group(); hg.add(hi); g.add(hg);
  const lg = new THREE.Group(); g.add(lg);
  const up = mesh(once(`el${r}${lid}${lash || ''}`, () => {
    const h = new THREE.SphereGeometry(r * (dk() > 1.3 ? 1.105 : 1.07), seg(28, 22), seg(14, 10), 0, PI * 2, 0, PI / 2), p = [part(h, lid), part(tor(r * (dk() > 1.3 ? 1.1 : 1.065), r * .035, 6, 30, PI * .84), C(lid).lerp(C('#2B1038'), .72).getStyle(), [0, 0, 0], [PI / 2, 0, PI * .08])]; // garis kelopak: mata tertutup tetap terbaca
    if (lash) for (let i = -1; i <= 1; i++) p.push(part(cone(r * .1, r * .62, 8), lash, [i * r * .55 + r * .25, r * .06, r * 1.2 - Math.abs(i) * r * .2], [PI / 2 - .5, 0, -i * .5 - .25]));
    return merge(p);
  })); lg.add(up);
  const dn = mesh(once(`ed${r}${lid}`, () => merge([part(new THREE.SphereGeometry(r * (dk() > 1.3 ? 1.095 : 1.062), seg(28, 22), seg(14, 10), 0, PI * 2, PI / 2, PI / 2), lid)]))); lg.add(dn); dn.visible = false; dn.castShadow = false;
  const br = brow && mesh(once(`ew${r}${brow.col}${brow.a}`, () => browGeo(r, brow)), M.toy, false); if (br) { br.rotation.order = 'YXZ'; g.add(br); }
  const O = -1.15, hx = r * .34, hy = r * .42; // O: sudut kelopak terbuka penuh
  g.userData = {
    look, parts: { hg, br }, rest: 1 - open,
    set: v => { up.rotation.x = O + (1 - v) * 1.75; },
    // v bukaan 0..1, wide melotot, tl miring, lo kelopak bawah, b* alis, pu pupil, h kilau
    pose(v, wide, tl, lo, by, bt, pu, h, gx, gy) {
      up.rotation.x = O + (1 - v) * 1.5; lo = Math.max(lo, (1 - smooth(0, .4, v)) * .78); lg.rotation.z = tilt + side * tl; dn.visible = lo > .02; if (dn.visible) dn.rotation.x = 1.2 - lo * 1.12;
      look.rotation.set(-gy * .3, gx * .35, 0); const p = 1 + pu; pupilM.scale.set(p, p, p < 1 ? 1 + (1 - p) * .28 : 1); g.scale.setScalar(1 + wide * .07);
      h *= smooth(.1, .42, v); hi.scale.set(h, h, .6 + .4 * Math.min(1, h)); hi.position.set(hx * (1 - h), hy * (1 - h), 0); hg.rotation.set(Math.max(0, .78 - v) * .62 - gy * .1, gx * .12, 0);
      if (br) br.rotation.set(-(brow.e ?? .98) - by * .2, side * (brow.y ?? 0), side * ((brow.t ?? 0) + bt * .85));
    },
  };
  g.userData.set(1 - open); lg.rotation.z = tilt;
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
    const face = once('siuF', () => merge([part(sph(.06, 14, 10), '#C2414B', [0, 1.235, .575], [0, 0, 0], [1.25, .8, .8])]));
    return {
      body, arm, leg, tail, face, armP: [.36, .86, .1], legP: [.2, 0, .06], tailP: [0, .32, -.3],
      ear, earP: [.5, 1.6, -.04], earR: [.05, .25, -.75],
      eyes: pair(s => eye(.275, { side: s, white: '#FFB51F', iris: '#FF9A00', ia: .95, pa: .5, lid: '#F07A2C', brow: { col: br, a: .4, h: .13, th: .1, arch: .1, e: .98, y: .05, t: -.06 } }), .275, 1.41, .38, .1), headY: 1.2,
      neck: [0, 1.0, 0], skin: [.92, 1.12, .4, 1.2],
      mouth: { w: .1, y: 1.112, r: .0145, col: '#5A1E0B', base: t => .013 * K(t * PI * 2), up: .1, dn: .085, wide: .6, box: [-.3, .3, .95, 1.3] }, maw: [.078, .062, 1.1], blush: [.42, 1.17, .115, .08, '#FF5A4E'],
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
      ...[[1.86, -.02, .13], [1.82, -.22, .15], [1.66, -.4, .16], [1.42, -.5, .15]].map(([y, z, s], i) => part(cone(s, s * 2, 12), co, [0, y, z], [-.35 - i * .27, 0, 0], [.45, 1, 1])),
      ...[-1, 1].map(s => part(cone(.045, .13, 10), '#FFFDF3', [s * .2, 1.12, .73], [PI + .1, 0, 0])),
      ...[-1, 1].map(s => part(sph(.022, 8, 8), '#0A4F40', [s * .12, 1.44, .765])),
    ]));
    const back = once('dodoB', () => merge([[1.17, -.44, .13], [.92, -.44, .13]].map(([y, z, s], i) => part(cone(s, s * 2, 12), co, [0, y, z], [-.35 - (i + 4) * .27, 0, 0], [.45, 1, 1]))));
    const lip = [[0, .79], [.16, .755], [.32, .62], [.37, .42], [.42, .36]], lz = x => { x = Math.abs(x); for (let i = 1; i < lip.length; i++) if (x <= lip[i][0]) { const [a, u] = lip[i - 1], [b, v] = lip[i], t = (x - a) / (b - a); return u + (v - u) * t * (i < 3 ? t * .4 + .6 : 1); } return .36; };
    return {
      body, arm, leg, tail, face, claws, armP: [.4, .86, .12], legP: [.27, 0, .05], tailP: [0, .4, -.32],
      eyes: pair(s => eye(.165, { side: s, white: '#FFF3B8', iris: '#FFD21F', ia: 1.05, pa: .74, slit: .28, lid: '#12A37F', open: .12, brow: { col: '#0A5C49', a: .8, h: .26, th: .2, arch: .2, e: .9, t: 0 } }), .34, 1.66, .2, .28), headY: 1.25,
      back, neck: [0, 1.04, -.05], skin: [.95, 1.2, .38, 1.4], tears: 1,
      mouth: { w: .33, y: 1.195, r: .0165, col: '#0A4F40', base: t => (t * t - .3) * .05, up: .13, dn: .1, wide: .14, z: (x, y) => lz(x) - Math.max(0, 1.19 - y) * .55 + .004 }, maw: [.2, .06, 1.165, .757], blush: [.29, 1.35, .09, .065, '#FF5A72'],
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
    ]));
    return {
      body, arm, leg, tail, face, legClaws: claws, armP: [.44, .88, .1], legP: [.27, 0, .06], tailP: [0, .5, -.48],
      ear, earP: [.4, 1.72, -.08], earR: [0, .2, -.5],
      eyes: pair(s => eye(.15, { side: s, white: '#fff', iris: null, pa: .85, lid: '#5A3390', open: .42, tilt: s * -.12, brow: { col: '#2C1450', a: .78, h: .17, th: .17, arch: .26, k: 1.2, e: 1.0, t: -.1 } }), .29, 1.45, .38, .25), headY: 1.2,
      faceOnNose: true, neck: [0, 1.0, 0], skin: [.94, 1.16, .42, 1.6], nose: [0, 1.22, .52, (x, y, z) => smooth(.5, .74, z + (1.3 - y) * .25)],
      mouth: { w: .25, y: 1.125, r: .0175, col: '#2C1450', base: t => (t * t - .4) * .05, up: .13, dn: .07, wide: .3, lift: .01, box: [-.4, .4, .9, 1.3], zmax: x => .5 - Math.max(0, Math.abs(x) - .12) * .5 }, maw: [.15, .06, 1.07, .47], blush: [.42, 1.24, .1, .075, '#FF4F8B'],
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
    ]));
    const jaw = once('raraJ', () => merge([part(cone(.085, .22, 12), '#0288D1', [0, -.02, .1], [PI / 2 + .3, 0, 0]), part(sph(.05, 10, 8), '#FF7C8E', [0, .008, .08], [0, 0, 0], [.8, .35, 1.3])]));
    const crest = once('raraC', () => merge([-.38, 0, .38].map(a => part(leaf(.5 - Math.abs(a) * .3, .075, -.16, .05), [co, '#FF9A8F'], [a * .2, 0, 0], [-1.15, a * .5, 0]))));
    return {
      body, arm: wing, leg, tail, face, armP: [.42, 1.0, 0], legP: [.18, 0, .04], tailP: [0, .52, -.34], wing: true,
      eyes: pair(s => eye(.17, { side: s, white: '#fff', iris: '#19B9A5', ia: .92, pa: .6, lid: '#FF7A9C', open: .24, lash: '#3A1230', brow: { col: '#B4461B', a: .72, h: .11, th: .12, arch: .3, k: 1.17, e: 1.12, t: -.05 } }), .235, 1.45, .31, .3), headY: 1.3,
      neck: [0, 1.12, 0], skin: [1.08, 1.28, .5, .6], jaw, jawP: [0, 1.265, .41], crest, crestP: [0, 1.79, -.02],
      mouth: { w: .15, y: 1.262, r: .015, col: '#7A3A00', base: () => 0, up: .11, dn: .1, wide: .3, lift: .004, box: [-.35, .35, 1.1, 1.4] }, blush: [.35, 1.27, .11, .08, '#FF4B4B'],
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
    const tip = once('giliN', () => merge([part(sph(.075, 14, 10), '#FF5C7A', [0, 1.13, .8], [0, 0, 0], [1.1, .85, .8])]));
    const face = once('giliF', () => merge([
      ...[-1, 1].map(s => part(sph(.11, 12, 10), cr, [s * .5, 1.42, .06], [0, 0, 0], [.55, 1, .9]))]));
    return {
      body, arm, leg, tail, face, armP: [.38, .86, .12], legP: [.24, 0, .06], tailP: [0, .42, -.32],
      eyes: pair(s => eye(.15, { side: s, white: '#1b1530', iris: null, pa: .01, lid: '#F5D3B8', open: .06, brow: { col: '#7A5A4A', a: .5, h: .13, th: .12, arch: .18, k: 1.15, e: 1.06, t: -.12 } }), .26, 1.36, .37, .3), headY: 1.2,
      neck: [0, 1.02, 0], skin: [.94, 1.16, .42, 1.5], nose: [0, 1.2, .42, (x, y, z) => smooth(.4, .68, z)], tip,
      mouth: { w: .1, y: 1.045, r: .0155, col: '#5A2B1E', base: t => (t * t - .4) * .02, up: .085, dn: .08, wide: .5, onNose: 1, z: (x, y) => .605 - x * x * 2.2 + (y - 1.045) * .3 }, maw: [.075, .055, 1.035, .59], blush: [.36, 1.17, .125, .085, '#FF5570'],
    };
  },
};

// Badan dan kepala satu bentuk mulus. Dua-tiga tulang menekuk bentuk itu, jadi kepala bisa menoleh tanpa sambungan.
const skinM = { get toy() { return skinM._ ||= M.toy.clone(); } };
function skin(g, d) {
  if (g.attributes.skinIndex) return; const P = g.attributes.position, n = P.count, I = new Uint8Array(n * 4), W = new Float32Array(n * 4), [y0, y1, z0, kz] = d.skin;
  for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = smooth(y0, y1, y + Math.max(0, z - z0) * kz), q = d.nose ? d.nose[3](x, y, z) * h : 0; I[i * 4 + 1] = 1; I[i * 4 + 2] = d.nose ? 2 : 0; W[i * 4] = 1 - h; W[i * 4 + 1] = h - q; W[i * 4 + 2] = q; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.computeBoundingSphere(); g.computeBoundingBox();
}
const bone = ([x, y, z]) => { const b = new THREE.Bone(), i = new THREE.Group(); b.position.set(x, y, z); i.position.set(-x, -y, -z); b.add(i); b.in = i; return b; }; // isi `in` memakai koordinat badan yang sama
let petN = 1;

export function makePet(id) {
  const d = build[id](), root = new THREE.Group(), all = new THREE.Group(); root.add(all);
  const trunk = new THREE.Group(); all.add(trunk);
  const base = new THREE.Bone(), head = bone(d.neck), nose = d.nose && bone(d.nose); trunk.add(base, head); if (nose) { nose.position.sub(head.position); head.add(nose); }
  skin(d.body, d); const body = new THREE.SkinnedMesh(d.body, (skinM.toy.onBeforeCompile = M.toy.onBeforeCompile, skinM.toy)); body.castShadow = body.receiveShadow = true; trunk.add(body);
  body.boundingSphere = d.body.boundingSphere.clone(); body.boundingSphere.radius *= 1.15; body.boundingBox = d.body.boundingBox.clone().expandByScalar(.12);
  root.updateMatrixWorld(true); body.bind(new THREE.Skeleton(nose ? [base, head, nose] : [base, head]));
  const H = head.in; (d.faceOnNose ? nose.in : H).add(mesh(d.face, M.shiny)); if (d.back) trunk.add(mesh(d.back, M.shiny)); if (d.tip) nose.in.add(mesh(d.tip, M.shiny));
  // mulut, rongga mulut, rona
  const ms = d.mouth, face = once(id + 'FX', () => { const z0 = ms.z || surfaceOf(d.body, ms.box), z = ms.zmax ? (x, y) => Math.min(z0(x, y), ms.zmax(x)) : z0, b = d.blush, bz = surfaceOf(d.body, [0, .7, 1, 1.6], .02), w = d.maw; return { mouth: mouthGeo({ ...ms, z }), maw: w && mawGeo(w[0], w[1]), mz: w && (w[3] ?? z(0, w[2])), blush: blushGeo(b[0], b[1], b[2], b[3], bz, b[4]) }; });
  const mouth = new THREE.Mesh(face.mouth, FM.mouth), mh = ms.onNose ? nose.in : H; mh.add(mouth);
  let maw = null; if (d.maw) { maw = mesh(face.maw, FM.mouth, false); maw.position.set(0, d.maw[2], face.mz); maw.rotation.x = .28; maw.visible = false; mh.add(maw); }
  const blush = new THREE.Mesh(face.blush, blushMat()); blush.renderOrder = 1; blush.visible = false; H.add(blush);
  let jaw = null, crest = null; if (d.jaw) { jaw = mesh(d.jaw, M.shiny); jaw.position.set(...d.jawP); H.add(jaw); crest = mesh(d.crest, M.shiny); crest.position.set(...d.crestP); H.add(crest); }
  const arms = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.armP[0] * s, d.armP[1], d.armP[2]); const w = new THREE.Group(); w.scale.x = s; w.add(mesh(d.arm)); if (d.claws) w.add(mesh(d.claws, M.shiny)); g.add(w); trunk.add(g); return g; });
  const legs = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.legP[0] * s, d.legP[1], d.legP[2]); g.add(mesh(d.leg)); if (d.legClaws) g.add(mesh(d.legClaws, M.shiny)); g.rotation.y = s * .18; all.add(g); return g; });
  const tail = new THREE.Group(); tail.position.set(...d.tailP); tail.add(mesh(d.tail)); trunk.add(tail);
  const ears = d.ear ? [1, -1].map(s => { const g = new THREE.Group(); g.position.set(d.earP[0] * s, d.earP[1], d.earP[2]); g.rotation.set(d.earR[0], d.earR[1] * s, d.earR[2] * s); g.add(mesh(d.ear)); g.userData.z = d.earR[2] * s; H.add(g); return g; }) : [];
  d.eyes.forEach(e => H.add(e));
  const tears = d.tears ? [1, -1].map(s => { const m = new THREE.Mesh(once('tear', tearGeo), FM.tear), g = new THREE.Group(); g.position.copy(d.eyes[s > 0 ? 0 : 1].position); g.rotation.y = .28 * s; m.visible = false; g.add(m); H.add(g); return m; }) : null;
  // Tempat aksesori. Tidak ikut gepeng/molor (skala dilawan tiap gambar), dan tidak menyentuh mata.
  const top = { siu: 1.9, dodo: 1.8, tapi: 1.9, rara: 1.83, gili: 1.88 }[id], ez = d.eyes[0].position, anchors = {};
  for (const [k, par, p] of [['hat', H, [0, top, 0]], ['glasses', H, [0, ez.y, ez.z]], ['back', trunk, [0, .95, -.4]], ['neck', trunk, [0, d.neck[1], 0]]]) { const o = anchors[k] = new THREE.Group(); o.position.set(...p); par.add(o); }
  let ball = null;
  if (id === 'gili') { // jurus bola
    ball = new THREE.Group(); const g = once('giliBall', () => { const l = [], c = clay([{ e: [0, 0, 0], r: [.68, .68, .68], c: '#1B4FC4' }], { cell: .08 }), pr = [part(c)], q = petalG();
      for (let i = 0; i < 11; i++) { const th = .12 + i / 10 * 2.9, n = Math.max(3, Math.round(S(th) * 14)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / n * 2 * PI, N = new THREE.Vector3(S(th) * K(a), K(th), S(th) * S(a)), z = new THREE.Vector3(K(th) * K(a), -S(th), K(th) * S(a)), x = new THREE.Vector3().crossVectors(N, z); const m = new THREE.Matrix4().makeBasis(x, N, z).multiply(new THREE.Matrix4().makeRotationX(-.28)); m.scale(new THREE.Vector3(.2, .2, .25)); m.setPosition(N.x * .68, N.y * .68, N.z * .68); pr.push({ g: q, m, col: (i + j) % 2 ? '#2F7BFF' : '#5C9BFF' }); } } return merge(pr); });
    const m = mesh(g); ball.add(m); ball.position.y = .72; ball.visible = false; root.add(ball);
  }
  const rnd = mulberry(petN++ * 104729), P = new Float32Array(N), last = new Float32Array(N), off = new Float32Array(N), B = { on: false, rx: 0, y: .72, z: 0, sh: 0 }, C0 = { id, ride: false };
  const st = { t: rnd() * 20, blink: 1 + rnd() * 3, act: null, at: 0, bt: rnd() * 6, wag: rnd() * 6, up: 0, ry: 0, s1: 0, v1: 0, s2: 0, v2: 0, force: null, sw: 0, was: 0, ges: null, fade: 0 };
  const emo = new Emotions(id), Q = emo.p, ctx = { act: null, ride: false, race: false };
  const pet = {
    id, root, trunk, head, arms, legs, tail, ears, all, ball, anchors, fit: { top, x: ez.x, y: ez.y, z: ez.z, r: { siu: .275, dodo: .165, tapi: .15, rara: .17, gili: .15 }[id] }, emo, state: st, pose: 'stand', steer: 0, mood: 1, far: false, race: false, dizzy: false,
    act(name) { st.act = name; st.at = 0; st.sw++; if (!name) B.on = false; },
    look(x, y) { emo.attend(x, y); },
    lids(v) { st.force = v; }, // paksa kelopak untuk satu gambar berikutnya
    react(ev, o) { return emo.react(ev, o); },
    reset() { st.act = null; st.at = 0; st.force = null; st.s1 = st.v1 = st.s2 = st.v2 = 0; B.on = false; pet.dizzy = false; st.fade = 0; st.ges = null; st.was = st.sw; last.fill(0); emo.reset(); },
    update(dt) {
      dt = dt > 0 ? Math.min(dt, .1) : 0; // jam browser bisa mundur atau melompat
      const ride = pet.pose === 'ride', A = st.act && actionFor(st.act, id); ctx.act = st.act; ctx.ride = C0.ride = ride; ctx.race = pet.race; emo.ride3 = !!A?.big; emo.update(dt, ctx);
      st.t += dt; const t = st.t, wake = emo.wf[2] * .5 - emo.wf[6] * .4 - emo.wf[3] * .15; st.bt += dt * 2.6 * (1 + wake); P.fill(0);
      // 1-2. pose dasar + napas
      const br = S(st.bt), calm = emo.calm ? .5 : 1;
      if (ride) { P[X.tz] -= pet.steer * .16; P[X.ty] += pet.steer * .22; P[X.hy] += pet.steer * .16; P[X.hz] += pet.steer * .06; P[X.gx] += pet.steer * .3; } else { P[X.a0x] += S(t * 1.7) * .08; P[X.a1x] += S(t * 1.7 + 1) * .08; P[X.az] += .06 + S(st.bt) * .04; P[X.tl] += S(t * 1.3) * .06; }
      // 3. aksi, 4. emosi + gestur
      if (A) { st.at += dt; if (st.at >= A.len) { st.act = null; B.on = false; st.sw++; } else if (!ride || A.big || st.act === 'sad' || st.act === 'curl' || !pet.race) { A.f(P, st.at, B, C0); if (ride) { P[X.up] *= .4; P[X.ry] = 0; } } }
      const own = st.act && A ? A.own : 0; emo.write(P, 1, 1 - own * .8, ride);
      if (pet.dizzy) { const q = t * 11; P[X.gx] = S(q) * 1.1; P[X.gy] = K(q) * 1.1; P[X.open] = Math.min(P[X.open], -.15); P[X.ba] += .7; P[X.hz] += S(t * 8) * .22; P[X.hx] += K(t * 8) * .1; P[X.mo] += .35; P[X.sm] = -.3; } // pusing: mata berputar, bukan kelopak yang ditimpa
      // aksi/gestur baru memotong yang lama: selisih pose dilebur ~0,25 detik, tidak loncat
      if (st.sw !== st.was || emo.ges !== st.ges) { for (let i = 0; i < N; i++) off[i] = last[i] - P[i]; off[X.rx] -= Math.round(off[X.rx] / PI / 2) * PI * 2; off[X.ry] -= Math.round(off[X.ry] / PI / 2) * PI * 2; st.fade = 1; st.was = st.sw; st.ges = emo.ges; }
      if (st.fade > .01) { st.fade *= Math.exp(-dt / .075); for (let i = 0; i < N; i++) P[i] += off[i] * st.fade; } last.set(P);
      apply(dt, t, ride, br * calm);
    },
  };
  emo.onAct = n => { pet.act(n); };

  // Satu-satunya tempat yang menyentuh transform. 5. gerak susulan, 6. penerapan.
  const [E0, E1] = d.eyes.map(e => e.userData), restA = ride => ride ? -1.25 : 0;
  function apply(dt, t, ride, br) {
    const sh = P[X.sh], q = sh > .01 ? S(t * 62) * .016 * sh : 0;
    if (dt > 0) { const n = Math.ceil(dt / .017), h = dt / n, vu = cl((P[X.up] - st.up) / dt, -8, 8), vr = cl((P[X.ry] + P[X.ty] - st.ry) / dt, -6, 6); for (let i = 0; i < n; i++) { st.v1 += (150 * (-vu * .07 - st.s1) - 13 * st.v1) * h; st.s1 += st.v1 * h; st.v2 += (90 * (-vr * .09 - st.s2) - 9 * st.v2) * h; st.s2 += st.v2 * h; } } st.up = P[X.up]; st.ry = P[X.ry] + P[X.ty];
    const lag = st.s1, sw = st.s2, s = cl(P[X.sq], -.2, .34);
    all.position.set(q, P[X.up], P[X.fz]); all.rotation.set(P[X.rx], P[X.ry], 0); all.scale.set(1 + s * .6, 1 - s, 1 + s * .6);
    trunk.rotation.set(P[X.tx], P[X.ty], P[X.tz]); trunk.scale.set(1 - br * .008, 1 + br * .014, 1 - br * .008);
    head.rotation.set(cl(P[X.hx] - lag * .18, -.6, .62), cl(P[X.hy] + sw * .3, -.85, .85), cl(P[X.hz], -.5, .5)); if (nose) nose.rotation.x = cl(P[X.nz], -.8, .5) + S(st.bt * 2) * .015;
    const b0 = restA(ride), stz = ride ? -.12 : 0, dr = ride ? pet.steer * .35 : 0;
    const az = P[X.az] - lag * .3, reach = cl(P[X.ar]);
    arms[0].rotation.set(b0 + dr + P[X.ax] + P[X.a0x], 0, Math.min(Q.arm, stz + az + P[X.a0z])); arms[1].rotation.set(b0 - dr + P[X.ax] + P[X.a1x], 0, -Math.min(Q.arm, stz + az + P[X.a1z]));
    for (const a of arms) { a.scale.setScalar(1 + reach); a.position.z = d.armP[2] + reach * .32; }
    for (let i = 0; i < 2; i++) { const l = legs[i]; l.visible = !ride; if (!ride) { l.rotation.x = P[X.lx]; l.position.y = P[X.l0y + i]; } }
    const w = cl(P[X.tw], -.9, 1.6); st.wag += dt * (1.9 + Math.max(0, w) * 9); tail.rotation.set((ride ? .35 : 0) + P[X.tl] * .5 + lag * .35, S(st.wag) * (ride ? .12 : .14) * (1 + w * 1.1) + P[X.ty2] - (ride ? pet.steer * .3 : 0) + sw * .5, P[X.tz2]); tail.scale.setScalar(1 + P[X.ts]);
    for (let i = 0; i < ears.length; i++) { const e = ears[i], k = i ? -1 : 1, tw = Math.max(0, S(t * 1.1 + i * 2.2) - .93) * 5; e.rotation.z = e.userData.z + k * (S(t * 2.3) * .03 - tw * S(t * 30) * .3 + cl(P[X.er] + P[X.e0 + i], -1.6, 1.4) * .46 + lag * .7); e.rotation.x = d.earR[0] - lag * .4; }
    if (crest) { const c = cl(P[X.cr], -1.3, 1.6); crest.rotation.x = c * .34 - lag * .5; crest.scale.set(1 + Math.max(0, c) * .3, 1 + c * .12, 1 + c * .12); }
    if (ball) { ball.visible = B.on; all.visible = !B.on; if (B.on) { ball.children[0].rotation.x = B.rx; ball.position.set(B.sh ? S(t * 55) * B.sh : 0, B.y, B.z); } }
    face3(dt);
    for (const k in anchors) { const o = anchors[k]; if (!o.children.length) continue; o.scale.set(1 / (all.scale.x * trunk.scale.x), 1 / (all.scale.y * trunk.scale.y), 1 / (all.scale.z * trunk.scale.z)); }
  }
  function face3(dt) {
    // kedip: lebih lambat saat mengantuk, kadang dobel
    const slow = 1 + emo.wf[6] * 2.2, D = .16 * slow; st.blink -= dt; const bl = st.blink < D ? Math.min(1, Math.abs(st.blink - D * .55) / (D * .45)) : 1; if (st.blink < 0) st.blink = rnd() < .16 ? .24 : Q.blink[0] + rnd() * (Q.blink[1] - Q.blink[0]);
    const o = P[X.open], wd = Math.max(0, o), gx = cl(P[X.gx], -1.35, 1.35), gy = cl(P[X.gy], -1.2, 1.2), lo = cl(P[X.low]), pu = cl(P[X.pup], -.5, .4), h = cl(1 + P[X.hi] * .6, .4, 1.7), wk = P[X.wink], rest = E0.rest;
    const v = k => { const a = o - k; return Math.max(0, Math.min(1, a < 0 ? rest * (1 + a) : rest + (1 - rest) * a)) * bl; };
    let v0 = v(wk), v1 = v(-wk); if (st.force != null) { v0 = Math.min(v0, st.force); v1 = Math.min(v1, st.force); st.force = null; }
    const tl = cl(P[X.tilt], -.7, .7), by = cl(P[X.by], -1.1, 1.5), bt = cl(P[X.bt], -1, 1.05), ba = P[X.ba];
    E0.pose(v0, wd, tl, lo, by + ba * .8, bt - ba * .12, pu, h, gx, gy); E1.pose(v1, wd, tl, lo, by - ba * .5, bt + ba * .22, pu, h, gx, gy);
    if (pet.far !== st.far) { st.far = pet.far; for (const e of [E0, E1]) { e.parts.hg.visible = !pet.far; if (e.parts.br) e.parts.br.visible = !pet.far; } mouth.visible = !pet.far; }
    const mo = cl(P[X.mo], 0, 1.25), sm = P[X.sm], I = mouth.morphTargetInfluences; I[0] = cl(sm); I[1] = cl(-sm); I[2] = cl(P[X.sk], -1, 1);
    if (maw) { maw.visible = mo > .04 && !pet.far; if (maw.visible) maw.scale.set((.72 + cl(sm) * .4 - (sm < 0 ? .1 : 0)) * (.6 + Math.min(1, mo) * .4), mo, 1); }
    if (jaw) jaw.rotation.x = .02 + mo * .5;
    const b = cl(P[X.bl], 0, 1.2) * .62; blush.visible = b > .02 && !pet.far; blush.material.opacity = b;
    if (tears) { const w = cl(P[X.wet]); for (const m of tears) { m.visible = w > .1 && !pet.far; if (m.visible) { const u = (st.t * .55) % 1; m.position.set(0, -.1 - u * u * .16, .175 - u * .01); m.scale.setScalar(w * Math.min(1, u * 5) * (1 - cl((u - .85) / .15))); } } }
  }
  root.userData.pet = pet; pet.update(0);
  return pet;
}
