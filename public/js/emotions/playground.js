// Emotion Playground: alat pengembang. Memakai renderer, panggung, rig, dan mesin emosi yang sama dengan game.
import * as THREE from 'three';
import { PETS, PET_IDS, makePet } from '../pets.js';
import { RIDE_IDS, makeRide, mount } from '../vehicles.js';
import { makeRenderer } from '../game.js';
import { House } from '../hero.js';
import { audio } from '../audio.js';
import { EMO } from './channels.js';
import { EVENTS } from './reactions.js';
import { GESTURES } from './behaviors.js';
import { KINDS, equip } from './accessories.js';
import { line } from './dialogue.js';
import { RIDES } from '../vehicles.js';
import { TRACKS } from '../tracks.js';
import { Events } from '../core/events.js';
import { Vault, ram } from '../companion/persistence.js';
import { Companions } from '../companion/controller.js';
import { recall } from '../companion/memory.js';
import { lang, t as en } from '../i18n.js';

const ACTS = ['hop', 'pet', 'eat', 'dance', 'jurus', 'cheer', 'sad', 'wave', 'curl'], CAMS = { depan: [0, .05, 8.8, 1.5], wajah: [0, .03, 4.4, 1.9], samping: [1.35, .08, 8.8, 1.5], belakang: [Math.PI, .16, 8.8, 1.5], balapan: [Math.PI - .25, .42, 9.4, 1.7] };
const SCENE = [[.2, 'race.count'], [1.2, 'race.count'], [2.2, 'race.count'], [3.2, 'race.go'], [5.4, 'race.boost'], [7.2, 'race.overtake'], [9.6, 'race.hit'], [12.4, 'race.passed'], [14.8, 'race.lap3'], [17, 'win']];
const CSS = `#epg{position:fixed;inset:0;border-radius:0;padding:0;gap:0;z-index:9999;display:grid;grid-template-columns:minmax(0,1fr) 372px;background:#1d0b28;color:#fff;font:600 13px Figtree,system-ui,sans-serif}#epg .v{position:relative;overflow:hidden}#epg canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}#epg .p{overflow:auto;padding:14px 16px 40px}#epg h4{margin:16px 0 7px;font-size:12px;color:#FFD400}#epg .r{display:flex;flex-wrap:wrap;gap:5px}#epg button{all:unset;cursor:pointer;background:#3a1c4c;border-radius:9px;padding:6px 10px;box-sizing:border-box}#epg button:hover{background:#54306b}#epg button:focus-visible{outline:2px solid #fff}#epg button.on{background:#FFD400;color:#2B1038}#epg label{display:grid;grid-template-columns:92px 1fr 40px;gap:8px;align-items:center;margin:5px 0}#epg input{width:100%;accent-color:#FFD400}#epg pre{position:absolute;left:14px;top:14px;margin:0;padding:10px 13px;border-radius:12px;background:#1d0b28cc;font:600 12px/1.5 ui-monospace,Menlo,monospace;pointer-events:none}#epg .w{position:absolute;left:14px;bottom:14px;width:210px;padding:10px 13px;border-radius:12px;background:#1d0b28cc;pointer-events:none;font-size:11px}#epg .w i{display:grid;grid-template-columns:74px 1fr;gap:6px;font-style:normal;align-items:center;height:15px}#epg .w b{display:block;height:6px;border-radius:3px;background:#FFD400;width:0}#epg .w u{display:block;height:3px;border-radius:3px;background:#33D6FF;width:0;margin-top:1px}#epg .s{position:absolute;left:50%;top:18px;transform:translateX(-50%);background:#fff;color:#2B1038;border-radius:18px;padding:9px 16px;max-width:46%;text-align:center}#epg .s:empty{display:none}#epg.lab .w{display:none}#epg.lab pre{font-size:11px;line-height:1.42}@media(max-width:800px){#epg{grid-template-columns:1fr;grid-template-rows:46vh 1fr}#epg .w{display:none}}`;

export class Playground {
  constructor(root, mode) {
    this.mode = mode; const tn = (id, e) => { const n = TRACKS.find(t => t.id === id)?.name || '-'; return e ? en(n) : n; };
    // penyimpanan sementara di memori: simulasi di sini tidak bisa menyentuh kemajuan pemain
    this.skew = 0; this.bus = new Events(() => Date.now() + this.skew); this.mates = new Companions(new Vault(ram()), this.bus, { names: { track: tn, ride: (id, e) => { const n = RIDES[id]?.name || '-'; return e ? en(n) : n; } } }); this.track = 'sambal'; this.rn = 0;
    this.o = { i: 1, hold: 3, speed: 1, auto: true, fx: true, snd: false, calm: false, ride: false, all: false, acc: {} }; this.id = 'siu'; this.evs = null; this.et = 0; this.cam = { y: 0, p: .05, d: 8.8, t: 1.5 }; this.goal = { ...this.cam };
    root.innerHTML = `<div class="v"><canvas></canvas><pre></pre><div class="w">${EMO.slice(1).map(e => `<i>${e}<span><b data-f="${e}"></b><u data-b="${e}"></u></span></i>`).join('')}</div><div class="s"></div></div><div class="p"></div>`;
    this.cv = root.querySelector('canvas'); this.pre = root.querySelector('pre'); this.say = root.querySelector('.s'); this.R = makeRenderer(this.cv, false); this.H = new House(this.R); this.rides = {}; this.bars = [...root.querySelectorAll('.w [data-f]')].map(b => [b, b.nextSibling]);
    this.P = root.querySelector('.p'); this.ui(); this.pick('siu'); this.view = root.querySelector('.v'); new ResizeObserver(() => this.size()).observe(this.view); this.size();
    let d = null; this.cv.onpointerdown = e => { d = [e.clientX, e.clientY]; this.cv.setPointerCapture(e.pointerId); }; this.cv.onpointerup = () => d = null; this.cv.onwheel = e => { e.preventDefault(); this.goal.d = Math.max(2.6, Math.min(16, this.goal.d * (1 + e.deltaY * .001))); };
    this.cv.onpointermove = e => { const b = this.cv.getBoundingClientRect(); if (d) { this.goal.y -= (e.clientX - d[0]) * .01; this.goal.p = Math.max(-.1, Math.min(1.3, this.goal.p + (e.clientY - d[1]) * .006)); d = [e.clientX, e.clientY]; } else this.pets().forEach(p => p.look((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2)); };
  }
  size() { const b = this.view.getBoundingClientRect(); if (!b.width) return; this.R.setSize(b.width, b.height, false); this.H.size(b.width, b.height); }
  pets() { return this.o.all ? this.team || [] : [this.cur]; }
  // kendaraan dipasang pada pet terpisah supaya pose berdiri dan pose menyetir tidak saling bocor
  pick(id) {
    this.id = id; this.evs = null; const h = this.H; if (this.shown) this.shown.forEach(o => o.visible = false); this.shown = []; h.scene.children.forEach(c => { if (c === h.floor || c.material === h.ringM) c.visible = !this.o.all; });
    h.pick(id); h.pet.root.visible = false; h.fx.skip = null; const get = (id, ride) => { const k = id + ride; if (this.rides[k]) return this.rides[k]; const p = makePet(id), o = new THREE.Group(); if (ride) { const v = makeRide(RIDE_IDS[PET_IDS.indexOf(id) % RIDE_IDS.length], PETS[id]); o.add(mount(p, v)); o.scale.setScalar(.85); } else { o.add(p.root); p.root.scale.setScalar(1.25); } h.scene.add(o); p.emo.onFx = q => h.fx.burst(p, q); return this.rides[k] = { p, o }; };
    const L = (this.o.all ? PET_IDS : [id]).map(i => get(i, this.o.ride)); L.forEach(({ p, o }, i) => { o.visible = true; o.position.x = this.o.all ? (i - 2) * (this.o.ride ? 3.1 : 2.15) : 0; p.reset(); this.shown.push(o); }); this.team = L.map(q => q.p); this.cur = L.find(q => q.p.id === id).p; if (this.mode === 'companion') this.team.forEach(p => this.mates.enter(p.id, p.emo, { track: this.track })); this.apply();
    if (this.o.all) { this.goal.d = this.o.ride ? 31 : 21.5; this.goal.t = 1.2; } this.draw();
  }
  apply() { const o = this.o; this.H.fx.on = o.fx && !o.calm; this.pets().forEach(p => { p.emo.auto = o.auto; p.emo.calm = o.calm; p.race = o.ride; if (o.ride) p.emo.auto = false; for (const k in KINDS) equip(p, k, !!o.acc[k]); }); this.needs(); }
  needs() { const n = this.n ||= { full: 60, happy: 60, energy: 80 }; this.pets().forEach(p => p.emo.setNeeds(n.full, n.happy, n.energy)); }
  emotion(e) { this.pets().forEach(p => e === 'neutral' ? p.emo.set('neutral', 0, .1, 0) : p.emo.set(e, this.o.i, this.o.hold)); this.voice(e); }
  event(ev) { this.pets().forEach(p => { p.react(ev, { force: true, k: this.o.i }); if (ev === 'race.hit') p.dz = 1.15; if (ev.startsWith('race.')) p.emo.focus = ev === 'race.lap3' ? .7 : ev === 'race.count' ? .75 : .35; if (['win', 'podium', 'lose'].includes(ev)) p.emo.focus = 0; }); this.say.textContent = this.o.all ? '' : line(this.id, ev) || ''; this.voice(this.cur.emo.cur.name); }
  voice(e) { if (this.o.snd) { audio.init(); audio.voice(this.id, e); } }
  reset() { this.evs = null; this.say.textContent = ''; this.pets().forEach(p => { p.reset(); p.dz = 0; }); this.H.fx.clear(); }
  // ---------- lab teman ----------
  bond(p = this.cur) { this.mates.enter(p.id, p.emo, { track: this.track }); }
  care(t) { const a = { 'pet.petted': 'pet', 'pet.fed': 'eat', 'pet.danced': 'dance', 'pet.special_move': 'special', 'pet.poked': 'poke' }[t]; this.pets().forEach(p => { const r = p.react(a); if (r?.event !== 'spam') this.bus.emit(t, { companionId: p.id }); this.bond(p); }); this.talk(a); }
  race(o, n = 1) { for (let i = 0; i < n; i++) { this.skew += 9e4; const s = 'lab' + ++this.rn; this.pets().forEach(p => this.bus.emit('race.finished', { companionId: p.id, sessionId: s, trackId: this.track, rideId: 'kart', mode: 'balap', rank: 4, of: 5, time: 90 - Math.min(20, this.rn * .3), gap: 1, close: false, comeback: false, worst: 4, ...o })); } this.pets().forEach(p => { this.bond(p); p.react(o.rank === 1 ? 'win' : o.rank <= 3 ? 'podium' : 'lose', { force: true }); }); this.talk('after'); }
  talk(ctx, where = {}) { if (this.o.all) return; const s = this.mates.speaker.pick(this.id, ctx, where); this.say.textContent = s ? s[lang === 'en' ? 'en' : 'id'] : ''; }
  arrive() { this.pets().forEach(p => { p.reset(); this.bond(p); const e = this.mates.trackMood(p.id, this.track); p.emo.nerve = (1 - p.emo.tr.track) * p.emo.p.grow.nerve; if (e) p.react(e, { force: true }); }); this.apply(); this.talk('track', { track: this.track }); }
  labUi(sec) {
    sec('Perawatan (simulasi)', ['pet.petted', 'pet.fed', 'pet.danced', 'pet.special_move', 'pet.poked'], k => this.care(k));
    sec('Sirkuit', TRACKS.map(t => t.id), k => { this.track = k; this.arrive(); }, k => this.track === k);
    const R = { menang: { rank: 1 }, podium: { rank: 2 }, 'paling belakang': { rank: 5 }, comeback: { rank: 1, worst: 5, comeback: true }, 'menang tipis': { rank: 1, close: true, gap: .08 }, 'kalah tipis': { rank: 2, close: true, gap: .12 }, 'pecah rekor': { rank: 3, time: 40 } };
    sec('Hasil balapan (simulasi)', [...Object.keys(R), '5x sukses', '30x sukses'], k => k in R ? this.race(R[k]) : this.race({ rank: 2 }, parseInt(k)));
    sec('Waktu dan layar', ['pulang ke rumah', 'pergi 1 tahun', 'ucapan spontan', 'hapus data lab'], k => { if (k === 'pulang ke rumah') { this.pets().forEach(p => { this.mates.leave(p.id, p.emo); p.reset(); this.bond(p); p.react(this.mates.greeting(p.id), { force: true }); }); this.apply(); this.talk('hello'); } if (k === 'pergi 1 tahun') { this.skew += 365 * 864e5; this.pick(this.id); this.talk('hello'); } if (k === 'ucapan spontan') this.talk('idle'); if (k === 'hapus data lab') { this.mates.v.wipe(); this.mates.after = {}; this.mates.kept = {}; this.rn = 0; this.pick(this.id); this.say.textContent = ''; } });
  }
  report() {
    const M = this.mates, id = this.id, S = M.of(id), T = M.traits(id, this.track), s = M.summary(id), e = this.cur.emo, w = M.speaker.last, f = x => x.toFixed(2);
    return `\n\n-- teman (data lab, terpisah) --\ntahap     ${s.stage}  (${s.raw})\nakrab     ${f(T.comfort)}\nsirkuit   ${this.track} kenal ${f(T.track)} yakin ${f(T.conf)}\ntabah     ${f(T.grit)}  jelajah ${f(T.explore)}\nkebiasaan ${s.fav || '-'} / ${s.favRide || '-'} / ${s.favTrack || '-'}\nbalapan   ${s.races} menang ${s.wins}\nkadar     takut ${f(e.gainOf('scared'))} senang ${f(e.gainOf('happy'))} sayang ${f(e.gainOf('affectionate'))}\nbaru-baru ${(M.recent[id] || []).map(r => r.k).slice(-4).join(', ') || '-'}\n\ningatan relevan (${s.miles} tonggak, ${s.eps} episode)\n${recall(S, { track: this.track }, 4, M.now()).map(r => `  ${r.score}  ${r.m.id}`).join('\n') || '  belum ada'}\n\nkalimat   ${w ? `${w.ctx}: ${w.need}, dari ${w.of}` : '-'}\n\nperilaku berikutnya (nilai)\n${e.idle.table(e.t, e.mood, this.o.ride).slice(0, 9).map(q => `  ${q.no ? ' x ' : q.u.toFixed(1)}  ${q.k}${q.no ? ' (' + q.no + (q.cool ? ' ' + q.cool.toFixed(0) + 's' : '') + ')' : ''}`).join('\n')}\nterpilih  ${e.idle.chose || '-'}`;
  }
  ui() {
    const P = this.P, sec = (t, L, f, on) => { const h = document.createElement('h4'), r = document.createElement('div'); h.textContent = t; r.className = 'r'; for (const k of L) { const b = document.createElement('button'); b.textContent = k; b.dataset.k = k; b.onclick = () => { f(k); this.draw(); }; if (on) b._on = () => on(k); r.append(b); } P.append(h, r); }, sl = (t, a, b, st, get, set) => { const l = document.createElement('label'); l.innerHTML = `<span>${t}</span><input type="range" min="${a}" max="${b}" step="${st}" aria-label="${t}"><output></output>`; const i = l.children[1], o = l.children[2]; i.value = o.textContent = get(); i.oninput = () => { set(+i.value); o.textContent = i.value; }; P.append(l); };
    const o = this.o, tog = (t, m) => sec(t, Object.keys(m), k => { m[k][1](); this.apply(); }, k => m[k][0]());
    sec('Pet', [...PET_IDS, 'semua'], k => { o.all = k === 'semua'; if (!o.all) { this.goal.d = 8.8; this.goal.t = 1.5; } this.pick(o.all ? this.id : k); }, k => k === 'semua' ? o.all : !o.all && k === this.id);
    if (this.mode === 'companion') this.labUi(sec);
    sec('12 emosi', EMO, k => this.emotion(k), k => this.cur?.emo.cur.name === k); sl('Intensitas', 0, 1, .05, () => o.i, v => o.i = v); sl('Lama (detik)', .5, 12, .5, () => o.hold, v => o.hold = v);
    const h = document.createElement('h4'); h.textContent = 'Kebutuhan'; P.append(h); for (const [k, t] of [['full', 'Kenyang'], ['happy', 'Senang'], ['energy', 'Energi']]) sl(t, 0, 100, 1, () => ({ full: 60, happy: 60, energy: 80 })[k], v => { this.n[k] = v; this.needs(); });
    sec('Aksi', ACTS, k => this.pets().forEach(p => { if (k !== 'curl' || p.id === 'gili') p.act(k); })); sec('Interaksi', EVENTS.filter(e => !e.startsWith('race.') && !['win', 'podium', 'lose'].includes(e)), k => this.event(k));
    sec('Balapan', EVENTS.filter(e => e.startsWith('race.') || ['win', 'podium', 'lose'].includes(e)).concat('skenario'), k => { if (!o.ride) { o.ride = true; this.pick(this.id); } if (k === 'skenario') { this.reset(); this.evs = SCENE.map(e => [...e]); this.et = 0; } else this.event(k); });
    sec('Gestur', Object.keys(GESTURES), k => this.pets().forEach(p => p.emo.gesture(k)));
    tog('Sakelar', { 'gerak spontan': [() => o.auto, () => o.auto = !o.auto], partikel: [() => o.fx, () => o.fx = !o.fx], suara: [() => o.snd, () => o.snd = !o.snd], 'kurangi gerak': [() => o.calm, () => o.calm = !o.calm], kendaraan: [() => o.ride, () => { o.ride = !o.ride; this.pick(this.id); }] });
    tog('Aksesori contoh', Object.fromEntries(Object.entries(KINDS).map(([k, n]) => [n, [() => !!o.acc[k], () => o.acc[k] = !o.acc[k]]])));
    sec('Kamera', Object.keys(CAMS), k => { const [y, p, d, t] = CAMS[k]; Object.assign(this.goal, { y, p, d: o.all ? d * 1.9 : d, t }); }); sl('Kecepatan', 0, 2, .1, () => o.speed, v => o.speed = v); sec('Lainnya', ['reset pet', 'tutup'], k => k === 'tutup' ? this.close() : this.reset());
  }
  draw() { this.P?.querySelectorAll('button').forEach(b => b._on && b.classList.toggle('on', b._on())); }
  close() { this.dead = true; this.mates.dispose(); this.R.dispose(); this.R.forceContextLoss(); document.getElementById('epg')?.remove(); window.__jp.stop = false; }
  step(dt) { // satu gambar; dipanggil juga oleh tes otomatis
    dt *= this.o.speed; if (this.evs) { this.et += dt; while (this.evs.length && this.evs[0][0] <= this.et) this.event(this.evs.shift()[1]); }
    this.pets().forEach(p => { if (p.dz > 0) p.dz -= dt; p.dizzy = p.dz > 0; p.update(dt); }); const c = this.cam, g = this.goal; for (const k in c) c[k] += (g[k] - c[k]) * (1 - Math.exp(-8 * (dt || .016)));
    const h = this.H; h.bg.lerp(h.tint, .12); h.gm.color.copy(h.bg); h.fog.color.copy(h.bg); h.fog.near = c.d + 4; h.fog.far = c.d + 22; h.fx.update(dt, this.cur); h.cam.position.set(Math.sin(c.y) * Math.cos(c.p) * c.d, c.t + Math.sin(c.p) * c.d, Math.cos(c.y) * Math.cos(c.p) * c.d); h.cam.lookAt(0, c.t, 0); this.R.render(h.scene, h.cam);
    if (!((this.f = (this.f || 0) + 1) % 6)) { const s = this.cur.emo.snapshot(); this.pre.textContent = `suasana   ${s.mood}\nemosi     ${s.emotion} ${s.intensity}\ntampak    ${s.shown}\naksi      ${this.cur.state.act || '-'}\nprioritas ${s.priority}\nsisa      ${s.remaining}s\nantrean   ${s.queued.join(', ') || '-'}\ngestur    ${s.gesture || '-'}\nhangat    ${s.warm}\nspontan   ${this.o.auto && !this.o.ride ? s.nextIdle + 's' : 'mati'}${this.mode === 'companion' ? this.report() : ''}`; const e = this.cur.emo; this.bars.forEach(([f, b], i) => { f.style.width = Math.min(1, e.wf[i + 1]) * 100 + '%'; b.style.width = Math.max(0, Math.min(1, e.wb[i + 1])) * 100 + '%'; }); this.draw(); }
  }
}
export function open(mode = 'emotions') {
  const st = document.createElement('style'), d = document.createElement('div'); st.textContent = CSS; d.id = 'epg'; d.className = 'lang' + (mode === 'companion' ? ' lab' : ''); document.head.append(st); document.body.append(d); window.__jp.stop = true;
  const p = window.__epg = new Playground(d, mode); let l = performance.now(); const loop = t => { if (p.dead) return; requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (t - l) / 1000)); l = t; if (!document.hidden && !window.__hold) p.step(dt); }; requestAnimationFrame(loop); return p;
}
