// The voice of Snowy. The notes and the colour of the sound were measured from Snowy's own meow, then the meow is built again from those numbers, so there is no recording and no room sound in here.
// MEOW.play(A, kind, { k: pitch, v: loudness, at: seconds }) with A = { ctx, out } (api.audio()). kinds: meow, mew, ask, long, kitten, gang, yowl, hiss, trill
window.MEOW = (() => {
  const F = [1008,976,974,903,875,852,849,858,871,887,902,911,910,922,922,928,926,905,902,894,884,870,860,860,847,842,786,709], H = [[130,214,263,216,145,116,107,87,71,78,97,105,92,79,82,91,77,46,24,18,32,70,102,102,83,71,64,57],[182,349,579,756,845,880,876,846,834,833,801,739,664,597,554,518,487,484,496,474,403,309,225,157,98,51,21,7],[54,75,119,172,190,157,124,114,105,96,99,102,93,77,65,65,82,108,122,112,86,65,66,70,62,46,31,22],[20,28,50,94,143,166,162,139,112,98,109,132,148,150,131,93,56,37,31,32,42,60,72,65,43,24,15,11],[19,21,24,29,44,63,63,43,26,30,46,58,61,54,45,40,33,21,13,11,13,18,22,23,22,22,23,24],[12,17,21,25,38,61,75,67,46,31,31,36,38,36,32,27,22,19,16,15,16,16,13,8,7,9,11,12],[7,14,27,39,51,65,69,53,29,13,6,6,7,6,4,2,2,2,2,3,4,8,9,8,8,8,10,12],[2,7,11,11,8,5,2,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,1,2],[7,12,14,11,6,3,2,1,1,1,0,0,0,0,0,0,0,1,1,1,1,0,0,0,1,2,3,4],[9,15,22,24,22,18,15,12,10,8,6,3,2,1,1,1,1,2,2,2,2,1,0,1,2,1,0,0],[4,7,13,21,32,42,42,32,20,11,6,4,2,2,3,4,4,3,3,2,3,4,4,2,1,1,2,3],[1,1,2,2,3,4,3,2,2,3,2,1,1,1,1,0,0,0,1,2,2,2,1,0,0,0,1,1]];
  const N = F.length - 1, at = (a, u) => { u = Math.max(0, Math.min(.9999, u)) * N; const i = u | 0; return a[i] + (a[i + 1] - a[i]) * (u - i); };
  // len: seconds, p: pitch, glide: pitch along the way, warp: where in the real meow we are, br: breath, rough: growl, hi: how open the mouth is
  const K = {
    meow: { len: .72, p: 1, glide: u => 1 + .05 * Math.sin(u * 3.1) - .10 * u * u, warp: u => u, br: .035, hi: 1.35 },
    mew: { len: .40, p: 1.06, glide: u => 1 + .07 * Math.sin(u * 3.1), warp: u => .04 + u * .96, br: .03, hi: 1.15 },
    ask: { len: .56, p: 1, glide: u => .94 + .20 * u * u, warp: u => u * .93, br: .03, hi: 1.25 },
    long: { len: 1.08, p: .96, glide: u => 1 + .09 * Math.sin(u * 3.1) - .18 * u * u, warp: u => u < .5 ? u * .8 : .4 + (u - .5) * 1.2, br: .045, hi: 1.55 },
    kitten: { len: .34, p: 1.42, glide: u => 1 + .10 * Math.sin(u * 3.1) - .06 * u, warp: u => .05 + u * .95, br: .03, hi: .85 },
    gang: { len: .95, p: .56, glide: u => .92 + .18 * Math.sin(u * 3.1), warp: u => .1 + u * .9, br: .08, hi: 2.3, rough: .30 },
    yowl: { len: .55, p: .86, glide: u => .82 + .55 * Math.sin(Math.min(1, u * 1.25) * 3.1 * .62), warp: u => .05 + u * .9, br: .07, hi: 2.3, rough: .16 },
    trill: { len: .30, p: .62, glide: u => .85 + .55 * u, warp: u => .35 + u * .6, br: .05, hi: .9, roll: 27 },
    hiss: { len: .62, hiss: 1 }
  };
  const mem = {};
  const make_ = function* (c, kind, n) { const k = K[kind], sr = c.sampleRate, L = Math.floor(k.len * (k.hiss ? 1 : .93 + .07 * n) * sr), b = c.createBuffer(1, L, sr), d = b.getChannelData(0); let top = 1e-6;
    if (k.hiss) { let a = 0, e = 0, p = 0; for (let i = 0; i < L; i++) { const u = i / L, w = Math.random() * 2 - 1; a += (w - a) * .62; e += (a - e) * .16; const s = a - e; p = p * .35 + s; d[i] = p * Math.min(1, u * 14) * Math.pow(1 - u, .8) * (.85 + .15 * Math.sin(i / sr * 190)); top = Math.max(top, Math.abs(d[i])); } }
    else { const ph = new Float64Array(12), am = new Float64Array(12), R = 64, seed = n * 1.7; let jit = 0, sub = 0, n1 = 0, n2 = 0, f = 0, ev = 0;
      for (let i = 0; i < L; i++) { if (i % 2048 === 2047) yield; if (i % R === 0) { const u = i / L, w = k.warp(u), t = i / sr; jit += (Math.random() - .5) * .006 - jit * .12; f = at(F, w) * k.p * k.glide(u) * (1 + jit + .004 * Math.sin(t * 34 + seed) * u); for (let h = 0; h < 12; h++) { const top_ = (h + 1) * f; am[h] = top_ > sr * .45 ? 0 : at(H[h], w) * (h > 1 ? k.hi * (1 + h * .05) : h ? 1 : 1.25) * (.94 + .06 * Math.sin(t * 21 + h * 2.1)) * (top_ > 9000 ? .3 : 1); } ev = Math.min(1, t / .022) * Math.min(1, (L / sr - t) / .075); if (k.roll) ev *= .45 + .55 * Math.pow(.5 + .5 * Math.sin(t * k.roll * 6.283), .7); }
        let s = 0; for (let h = 0; h < 12; h++) { ph[h] += f * (h + 1) / sr; s += am[h] * Math.sin(ph[h] * 6.28318 + h * h * .9); } if (k.rough) { sub += f * .5 / sr; s *= 1 + k.rough * (Math.sin(sub * 6.28318) + .6 * (Math.random() - .5)); }
        const w = Math.random() * 2 - 1; n1 += (w - n1) * .55; n2 += (n1 - n2) * .10; d[i] = (s + (n1 - n2) * 1000 * k.br * (.5 + Math.abs(s) / 1500)) * ev; const q = Math.abs(d[i]); if (q > top) top = q; } }
    for (let i = 0; i < L; i++) d[i] /= top; return b; };
  const make = (c, kind, n) => { const g = make_(c, kind, n); let r; while (!(r = g.next()).done); return r.value; };
  // voices are made a little at a time while the game runs, so that the first meow never stops the picture
  let job = null; const warm = (A, kinds) => { if (!A || job) return; const c = A.ctx, todo = []; for (let n = 0; n < 3; n++) for (const k of kinds) todo.push([k, n]); let g = null, at_ = null; job = setInterval(() => { const t = performance.now(); while (performance.now() - t < 2.5) { if (!g) { at_ = todo.shift(); if (!at_) { clearInterval(job); job = null; return; } const m = mem[at_[0]] ??= { c, a: [] }; if (m.c !== c) { m.c = c; m.a = []; } if (m.a.length > at_[1]) continue; g = make_(c, ...at_); } const r = g.next(); if (r.done) { const m = mem[at_[0]]; if (m.c === c && m.a.length < 3) m.a.push(r.value); g = null; } } }, 40); };
  const get = (c, kind) => { const m = mem[kind] ??= { c, a: [] }; if (m.c !== c) { m.c = c; m.a = []; } if (!m.a.length || !job && m.a.length < 3) m.a.push(make(c, kind, m.a.length)); return m.a[m.i = ((m.i ?? -1) + 1) % m.a.length]; };
  const play = (A, kind = 'meow', o = {}) => { if (!A) return 0; const c = A.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.at || 0) + .005; s.buffer = get(c, kind); s.playbackRate.value = (o.k || 1) * (1 + (Math.random() - .5) * .05); g.gain.value = (o.v ?? .3); s.connect(g).connect(A.out); s.start(t); return s.buffer.duration / s.playbackRate.value; };
  return { play, make, warm, kinds: Object.keys(K) };
})();
