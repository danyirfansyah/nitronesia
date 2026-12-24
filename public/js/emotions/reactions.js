// Kejadian -> reaksi. Langkah: [emosi, intensitas, lama (detik), gestur?, aksi?].
// prio: 1 suasana kecil, 2 interaksi, 3 balapan/kejutan, 4 momen penting. cool: jeda sebelum kejadian yang sama ditanggapi lagi.
import { PERSONA } from './personalities.js';
export const REACT = {
  select: { prio: 2, cool: 0, steps: [['happy', .8, 1.6, 'waveBig']], say: 1 },
  'select.near': { prio: 2, cool: 0, steps: [['happy', .9, 1.8, 'waveBig']] }, // sapaan untuk yang sudah akrab
  'track.new': { prio: 2, cool: 1, steps: [['curious', .7, 1.6]] },
  'track.known': { prio: 2, cool: 1, steps: [['happy', .6, 1.6]] },
  hover: { prio: 1, cool: 5, steps: [['curious', .5, 1]] },
  poke: { prio: 2, cool: .3, spam: 4, warm: .08, steps: [['surprised', .6, .4], ['happy', .7, 1.4]], fx: 'spark', act: 'hop' },
  pet: { prio: 2, cool: .2, spam: 5, warm: .34, steps: [['affectionate', .9, 2.6]], fx: 'heart', act: 'pet' },
  foodSee: { prio: 2, cool: 0, need: 'full', steps: [['hungry', .8, 1.6]] },
  eat: { prio: 2, cool: 0, warm: .16, need: 'full', steps: [['happy', .9, 2], ['affectionate', .5, 1.2]], act: 'eat' },
  full: { prio: 2, cool: .8, steps: [['annoyed', .4, 1], ['neutral', 0, .2]], g: 'headShake' },
  dance: { prio: 2, cool: .2, spam: 4, warm: .06, steps: [['excited', .8, 4]], act: 'dance' },
  special: { prio: 2, cool: .2, spam: 4, warm: .06, steps: [['excited', .9, 2], ['proud', .8, 1.6]], act: 'jurus' },
  tired: { prio: 2, cool: .5, steps: [['sleepy', .9, 2.4, 'yawn']] },
  spam: { prio: 3, cool: 5, steps: [['annoyed', .6, 1.4]] },
  ride: { prio: 1, cool: 1, steps: [['curious', .7, 1, 'inspect'], ['happy', .6, 1.2]] },
  'home.fine': { prio: 2, cool: 0, steps: [['happy', .5, 1.8]] },
  'home.good': { prio: 2, cool: 0, steps: [['proud', .7, 1.8], ['happy', .5, 2.5]] },
  'home.bad': { prio: 2, cool: 0, steps: [['sad', .5, 1.8, 'sigh'], ['happy', .35, 3]] }, // sisa kecewa sebentar, lalu pulih
  // balapan: murni tampilan
  'race.count': { prio: 1, cool: .4, steps: [['excited', .35, 1.1]] },
  'race.go': { prio: 3, cool: 0, steps: [['excited', .9, 1.4]] },
  'race.boost': { prio: 2, cool: 1.2, steps: [['excited', .7, 1.1]] },
  'race.overtake': { prio: 2, cool: 2.6, steps: [['happy', .7, 1.2]] },
  'race.passed': { prio: 2, cool: 2.6, steps: [['surprised', .5, .4], ['annoyed', .4, .9]] },
  'race.use': { prio: 2, cool: .6, steps: [['happy', .6, .9]] },
  'race.item': { prio: 1, cool: 1, steps: [['curious', .5, .7]] },
  'race.hit': { prio: 4, cool: .6, steps: [['surprised', .9, .5], ['annoyed', .7, 1.4]] },
  'race.ice': { prio: 4, cool: .6, steps: [['surprised', .8, .4], ['scared', .7, 1.6]] },
  'race.bump': { prio: 2, cool: .9, steps: [['surprised', .5, .3], ['annoyed', .35, .7]] },
  'race.lap3': { prio: 2, cool: 5, steps: [['excited', .6, 1.4]] },
  win: { prio: 4, cool: 0, steps: [['excited', 1, 2], ['proud', 1, 9]], act: 'cheer', fx: 'spark' },
  podium: { prio: 4, cool: 0, steps: [['happy', 1, 2.4], ['proud', .6, 6]], act: 'cheer' },
  lose: { prio: 4, cool: 0, steps: [['sad', .8, 6]], act: 'sad' },
};
export const EVENTS = Object.keys(REACT);
export const planFor = (id, ev) => { const r = REACT[ev]; return r && { ...r, act: PERSONA[id].noAct?.[ev] ? null : r.act, steps: PERSONA[id].react[ev] || (ev === 'podium' && PERSONA[id].react.win) || r.steps }; };

// Kebutuhan -> suasana hati. Dua ambang (masuk/keluar) supaya tidak bolak-balik di batas.
export const MOODS = {
  tired: { need: 'energy', on: 26, off: 40, emo: 'sleepy', base: .3, more: .32 },
  hungry: { need: 'full', on: 28, off: 42, emo: 'hungry', base: .28, more: .3 },
  gloomy: { need: 'happy', on: 26, off: 40, emo: 'sad', base: .24, more: .2 }, // sengaja dibatasi: tidak pernah jadi alat bikin pemain merasa bersalah
  joyful: { need: 'happy', on: 80, off: 66, emo: 'happy', base: .22, more: .16, high: true },
};
