// Bagian wajah yang bisa bergerak: mulut (morph), rongga mulut, rona pipi, alis, air mata.
// Semua geometri ditempelkan ke permukaan badan asli saat dibuat, lalu disimpan dan dipakai ulang.
import * as THREE from 'three';
import { C, merge, part, sph, warp, seg, mesh, M } from '../geo.js';

// Bahan terpisah dari M.toy supaya Three.js tidak bolak-balik ganti program shader.
export const FM = {
  mouth: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }),
  tear: new THREE.MeshStandardMaterial({ color: '#BFE9FF', roughness: .05, transparent: true, opacity: .85 }),
};

// permukaan depan badan: (x, y) -> z
export function surfaceOf(g, [x0, x1, y0, y1], min = .1) {
  const P = g.attributes.position, L = [], c = .07; const B = new Map();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < min || x < x0 - .1 || x > x1 + .1 || y < y0 - .1 || y > y1 + .1) continue; const k = Math.floor(x / c) + ',' + Math.floor(y / c); B.has(k) ? B.get(k).push(L.length) : B.set(k, [L.length]); L.push([x, y, z]); }
  return (x, y) => {
    let m = -9, s = 0, w = 0; const near = [], a = Math.floor(x / c), b = Math.floor(y / c);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of B.get((a + i) + ',' + (b + j)) || []) { const p = L[q], d = Math.hypot(p[0] - x, p[1] - y); if (d < .085) { near.push([d, p[2]]); if (p[2] - d * .8 > m) m = p[2] - d * .8; } }
    for (const [d, z] of near) if (z > m - .06) { const q = 1 / (d * d + 1e-4); s += z * q; w += q; }
    return w ? s / w : min;
  };
}

// pita bulat mengikuti kurva, ujung meruncing; kerangka tetap supaya morph tidak terpuntir
function ribbon(f, r, n, k) {
  const p = [], N = [], c = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n * 2 - 1, a = f(t), q = f(Math.min(1, t + .02)), o = f(Math.max(-1, t - .02)), T = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), Z = new THREE.Vector3(0, 0, 1).addScaledVector(T, -T.z).normalize(), B = new THREE.Vector3().crossVectors(T, Z), rr = r * Math.sqrt(Math.max(.05, 1 - t ** 6));
    for (let j = 0; j < k; j++) { const u = j / k * Math.PI * 2, x = Math.cos(u), y = Math.sin(u), d = [Z.x * x + B.x * y, Z.y * x + B.y * y, Z.z * x + B.z * y]; p.push(a[0] + d[0] * rr, a[1] + d[1] * rr, a[2] + d[2] * rr); N.push(...d); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; c.push(a, b, a + k, b, b + k, a + k); }
  return { p, N, c };
}
// s: { w lebar, y tinggi, r tebal, col, base(t) bentuk diam, up/dn seberapa jauh sudut naik/turun, z(x,y) permukaan, wide }
export function mouthGeo(s) {
  const n = seg(20, 10), k = seg(7, 5), at = (t, sm, fr, sk) => { const w = s.w * (1 + sm * (s.wide ?? .45) - fr * .05), x = t * w + sk * s.w * .25, q = t * t - .34, y = s.y + s.base(t) * (1 - .55 * Math.max(sm, fr)) + sm * q * s.up - fr * q * s.dn + sk * (Math.max(0, t) ** 1.6 * s.up * 1.15 - .1 * s.up); return [x, y, s.z(x, y) + (s.lift ?? .008)]; };
  const b = ribbon(t => at(t, 0, 0, 0), s.r, n, k), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3)); g.setIndex(b.c);
  const col = C(s.col), cc = []; for (let i = 0; i < b.p.length / 3; i++) cc.push(col.r, col.g, col.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  g.morphAttributes.position = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => { const m = ribbon(t => at(t, ...a), s.r, n, k); return new THREE.Float32BufferAttribute(m.p.map((v, i) => v - b.p[i]), 3); }); g.morphTargetsRelative = true; return g;
}
// rongga mulut + lidah, tepi atas di y = 0 supaya membuka ke bawah
export const mawGeo = (w, h, tongue = '#FF7C8E', dark = '#5B0F22') => merge([part(sph(1, 20, 14), dark, [0, -h, 0], [0, 0, 0], [w, h, .045]), part(sph(1, 14, 10), tongue, [0, -h * 1.5, .022], [0, 0, 0], [w * .62, h * .44, .036])]);

// rona pipi: cakram lembut yang dibentuk mengikuti permukaan
export function blushGeo(x, y, rx, ry, z, col) {
  const p = [], n = [], c = [], I = [], R = 5, A = seg(20, 10), k = C(col);
  for (const s of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= R; i++) for (let j = 0; j < A; j++) { const a = j / A * Math.PI * 2, r = i / R, X = x + Math.cos(a) * r * rx, Y = y + Math.sin(a) * r * ry; p.push(X * s, Y, z(X, Y) + .012); n.push(s * .5, 0, .86); c.push(k.r, k.g, k.b, (1 - r * r) ** 1.2); }
    for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = o + i * A + j, b = o + i * A + (j + 1) % A, d = a + A, e = b + A; s > 0 ? I.push(a, d, b, b, d, e) : I.push(a, b, d, b, e, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(I); return g;
}
export const blushMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

// alis melengkung mengikuti bola mata; pusatnya di +Z jadi memutar = menggeser di permukaan bola
export const browGeo = (r, { a = .55, h = .2, th = .16, arch = .12, col, k = 1.14 }) => { const R = r * k, g = sph(1, 16, 10); return merge([part(warp(g, v => { const t = v.x * a, y = v.y * h * r * (1 - Math.abs(v.x) * .45) - v.x * v.x * arch * r, q = R + v.z * th * r; v.set(Math.sin(t) * q, y, Math.cos(t) * q); }), col)]); };

export const tearGeo = () => warp(sph(.05, 12, 10), v => { if (v.y > 0) { const t = v.y / .05; v.x *= 1 - t * .75; v.z *= 1 - t * .75; v.y *= 1.7; } });
