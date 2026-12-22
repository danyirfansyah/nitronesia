// Pembuat lofi.mp3. Tidak dimuat oleh halaman: jalankan bakeLofi(), simpan hasilnya sebagai WAV, lalu ubah ke MP3.
// ---------- lofi ----------
// 8 bar akor jazz pelan, bas bulat, drum empuk, dan kalimba. Sengaja tanpa derau sama sekali.
export function makeLofi(X, dest) {
  const B = 60 / 74, len = B * 4, hz = m => 440 * 2 ** ((m - 69) / 12), rnd = Math.random;
  const warm = X.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 4800; warm.Q.value = .4; warm.connect(dest);
  const echo = X.createDelay(1.5), fb = X.createGain(), wet = X.createGain(); echo.delayTime.value = B * .75; fb.gain.value = .34; wet.gain.value = .3; echo.connect(fb).connect(echo); echo.connect(wet).connect(warm);
  const trem = X.createGain(), lfo = X.createOscillator(), dep = X.createGain(); lfo.frequency.value = 3.6; dep.gain.value = .13; trem.gain.value = .87; lfo.connect(dep).connect(trem.gain); lfo.start(); trem.connect(warm);
  const wow = X.createOscillator(), wg = X.createGain(); wow.frequency.value = .45; wg.gain.value = 5; wow.connect(wg); wow.start(); // pita sedikit goyang
  const tone = (f, t, d, v, type, to, a = .012) => { const o = X.createOscillator(), g = X.createGain(); o.type = type; o.frequency.value = f; wg.connect(o.detune); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .05); o.onended = () => { try { wg.disconnect(o.detune); } catch { } }; };
  const keys = (n, t, d, v) => n.forEach((m, i) => { const q = t + i * .016 + rnd() * .008; tone(hz(m), q, d, v, 'sine', trem); tone(hz(m) * 2, q, d * .5, v * .22, 'sine', trem); tone(hz(m) * 1.003, q, d * .8, v * .3, 'triangle', trem); tone(hz(m) * 4, q, d * .22, v * .07, 'sine', trem); });
  const kal = (m, t, v) => { for (const to of [warm, echo]) { tone(hz(m), t, 1.3, v, 'sine', to, .004); tone(hz(m) * 3, t, .22, v * .3, 'sine', to, .003); } };
  // [bas, akor, panjang ketukan]
  const P = [[[41, [57, 60, 64, 67], 4]], [[40, [55, 58, 62, 64], 2], [33, [55, 61, 65], 2]], [[38, [53, 57, 60, 64], 4]], [[36, [51, 55, 58, 62], 2], [41, [51, 57, 62], 2]], [[34, [50, 53, 57, 60], 4]], [[33, [52, 55, 60, 64], 2], [38, [54, 60, 64], 2]], [[43, [53, 57, 58, 62], 4]], [[36, [53, 58, 62], 2], [36, [52, 58, 62], 2]]];
  const SC = [65, 67, 69, 72, 74, 77, 79]; let at = 3; const sw = i => i * B / 2 + (i % 2 ? B * .1 : 0);
  return { len, bar(n, t) {
    const p = P[n % 8]; let b = 0; for (const [ba, ch, l] of p) { const q = t + b * B; keys(ch, q, l * B * 1.1, .13); if (l === 4) keys(ch.slice(1), q + sw(5), B * 1.6, .07); tone(hz(ba), q, l * B * .85, .15, 'triangle', warm, .02); tone(hz(ba), q, l * B * .85, .05, 'sine', warm, .02); if (l === 4) tone(hz(ba + 7), q + sw(6), B * .8, .1, 'triangle', warm, .02); b += l; }
    if (n >= 2) { // drum masuk setelah dua bar
      for (const [i, v] of [[0, 1], [3, .55], [5, .8]]) { if (i === 3 && rnd() < .5) continue; const q = t + sw(i), o = X.createOscillator(), g = X.createGain(); o.frequency.setValueAtTime(105, q); o.frequency.exponentialRampToValueAtTime(44, q + .11); g.gain.setValueAtTime(.3 * v, q); g.gain.exponentialRampToValueAtTime(.001, q + .26); o.connect(g).connect(dest); o.start(q); o.stop(q + .3); }
      for (const i of [2, 6]) { const q = t + sw(i) + .012; tone(392, q, .1, .075, 'sine', warm, .003); tone(196, q, .16, .13, 'triangle', warm, .003); } } // ketukan kayu lembut
    if (n >= 4 && Math.floor(n / 4) % 4 !== 3) for (let i = 0; i < 8; i++) { if (rnd() > (i % 2 ? .22 : .42)) continue; at = Math.max(0, Math.min(6, at + (rnd() * 5 | 0) - 2)); kal(SC[at], t + sw(i), .12 + rnd() * .05); }
  } };
}

export async function bakeLofi(bars = 32) {
  const sr = 44100, B4 = 240 / 74, n = Math.round(bars * B4 * sr), tail = 5 * sr, X = new OfflineAudioContext(1, n + tail, sr), g = X.createGain(); g.gain.value = 1.15; g.connect(X.destination);
  const L = makeLofi(X, g); for (let b = 0; b < bars; b++) L.bar(b, b * L.len + .02); const d = (await X.startRendering()).getChannelData(0), o = new AudioBuffer({ length: n, sampleRate: sr, numberOfChannels: 1 }), q = o.getChannelData(0);
  q.set(d.subarray(0, n)); for (let i = 0; i < tail; i++) q[i] += d[n + i] * (1 - i / tail); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(q[i])); const k = .8 / m; for (let i = 0; i < n; i++) q[i] *= k; return o; // ekor nada menyambung ke awal, jadi putarannya mulus
}
