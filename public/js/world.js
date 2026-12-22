// Membangun satu sirkuit: jalan, tanah, air, langit, dekorasi, papan boost, tanjakan lompat.
import * as THREE from 'three';
import { detail, C, M, mesh, merge, part, rbox, sph, rng, cyl, tor } from './geo.js';
import { HALF, LIM } from './tracks.js';
import { PROPS, GLOW, PAIR, MARKS, gate, stands } from './props.js';

const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

// ---------- lintasan ----------
export function makeTrack(def, soft = 10) {
  const curve = new THREE.CatmullRomCurve3(def.pts.map(([x, z, y]) => new THREE.Vector3(x, y, z)), true, 'centripetal');
  const N = Math.round(curve.getLength() / 2), raw = curve.getSpacedPoints(N).slice(0, N);
  const ax = k => { let a = Float64Array.from(raw, p => p[k]); for (let r = 0; r < soft; r++) { const b = a.slice(); for (let i = 0; i < N; i++) b[i] = (a[(i + N - 2) % N] + a[(i + N - 1) % N] * 2 + a[i] * 2 + a[(i + 1) % N] * 2 + a[(i + 2) % N]) / 8; a = b; } return a; };
  const c2 = new THREE.CatmullRomCurve3([]); let x = ax('x'), y = ax('y'), z = ax('z');
  c2.points = Array.from({ length: N }, (_, i) => new THREE.Vector3(x[i], y[i], z[i])); c2.closed = true; c2.arcLengthDivisions = N * 3;
  const M2 = Math.round(c2.getLength() / 2), P = c2.getSpacedPoints(M2).slice(0, M2);
  const T = { n: M2, len: M2 * 2, x: new Float32Array(M2), y: new Float32Array(M2), z: new Float32Array(M2), tx: new Float32Array(M2), tz: new Float32Array(M2), k: new Float32Array(M2) };
  P.forEach((p, i) => { T.x[i] = p.x; T.y[i] = p.y; T.z[i] = p.z; });
  for (let i = 0; i < M2; i++) { const a = (i + M2 - 1) % M2, b = (i + 1) % M2, dx = T.x[b] - T.x[a], dz = T.z[b] - T.z[a], l = Math.hypot(dx, dz); T.tx[i] = dx / l; T.tz[i] = dz / l; }
  for (let i = 0; i < M2; i++) { const a = (i + M2 - 3) % M2, b = (i + 3) % M2; const cr = T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b], dt = T.tx[a] * T.tx[b] + T.tz[a] * T.tz[b]; T.k[i] = Math.atan2(cr, dt) / 12; } // + = belok kanan
  { let k = 0; for (let i = 0; i < M2; i++) k = Math.max(k, Math.abs(T.k[i])); if (k > 1 / 15.5 && soft < 70) return makeTrack(def, soft + 5); } // haluskan sampai tikungan tersempit cukup lebar
  T.near = (px, pz, hint = -1) => { // titik lintasan terdekat
    let bi = 0, bd = 1e9; const f = i => { const d = (T.x[i] - px) ** 2 + (T.z[i] - pz) ** 2; if (d < bd) { bd = d; bi = i; } };
    if (hint >= 0) for (let o = -9; o <= 9; o++) f((hint + o + M2) % M2); else for (let i = 0; i < M2; i++) f(i);
    return bi;
  };
  T.at = (px, pz, hint, out = {}) => {
    const i = T.near(px, pz, hint), f = ((px - T.x[i]) * T.tx[i] + (pz - T.z[i]) * T.tz[i]) / 2, j = f >= 0 ? (i + 1) % M2 : (i + M2 - 1) % M2, t = Math.min(1, Math.abs(f));
    out.i = i; out.s = (i + cl(f, -.5, .5) + M2) % M2; out.y = lerp(T.y[i], T.y[j], t);
    out.tx = lerp(T.tx[i], T.tx[j], t); out.tz = lerp(T.tz[i], T.tz[j], t); const l = Math.hypot(out.tx, out.tz); out.tx /= l; out.tz /= l;
    const cx = lerp(T.x[i], T.x[j], t), cz = lerp(T.z[i], T.z[j], t); out.lat = (px - cx) * -out.tz + (pz - cz) * out.tx; return out; // lat + = kanan
  };
  T.pos = (s, lat = 0, o = new THREE.Vector3()) => { s = (s % M2 + M2) % M2; const i = s | 0, j = (i + 1) % M2, t = s - i, tx = lerp(T.tx[i], T.tx[j], t), tz = lerp(T.tz[i], T.tz[j], t); return o.set(lerp(T.x[i], T.x[j], t) - tz * lat, lerp(T.y[i], T.y[j], t), lerp(T.z[i], T.z[j], t) + tx * lat); };
  T.yaw = s => { const i = ((s | 0) % M2 + M2) % M2; return Math.atan2(T.tx[i], T.tz[i]); };
  // cari bagian lurus untuk start, tanjakan, boost, dan kotak kejutan
  const bend = (i, w) => { let s = 0; for (let o = -w; o <= w; o++) s += Math.abs(T.k[(i + o + M2) % M2]); return s / (2 * w + 1); };
  const st = Array.from({ length: M2 }, (_, i) => i).sort((a, b) => bend(a, 16) - bend(b, 16));
  T.start = def.start ?? st[0]; const used = [[T.start, 26]], far = (i, d) => used.every(([u, w]) => { const q = Math.abs(i - u); return Math.min(q, M2 - q) > d + w; });
  T.ramps = []; for (const i of st) if (T.ramps.length < 2 && bend(i, 6) < .017 && far(i, 14)) { T.ramps.push({ i, lat: (T.ramps.length ? -1 : 1) * 2.2, w: 3.1, len: 4.5, h: 1.9 }); used.push([i, 16]); }
  T.pads = []; for (const i of st) if (T.pads.length < 5 && far(i, 11)) { T.pads.push({ i, lat: [0, 3.4, -3.4][T.pads.length % 3] }); used.push([i, 6]); }
  T.boxes = []; for (let q = 0; q < 4; q++) { let b = Math.round(T.start + M2 * (.13 + q * .235)) % M2; for (let o = 0; o < 30 && !far(b, 6); o++) b = (b + 1) % M2; used.push([b, 4]); T.boxes.push(b); }
  T.stars = []; for (let q = 0; q < 7; q++) { const b = Math.round(T.start + M2 * (.07 + q / 7)) % M2; if (far(b, 7)) for (let o = 0; o < 5; o++) T.stars.push([(b + o * 2) % M2, Math.sin(q * 2.3 + o * .5) * 4.2]); }
  // tinggi permukaan yang diinjak kendaraan
  T.ground = q => { let y = q.y; const a = Math.abs(q.lat); if (a > HALF + .6) y -= .22 * cl(a - HALF - .6);
    for (const r of T.ramps) { let d = q.s - r.i; if (d > M2 / 2) d -= M2; if (d < -M2 / 2) d += M2; if (d > -r.len && d < 0 && Math.abs(q.lat - r.lat) < r.w) { const t = 1 + d / r.len; y += r.h * t * t * (2 - t); } } return y; };
  return T;
}

// ---------- tekstur ----------
function canvasTex(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function roadTex([kind, a, b, line]) {
  return canvasTex(512, 1024, (x, W, H) => {
    const R = rng(9), dot = (n, r0, r1, col, al) => { x.fillStyle = col; x.globalAlpha = al; for (let i = 0; i < n; i++) { const px = R() * W, py = R() * H, r = r0 + R() * (r1 - r0); for (const oy of [-H, 0, H]) { x.beginPath(); x.ellipse(px, py + oy, r, r * (.7 + R() * .5), 0, 0, 7); x.fill(); } } x.globalAlpha = 1; };
    x.fillStyle = a; x.fillRect(0, 0, W, H);
    if (kind === 'aspal') { dot(60, 20, 90, b, .16); dot(900, 1, 2.6, '#fff', .07); dot(900, 1, 2.6, '#000', .1); }
    if (kind === 'tanah') { dot(90, 20, 80, b, .4); dot(260, 3, 9, '#fff', .1); dot(260, 3, 9, '#000', .09); x.globalAlpha = .1; x.fillStyle = '#000'; for (const q of [.27, .62]) x.fillRect(W * q, 0, W * .11, H); x.globalAlpha = 1; }
    if (kind === 'pasir') { dot(700, 2, 5, '#C9A86A', .25); x.strokeStyle = '#fff'; x.globalAlpha = .35; x.lineWidth = 7; for (let i = 0; i < 16; i++) { x.beginPath(); for (let u = 0; u <= W; u += 16) x.lineTo(u, i * 64 + 20 + Math.sin(u / W * PI * 4 + i) * 12); x.stroke(); } x.globalAlpha = 1; }
    if (kind === 'paving' || kind === 'batu') { const h = kind === 'batu' ? 128 : 64, w = kind === 'batu' ? 128 : 64; for (let j = 0; j < H / h; j++) for (let i = -1; i < W / w; i++) { x.fillStyle = R() < .5 ? a : b; const g = kind === 'batu' ? 5 : 3; x.globalAlpha = .55 + R() * .45; x.beginPath(); x.roundRect(i * w + (j % 2) * w / 2 + g, j * h + g, w - g * 2, h - g * 2, kind === 'batu' ? 18 : 9); x.fill(); } x.globalAlpha = 1; }
    if (kind === 'es') { dot(40, 40, 110, b, .5); x.strokeStyle = '#fff'; x.globalAlpha = .75; x.lineWidth = 3; for (let i = 0; i < 46; i++) { const px = R() * W, py = R() * H, l = 30 + R() * 90; x.beginPath(); x.moveTo(px, py); x.lineTo(px + l * .35, py + l); x.stroke(); } x.globalAlpha = 1; }
    if (kind === 'kardus') { x.globalAlpha = .13; x.fillStyle = '#5A3818'; for (let i = 0; i < W; i += 16) x.fillRect(i, 0, 6, H); x.globalAlpha = 1; x.fillStyle = '#F2E2BE'; x.globalAlpha = .8; x.fillRect(0, 40, W, 64); x.globalAlpha = 1; dot(30, 20, 50, b, .3); }
    if (kind === 'keju') { dot(34, 14, 46, '#D9830F', .75); dot(34, 8, 26, '#FFDE7A', .6); }
    // garis tepi + garis tengah
    x.fillStyle = line; x.globalAlpha = .95; x.fillRect(16, 0, 9, H); x.fillRect(W - 25, 0, 9, H); if (kind !== 'kardus') for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(W / 2 - 5, i * 256 + 50, 10, 120, 5); x.fill(); } x.globalAlpha = 1;
  });
}
const grain = () => canvasTex(256, 256, (x, W) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, W, W); const R = rng(2); for (let i = 0; i < 1600; i++) { x.fillStyle = R() < .5 ? '#fff' : '#dcdcdc'; const s = 2 + R() * 6; x.beginPath(); x.ellipse(R() * W, R() * W, s, s * .5, R() * 3, 0, 7); x.fill(); } });

// ---------- pita mengikuti jalan ----------
function ribbon(T, prof, { uvLen, colors, seg = 1 }) { // prof: [[lat, tinggi], ...] dari kiri ke kanan
  const pos = [], uv = [], col = [], idx = [], m = prof.length, v = new THREE.Vector3();
  const vert = (i, q, c) => { T.pos(i, prof[q][0], v); pos.push(v.x, v.y + prof[q][1], v.z); uvLen && uv.push(q / (m - 1), i * 2 / uvLen); if (c) col.push(c.r, c.g, c.b); };
  const reps = uvLen ? Math.round(T.len / uvLen) : 1; if (uvLen) uvLen = T.len / reps;
  const cs = colors?.map(C);
  if (cs) { const n = Math.round(T.n / seg / 2) * 2; for (let i = 0; i < n; i++) { const a = i / n * T.n, b = (i + 1) / n * T.n, k = pos.length / 3; for (const [e, s] of [[0, a], [1, b]]) for (let q = 0; q < m; q++) vert(s, q, cs[i % 2]); for (let q = 0; q < m - 1; q++) idx.push(k + q, k + q + 1, k + m + q, k + q + 1, k + m + q + 1, k + m + q); } }
  else { for (let i = 0; i <= T.n; i++) for (let q = 0; q < m; q++) vert(i, q); for (let i = 0; i < T.n; i++) for (let q = 0; q < m - 1; q++) { const k = i * m + q; idx.push(k, k + 1, k + m, k + 1, k + m + 1, k + m); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); uv.length && g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); col.length && g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const FOG_V = '\n#include <fog_pars_vertex>', FOG_F = '\n#include <fog_pars_fragment>\n';
export function buildWorld(def, { lite = false } = {}) {
  const T = makeTrack(def), g = new THREE.Group(), ups = [], own = []; const keep = (...a) => { own.push(...a); return a[0]; };
  const R = rng(def.id.length * 77 + def.name.charCodeAt(0));
  let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (let i = 0; i < T.n; i++) { mnx = Math.min(mnx, T.x[i]); mxx = Math.max(mxx, T.x[i]); mnz = Math.min(mnz, T.z[i]); mxz = Math.max(mxz, T.z[i]); }
  const cx = (mnx + mxx) / 2, cz = (mnz + mxz) / 2, ext = Math.max(mxx - mnx, mxz - mnz) / 2; T.box = { cx, cz, ext, mnx, mxx, mnz, mxz };
  // --- tanah
  const pad = Math.min(170, def.edge[1] + 26), size = (ext + pad) * 2, Q = lite ? 110 : 140, st = size / Q, W = Q + 1, D = new Float32Array(W * W), H = new Float32Array(W * W);
  // tempat landmark: ruang kosong terluas
  let mark = null; { let best = -1; for (let i = 0; i < 1600; i++) { const x = lerp(mnx - 34, mxx + 34, R()), z = lerp(mnz - 34, mxz + 34, R()); let d = 1e9; for (let j = 0; j < T.n; j += 3) d = Math.min(d, (T.x[j] - x) ** 2 + (T.z[j] - z) ** 2); d = Math.sqrt(d); const sc = Math.min(d, 40) - Math.hypot(x - cx, z - cz) * .09; if (d < 62 && sc > best) { best = sc; mark = { x, z, d }; } } if (def.id === 'sambal') mark = { x: -4, z: -8, d: 40 }; }
  const markR = Math.min(mark.d - LIM - 4, 40), markS = cl(markR / (def.mark === 'gunung' ? 41 : 20), .45, def.mark === 'gunung' ? 1.4 : 1.35);
  const hAt = (x, z, d, yr) => { let w = sm(LIM + 1.5, LIM + 34, d), n = noise(x * .022 + 9, z * .022) * .7 + noise(x * .06, z * .06 + 4) * .3; let h = lerp(yr, yr * .55 + (n - .32) * def.hill * 1.5, w);
    if (def.terrace) { const q = h / def.terrace, f = Math.floor(q); h = lerp(h, (f + sm(.62, 1, q - f)) * def.terrace, sm(LIM + 2, LIM + 12, d)); }
    if (def.crater) { for (let i = 0; i < 26; i++) { const a = hash(i, 3) * 2 - 1, b = hash(i, 7) * 2 - 1, r = 9 + hash(i, 9) * 15, q = Math.hypot(x - cx - a * (ext + 40), z - cz - b * (ext + 40)) / r; if (q < 1.5) h += (q < 1 ? -4 * (1 - q * q) + 1.4 * q ** 4 : 1.4 * (1 - sm(1, 1.5, q))) * w * (r / 16); } }
    const md = Math.hypot(x - mark.x, z - mark.z); if (def.mark !== 'paus') h = lerp(h, lerp(yr, 3, .5), (1 - sm(markR * .7, markR * 1.1, md)) * w);
    return lerp(h, def.edge[2], sm(def.edge[0], def.edge[1], d + (noise(x * .03, z * .03) - .5) * 22)); };
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = cx - size / 2 + i * st, z = cz - size / 2 + j * st; let bd = 1e9, bi = 0; for (let k = 0; k < T.n; k += 2) { const d = (T.x[k] - x) ** 2 + (T.z[k] - z) ** 2; if (d < bd) { bd = d; bi = k; } } const q = j * W + i; D[q] = Math.sqrt(bd); H[q] = hAt(x, z, D[q], T.y[bi] - .3 - (D[q] < HALF + 1.5 ? .25 : 0)); }
  const samp = (A, x, z) => { const u = cl((x - cx + size / 2) / st, 0, Q - .001), v = cl((z - cz + size / 2) / st, 0, Q - .001), i = u | 0, j = v | 0, q = j * W + i, a = u - i, b = v - j; return a + b < 1 ? A[q] + (A[q + 1] - A[q]) * a + (A[q + W] - A[q]) * b : A[q + W + 1] + (A[q + W] - A[q + W + 1]) * (1 - a) + (A[q + 1] - A[q + W + 1]) * (1 - b); };
  T.land = (x, z) => samp(H, x, z);
  { const geo = keep(new THREE.BufferGeometry()), pos = new Float32Array(W * W * 3), col = new Float32Array(W * W * 3), uv = new Float32Array(W * W * 2), idx = [], a = C(def.land[0]), b = C(def.land[1]), hi = C(def.high), ro = C(def.rock), sh = C(def.shore), c = new THREE.Color();
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const q = j * W + i, x = cx - size / 2 + i * st, z = cz - size / 2 + j * st, h = H[q]; pos.set([x, h, z], q * 3); uv.set([x / 9, z / 9], q * 2);
      const e = i && j && i < Q && j < Q ? Math.hypot(H[q + 1] - H[q - 1], H[q + W] - H[q - W]) / (2 * st) : 0, n = noise(x * .07, z * .07);
      c.copy(a).lerp(b, sm(.35, .65, n)); c.lerp(hi, sm(def.highAt - 1.5, def.highAt + 2.5, h + n * 3)); c.lerp(ro, sm(.55, 1.05, e)); if (def.water) c.lerp(sh, 1 - sm(def.water.y + .6, def.water.y + 2.4, h)); if (!def.water && def.edge[2] < 0) c.lerp(C(def.sky[1]), sm(-5, def.edge[2], h) * .92); c.toArray(col, q * 3); if (i < Q && j < Q) idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, map: keep(grain()) }))); m.receiveShadow = true; g.add(m); }
  // --- jalan, kerb, pembatas
  const rm = keep(new THREE.MeshStandardMaterial({ map: keep(roadTex(def.road)), roughness: def.road[0] === 'es' ? .18 : .85, metalness: 0 })), road = new THREE.Mesh(keep(ribbon(T, [[-HALF, .02], [-HALF / 2, .03], [0, .04], [HALF / 2, .03], [HALF, .02]], { uvLen: 24 })), rm); road.receiveShadow = true; g.add(road);
  for (const s of [-1, 1]) { const A = [[HALF - .35, .05], [HALF + .1, .13], [HALF + .75, .12], [HALF + 1, -.25]].map(([a, b]) => [a * s, b]), B = [[LIM - .1, -.4], [LIM - .15, .35], [LIM + .1, .72], [LIM + .5, .85], [LIM + .9, .72], [LIM + 1.15, .35], [LIM + 1.1, -1.2]].map(([a, b]) => [a * s, b]); if (s < 0) { A.reverse(); B.reverse(); }
    const c = new THREE.Mesh(keep(ribbon(T, A, { colors: def.curb, seg: 1.3 })), M.prop), w = new THREE.Mesh(keep(ribbon(T, B, { colors: def.wall, seg: 2.2 })), M.shiny); c.receiveShadow = w.receiveShadow = w.castShadow = true; g.add(c, w); }
  // --- garis start
  { const t = keep(canvasTex(256, 64, x => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#1c1226'; x.fillRect(i * 16, j * 16, 16, 16); } })), m = new THREE.Mesh(keep(new THREE.PlaneGeometry(HALF * 2 - .6, 3.4)), keep(new THREE.MeshStandardMaterial({ map: t, roughness: .7, polygonOffset: true, polygonOffsetFactor: -3 }))), o = new THREE.Group(), p = T.pos(T.start); m.rotation.x = -PI / 2; m.receiveShadow = true; const sl = (T.y[(T.start + 1) % T.n] - T.y[(T.start + T.n - 1) % T.n]) / 4; o.add(m); o.position.set(p.x, p.y + .07, p.z); o.rotation.set(-Math.atan(sl), T.yaw(T.start), 0, 'YXZ'); g.add(o);
    for (const f of [.36, .7]) { const i = Math.round(T.start + T.n * f) % T.n, q = T.pos(i), a = [], n = 22; for (let k = 0; k < n; k++) { const p0 = PI * k / n, p1 = PI * (k + 1) / n; a.push(part(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(Math.cos(p0) * 10.4, Math.sin(p0) * 8.4, 0), new THREE.Vector3(Math.cos(p1) * 10.4, Math.sin(p1) * 8.4, 0)), 1, .7, 10), def.wall[k % 2])); } const m = mesh(keep(merge(a)), M.shiny); m.position.copy(q); m.position.y -= .6; m.rotation.y = T.yaw(i); g.add(m); }
    const gt = gate(def.curb); gt.position.set(p.x, p.y - .5, p.z); gt.rotation.y = T.yaw(T.start); g.add(gt);
    for (const s of [1, -1]) { const q = T.pos(T.start - 9, s * 23), dd = samp(D, q.x, q.z); if (dd > 20) { const S = stands(lite ? 36 : 80); S.g.position.set(q.x, T.land(q.x, q.z) - .3, q.z); S.g.rotation.y = T.yaw(T.start - 9) + s * PI / 2; g.add(S.g); ups.push(S.up); T.stand = [q.x, q.z]; break; } } }
  // --- boost & tanjakan
  { const t = keep(canvasTex(128, 128, x => { x.fillStyle = '#FF3D86'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#FFE94D'; for (const o of [0, 64]) { x.beginPath(); x.moveTo(10, 58 + o); x.lineTo(64, 14 + o); x.lineTo(118, 58 + o); x.lineTo(118, 34 + o); x.lineTo(64, -10 + o); x.lineTo(10, 34 + o); x.fill(); } })), bm = keep(new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -4 }));
    ups.push(tt => { t.offset.y = -tt * 1.6 % 1; });
    const strip = (i0, i1, lat, w, up) => { const n = 8, pos = [], uv = [], idx = [], v = new THREE.Vector3(); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { const q = lerp(i0, i1, k / n); T.pos(q, lat + s * w, v); pos.push(v.x, v.y + up(k / n), v.z); uv.push((s + 1) / 2, k / n * (i1 - i0) * 2 / (w * 2)); } for (let k = 0; k < n; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q; };
    T.pads.forEach(p => g.add(new THREE.Mesh(strip(p.i - 1.6, p.i + 1.6, p.lat, 1.7, () => .09), bm)));
    T.ramps.forEach(r => { const up = t => .1 + r.h * t * t * (2 - t); g.add(new THREE.Mesh(strip(r.i - r.len, r.i, r.lat, r.w - .35, t => up(t) + .02), bm));
      const pos = [], col = [], v = new THREE.Vector3(), n = 8, q = (s, l, y) => { T.pos(s, l, v); return [v.x, v.y + y, v.z]; }, tri = (c, ...p) => p.forEach(a => { pos.push(...a); col.push(...C(c).toArray()); });
      for (let k = 0; k < n; k++) { const a = lerp(r.i - r.len, r.i, k / n), b = lerp(r.i - r.len, r.i, (k + 1) / n), ya = up(k / n), yb = up((k + 1) / n), L = r.lat - r.w, Rr = r.lat + r.w, c = k % 2 ? '#fff' : def.curb[0]; tri(c, q(a, L, ya), q(a, Rr, ya), q(b, L, yb), q(a, Rr, ya), q(b, Rr, yb), q(b, L, yb)); tri(c, q(a, L, -.3), q(a, L, ya), q(b, L, yb), q(a, L, -.3), q(b, L, yb), q(b, L, -.3)); tri(c, q(a, Rr, -.3), q(b, Rr, yb), q(a, Rr, ya), q(a, Rr, -.3), q(b, Rr, -.3), q(b, Rr, yb)); }
      const y = up(1); tri('#FF3D86', q(r.i, r.lat - r.w, y), q(r.i, r.lat + r.w, y), q(r.i, r.lat - r.w, -.3), q(r.i, r.lat + r.w, y), q(r.i, r.lat + r.w, -.3), q(r.i, r.lat - r.w, -.3));
      const G = keep(new THREE.BufferGeometry()); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.computeVertexNormals(); const m = mesh(G, M.prop); g.add(m); }); }
  // --- dekorasi
  const glowM = {}, o = new THREE.Object3D(), spots = [], decor = [];
  for (const [k, n0, dmin, dmax, s0, s1, col] of def.props) {
    const n = Math.ceil(n0 * (lite ? .8 : 1.45)), geo = keep(PROPS[k](col)), mats = [], big = k === 'gedung' ? 4 : k === 'pohonTua' ? 2.5 : 1.2;
    for (let tr = 0; tr < n * 14 && mats.length < n; tr++) { const i = R() * T.n | 0, d = lerp(dmin, dmax, R() ** 1.7), sd = R() < .5 ? -1 : 1, x = T.x[i] - T.tz[i] * d * sd, z = T.z[i] + T.tx[i] * d * sd, dd = samp(D, x, z), s = lerp(s0, s1, R() ** 1.4) * (k === 'gedung' || k === 'lampion' ? 1.1 : 1.35); if (dd < dmin - .9 || dd < LIM + 1 + big * s * .55) continue; if (Math.hypot(x - mark.x, z - mark.z) < markR * .92 && def.mark !== 'paus') continue; if (T.stand && Math.hypot(x - T.stand[0], z - T.stand[1]) < 15) continue; const h = T.land(x, z); if (def.water && h < def.water.y + .8) continue; if (h < def.edge[2] * .4 && def.edge[2] < 0 && def.edge[2] < -12) continue; const rad = big * s; if (big > 1.3 || s > 1.5) { if (spots.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + rad)) continue; spots.push([x, z, rad]); }
      o.position.set(x, h - .12, z); o.rotation.set(0, k === 'teh' ? T.yaw(i) + (R() - .5) * .3 + PI / 2 : k === 'kios' || k === 'gubuk' ? Math.atan2(T.x[i] - x, T.z[i] - z) : R() * 6.28, 0); o.scale.setScalar(s); o.updateMatrix(); mats.push(o.matrix.clone()); }
    const put = (ge, lo, ma, sh) => { const mk = (q, c) => { const m = new THREE.InstancedMesh(q, ma, mats.length); m.castShadow = c; m.receiveShadow = sh; m.frustumCulled = false; g.add(m); own.push(m); return m; }, near = mk(ge, sh), far = mk(lo, false), a = new Float32Array(mats.length * 16); mats.forEach((q, i) => { q.toArray(a, i * 16); near.setMatrixAt(i, q); }); far.count = 0; decor.push({ a, n: mats.length, near, far, sh }); };
    let ma = M.prop; if (GLOW[k]) { ma = glowM[k] ||= keep(k === 'gelembung' ? new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .45, roughness: .05 }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#ffffff', emissiveIntensity: GLOW[k] * .55 })); if (k !== 'gelembung') ma.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;'); }; } if (k === 'kelp') ma = keep(new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .6 }));
    const low = f => keep(detail(2.7, f)); put(geo, low(() => PROPS[k](col)), ma, !GLOW[k]); if (PAIR[k]) put(keep(PROPS[PAIR[k]]()), low(() => PROPS[PAIR[k]]()), M.glow, false);
  }
  { const m = new THREE.Group(); const up = MARKS[def.mark](m); m.position.set(mark.x, def.mark === 'paus' ? 0 : def.isles ? 4 : T.land(mark.x, mark.z) - .6, mark.z); m.scale.setScalar(def.mark === 'paus' ? 1 : markS); const p = T.pos(T.start); m.rotation.y = def.mark === 'gunung' ? 0 : Math.atan2(p.x - mark.x, p.z - mark.z); g.add(m); ups.push(up); T.mark = mark; }
  if (def.isles) { const b = mesh(merge([part(sph(1, 26, 16), ['#5E5273', '#A397B3'], [0, -.98, 0], [0, 0, 0], [1, 1, 1]), part(cyl(.93, .97, .14, 30), '#8CC070', [0, -.07, 0])]), M.prop); b.position.set(mark.x, 4.3, mark.z); b.scale.set(24 * markS, 26 * markS, 24 * markS); g.add(b); }
  if (def.isles) { const r2 = rng(5), geo = keep(merge([part(cyl(1, .12, 1.3, 11), ['#5E5273', '#A99BBA'], [0, -.72, 0]), part(cyl(1.04, .98, .2, 22), '#8CC070', [0, -.02, 0]), part(cyl(.05, .07, .5, 6), '#A98A72', [.2, .3, .1]), part(sph(.3, 12, 9), '#FFB3CE', [.2, .66, .1]), part(sph(.2, 12, 9), '#FF9EC2', [-.35, .2, -.2])])); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, d = ext + 60 + r2() * 60, m = mesh(geo, M.prop, false); m.position.set(cx + Math.sin(a) * d, -8 + r2() * 34, cz + Math.cos(a) * d); m.scale.setScalar(6 + r2() * 12); g.add(m); const y = m.position.y; ups.push(t => { m.position.y = y + Math.sin(t * .5 + i) * 1.6; }); } }
  // --- air / lahar / awan
  const U = { t: { value: 0 } };
  if (def.water) { const w = def.water, m = keep(new THREE.ShaderMaterial({ transparent: w.op < 1, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { a: { value: C(w.a) }, b: { value: C(w.b) }, op: { value: w.op } }]),
      vertexShader: `varying vec2 p;${FOG_V}\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `varying vec2 p;uniform vec3 a,b;uniform float t,op;${FOG_F}
        vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5);}
        float cell(vec2 q){vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.42*sin(t*.9+6.28*h2(i+g));float d=length(g+o-f);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}return d2-d1;}
        void main(){vec2 q=p*${w.cloud ? '.02' : w.lava ? '.06' : '.075'};q+=.25*sin(q.yx*2.1+t*.35);float e=cell(q);float k=${w.cloud ? 'smoothstep(0.,.9,e)' : `1.-smoothstep(.02,${w.lava ? '.34' : '.13'},e)`};float k2=.5+.5*sin(q.x*.7+q.y*.5+t*.3);vec3 c=mix(a,b,k*${w.lava ? '1.' : '.75'}+k2*.18);gl_FragColor=vec4(c,mix(op,1.,k*.5));\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` })); m.uniforms.t = U.t;
    const q = new THREE.Mesh(keep(new THREE.PlaneGeometry(3000, 3000)), m); q.rotation.x = -PI / 2; q.position.set(cx, w.y, cz); q.renderOrder = 1; g.add(q); }
  // --- langit
  const sunV = new THREE.Vector3(...def.sunDir).normalize(), sky = new THREE.Mesh(keep(new THREE.SphereGeometry(900, 32, 20)), keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(def.sky[0]) }, b: { value: C(def.sky[1]) }, s: { value: sunV }, sc: { value: C(def.sun) }, st: { value: def.stars || 0 }, t: U.t },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,s,sc;uniform float st,t;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(b,a,pow(y,.55));float q=dot(n,s);c=mix(c,sc,smoothstep(.9945,.9955,q)*.95);c+=sc*pow(max(q,0.),24.)*.22;if(st>0.){vec3 p=n*95.,i=floor(p);float r=h(i);float m=length(fract(p)-.5);c+=step(.986,r)*smoothstep(.42,.0,m)*(.6+.4*sin(t*3.+r*900.))*smoothstep(.02,.3,y);}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` }))); sky.frustumCulled = false; sky.renderOrder = -1; g.add(sky);
  if (def.planet) { const pl = mesh(merge([part(sph(60, 40, 28), ['#2F7BFF', '#7DE3FF']), ...[[.6, .5], [-.4, .1], [.2, -.5], [-.7, .6], [.9, -.1]].map(([a, b], i) => part(sph(20 + i * 3, 14, 10), '#5FD08A', [Math.sin(a) * 47, b * 50, Math.cos(a) * 44], [0, 0, 0], [1, .8, .6]))]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, fog: false }), false); pl.position.set(-260, 190, -480); g.add(pl); }
  if ((!def.night && !def.water?.cloud || def.id === 'teh') && def.id !== 'terumbu') { const cg = keep(detail(1.7, () => merge([[0, 0, 0, 9], [9, -1, 2, 7], [-9, -1, 1, 7.5], [4, 4, -1, 6.5], [-4, 3, 2, 6], [16, -3, 0, 4.5], [-16, -3, 0, 5]].map(([x, y, z, r]) => part(sph(r, 14, 10), def.id === 'sambal' ? '#7A2A3C' : ['#EAF3FF', '#FFFFFF'], [x, y, z], [0, 0, 0], [1.2, .8, 1]))))), cm = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, fog: false, emissive: def.id === 'sambal' ? '#5A1020' : '#8fa0b8', emissiveIntensity: .45 })), n = 16, m = new THREE.InstancedMesh(cg, cm, n), r2 = rng(3); if (!def.stars) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r2() * .3, d = ext + 210 + r2() * 200; o.position.set(cx + Math.sin(a) * d, 60 + r2() * 90, cz + Math.cos(a) * d); o.rotation.set(0, a, 0); o.scale.setScalar(1.1 + r2() * 1.8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; g.add(m); own.push(m); } }
  // --- partikel suasana
  { const [col, sz, vel, n0] = def.amb, n = lite ? n0 >> 1 : n0, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = R() * 50; const geo = keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const u = { t: U.t, c: { value: C(col) }, v: { value: new THREE.Vector3(...vel) }, o: { value: new THREE.Vector3() }, z: { value: sz } };
    const m = new THREE.Points(geo, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'uniform float t,z;uniform vec3 v,o;varying float al;void main(){vec3 p=position+v*t*2.;p.x+=sin(t+position.y)*.7;p=mod(p-o,50.)-25.+o;vec4 q=viewMatrix*vec4(p,1.);al=smoothstep(25.,12.,length(p-o))*smoothstep(1.,5.,-q.z);gl_PointSize=z*900./max(-q.z,1.);gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;varying float al;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,al*.8*smoothstep(.5,.2,d));\n#include <colorspace_fragment>\n}' }))); m.frustumCulled = false; g.add(m); g.userData.amb = u.o.value; }
  // --- cahaya
  const sun = new THREE.DirectionalLight(def.sun, def.sunI), hemi = new THREE.HemisphereLight(...def.hemi); sun.castShadow = true; sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 190 }); sun.shadow.normalBias = .09; sun.shadow.bias = -.0004; g.add(sun, sun.target, hemi);
  return { def, T, g, sky, fog: new THREE.FogExp2(def.sky[1], def.fog), sun,
    focus(p, cam) { sun.target.position.copy(p); sun.position.copy(p).addScaledVector(sunV, 95); sky.position.copy(cam); g.userData.amb.copy(cam); },
    shadowSize(s) { Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, far: 95 + s * 2.2 }); sun.shadow.camera.updateProjectionMatrix(); },
    update(t) { U.t.value = t; ups.forEach(f => f(t)); },
    cull(cams, top) { const lim = top ? 1e9 : Math.min(620, 2.1 / def.fog) ** 2, V = cams.map(c => { const e = c.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; return [c.position.x, c.position.z, -e[8] / l, -e[10] / l]; });
      for (const d of decor) { let n = 0, f = 0; const A = d.a, P = d.near.instanceMatrix.array, F = d.far.instanceMatrix.array; for (let i = 0; i < d.n; i++) { const j = i * 16, x = A[j + 12], z = A[j + 14]; let q = 1e12; if (top) q = 1e8; else for (const [cx, cz, fx, fz] of V) { const u = x - cx, v = z - cz, s = u * fx + v * fz; if (s < -10 || Math.abs(u * fz - v * fx) > s * 1.25 + 26) continue; q = Math.min(q, u * u + v * v); } if (q > lim) continue; const N = q < 3000, T2 = N ? P : F, k = (N ? n++ : f++) * 16; for (let b = 0; b < 16; b++) T2[k + b] = A[j + b]; }
        d.near.count = n; d.far.count = f; d.far.castShadow = !!top && d.sh; d.near.visible = n > 0; d.far.visible = f > 0; d.near.instanceMatrix.needsUpdate = d.far.instanceMatrix.needsUpdate = true; } },
    dispose() { own.forEach(x => x.dispose?.()); sun.shadow.map?.dispose(); g.removeFromParent(); } };
}
