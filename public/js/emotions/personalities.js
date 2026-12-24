// Siapa mereka. Semua perbedaan karakter ada di data ini, bukan di mesin emosi.
//  arm     batas angkat tangan (rad), supaya tidak menembus pipi; noAct = kejadian yang tidak memicu aksi bawaan
//  grow    cara watak itu melunak karena kenal: near/far = sikap tubuh saat akrab/asing, gain/track = perubahan kadar emosi, nerve = gugup di sirkuit asing
//  tempo   >1 lambat, <1 cepat            damp   kecil = membal, 1 = berat
//  gain    seberapa besar emosi itu keluar recover lama pulih setelah emosi
//  head    seberapa ikut kepala saat melirik; sac = lirikan kecil [jeda min, max, jauh]
//  focus   detik sebelum bosan memandangi kursor
//  idle    bobot perilaku saat didiamkan; loop = gerak berulang selama emosi
//  face    selisih ekspresi dari bentuk dasar; react = reaksi khusus (lihat reactions.js)
export const PERSONA = {
  siu: { // hiperaktif: cepat, membal, gampang teralihkan
    grow: { near: { sm: .12, er: .2, hx: -.03 }, far: {}, gain: { affectionate: .2, excited: .08, happy: .1 }, track: { curious: -.15, excited: .1 }, nerve: 0 }, hello: 'hopSmall', arm: 2.7, tempo: .68, damp: .5, head: .34, sac: [.35, 1.2, .34], focus: 2.4, every: [5, 11], blink: [1.2, 3.4],
    gain: { excited: 1.2, sad: .75, sleepy: .8, curious: 1.2, annoyed: .8 }, recover: { sad: .55, annoyed: .6, scared: .7 },
    idle: { hello: 1.6, beg: 2, recall: 1.4, glance: 3, distracted: 4, doubleBlink: 2, earTwitch: 3, tilt: 2, hopSmall: 2, stretch: 1, lookPlayer: 1.5, fightSleep: .4, yawn: .2 },
    loop: { excited: 'bounce', happy: 'sway', sleepy: 'fightNod', curious: 'dart' },
    face: {
      happy: { er: .5, open: .1, low: .22 }, excited: { open: .8, pup: .3, er: .9, az: .7, by: .8 },
      sad: { er: -1, hx: .2 }, surprised: { pup: -.5, er: 1.1 }, sleepy: { open: -.5, er: -.6 },
      curious: { er: .9, pup: .25, hz: .3, tx: .1, open: .35 }, scared: { er: -.9, pup: -.55 }, proud: { az: .5, er: .7, mo: .3 }, focus: { er: .5, open: .1, bt: .3 },
    },
    react: {
      'select.near': [['excited', 1, 1.8, 'hopTwice'], ['affectionate', .6, 1.4]], 'track.new': [['curious', 1, 1.6, 'distracted'], ['excited', .9, 1.6, 'hopTwice']], 'track.known': [['excited', .8, 1.6, 'hopSmall'], ['happy', .5, 1.4]], 'home.fine': [['happy', .6, 1.4], ['curious', .5, 1]],
      select: [['excited', .9, 1.5, 'hopTwice'], ['curious', .5, .9]], poke: [['surprised', .5, .35], ['excited', .8, 1.3, 'hopTwice']],
      pet: [['affectionate', .8, 2], ['happy', .7, 1.4]], eat: [['excited', .8, 1.8], ['happy', .9, 1.8, 'hopSmall']], special: [['excited', 1, 1.7], ['proud', .9, 1.6, 'hopTwice']],
      spam: [['curious', .7, .5, 'doubleBlink'], ['excited', 1, 1.6, 'distracted']], win: [['excited', 1, 2.4, 'hopTwice'], ['proud', .9, 9]], lose: [['sad', .8, 1.6], ['curious', .5, 1.2, 'distracted'], ['happy', .4, 4]],
      'race.passed': [['surprised', .6, .35], ['curious', .5, .8]], 'race.go': [['excited', 1, 1.6]],
    },
  },
  dodo: { // raksasa lembut: berat, sungkan, gampang terharu
    grow: { near: { sm: .22, tl: .25, tw: .3, hx: -.03, bt: -.06 }, far: { bt: .16, az: .1, tl: -.1 }, gain: { affectionate: .15, sad: -.22, proud: .2 }, track: { scared: -.35 }, nerve: .45 }, hello: 'waveBig', arm: 1.75, tempo: 1.25, damp: .82, head: .2, sac: [1.1, 3, .16], focus: 6, every: [7, 15], blink: [2, 5],
    gain: { sad: 1.2, affectionate: 1.25, annoyed: .9, scared: .9, happy: 1.05 }, recover: { sad: 1.5, annoyed: .5, affectionate: 1.4 },
    idle: { hello: 1.6, beg: 2, recall: 1.4, scan: 4, tailWag: 3, lookPlayer: 2.5, sigh: 1.5, tilt: 1, toughPose: 1.6, stretch: 1, bashful: 1, yawn: .6 },
    loop: { happy: 'wag', excited: 'stomp', affectionate: 'wag', sad: 'sniffle', annoyed: 'huff' },
    face: {
      happy: { tw: 1, sm: .85, low: .45, tl: .3 }, excited: { tw: 1.3, az: .5, sq: -.02 }, sad: { bt: -.85, hi: .7, pup: .3, open: -.12, tl: -.7, hx: .28, strong: { wet: 1, hx: .1 } },
      annoyed: { tilt: .5, bt: .5, by: -.5, ba: .1, sm: -.55, mo: .3, tx: -.06, az: .4, tl: .3, hx: .02, strong: { mo: .4, az: .25, bt: .1 } },
      surprised: { az: .5 }, affectionate: { bl: 1.2, gx: -.35, gy: -.3, hx: .12, hz: .18, hy: -.12, tw: 1, a0x: -.5, a0z: -.25 },
      scared: { hx: .14, sq: .12, ax: -.7, bt: -.8 }, proud: { tx: -.18, hx: -.12, az: .42, tl: .5, ax: .1 }, sleepy: { hx: .2 }, focus: { bt: .55, tilt: .3 },
    },
    react: {
      'select.near': [['happy', .9, 1.8, 'tailWag'], ['affectionate', .7, 2]], 'track.new': [['scared', .35, .9, 'scan'], ['annoyed', .4, 1, 'toughPose'], ['happy', .4, 1]], 'track.known': [['happy', .7, 1.8, 'tailWag'], ['proud', .4, 1]], 'home.fine': [['affectionate', .6, 2]],
      select: [['happy', .7, 1.4, 'waveBig'], ['affectionate', .4, 1]], poke: [['annoyed', .7, .7, 'toughPose'], ['affectionate', .7, 1.6, 'bashful']],
      pet: [['surprised', .35, .35], ['affectionate', 1, 3.2, 'bashful']], eat: [['happy', .8, 2, 'tailWag'], ['affectionate', .6, 1.6]], special: [['excited', .8, 2.2], ['proud', .9, 1.8, 'chestPuff']],
      spam: [['annoyed', .8, .9, 'toughPose'], ['affectionate', .9, 2, 'bashful']], win: [['surprised', .5, .5], ['proud', 1, 3, 'chestPuff'], ['happy', .9, 8, 'tailWag']], lose: [['sad', 1, 7, 'sigh']],
      'race.hit': [['scared', .8, .6], ['sad', .7, 1.4]], 'race.passed': [['surprised', .5, .5], ['sad', .35, .9]],
    },
  },
  tapi: { // si pembantah: ekspresi kecil, serba miring, tidak terkesan
    grow: { near: { sk: .3, low: .12, hx: -.03, tz: .02 }, far: { ba: .28, open: -.1, ty: .1, gx: -.12 }, gain: { happy: .3, affectionate: .35, annoyed: -.22 }, track: { annoyed: -.1, proud: .1 }, nerve: .08 }, hello: 'nod', arm: 1.9, tempo: 1.55, damp: .95, head: .07, sac: [1.8, 4.6, .3], focus: 3.6, every: [8, 17], blink: [2.6, 6],
    gain: { happy: .75, excited: .5, surprised: .55, affectionate: .7, sad: .65, annoyed: 1.1, scared: .55, proud: 1.05, curious: .9 }, recover: { annoyed: 1.6, surprised: .5 },
    idle: { hello: 1.6, beg: 2, recall: 1.4, sideEye: 5, unimpressed: 4, slowTilt: 2.5, noseWiggle: 2, sigh: 2, turnAway: 1.4, yawn: 1, lookPlayer: .7 },
    noAct: { poke: 1 }, loop: { annoyed: 'tapFoot', excited: 'smallNod' },
    face: {
      neutral: {}, happy: { sm: .6, sk: .7, low: .42, ba: .35, by: .35, hx: -.06, hz: .08, nz: -.2, az: 0, tw: .2, open: -.06, strong: { mo: 0, az: 0 } }, excited: { open: .45, sm: .5, sk: .5, mo: .15, az: .05, by: .6, ba: .3, sq: 0, ax: 0, strong: { az: .1, mo: .2 } },
      sad: { bt: -.4, hx: .14, gy: -.6, gx: .4, hy: .15, sm: -.2, nz: .1, strong: { sm: 0, hx: .06 } }, annoyed: { wink: .4, ba: .9, bt: .45, tilt: .2, open: -.25, gx: -.95, hy: .2, ty: .08, hz: .05, sm: -.6, nz: .1, strong: { ty: .1, bt: .2, hx: -.06 } },
      surprised: { open: 1, by: .9, ba: .4, mo: .3, az: 0, ax: 0, tx: -.05, strong: { az: 0 } }, sleepy: { open: -.55, hz: .16, sm: .1, hx: .1 }, hungry: { mo: .1, nz: -.45, sm: 0, ax: -.2, gy: -.25, bt: -.1, ba: .3 },
      affectionate: { open: -.3, low: .25, sm: .3, sk: .55, bl: .8, gx: .6, hy: -.16, hz: .08, tw: .5, ax: 0 }, curious: { ba: 1, wink: .22, hz: .3, sm: -.05, by: .4, nz: -.3 },
      scared: { open: .9, sh: .25, ax: -.2, bt: -.4 }, proud: { sk: 1, sm: .45, open: -.4, low: .3, ba: .5, hx: -.16, tx: -.06, az: .02, nz: -.35 }, focus: { ba: .3, bt: .3, open: -.25 },
    },
    react: {
      'select.near': [['happy', .85, 1.8, 'nod'], ['neutral', 0, .4]], 'track.new': [['curious', .7, 1.4, 'sideEye'], ['annoyed', .35, 1]], 'track.known': [['proud', .5, 1.8, 'nod']], 'home.fine': [['neutral', 0, .5], ['happy', .4, 1.2]],
      select: [['curious', .8, 1.2, 'slowTilt'], ['neutral', 0, .3]], poke: [['annoyed', .75, 1.8, 'sideEye']], hover: [['curious', .4, 1, 'sideEye']],
      pet: [['annoyed', .4, .8, 'sideEye'], ['affectionate', .8, 2.6]], eat: [['happy', .9, 2.2, 'noseWiggle'], ['proud', .4, 1.2]], dance: [['neutral', 0, 1.2], ['happy', .8, 3]], special: [['annoyed', .8, 2.3], ['proud', .9, 1.8, 'smug']],
      spam: [['annoyed', 1, 2.6, 'turnAway']], win: [['neutral', 0, .7], ['proud', 1, 11, 'smug']], lose: [['annoyed', .8, 7, 'unimpressed']],
      'race.passed': [['annoyed', .8, 1.6]], 'race.overtake': [['proud', .8, 1.6]], 'race.go': [['excited', .8, 1]], 'race.hit': [['surprised', .8, .4], ['annoyed', 1, 2]], 'race.bump': [['annoyed', .6, .9]],
    },
  },
  rara: { // ratu drama: anggun, besar, selalu berpose
    grow: { near: { hz: .06, sm: .15, az: .06 }, far: { hx: -.07, cr: .12 }, gain: { affectionate: .3, sad: -.15, happy: .1 }, track: { proud: .15 }, nerve: .15 }, hello: 'headFlick', arm: 2.3, tempo: .95, damp: .62, head: .18, sac: [.9, 2.4, .22], focus: 5, every: [6, 13], blink: [1.8, 4],
    gain: { proud: 1.25, sad: 1.2, surprised: 1.15, happy: 1.05, annoyed: 1.1, excited: 1.1 }, recover: { sad: .8, proud: 1.5 },
    idle: { hello: 1.6, beg: 2, recall: 1.4, preen: 4, pose: 4, wingAdjust: 3, lookPlayer: 2.5, tailFlourish: 2, sigh: 1.2, headFlick: 2, yawn: .5 },
    loop: { happy: 'elegant', proud: 'elegant', excited: 'flutter', sad: 'swoon' },
    face: {
      happy: { hx: -.12, hz: .1, az: .3, cr: .6, ts: .05, low: .4 }, excited: { az: .9, cr: 1, ts: .14, hx: -.14 },
      sad: { open: -.55, bt: -.7, hx: -.16, hz: .3, hy: .22, a0x: -2.1, a0z: -.35, cr: -1, tx: -.1, gy: .3, strong: { hz: .1, tx: -.08 } },
      annoyed: { hx: -.12, hy: .28, open: -.42, cr: .8, az: .35, ts: .06, gx: -.6, strong: { cr: .3, az: .25 } }, surprised: { az: .7, cr: 1.2, ts: .1, mo: .8, tx: -.16 },
      sleepy: { hz: .2, hx: .1, cr: -.8 }, hungry: { hz: .14, cr: .4, ax: -.3 }, affectionate: { hz: .22, az: .2, cr: .4, a1x: -1.6, a1z: -.5 },
      curious: { hz: .32, hy: .12, cr: .8, az: .12 }, scared: { az: .3, cr: 1, ax: -.4, tx: -.16 }, proud: { hx: -.24, tx: -.14, az: .75, cr: 1.1, ts: .2, open: -.4, sk: 0, tl: .1 }, focus: { cr: .6, hx: -.04 },
    },
    react: {
      'select.near': [['proud', .9, 1.4, 'pose'], ['affectionate', .7, 1.8]], 'track.new': [['curious', .7, 1, 'headFlick'], ['proud', .8, 1.8, 'pose']], 'track.known': [['proud', .9, 2, 'tailFlourish']], 'home.fine': [['happy', .6, 1.6, 'headFlick']],
      select: [['proud', .9, 2.4, 'pose']], poke: [['surprised', .7, .5], ['proud', .7, 1.6, 'headFlick']], hover: [['happy', .5, 1, 'headFlick']],
      pet: [['happy', .7, 1], ['affectionate', .8, 1.8, 'preen']], eat: [['happy', .8, 1.8], ['proud', .6, 1.4, 'wingAdjust']], special: [['proud', 1, 2.5], ['proud', .9, 2, 'pose']],
      spam: [['annoyed', .9, 1.8, 'headFlick'], ['proud', .5, 1, 'pose']], win: [['surprised', .6, .4], ['excited', 1, 2, 'wingBurst'], ['proud', 1, 9, 'pose']], lose: [['surprised', .8, .5], ['sad', 1, 5.5, 'faint'], ['annoyed', .5, 2, 'headFlick']],
      'race.passed': [['annoyed', .8, 1.3]], 'race.overtake': [['proud', 1, 1.6]], 'race.hit': [['surprised', 1, .6], ['sad', .8, 1.2]],
    },
  },
  gili: { // pemalu: gerakan kecil, gampang kaget, mekar pelan-pelan
    grow: { near: { hx: -.07, sm: .25, ax: .12, tx: .02 }, far: { sq: .05, hx: .11, ax: -.5, az: -.1, bl: .1 }, gain: { scared: -.3, surprised: -.25, affectionate: .15, happy: .25, excited: .25 }, track: { scared: -.4, surprised: -.15 }, nerve: 1 }, hello: 'waveSmall', arm: 2.2, tempo: 1.05, damp: .86, head: .15, sac: [.8, 2.4, .26], focus: 2.8, every: [7, 15], blink: [1.6, 4], shy: 1,
    gain: { scared: 1.25, surprised: 1.15, affectionate: 1.1, happy: .8, excited: .7, annoyed: .45, proud: .65, hungry: 1.35 }, recover: { scared: 1.6, affectionate: 1.7, surprised: 1.2 },
    idle: { hello: 1.6, beg: 2, recall: 1.4, peekAround: 4, fidget: 4, sniff: 3, bashful: 2, tilt: 1.5, lookPlayer: 1.2, shiverSmall: .7, yawn: .7, hideFace: .8 },
    noAct: { poke: 1 }, loop: { happy: 'tinySway', excited: 'tinyBounce', scared: 'peekLoop', hungry: 'sniffLoop' },
    face: {
      happy: { sm: .7, bl: .5, hx: .06, az: 0, ax: -.35, hz: .08, low: .3 }, excited: { az: .1, ax: -.7, bl: .4, sm: .9, hx: -.05 }, sad: { hx: .32, ax: -.35, sq: .08 },
      annoyed: { tilt: .15, bt: .2, ba: .2, sm: -.4, bl: .5, hx: .12, gx: -.5, hy: -.15 }, surprised: { sq: .05, tx: -.14, fz: -.1, ax: -.6, az: -.05, mo: .4, strong: { az: -.1, fz: -.1 } },
      hungry: { nz: -.5, mo: .35, tx: .12, ax: -.75, by: .6, tw: .8, hi: .9 }, affectionate: { bl: 1.3, hx: .16, hz: .2, ax: -.6, low: .45, gy: .15 }, curious: { hz: .18, tx: .12, nz: -.35, sq: .03, ax: -.3 },
      scared: { hx: .3, sq: .16, ax: -1.3, az: -.3, bt: -.8, sh: .9, tl: -.6 }, proud: { sm: .6, bl: .7, hx: -.04, az: .06, ax: -.3, tx: -.04, open: -.15, sk: 0 }, sleepy: { sq: .07, hx: .22 }, focus: { bt: .2, tilt: .08 },
    },
    react: {
      'select.near': [['happy', .8, 1.8, 'waveSmall'], ['affectionate', .7, 1.8]], 'track.new': [['scared', .62, 1.8, 'peekAround'], ['curious', .45, 1.4]], 'track.known': [['curious', .5, .9], ['happy', .75, 2, 'tippy']], 'home.fine': [['affectionate', .5, 1.4], ['happy', .5, 1.4, 'tippy']],
      select: [['scared', .5, .7, 'duck'], ['curious', .5, .9], ['affectionate', .5, 1.4, 'waveSmall']], poke: [['scared', 1, 2.8, null, 'curl'], ['curious', .5, 1], ['affectionate', .5, 1.4]], hover: [['surprised', .35, .4], ['affectionate', .4, 1, 'bashful']],
      pet: [['surprised', .4, .4], ['affectionate', .9, 3], ['happy', .7, 2]], foodSee: [['hungry', 1, 1.6, 'tippy']], eat: [['excited', 1, 2], ['happy', 1, 2, 'tinyJoy'], ['affectionate', .6, 1.6]], special: [['excited', .7, 2.6], ['proud', .8, 1.8, 'bashful']],
      spam: [['surprised', .6, .5], ['affectionate', 1, 2.2, 'hideFace']], win: [['surprised', .8, .8], ['happy', 1, 2, 'tinyJoy'], ['affectionate', .9, 8, 'hideFace']], lose: [['sad', .7, 2.6], ['affectionate', .3, 4]],
      'race.hit': [['scared', 1, 2]], 'race.bump': [['scared', .7, .9]], 'race.passed': [['surprised', .6, .5], ['scared', .3, .8]], 'race.overtake': [['surprised', .4, .3], ['happy', .8, 1.4]],
    },
  },
};
