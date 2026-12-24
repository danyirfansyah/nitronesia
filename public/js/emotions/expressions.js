// Bentuk wajah + tubuh untuk 12 emosi pada intensitas 1. `strong` hanya masuk di atas 0,6,
// jadi emosi kuat bukan sekadar versi lebih besar dari emosi ringan.
import { EMO, N, pack } from './channels.js';
import { PERSONA } from './personalities.js';

const BASE = {
  neutral: {},
  happy: { open: -.12, low: .36, by: .2, bt: -.08, sm: .9, hi: .2, bl: .2, hx: -.07, er: .25, tw: .5, tl: .15, cr: .3, az: .1, sq: -.02, strong: { mo: .35, low: .12, az: .12 } },
  excited: { open: .5, by: .6, sm: .9, mo: .5, pup: .2, hi: .4, bl: .15, hx: -.1, er: .6, tw: 1, tl: .3, cr: .8, az: .4, ax: -.3, sq: -.04, strong: { mo: .4, az: .5, by: .25 } },
  sad: { open: -.3, tilt: -.34, by: .1, bt: -.6, sm: -.85, pup: .1, hi: .3, gy: -.45, hx: .22, tx: .1, sq: .05, er: -.7, tw: -.6, tl: -.35, cr: -.6, ax: .06, strong: { wet: 1, open: -.08, hx: .1, tx: .07, sm: -.15 } },
  annoyed: { open: -.3, tilt: .36, by: -.35, bt: .55, ba: .4, wink: .12, sm: -.5, hx: .05, hz: .05, er: -.35, tw: -.2, cr: .2, strong: { bt: .25, tilt: .12, sm: -.3, tx: .06, bl: .2 } },
  surprised: { open: .9, by: 1, bt: -.1, pup: -.35, mo: .6, hi: .1, hx: -.16, tx: -.1, er: .8, tl: .3, cr: 1, az: .32, ax: -.2, sq: -.06, strong: { mo: .35, az: .3, pup: -.12, fz: -.06 } },
  sleepy: { open: -.6, by: -.2, bt: -.18, sm: -.05, hx: .15, hz: .1, tx: .05, er: -.45, tw: -.7, tl: -.25, cr: -.5, sq: .035, strong: { open: -.2, hx: .12 } },
  hungry: { open: .2, by: .4, bt: -.34, pup: .18, hi: .5, mo: .26, sm: .2, gy: -.12, hx: -.03, tx: .07, ax: -.5, az: -.12, er: .1, tw: .3, strong: { mo: .2, tx: .04, bt: -.12 } },
  affectionate: { open: -.42, low: .52, by: .12, bt: -.26, sm: .75, bl: 1, hi: .35, hz: .14, hx: .03, er: -.12, tw: .7, tl: .1, cr: .1, ax: -.1, strong: { low: .12, hz: .05, sm: .15 } },
  curious: { open: .25, by: .4, ba: .55, wink: -.1, pup: .15, hi: .15, sm: .12, hz: .24, hx: -.02, tx: .07, er: .5, cr: .35, tl: .15, strong: { tx: .06, fz: .05, by: .2 } },
  scared: { open: .6, by: .55, bt: -.65, pup: -.4, sm: -.6, mo: .2, hx: .05, tx: -.1, sq: .08, ax: -.55, az: -.1, er: -.6, sh: .6, tl: -.5, tw: -.8, cr: -.4, strong: { sh: .5, sq: .07, mo: .2 } },
  proud: { open: -.22, low: .28, by: .3, bt: .08, sm: .7, sk: .25, bl: .12, hx: -.17, tx: -.11, az: .22, er: .35, tl: .4, cr: .9, tw: .3, sq: -.04, strong: { hx: -.05, tx: -.04, az: .12 } },
};
// Bukan emosi: tekad saat balapan, ditumpuk di atas emosi apa pun.
const FOCUS = { open: -.2, tilt: .2, by: -.25, bt: .42, sm: .12, hx: .05, tx: .06, er: .1 };

const cache = {};
export function expressionsFor(id) {
  if (cache[id]) return cache[id];
  const own = PERSONA[id].face, soft = [], strong = [];
  for (const e of EMO) {
    const { strong: s0 = {}, ...a } = BASE[e], { strong: s1 = {}, ...b } = own[e] || {};
    soft.push(pack({ ...a, ...b })); strong.push(pack({ ...s0, ...s1 }));
  }
  return cache[id] = { soft, strong, focus: pack({ ...FOCUS, ...own.focus }), n: N };
}
