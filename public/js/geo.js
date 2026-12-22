// Alat bantu geometri: gabung bentuk berwarna, dan "tanah liat digital" (SDF -> mesh halus).
import * as THREE from 'three';

export const C = h => new THREE.Color(h);
// Tingkat kekasaran model: 1 = penuh (garasi), makin besar makin ringan (balapan, dekorasi jauh).
let DT = 1; export const detail = (v, f) => { const o = DT; DT = v; try { return f(); } finally { DT = o; } }; export const dk = () => DT, seg = (n, min = 3) => Math.max(min, Math.round(n / DT));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();

export function mat4(p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  const sc = Array.isArray(s) ? _s.set(...s) : _s.set(s, s, s);
  return new THREE.Matrix4().compose(_v.set(...p), _q.setFromEuler(_e.set(...r)), sc);
}

// part(geometry, warna | [bawah, atas], posisi, rotasi, skala)
export const part = (g, col, p, r, s) => ({ g, col, m: mat4(p, r, s) });

export function merge(parts) {
  const pos = [], nor = [], colr = [], idx = [];
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const { g, col, m } of parts) {
    const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color;
    nm.getNormalMatrix(m);
    const flip = m.determinant() < 0;
    let a, b, y0, y1;
    if (Array.isArray(col)) {
      a = C(col[0]); b = C(col[1]); g.computeBoundingBox(); y0 = g.boundingBox.min.y; y1 = g.boundingBox.max.y;
    } else if (col) a = C(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const ly = v.y; v.applyMatrix4(m); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      if (!col && K) colr.push(K.getX(i), K.getY(i), K.getZ(i));
      else if (b) { const t = (ly - y0) / (y1 - y0 || 1); colr.push(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t); }
      else colr.push(a.r, a.g, a.b);
    }
    const I = g.index;
    const n = I ? I.count : P.count;
    for (let i = 0; i < n; i += 3) {
      const x = I ? I.getX(i) : i, y = I ? I.getX(i + 1) : i + 1, z = I ? I.getX(i + 2) : i + 2;
      flip ? idx.push(base + x, base + z, base + y) : idx.push(base + x, base + y, base + z);
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  o.setIndex(idx);
  return o;
}

// ---------- bentuk dasar ----------
export const sph = (r = 1, w = 20, h = 14) => new THREE.SphereGeometry(r, seg(w, Math.min(w, 6)), seg(h, Math.min(h, 4)));
export const cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, seg(n, Math.min(n, 5)));
export const cone = (r, h, n = 16) => new THREE.ConeGeometry(r, h, seg(n, Math.min(n, 5)));
export const tor = (R, r, a = 12, b = 32, arc) => new THREE.TorusGeometry(R, r, seg(a, Math.min(a, 5)), seg(b, Math.min(b, 12)), arc);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export function rbox(x, y, z, r = .1, n = 3) { // kotak bersudut bulat
  if (DT > 2) return new THREE.BoxGeometry(x, y, z); n = seg(n, 1);
  const g = new THREE.BoxGeometry(x, y, z, n * 2 + 1, n * 2 + 1, n * 2 + 1), P = g.attributes.position, N = g.attributes.normal;
  const h = [x / 2, y / 2, z / 2], v = new THREE.Vector3(), c = new THREE.Vector3();
  const k = 2 * n + 1;
  for (let i = 0; i < P.count; i++) {
    const a = [P.getX(i), P.getY(i), P.getZ(i)].map((q, j) => {
      const t = Math.round((q / (2 * h[j]) + .5) * k); // 0..k
      return t <= n ? -h[j] + r * (1 - Math.cos(t / n * Math.PI / 2)) * (t < n || 1) : h[j] - r * (1 - Math.cos((k - t) / n * Math.PI / 2));
    });
    c.set(...a.map((q, j) => Math.max(-h[j] + r, Math.min(h[j] - r, q))));
    v.set(...a).sub(c); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(N, i);
    v.normalize(); N.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, r); P.setXYZ(i, c.x, c.y, c.z);
  }
  return g;
}
export const tube = (pts, r, n = 24, k = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), seg(n, 3), r, seg(k, Math.min(k, 4)), closed);
export const lathe = (pts, n = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg(n, Math.min(n, 7)));
export function warp(g, fn) { // ubah bentuk per titik
  const P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); fn(v); P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
// daun: pangkal di 0, memanjang ke +Z, melengkung turun sebesar `droop`
export const leaf = (len = 1, wid = .25, droop = .5, thick = .05) => {
  const g = sph(1, 10, 12); g.rotateX(Math.PI / 2);
  return warp(g, v => { const t = (v.z + 1) / 2; v.x *= wid * (1.15 - t * .5); v.y = v.y * thick - droop * t * t + Math.abs(v.x) * -.25; v.z = t * len; });
};

export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- SDF -> mesh (surface nets) ----------
// prim: {e:[cx,cy,cz], r:[rx,ry,rz], rot} elipsoid | {a,b,r,r2} kapsul | {box:[c], h:[..], rd, rot} kotak bulat ; k = seberapa lumer, c = warna, sub = potong
export function clay(prims, { cell = .045, paint, pad = .12 } = {}) {
  cell *= DT;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const L = prims.map(p => {
    const o = { ...p, k: p.k ?? .1, ck: p.ck ?? .025, col: C(p.c || '#fff') };
    let c = p.e || p.box, R;
    if (c) {
      R = p.e ? p.r : p.h.map(x => x + p.rd);
      o.cx = c[0]; o.cy = c[1]; o.cz = c[2];
      if (p.rot) { o.im = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.rot)).transpose().elements; const m = Math.max(...R); R = [m, m, m]; }
      if (!p.sub) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - R[i]); hi[i] = Math.max(hi[i], c[i] + R[i]); }
    } else {
      o.r2 = p.r2 ?? p.r;
      if (!p.sub) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.a[i] - p.r, p.b[i] - o.r2); hi[i] = Math.max(hi[i], p.a[i] + p.r, p.b[i] + o.r2); }
    }
    return o;
  });
  const one = (o, x, y, z) => {
    if (o.a) {
      const ax = o.b[0] - o.a[0], ay = o.b[1] - o.a[1], az = o.b[2] - o.a[2], px = x - o.a[0], py = y - o.a[1], pz = z - o.a[2];
      let t = (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az); t = t < 0 ? 0 : t > 1 ? 1 : t;
      return Math.hypot(px - ax * t, py - ay * t, pz - az * t) - (o.r + (o.r2 - o.r) * t);
    }
    let px = x - o.cx, py = y - o.cy, pz = z - o.cz;
    if (o.im) { const m = o.im, a = px, b = py, c = pz; px = m[0] * a + m[4] * b + m[8] * c; py = m[1] * a + m[5] * b + m[9] * c; pz = m[2] * a + m[6] * b + m[10] * c; }
    if (o.e) {
      const [a, b, c] = o.r, k0 = Math.hypot(px / a, py / b, pz / c);
      if (k0 < 1e-4) return -Math.min(a, b, c);
      return k0 * (k0 - 1) / Math.hypot(px / (a * a), py / (b * b), pz / (c * c));
    }
    const qx = Math.abs(px) - o.h[0], qy = Math.abs(py) - o.h[1], qz = Math.abs(pz) - o.h[2];
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - o.rd;
  };
  const f = (x, y, z) => {
    let d = 1e3;
    for (const o of L) {
      const q = one(o, x, y, z), k = o.k;
      if (o.sub) { const h = Math.max(k - Math.abs(d + q), 0) / k; d = Math.max(d, -q) + h * h * k * .25; }
      else { const h = Math.max(k - Math.abs(d - q), 0) / k; d = Math.min(d, q) - h * h * k * .25; }
    }
    return d;
  };
  const colAt = (x, y, z, out) => {
    let d = 1e3; out.setRGB(1, 1, 1);
    for (const o of L) {
      const q = one(o, x, y, z);
      if (o.sub) { if (o.c && -q > d - o.ck) out.copy(o.col); d = Math.max(d, -q); continue; }
      if (!o.c) { d = Math.min(d, q); continue; }
      const t = Math.max(0, Math.min(1, .5 + (d - q) / (2 * o.ck)));
      out.lerp(o.col, t * t * (3 - 2 * t)); d = Math.min(d, q);
    }
  };
  for (let i = 0; i < 3; i++) { lo[i] -= pad; hi[i] += pad; }
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell / 4) * 4 + 1), [nx, ny, nz] = n;
  const V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  const lim = 2 * cell * 1.74 * 1.9;
  for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let i = 0; i < nx; i += 4) {
    const d = f(lo[0] + (i + 1.5) * cell, lo[1] + (j + 1.5) * cell, lo[2] + (k + 1.5) * cell), skip = Math.abs(d) > lim;
    for (let c = k; c < Math.min(k + 4, nz); c++) for (let b = j; b < Math.min(j + 4, ny); b++) for (let a = i; a < Math.min(i + 4, nx); a++)
      V[id(a, b, c)] = skip ? d : f(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell);
  }
  const at = new Int32Array(V.length).fill(-1), pos = [], nor = [], colr = [], idx = [], col = new THREE.Color(), nv = new THREE.Vector3();
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const w = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; for (let q = 0; q < 8; q++) { w[q] = V[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (w[q] < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if ((w[a] < 0) !== (w[b] < 0)) {
      const t = w[a] / (w[a] - w[b]);
      x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++;
    }
    x = lo[0] + (i + x / c) * cell; y = lo[1] + (j + y / c) * cell; z = lo[2] + (k + z / c) * cell;
    const h = cell * .5;
    nv.set(f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)).normalize();
    const d = f(x, y, z); x -= nv.x * d; y -= nv.y * d; z -= nv.z * d;
    at[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(nv.x, nv.y, nv.z);
    colAt(x, y, z, col); paint && paint(x, y, z, nv, col); colr.push(col.r, col.g, col.b);
  }
  const quad = (a, b, c, d, fl) => fl ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[id(i, j, k)] < 0;
    if (s !== V[id(i + 1, j, k)] < 0) quad(at[id(i, j - 1, k - 1)], at[id(i, j, k - 1)], at[id(i, j, k)], at[id(i, j - 1, k)], s);
    if (s !== V[id(i, j + 1, k)] < 0) quad(at[id(i - 1, j, k - 1)], at[id(i - 1, j, k)], at[id(i, j, k)], at[id(i, j, k - 1)], s);
    if (s !== V[id(i, j, k + 1)] < 0) quad(at[id(i - 1, j - 1, k)], at[id(i, j - 1, k)], at[id(i, j, k)], at[id(i - 1, j, k)], s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.setIndex(idx);
  return g;
}

// ---------- bahan ----------
function rim(m, amt) { // cahaya tepi lembut supaya terasa seperti mainan vinil
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      `float rimF = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.);
       outgoingLight += (diffuseColor.rgb * .7 + .3) * rimF * ${amt.toFixed(2)};
       #include <opaque_fragment>`);
  };
  return m;
}
export const M = {
  toy: rim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .48 }), .42),
  prop: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }),
  shiny: rim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, metalness: .05 }), .3),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .85 }),
  eye: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
export function mesh(g, m = M.toy, shadow = true) { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = shadow; return o; }
