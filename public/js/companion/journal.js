// Buku Cerita: kenangan nyata satu pet. Tidak ada yang dikarang; halaman kosong kalau memang belum ada cerita.
import { PETS, PET_IDS } from '../pets.js';
import { learn, t as en, lang } from '../i18n.js';
import { TALK, BOND, VOICE } from './lines.js';
import { favAct, favRide, favTrack } from './adaptation.js';
const TITLE = {
  first_race: ['Halaman pertama', 'Page one'], first_win: ['Kemenangan pertama bersama {pet}', 'First win with {pet}'], first_podium: ['Podium pertama', 'First podium'], first_cup: ['{cup} dibawa pulang', '{cup} came home with us'],
  visit: ['Pertama kali ke {track}', 'First time at {track}'], conquer: ['{pet} menaklukkan {track}', '{pet} conquered {track}'], ride: ['Pertama kali naik {ride}', 'First ride in the {ride}'], races: ['Sudah {n} balapan bareng', '{n} races together'],
  stage: ['{bond}!', '{bond}!'], old_record: ['Rekor lama di {track}', 'An old record at {track}'], comeback: ['Dari posisi {from} ke posisi {rank}', 'From place {from} to place {rank}'], close_win: ['Menang selisih {gap} detik', 'Won by {gap} seconds'], close_loss: ['Kurang {gap} detik saja', 'Just {gap} seconds short'],
  rebound: ['Podium setelah {n} balapan berat', 'A podium after {n} tough races'], personal_best: ['Lebih cepat di {track}', 'Faster at {track}'], win: ['Menang di {track}', 'A win at {track}'],
};
const OLD = ['Dari sebelum buku ini ada.', 'From before this book existed.'], DO = { pet: ['dielus', 'being petted'], eat: ['makan bareng', 'eating together'], dance: ['joget', 'dancing'], special: ['pamer jurus', 'showing off the special move'] };
const esc = s => String(s).replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);

// Kenangan dari balapan yang sama jadi satu kartu: yang paling berkesan jadi judul.
export function pages(S, max = 24) {
  const G = new Map(); for (const m of [...Object.values(S.miles), ...S.eps]) { const k = m.race || m.id; G.has(k) ? G.get(k).push(m) : G.set(k, [m]); }
  const L = [...G.values()].map(g => { g.sort((a, b) => b.sal - a.sal); return { main: g[0], also: g.slice(1).filter(m => m.type !== 'win' && m.type !== 'stage' && !(m.type === 'visit' && g[0].type === 'first_race')), at: g[0].at, big: g.some(m => /^first_/.test(m.type)) }; }).sort((a, b) => b.at - a.at || b.main.sal - a.main.sal);
  if (L.length <= max) return L; const keep = new Set([...L].sort((a, b) => b.big - a.big || b.main.sal - a.main.sal).slice(0, max)); return L.filter(x => keep.has(x));
}
export class Book {
  constructor({ mates, names, cups }) {
    this.m = mates; this.names = names; this.cups = cups; this.open = false; this.art = null; // art(memory) -> alamat gambar: tempat komik balapan dipasang nanti
    const d = this.d = document.createElement('dialog'); d.id = 'cerita'; d.setAttribute('aria-label', 'Buku Cerita'); document.body.append(d);
    d.addEventListener('close', () => { this.open = false; d.innerHTML = ''; }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) return d.close(); const b = e.target.closest('[data-b]'); if (b) this.show(b.dataset.b); if (e.target.closest('[data-play]')) d.close(); });
    addEventListener('bahasa', () => { if (this.open) this.show(this.id); });
  }
  two(p, v) { const f = e => p[e].replace(/\{(\w+)\}/g, (_, k) => k === 'track' ? this.names.track(v.track, e) : k === 'ride' ? this.names.ride(v.ride, e) : k === 'cup' ? (e ? en(this.cups(v.cup)) : this.cups(v.cup)) : k === 'bond' ? BOND[v.n][e] : k === 'pet' ? PETS[this.id].name : k === 'gap' ? String(v.gap).replace('.', e ? '.' : ',') : v[k]); return learn(f(0), f(1)); }
  img(m) { return this.art?.(m) || (m.type === 'ride' ? `img/ride-${m.ride}.webp` : m.track ? `img/track-${m.track}.jpg` : m.type === 'first_cup' ? 'img/item-bintang.webp' : `img/face-${this.id}.webp`); }
  date(at) { return at ? new Date(at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
  card({ main: m, also, at, big }, i) {
    const l = TALK[this.id].after.find(x => x[2] === m.type), cap = m.type === 'old_record' ? OLD : m.type === 'stage' ? VOICE[this.id][m.n] : l, fit = /^(ride|stage|first_cup)$/.test(m.type) ? ' fit' : '';
    return `<li class="${big ? 'first' : ''}" data-memory="${esc(m.id)}" style="--r:${[-1.6, 1.2, -.7, 1.8][i % 4]}deg"><figure><img class="${fit}" src="${esc(this.img(m))}" alt="" loading="lazy"></figure><div><h4>${esc(this.two(TITLE[m.type], m))}</h4>${cap ? `<p>${esc(this.two(cap, m))}</p>` : ''}${also.length ? `<small>${also.slice(0, 2).map(a => `<span>${esc(this.two(TITLE[a.type], a))}</span>`).join('')}</small>` : ''}${at ? `<time>${this.date(at)}</time>` : ''}</div></li>`;
  }
  show(id) {
    this.id = id; const S = this.m.of(id), P = PETS[id], L = pages(S), n = Object.keys(S.tracks).length, F = [], a = favAct(S), r = favRide(S), t = favTrack(S);
    if (S.races) F.push(this.two(S.races === 1 ? ['Baru sekali balapan bareng.', 'One race together so far.'] : ['{n} balapan bareng di {ride} sirkuit.', '{n} races together on {ride} circuits.'].map(x => x.replace('{ride}', n)), { n: S.races }));
    if (a) F.push(this.two([`Paling senang ${DO[a][0]}.`, `Loves ${DO[a][1]}.`], {})); if (r) F.push(this.two(['Kendaraan andalan: {ride}.', 'Go-to ride: {ride}.'], { ride: r })); if (t) F.push(this.two(['Paling hafal jalan di {track}.', 'Knows {track} best.'], { track: t }));
    this.d.style.cssText = `--c:${P.color};--s:${P.soft};--d:${P.dark}`; const v = VOICE[id];
    this.d.innerHTML = `<div class="book"><nav role="group" aria-label="Pilih pet">${PET_IDS.map(p => `<button data-b="${p}" aria-pressed="${p === id}" aria-label="Panggil ${PETS[p].name}" style="--c:${PETS[p].color}"><img src="img/face-${p}.webp" alt=""></button>`).join('')}<button class="x" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></nav>
      <section class="l"><img src="img/pet-${id}.webp" alt=""><h2>${P.name}</h2><b class="bond">${learn(...BOND[S.stage])}</b><blockquote>${learn(...v[S.stage])}</blockquote><p>${P.one}</p>${F.length ? `<ul>${F.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}</section>
      <section class="r" tabindex="-1">${L.length ? `<h3>${learn('Cerita kita', 'Our story')}</h3><ol>${L.map((p, i) => this.card(p, i)).join('')}</ol>` : `<div class="none"><i></i><i></i><i></i><p>${learn(...v.empty)}</p><button class="big" data-play>${learn('Balapan pertama', 'First race')}</button></div>`}</section></div>`;
    if (!this.open) { this.open = true; this.d.showModal(); } this.d.querySelector('.r').scrollTop = 0;
  }
}
