// Contoh aksesori untuk menguji tempat pasang. Game belum punya fitur aksesori; siapa pun yang membuatnya nanti cukup memakai equip().
import { merge, part, cone, cyl, tor, sph, rbox, mesh, M } from '../geo.js';
const G = {}, once = (k, f) => G[k] ||= f();
export const KINDS = { hat: 'Caping', glasses: 'Kacamata', back: 'Ransel', neck: 'Syal' };
const make = {
  hat: f => { const o = mesh(once('hat', () => merge([part(cone(.62, .42, 28), ['#C98A3B', '#F2C879'], [0, .1, 0]), part(cyl(.625, .625, .03, 28), '#9C6426', [0, -.11, 0])])), M.prop); o.rotation.x = -.08; o.position.y = f.top > 1.85 ? .02 : .08; return o; },
  glasses: f => { const R = f.r * 1.22, k = `gl${f.x}${R}`; const o = mesh(once(k, () => merge([...[-1, 1].map(s => part(tor(R, .022, 8, 32), '#2B1038', [s * f.x, 0, 0], [0, s * .1, 0])), part(cyl(.018, .018, Math.max(.04, 2 * (f.x - R)), 8), '#2B1038', [0, .02, .01], [0, 0, Math.PI / 2]), ...[-1, 1].map(s => part(cyl(.015, .015, .34, 8), '#2B1038', [s * (f.x + R), 0, -.17], [Math.PI / 2, 0, 0]))])), M.shiny); o.position.z = f.r * 1.3; return o; },
  back: () => mesh(once('back', () => merge([part(rbox(.5, .52, .24, .09), '#FF4F7B', [0, 0, -.12]), part(rbox(.34, .22, .1, .05), '#FFD400', [0, -.1, -.27]), part(sph(.04, 8, 8), '#fff', [0, -.02, -.33])])), M.toy),
  neck: () => mesh(once('neck', () => merge([part(tor(.42, .085, 10, 30), '#29B6F6', [0, 0, 0], [Math.PI / 2, 0, 0], [1.04, .9, 1]), part(rbox(.14, .34, .06, .03), '#0288D1', [.2, -.2, .42], [-.2, 0, .15])])), M.toy),
};
export function equip(pet, kind, on = true) { const a = pet.anchors[kind]; const has = a.children[0]; if (on && !has) a.add(make[kind](pet.fit)); if (!on && has) has.removeFromParent(); }
