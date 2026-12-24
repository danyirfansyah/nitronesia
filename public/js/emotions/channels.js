// Kanal pose. Setiap lapisan (idle, aksi, emosi, gestur) hanya MENULIS ANGKA ke kanal;
// hanya rig di pets.js yang boleh mengubah transform 3D, sekali per gambar.
export const FACE = [
  'open',  // kelopak atas: -1 tertutup, 0 biasa, +1 melotot
  'wink',  // beda kiri/kanan: + menutup mata kiri pet (kanan layar)
  'tilt',  // kemiringan kelopak: + galak, - sedih
  'low',   // kelopak bawah naik (mata tersenyum)
  'by', 'bt', 'ba', // alis: tinggi, miring (+ galak, - cemas), beda kiri/kanan
  'pup', 'hi',      // ukuran pupil, kilau mata
  'sm', 'sk', 'mo', // mulut: senyum(+)/cemberut(-), senyum miring, terbuka
  'bl', 'wet',      // rona pipi, air mata
  'gx', 'gy',       // arah lirikan
];
export const BODY = [
  'hx', 'hy', 'hz', // kepala: + menunduk, + menoleh ke kanan layar, + miring
  'tx', 'ty', 'tz', // badan
  'up', 'fz', 'rx', 'ry', // seluruh tubuh: naik, maju, jungkir, putar
  'sq',             // + gepeng, - memanjang (volume dijaga)
  'ax', 'az',       // kedua tangan: x - ke depan/atas, z + terangkat ke samping
  'a0x', 'a0z', 'a1x', 'a1z', 'ar', // tangan kiri/kanan sendiri-sendiri
  'l0y', 'l1y', 'lx', // kaki
  'er', 'e0', 'e1', // telinga: + tegak, - layu
  'tw', 'tl', 'ty2', 'tz2', 'ts', // ekor: kibas, angkat, putar, miring, mekar
  'cr', 'nz',       // jambul, moncong
  'sh',             // gemetar
];
export const CH = [...FACE, ...BODY], NF = FACE.length, N = CH.length;
export const X = Object.freeze(Object.fromEntries(CH.map((k, i) => [k, i])));
export const EMO = ['neutral', 'happy', 'excited', 'sad', 'annoyed', 'surprised', 'sleepy', 'hungry', 'affectionate', 'curious', 'scared', 'proud'];
export const EI = Object.freeze(Object.fromEntries(EMO.map((k, i) => [k, i])));
export const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const env = (u, a = .2, b = .75) => smooth(0, a, u) * (1 - smooth(b, 1, u)); // masuk halus, keluar halus
export const mulberry = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function pack(o) { const a = new Float32Array(N); for (const k in o) { if (!(k in X)) throw Error('kanal tidak dikenal: ' + k); a[X[k]] = o[k]; } return a; }
