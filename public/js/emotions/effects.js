// Efek kecil pendukung ekspresi: hati, kilau, kantuk, tanda kaget. Kolam tetap, tidak ada objek baru saat main.
import * as THREE from 'three';
const TEX = {}, draw = {
  heart: x => { x.fillStyle = '#FF3D86'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(2, 32, 8, 8, 24, 10); x.quadraticCurveTo(31, 11, 32, 20); x.quadraticCurveTo(33, 11, 40, 10); x.bezierCurveTo(56, 8, 62, 32, 32, 54); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(20, 22, 4, 6, .6, 0, 7); x.fill(); },
  spark: x => { x.fillStyle = '#FFE14D'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 8 : 27; x.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r); } x.closePath(); x.fill(); x.stroke(); },
  zzz: x => { x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(17, 17); x.lineTo(47, 17); x.lineTo(17, 47); x.lineTo(47, 47); x.stroke(); },
  pop: x => { x.strokeStyle = '#fff'; x.lineWidth = 8; x.lineCap = 'round'; for (const a of [-.7, 0, .7]) { x.beginPath(); x.moveTo(32 + Math.sin(a) * 14, 54 - Math.cos(a) * 14); x.lineTo(32 + Math.sin(a) * 42, 54 - Math.cos(a) * 42); x.stroke(); } },
};
const tex = k => { if (!TEX[k]) { const c = document.createElement('canvas'); c.width = c.height = 64; draw[k](c.getContext('2d')); TEX[k] = new THREE.CanvasTexture(c); TEX[k].colorSpace = THREE.SRGBColorSpace; } return TEX[k]; };
export class PetFx {
  constructor(scene, n = 10) { this.on = true; this.zt = 0; this.i = 0; this.L = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 6; scene.add(s); return { s, t: 9, len: 1, v: new THREE.Vector3(), z: 1 }; }); this.v = new THREE.Vector3(); }
  put(k, p, vx, vy, len, z, at = 0) { const o = this.L[this.i = (this.i + 1) % this.L.length]; o.s.material.map = tex(k); o.s.material.needsUpdate = true; o.s.position.copy(p); o.v.set(vx, vy, 0); o.t = -at; o.len = len; o.z = z; o.k = k; }
  burst(pet, k) { if (!this.on) return; const p = pet.head.getWorldPosition(this.v), y = p.y, x = p.x; const S = pet.root.getWorldScale(new THREE.Vector3()).x;
    if (k === 'heart') for (let i = 0; i < 3; i++) this.put('heart', p.set(x + (i - 1) * .55 * S, y + (.55 + (i % 2) * .25) * S, p.z), (i - 1) * .18, .65, 1.3, .2 * S, i * .14);
    if (k === 'spark') for (let i = 0; i < 4; i++) { const a = -1.1 + i * .73; this.put('spark', p.set(x + Math.sin(a) * .95 * S, y + (.35 + Math.cos(a) * .55) * S, p.z), Math.sin(a) * .4, .22, .75, (.15 + i % 2 * .06) * S, i * .06); }
    if (k === 'pop') this.put('pop', p.set(x, y + 1.02 * S, p.z), 0, .12, .5, .32 * S); }
  update(dt, pet) {
    if (this.on && pet && pet.emo.wf[6] > .5 && !pet.state.act) { this.zt -= dt; if (this.zt < 0) { this.zt = 1.5; const S = pet.root.getWorldScale(new THREE.Vector3()).x, p = pet.head.getWorldPosition(this.v); p.x += .6 * S; p.y += .5 * S; this.put('zzz', p, .22, .4, 1.7, .17 * S); } } else this.zt = .6;
    if (pet && this.on) { const e = pet.emo.wf[5]; if (e > .55 && !this.was) { this.was = 1; this.burst(pet, 'pop'); } else if (e < .2) this.was = 0; }
    for (const o of this.L) { if (o.t >= o.len) { o.s.visible = false; continue; } o.t += dt; const u = o.t / o.len; o.s.visible = u > 0 && u < 1; if (!o.s.visible) continue; o.s.position.addScaledVector(o.v, dt); const a = Math.min(1, u * 6), b = 1 - Math.max(0, (u - .6) / .4); o.s.scale.setScalar(o.z * (a + Math.max(0, .25 - Math.abs(u - .16)) * .8)); o.s.material.opacity = b; o.s.material.rotation = o.k === 'zzz' ? Math.sin(o.t * 3) * .2 : 0; }
  }
  clear() { this.L.forEach(o => { o.t = 9; o.len = 1; o.s.visible = false; }); }
}
